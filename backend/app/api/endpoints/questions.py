from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func, or_, and_, desc
from typing import List, Optional
import uuid
import re

from app.api.dependencies import get_current_user, get_current_user_optional, get_db
from app.schemas.question import QuestionRead, QuestionCreate, QuestionUpdate
from app.models.question import Question
from app.models.user import User
from app.models.tag import Tag, question_tags
from app.models.bookmark import Bookmark
from app.models.answer import Answer

router = APIRouter()

def slugify(title: str) -> str:
    slug = title.strip().lower()
    slug = re.sub(r'[^a-z0-9\s-]', '', slug)
    slug = re.sub(r'[\s-]+', '-', slug)
    return slug.strip('-')

async def get_unique_slug(db: AsyncSession, title: str, exclude_id: Optional[str] = None) -> str:
    base_slug = slugify(title)
    if not base_slug:
        base_slug = "question"
    slug = base_slug
    counter = 1
    while True:
        query = select(Question).where(Question.slug == slug)
        if exclude_id:
            query = query.where(Question.id != exclude_id)
        res = await db.execute(query)
        if not res.scalars().first():
            return slug
        slug = f"{base_slug}-{counter}"
        counter += 1

from app.schemas.question import QuestionsListResponse

@router.get("", response_model=QuestionsListResponse)
async def get_questions(
    db: AsyncSession = Depends(get_db),
    skip: int = 0,
    limit: int = 20,
    category: Optional[str] = None,
    difficulty: Optional[str] = None,
    status: Optional[str] = None,
    tags: Optional[str] = None,
    sort: Optional[str] = "newest",
    q: Optional[str] = None,
    board_id: Optional[str] = None,
    author_username: Optional[str] = None,
    current_user: Optional[User] = Depends(get_current_user_optional)
):
    # Subquery for active timestamp (latest of question updated_at or answer created_at)
    latest_answer_sub = (
        select(Answer.question_id, func.max(Answer.created_at).label("latest_ans"))
        .group_by(Answer.question_id)
        .subquery()
    )

    ans_count_sub = (
        select(Answer.question_id, func.count(Answer.id).label("cnt"))
        .group_by(Answer.question_id)
        .subquery()
    )

    query = (
        select(
            Question, 
            User.username, 
            func.coalesce(ans_count_sub.c.cnt, 0).label("answer_cnt"),
            func.coalesce(latest_answer_sub.c.latest_ans, Question.updated_at).label("active_at")
        )
        .join(User, Question.author_id == User.id)
        .outerjoin(ans_count_sub, Question.id == ans_count_sub.c.question_id)
        .outerjoin(latest_answer_sub, Question.id == latest_answer_sub.c.question_id)
        .where(Question.is_deleted == False)
    )

    # 1. Draft protection
    if current_user:
        # Show published questions OR drafts belonging to the current user
        query = query.where(or_(Question.status != "draft", Question.author_id == current_user.id))
    else:
        # Anonymous users only see published questions
        query = query.where(Question.status != "draft")

    # 2. Filters
    if board_id:
        query = query.where(Question.board_id == board_id)
    if category and category != "All":
        query = query.where(func.lower(Question.category) == category.lower())
    if difficulty and difficulty != "All":
        query = query.where(func.lower(Question.difficulty) == difficulty.lower())
    if author_username:
        query = query.where(func.lower(User.username) == author_username.lower())
    if status:
        if status.lower() == "solved":
            query = query.where(Question.status == "resolved")
        elif status.lower() == "unsolved":
            query = query.where(Question.status != "resolved")
        else:
            query = query.where(func.lower(Question.status) == status.lower())
        
    # 3. Tags filter (Match questions having any of the specified tags)
    if tags:
        tag_list = [t.strip().lower() for t in tags.split(",") if t.strip()]
        if tag_list:
            # Join tags and filter
            query = query.join(Question.tag_relations).where(func.lower(Tag.name).in_(tag_list))

    # 4. Search (q) - multi-keyword fuzzy search
    total_score_expr = None
    if q:
        from sqlalchemy import case, cast, Float
        words = [w.strip() for w in q.split() if w.strip()]
        
        search_conditions = []
        score_expressions = []
        
        for word in words:
            word_lower = word.lower()
            word_pattern = f"%{word_lower}%"
            
            tag_exact_sub = (
                select(func.count(Tag.id))
                .join(question_tags)
                .where(question_tags.c.question_id == Question.id, func.lower(Tag.name) == word_lower)
                .scalar_subquery()
            )
            
            tag_partial_sub = (
                select(func.count(Tag.id))
                .join(question_tags)
                .where(question_tags.c.question_id == Question.id, func.lower(Tag.name).like(word_pattern))
                .scalar_subquery()
            )
            
            word_condition = or_(
                func.lower(Question.title).like(word_pattern),
                func.lower(Question.content).like(word_pattern),
                func.similarity(Question.title, word_lower) > 0.3,
                tag_partial_sub > 0
            )
            search_conditions.append(word_condition)
            
            word_score = case(
                (func.lower(Question.title) == word_lower, 100.0),
                (tag_exact_sub > 0, 90.0),
                (func.lower(Question.title).like(word_pattern), 70.0),
                (tag_partial_sub > 0, 60.0),
                (func.lower(Question.content).like(word_pattern), 50.0),
                else_=cast(func.similarity(Question.title, word_lower) * 40.0, Float)
            )
            score_expressions.append(word_score)
            
        if search_conditions:
            query = query.where(or_(*search_conditions))
            total_score_expr = sum(score_expressions).label("total_relevance")
            query = query.add_columns(total_score_expr)

    # 5. Sorting (applied on outer query or before subquery, we strip ordering for the count subquery)
    if q and total_score_expr is not None:
        query = query.order_by(desc("total_relevance"), desc(Question.created_at))
    elif sort == "votes":
        query = query.order_by(desc(Question.vote_count), desc(Question.created_at))
    elif sort == "views":
        query = query.order_by(desc(Question.view_count), desc(Question.created_at))
    elif sort == "answers":
        query = query.order_by(desc("answer_cnt"), desc(Question.created_at))
    elif sort == "active":
        query = query.order_by(desc("active_at"), desc(Question.created_at))
    elif sort == "unanswered":
        query = query.where(func.coalesce(ans_count_sub.c.cnt, 0) == 0).order_by(desc(Question.created_at))
    else: # newest
        query = query.order_by(desc(Question.created_at))

    # Get total count before pagination limit is applied
    count_stmt = select(func.count()).select_from(query.order_by(None).subquery())
    total_count = (await db.execute(count_stmt)).scalar() or 0

    # Apply pagination
    query = query.offset(skip).limit(limit)
    
    results = (await db.execute(query)).all()
    
    questions = []
    for row in results:
        q_obj = row[0]
        username = row[1]
        ans_cnt = row[2]
        active_at = row[3]
        # Resolve tags as simple list of string names
        # Fetch tags for this question
        tags_query = select(Tag.name).join(question_tags).where(question_tags.c.question_id == q_obj.id)
        tags_res = await db.execute(tags_query)
        tag_names = tags_res.scalars().all()
        
        # Check if bookmarked
        is_bookmarked = False
        if current_user:
            bookmark_query = select(Bookmark).where(
                Bookmark.user_id == current_user.id,
                Bookmark.question_id == q_obj.id
            )
            bk_res = await db.execute(bookmark_query)
            is_bookmarked = bk_res.scalars().first() is not None

        # Fetch last activity details
        last_ans_query = (
            select(Answer, User.username)
            .join(User, Answer.author_id == User.id)
            .where(Answer.question_id == q_obj.id)
            .order_by(desc(Answer.created_at))
            .limit(1)
        )
        last_ans_res = await db.execute(last_ans_query)
        last_ans_row = last_ans_res.first()
        
        if last_ans_row:
            ans, ans_user = last_ans_row
            last_act = {
                "type": "answer",
                "username": ans_user,
                "created_at": ans.created_at.isoformat()
            }
        else:
            last_act = {
                "type": "question",
                "username": username,
                "created_at": q_obj.updated_at.isoformat()
            }

        # Build schema payload properties
        q_obj.author_username = username
        q_obj.answer_count = ans_cnt
        q_obj.tags = tag_names
        q_obj.is_bookmarked = is_bookmarked
        q_obj.last_activity = last_act
        questions.append(q_obj)
        
    return {"items": questions, "total": total_count}

