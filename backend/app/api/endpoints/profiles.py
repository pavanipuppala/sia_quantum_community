from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func, desc
from typing import List, Any, Optional
import uuid

from app.api.dependencies import get_current_user
from app.database.session import get_db
from app.models.profile import Profile
from app.models.user import User
from app.models.question import Question
from app.models.answer import Answer
from app.models.bookmark import Bookmark
from app.models.comment import Comment
from app.models.board import DiscussionBoard
from app.schemas.profile import ProfileCreate, ProfileUpdate, ProfileOut

router = APIRouter()

def _build_profile_payload(user: User, profile: Profile, q_count: int, a_count: int, accepted_count: int, vote_total: int, view_total: int, community_count: int, bookmark_count: int) -> dict:
    return {
        "id": profile.id,
        "user_id": profile.user_id,
        "avatar_url": profile.avatar_url,
        "cover_image_url": profile.cover_image_url,
        "bio": profile.bio,
        "institution": profile.institution,
        "skills": profile.skills,
        "interests": profile.interests,
        "is_private": profile.is_private,
        "learning_rank": user.learning_rank,
        "learning_points": user.learning_points,
        "questions_asked": q_count,
        "answers_given": a_count,
        "verified_answers": accepted_count,
        "username": user.username,
        "full_name": user.full_name,
        "email": user.email,
        "joined_date": user.created_at,
        "stats": {
            "questions_asked": q_count,
            "answers_given": a_count,
            "accepted_answers": accepted_count,
            "total_upvotes": vote_total,
            "views": view_total,
            "communities_joined": community_count,
            "bookmarks_saved": bookmark_count,
        },
    }


@router.get("/{user_id_or_username}", response_model=ProfileOut)
async def get_profile(user_id_or_username: str, db: AsyncSession = Depends(get_db)) -> Any:
    # 1. Fetch user by ID or Username
    user_result = await db.execute(
        select(User).filter((User.id == user_id_or_username) | (User.username == user_id_or_username))
    )
    user = user_result.scalars().first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    # 2. Fetch profile
    result = await db.execute(select(Profile).filter(Profile.user_id == user.id))
    profile = result.scalars().first()
    
    # Auto-initialize default profile if it doesn't exist yet
    if not profile:
        profile = Profile(
            id=str(uuid.uuid4()),
            user_id=user.id,
            avatar_url="",
            cover_image_url="",
            bio="",
            institution="",
            skills="",
            interests="",
            learning_rank="Novice",
            learning_points=0,
            questions_asked=0,
            answers_given=0,
            verified_answers=0,
            is_private=False
        )
        db.add(profile)
        await db.commit()
        await db.refresh(profile)

    q_count_res = await db.execute(select(func.count(Question.id)).filter(Question.author_id == user.id))
    q_count = q_count_res.scalar() or 0

    a_count_res = await db.execute(select(func.count(Answer.id)).filter(Answer.author_id == user.id))
    a_count = a_count_res.scalar() or 0

    accepted_count_res = await db.execute(select(func.count(Answer.id)).filter(Answer.author_id == user.id, Answer.is_accepted == True))
    accepted_count = accepted_count_res.scalar() or 0

    vote_total_res = await db.execute(select(func.coalesce(func.sum(Question.vote_count), 0)).filter(Question.author_id == user.id))
    question_vote_total = vote_total_res.scalar() or 0
    answer_vote_res = await db.execute(select(func.coalesce(func.sum(Answer.vote_count), 0)).filter(Answer.author_id == user.id))
    answer_vote_total = answer_vote_res.scalar() or 0
    vote_total = int(question_vote_total) + int(answer_vote_total)

    views_res = await db.execute(select(func.coalesce(func.sum(Question.view_count), 0)).filter(Question.author_id == user.id))
    view_total = views_res.scalar() or 0

    community_count_res = await db.execute(select(func.count(DiscussionBoard.id)).filter(DiscussionBoard.creator_id == user.id))
    community_count = community_count_res.scalar() or 0

    bookmark_count_res = await db.execute(select(func.count(Bookmark.id)).filter(Bookmark.user_id == user.id))
    bookmark_count = bookmark_count_res.scalar() or 0

    return _build_profile_payload(user, profile, q_count, a_count, accepted_count, vote_total, view_total, community_count, bookmark_count)

from app.api.dependencies import get_current_user, get_current_user_optional

