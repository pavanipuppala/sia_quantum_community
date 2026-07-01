from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import Any, List
from sqlalchemy import or_

from app.database.session import get_db
from app.models.question import Question
from app.models.knowledge_article import KnowledgeArticle
from app.models.resource import Resource

from app.schemas.question import QuestionRead
from app.schemas.knowledge_article import KnowledgeArticleOut
from app.schemas.resource import ResourceOut

router = APIRouter()

@router.get("/")
async def global_search(
    q: str = Query(..., min_length=1),
    db: AsyncSession = Depends(get_db)
) -> Any:
    # A simplified MVP search combining across questions, articles, resources
    search_term = f"%{q.lower()}%"
    
    # 1. Search Questions
    q_result = await db.execute(
        select(Question).filter(
            or_(
                Question.title.ilike(search_term),
                Question.content.ilike(search_term)
            )
        ).limit(10)
    )
    questions = q_result.scalars().all()
    
    # 2. Search Articles
    a_result = await db.execute(
        select(KnowledgeArticle).filter(
            or_(
                KnowledgeArticle.title.ilike(search_term),
                KnowledgeArticle.content.ilike(search_term)
            )
        ).limit(10)
    )
    articles = a_result.scalars().all()
    
    # 3. Search Resources
    r_result = await db.execute(
        select(Resource).filter(
            or_(
                Resource.title.ilike(search_term),
                Resource.description.ilike(search_term)
            )
        ).limit(10)
    )
    resources = r_result.scalars().all()
    
    results = {
        "questions": [QuestionRead.model_validate(q) for q in questions],
        "articles": [KnowledgeArticleOut.model_validate(a) for a in articles],
        "resources": [ResourceOut.model_validate(r) for r in resources]
    }
    
    return results
