from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func
from typing import Any
from collections import Counter
from datetime import datetime

from app.api.dependencies import get_current_user, get_db
from app.models.user import User
from app.models.question import Question
from app.models.answer import Answer
from app.models.resource import Resource
from app.models.comment import Comment

router = APIRouter()

@router.get("/overview")
async def get_dashboard_overview(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """
    Get dashboard overview for the authenticated user.
    Aggregates database statistics, trending tags, latest questions, and recent activities.
    """
    try:
        # 1. Community Statistics
        q_count_query = select(func.count(Question.id))
        a_count_query = select(func.count(Answer.id))
        u_count_query = select(func.count(User.id))
        r_count_query = select(func.count(Resource.id))
        
        q_count_res = await db.execute(q_count_query)
        a_count_res = await db.execute(a_count_query)
        u_count_res = await db.execute(u_count_query)
        r_count_res = await db.execute(r_count_query)
        
        total_questions = q_count_res.scalar() or 0
        total_answers = a_count_res.scalar() or 0
        total_members = u_count_res.scalar() or 0
        total_resources = r_count_res.scalar() or 0

        # 2. Latest 5 Questions
        from sqlalchemy.orm import selectinload
        questions_query = (
            select(Question, User.username)
            .join(User, Question.author_id == User.id)
            .options(selectinload(Question.tag_relations))
            .order_by(Question.created_at.desc())
            .limit(5)
        )
        
        questions_res = await db.execute(questions_query)
        questions_data = questions_res.all()
        
        latest_questions = []
        for q, username in questions_data:
            ans_cnt_query = select(func.count(Answer.id)).where(Answer.question_id == q.id)
            ans_cnt_res = await db.execute(ans_cnt_query)
            ans_count = ans_cnt_res.scalar() or 0
            
            latest_questions.append({
                "id": q.id,
                "title": q.title,
                "author_name": username,
                "created_at": q.created_at.isoformat(),
                "vote_count": q.vote_count or 0,
                "view_count": q.view_count or 0,
                "answer_count": ans_count,
                "tags": q.tags
            })

        # 3. Trending Tags (Top 5 based on question frequency)
        from app.models.tag import Tag, question_tags
        from sqlalchemy import text
        tags_query = (
            select(Tag.name, func.count(question_tags.c.question_id).label("count"))
            .join(question_tags, Tag.id == question_tags.c.tag_id)
            .group_by(Tag.name)
            .order_by(text("count DESC"))
            .limit(5)
        )
        tags_res = await db.execute(tags_query)
        trending_tags = [{"name": name, "count": count} for name, count in tags_res.all()]

        # 4. Recent Activities (Questions, Answers, Comments, and Users joined)
        activities = []
        
        # Latest 5 Questions
        q_act_query = (
            select(Question, User.username)
            .join(User, Question.author_id == User.id)
            .order_by(Question.created_at.desc())
            .limit(5)
        )
        q_act_res = await db.execute(q_act_query)
        for q, username in q_act_res.all():
            activities.append({
                "type": "question",
                "username": username,
                "description": f"asked a question: '{q.title}'",
                "target_id": q.id,
                "created_at": q.created_at
            })
            
        # Latest 5 Answers
        a_act_query = (
            select(Answer, User.username, Question.title)
            .join(User, Answer.author_id == User.id)
            .join(Question, Answer.question_id == Question.id)
            .order_by(Answer.created_at.desc())
            .limit(5)
        )
        a_act_res = await db.execute(a_act_query)
        for ans, username, q_title in a_act_res.all():
            activities.append({
                "type": "answer",
                "username": username,
                "description": f"answered question: '{q_title}'",
                "target_id": ans.question_id,
                "created_at": ans.created_at
            })
            
        # Latest 5 Comments
        c_act_query = (
            select(Comment, User.username)
            .join(User, Comment.author_id == User.id)
            .order_by(Comment.created_at.desc())
            .limit(5)
        )
        c_act_res = await db.execute(c_act_query)
        for comment, username in c_act_res.all():
            target_id = ""
            if comment.parent_type == "question":
                target_id = comment.parent_id
            elif comment.parent_type == "answer":
                ans_q = select(Answer.question_id).where(Answer.id == comment.parent_id)
                ans_q_res = await db.execute(ans_q)
                target_id = ans_q_res.scalar() or ""
                
            activities.append({
                "type": "comment",
                "username": username,
                "description": f"commented: '{comment.content[:40]}...'",
                "target_id": target_id,
                "created_at": comment.created_at
            })
            
        # Latest 5 New Users Joined
        u_act_query = (
            select(User)
            .order_by(User.created_at.desc())
            .limit(5)
        )
        u_act_res = await db.execute(u_act_query)
        for u in u_act_res.scalars().all():
            activities.append({
                "type": "user_joined",
                "username": u.username,
                "description": "joined the community",
                "target_id": u.id,
                "created_at": u.created_at
            })
            
        # Sort activities by date desc, limit to 5
        def make_naive(dt):
            if dt is None:
                return datetime.min
            if dt.tzinfo is not None:
                return dt.replace(tzinfo=None)
            return dt

        activities.sort(key=lambda x: make_naive(x["created_at"]), reverse=True)
        activities = activities[:5]
        
        # Convert timestamps to string format
        for act in activities:
            if act["created_at"]:
                act["created_at"] = act["created_at"].isoformat()

        # 5. Top Contributors
        top_contrib_query = (
            select(User)
            .order_by(User.learning_points.desc())
            .limit(5)
        )
        top_contrib_res = await db.execute(top_contrib_query)
        top_contributors = []
        for u in top_contrib_res.scalars().all():
            top_contributors.append({
                "id": u.id,
                "username": u.username,
                "reputation": u.learning_points,
                "rank": u.learning_rank,
                "avatar_url": None # Can be expanded later if avatar URL is added to User model
            })

        return {
            "stats": {
                "total_questions": total_questions,
                "total_answers": total_answers,
                "total_members": total_members,
                "total_resources": total_resources
            },
            "latest_questions": latest_questions,
            "trending_tags": trending_tags,
            "recent_activity": activities,
            "top_contributors": top_contributors
        }
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to load dashboard overview: {str(e)}"
        )