@router.post("", response_model=QuestionRead)
async def create_question(
    question_in: QuestionCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    q_id = str(uuid.uuid4())
    slug = await get_unique_slug(db, question_in.title)
    
    db_question = Question(
        id=q_id,
        title=question_in.title,
        content=question_in.content,
        board_id=question_in.board_id,
        category=question_in.category,
        difficulty=question_in.difficulty,
        status=question_in.status,
        author_id=current_user.id,
        slug=slug,
        is_deleted=False
    )

    # Process tags (normalized)
    tag_names = []
    if question_in.tags:
        # Tags can be passed as comma-separated values
        raw_tags = [t.strip() for t in question_in.tags.split(",") if t.strip()]
        for t_name in raw_tags:
            # Find or create Tag
            t_query = select(Tag).where(func.lower(Tag.name) == t_name.lower())
            tag_res = await db.execute(t_query)
            tag = tag_res.scalars().first()
            if not tag:
                tag = Tag(id=str(uuid.uuid4()), name=t_name)
                db.add(tag)
                await db.flush()
            # Map tag to question
            db_question.tag_relations.append(tag)
            tag_names.append(tag.name)

    db.add(db_question)
    await db.commit()
    await db.refresh(db_question)

    db_question.author_username = current_user.username
    db_question.answer_count = 0
    db_question.tags = tag_names
    db_question.is_bookmarked = False
    return db_question

@router.get("/stats/overview")
async def get_questions_stats(db: AsyncSession = Depends(get_db)):
    # Total Questions
    q_count = (await db.execute(select(func.count(Question.id)).where(Question.is_deleted == False))).scalar() or 0
    # Total Answers
    a_count = (await db.execute(select(func.count(Answer.id)))).scalar() or 0
    # Total Users
    u_count = (await db.execute(select(func.count(User.id)))).scalar() or 0
    # Total Tags (as proxy for communities if no community table)
    t_count = (await db.execute(select(func.count(Tag.id)))).scalar() or 0
    
    return {
        "total_questions": q_count,
        "total_answers": a_count,
        "total_members": u_count,
        "total_communities": t_count
    }

@router.get("/{id_or_slug}", response_model=QuestionRead)
async def get_question(
    id_or_slug: str,
    increment_view: bool = False,
    db: AsyncSession = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional)
):
    # Match by ID or Slug
    query = select(Question).where(
        and_(
            or_(Question.id == id_or_slug, Question.slug == id_or_slug),
            Question.is_deleted == False
        )
    )
    result = await db.execute(query)
    question = result.scalars().first()
    if not question:
        raise HTTPException(status_code=404, detail="Question not found")

    # Draft security check
    if question.status == "draft":
        if not current_user or (question.author_id != current_user.id and current_user.role != "admin"):
            raise HTTPException(status_code=403, detail="Not authorized to view this draft")

    # Increment view count if requested
    if increment_view:
        question.view_count += 1
        await db.commit()
        await db.refresh(question)

    # Fetch author username
    author_query = select(User.username).where(User.id == question.author_id)
    author_res = await db.execute(author_query)
    author_username = author_res.scalar() or "Community Member"

    # Fetch answer count
    ans_query = select(func.count(Answer.id)).where(Answer.question_id == question.id)
    ans_res = await db.execute(ans_query)
    answer_count = ans_res.scalar() or 0

    # Fetch tags
    tags_query = select(Tag.name).join(question_tags).where(question_tags.c.question_id == question.id)
    tags_res = await db.execute(tags_query)
    tag_names = tags_res.scalars().all()

    # Check if bookmarked
    is_bookmarked = False
    if current_user:
        bookmark_query = select(Bookmark).where(
            Bookmark.user_id == current_user.id,
            Bookmark.question_id == question.id
        )
        bk_res = await db.execute(bookmark_query)
        is_bookmarked = bk_res.scalars().first() is not None

    question.author_username = author_username
    question.answer_count = answer_count
    question.tags = tag_names
    question.is_bookmarked = is_bookmarked
    return question