@router.get("/{user_id_or_username}/details")
async def get_profile_details(user_id_or_username: str, db: AsyncSession = Depends(get_db), current_user: Optional[User] = Depends(get_current_user_optional)) -> Any:
    user_result = await db.execute(select(User).filter((User.id == user_id_or_username) | (User.username == user_id_or_username)))
    user = user_result.scalars().first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    profile_result = await db.execute(select(Profile).filter(Profile.user_id == user.id))
    profile = profile_result.scalars().first()
    if not profile:
        profile = Profile(
            id=str(uuid.uuid4()),
            user_id=user.id,
            avatar_url="",
            cover_image_url="",
            bio="",
            institution="",
            skills="",
            interests="",
            learning_rank="Novice",
            learning_points=0,
            questions_asked=0,
            answers_given=0,
            verified_answers=0,
            is_private=False,
        )
        db.add(profile)
        await db.commit()
        await db.refresh(profile)

    from sqlalchemy.orm import selectinload
    q_stmt = select(Question).options(selectinload(Question.tag_relations)).where(Question.author_id == user.id).order_by(desc(Question.created_at))
    questions = (await db.execute(q_stmt)).scalars().all()

    answer_stmt = select(Answer).where(Answer.author_id == user.id).order_by(desc(Answer.created_at))
    answers = (await db.execute(answer_stmt)).scalars().all()

    bookmark_stmt = select(Question).join(Bookmark, Bookmark.question_id == Question.id).where(Bookmark.user_id == user.id).order_by(desc(Bookmark.created_at))
    bookmarks = (await db.execute(bookmark_stmt)).scalars().all()

    activity_items: list[dict] = []
    for question in questions[:5]:
        activity_items.append({"type": "asked_question", "title": question.title, "created_at": question.created_at})
    for answer in answers[:5]:
        activity_items.append({"type": "answered", "title": f"Answered a question", "created_at": answer.created_at})

    comment_stmt = select(Comment).where(Comment.author_id == user.id).order_by(desc(Comment.created_at))
    comments = (await db.execute(comment_stmt)).scalars().all()
    for comment in comments[:5]:
        activity_items.append({"type": "commented", "title": comment.content[:80], "created_at": comment.created_at})

    activity_items.sort(key=lambda item: item["created_at"], reverse=True)
    activity_items = activity_items[:12]

    profile_data = _build_profile_payload(user, profile, len(questions), len(answers), sum(1 for answer in answers if answer.is_accepted), sum(question.vote_count for question in questions), sum(question.view_count for question in questions), 0, len(bookmarks))

    return {
        "profile": profile_data,
        "stats": profile_data["stats"],
        "questions": [
            {
                "id": question.id,
                "title": question.title,
                "slug": question.slug,
                "created_at": question.created_at,
                "vote_count": question.vote_count,
                "view_count": question.view_count,
                "status": question.status,
                "difficulty": question.difficulty,
                "tags": [{"name": t.name} for t in question.tag_relations] if hasattr(question, "tag_relations") else [],
                "answer_count": sum(1 for a in answers if a.question_id == question.id),
            }
            for question in questions
        ],
        "answers": [
            {
                "id": answer.id,
                "question_id": answer.question_id,
                "content": answer.content[:220],
                "created_at": answer.created_at,
                "is_accepted": answer.is_accepted,
                "vote_count": answer.vote_count,
            }
            for answer in answers
        ],
        "bookmarks": [
            {
                "id": question.id,
                "title": question.title,
                "slug": question.slug,
                "created_at": question.created_at,
                "vote_count": question.vote_count,
                "view_count": question.view_count,
            }
            for question in bookmarks
        ],
        "activity": activity_items,
    }


@router.post("/", response_model=ProfileOut)
async def create_profile(profile_in: ProfileCreate, user_id: str, db: AsyncSession = Depends(get_db)) -> Any:
    user_result = await db.execute(select(User).filter(User.id == user_id))
    user = user_result.scalars().first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    result = await db.execute(select(Profile).filter(Profile.user_id == user_id))
    existing = result.scalars().first()
    if existing:
        raise HTTPException(status_code=400, detail="Profile already exists for this user")
    
    db_obj = Profile(
        id=str(uuid.uuid4()),
        user_id=user_id,
        **profile_in.dict()
    )
    db.add(db_obj)
    await db.commit()
    await db.refresh(db_obj)
    
    return {
        "id": db_obj.id,
        "user_id": db_obj.user_id,
        "avatar_url": db_obj.avatar_url,
        "cover_image_url": db_obj.cover_image_url,
        "bio": db_obj.bio,
        "institution": db_obj.institution,
        "skills": db_obj.skills,
        "interests": db_obj.interests,
        "is_private": db_obj.is_private,
        "learning_rank": user.learning_rank,
        "learning_points": user.learning_points,
        "questions_asked": 0,
        "answers_given": 0,
        "verified_answers": 0,
        "username": user.username,
        "full_name": user.full_name,
        "email": user.email,
        "joined_date": user.created_at
    }

@router.put("/{user_id}", response_model=ProfileOut)
async def update_profile(user_id: str, profile_in: ProfileUpdate, db: AsyncSession = Depends(get_db)) -> Any:
    user_result = await db.execute(select(User).filter(User.id == user_id))
    user = user_result.scalars().first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    result = await db.execute(select(Profile).filter(Profile.user_id == user_id))
    profile = result.scalars().first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    
    update_data = profile_in.dict(exclude_unset=True)
    if "full_name" in update_data:
        user.full_name = update_data.pop("full_name")

    for field, value in update_data.items():
        setattr(profile, field, value)
        
    await db.commit()
    await db.refresh(profile)
    
    q_count_res = await db.execute(select(func.count(Question.id)).filter(Question.author_id == user.id))
    q_count = q_count_res.scalar() or 0
    
    a_count_res = await db.execute(select(func.count(Answer.id)).filter(Answer.author_id == user.id))
    a_count = a_count_res.scalar() or 0
    
    return {
        "id": profile.id,
        "user_id": profile.user_id,
        "avatar_url": profile.avatar_url,
        "cover_image_url": profile.cover_image_url,
        "bio": profile.bio,
        "institution": profile.institution,
        "skills": profile.skills,
        "interests": profile.interests,
        "is_private": profile.is_private,
        "learning_rank": user.learning_rank,
        "learning_points": user.learning_points,
        "questions_asked": q_count,
        "answers_given": a_count,
        "verified_answers": profile.verified_answers,
        "username": user.username,
        "full_name": user.full_name,
        "email": user.email,
        "joined_date": user.created_at
    }