@router.put("/{question_id}", response_model=QuestionRead)
async def update_question(
    question_id: str,
    question_in: QuestionUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from sqlalchemy.orm import selectinload
    result = await db.execute(
        select(Question)
        .options(selectinload(Question.tag_relations))
        .filter(Question.id == question_id)
    )
    question = result.scalars().first()
    if not question or question.is_deleted:
        raise HTTPException(status_code=404, detail="Question not found")
        
    if question.author_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not enough permissions")

    update_data = question_in.dict(exclude_unset=True)
    
    # Handle slug updates if title changes
    if "title" in update_data and update_data["title"] != question.title:
        question.slug = await get_unique_slug(db, update_data["title"], exclude_id=question_id)

    # Handle tags update
    if "tags" in update_data:
        # Clear existing tags association
        question.tag_relations = []
        await db.flush()
        
        raw_tags = [t.strip() for t in update_data["tags"].split(",") if t.strip()]
        for t_name in raw_tags:
            t_query = select(Tag).where(func.lower(Tag.name) == t_name.lower())
            tag_res = await db.execute(t_query)
            tag = tag_res.scalars().first()
            if not tag:
                tag = Tag(id=str(uuid.uuid4()), name=t_name)
                db.add(tag)
                await db.flush()
            question.tag_relations.append(tag)
        del update_data["tags"]

    for field, value in update_data.items():
        setattr(question, field, value)
        
    await db.commit()
    await db.refresh(question)

    # Get updated details
    tags_query = select(Tag.name).join(question_tags).where(question_tags.c.question_id == question.id)
    tags_res = await db.execute(tags_query)
    tag_names = tags_res.scalars().all()

    ans_query = select(func.count(Answer.id)).where(Answer.question_id == question.id)
    ans_res = await db.execute(ans_query)
    answer_count = ans_res.scalar() or 0

    question.author_username = current_user.username
    question.answer_count = answer_count
    question.tags = tag_names
    
    # Check bookmark
    bookmark_query = select(Bookmark).where(
        Bookmark.user_id == current_user.id,
        Bookmark.question_id == question.id
    )
    bk_res = await db.execute(bookmark_query)
    question.is_bookmarked = bk_res.scalars().first() is not None

    return question

@router.delete("/{question_id}")
async def delete_question(
    question_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    result = await db.execute(select(Question).filter(Question.id == question_id))
    question = result.scalars().first()
    if not question or question.is_deleted:
        raise HTTPException(status_code=404, detail="Question not found")
        
    if question.author_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not enough permissions")
        
    # Soft delete
    question.is_deleted = True
    await db.commit()
    return {"message": "Question soft-deleted successfully"}

@router.post("/{question_id}/bookmark")
async def add_bookmark(
    question_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Verify question exists
    q_query = select(Question).where(Question.id == question_id, Question.is_deleted == False)
    q_res = await db.execute(q_query)
    if not q_res.scalars().first():
        raise HTTPException(status_code=404, detail="Question not found")

    # Check if already bookmarked
    bk_query = select(Bookmark).where(Bookmark.user_id == current_user.id, Bookmark.question_id == question_id)
    bk_res = await db.execute(bk_query)
    if bk_res.scalars().first():
        return {"message": "Question already bookmarked", "is_bookmarked": True}

    bookmark = Bookmark(
        id=str(uuid.uuid4()),
        user_id=current_user.id,
        question_id=question_id
    )
    db.add(bookmark)
    await db.commit()
    return {"message": "Question bookmarked successfully", "is_bookmarked": True}

@router.delete("/{question_id}/bookmark")
async def remove_bookmark(
    question_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    bk_query = select(Bookmark).where(Bookmark.user_id == current_user.id, Bookmark.question_id == question_id)
    bk_res = await db.execute(bk_query)
    bookmark = bk_res.scalars().first()
    if not bookmark:
        return {"message": "Question not bookmarked", "is_bookmarked": False}

    await db.delete(bookmark)
    await db.commit()
    return {"message": "Bookmark removed successfully", "is_bookmarked": False}

@router.get("/{question_id}/related", response_model=List[QuestionRead])
async def get_related_questions(
    question_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional)
):
    # Fetch target question to determine category and tags
    q_query = select(Question).where(Question.id == question_id, Question.is_deleted == False)
    q_res = await db.execute(q_query)
    target = q_res.scalars().first()
    if not target:
        raise HTTPException(status_code=404, detail="Question not found")

    # Fetch target question's tag names
    tags_query = select(Tag.name).join(question_tags).where(question_tags.c.question_id == target.id)
    tags_res = await db.execute(tags_query)
    target_tags = [t.lower() for t in tags_res.scalars().all()]

    # Fetch other questions (excluding drafts of other users, soft deleted, and target itself)
    query = (
        select(Question, User.username)
        .join(User, Question.author_id == User.id)
        .where(Question.id != target.id)
        .where(Question.is_deleted == False)
    )
    
    if current_user:
        query = query.where(or_(Question.status != "draft", Question.author_id == current_user.id))
    else:
        query = query.where(Question.status != "draft")

    all_others_res = await db.execute(query)
    others_data = all_others_res.all()

    # Score each question
    scored_questions = []
    for q_obj, username in others_data:
        score = 0
        
        # 1. Category match (+10 points)
        if q_obj.category and target.category and q_obj.category.lower() == target.category.lower():
            score += 10
            
        # 2. Shared tags match (+5 points per shared tag)
        q_tags_query = select(Tag.name).join(question_tags).where(question_tags.c.question_id == q_obj.id)
        q_tags_res = await db.execute(q_tags_query)
        q_tags = [t.lower() for t in q_tags_res.scalars().all()]
        
        shared_tags = set(target_tags).intersection(set(q_tags))
        score += len(shared_tags) * 5
        
        # 3. Title word overlap similarity (+2 points per matching word, case-insensitive, excluding short words)
        words_target = set([w for w in target.title.lower().split() if len(w) > 3])
        words_other = set([w for w in q_obj.title.lower().split() if len(w) > 3])
        shared_words = words_target.intersection(words_other)
        score += len(shared_words) * 2

        if score > 0:
            scored_questions.append((score, q_obj, username, q_tags))

    # Sort by score descending and take top 5
    scored_questions.sort(key=lambda x: x[0], reverse=True)
    top_related = scored_questions[:5]

    related_questions = []
    for _, q_obj, username, q_tags in top_related:
        # Fetch answer count
        ans_query = select(func.count(Answer.id)).where(Answer.question_id == q_obj.id)
        ans_res = await db.execute(ans_query)
        answer_count = ans_res.scalar() or 0

        # Check bookmark
        is_bookmarked = False
        if current_user:
            bookmark_query = select(Bookmark).where(
                Bookmark.user_id == current_user.id,
                Bookmark.question_id == q_obj.id
            )
            bk_res = await db.execute(bookmark_query)
            is_bookmarked = bk_res.scalars().first() is not None

        q_obj.author_username = username
        q_obj.answer_count = answer_count
        q_obj.tags = q_tags
        q_obj.is_bookmarked = is_bookmarked
        related_questions.append(q_obj)

    return related_questions
