from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import Any

from app.database.session import get_db
from app.models.knowledge_article import KnowledgeArticle
from app.models.resource import Resource
from app.schemas.knowledge_article import KnowledgeArticleOut
from app.schemas.resource import ResourceOut

router = APIRouter()


@router.get("", include_in_schema=False)
async def get_learn_content(db: AsyncSession = Depends(get_db)) -> Any:
    articles_result = await db.execute(
        select(KnowledgeArticle)
        .order_by(KnowledgeArticle.is_featured.desc(), KnowledgeArticle.created_at.desc())
    )
    articles = articles_result.scalars().all()

    resources_result = await db.execute(
        select(Resource).order_by(Resource.created_at.desc())
    )
    resources = resources_result.scalars().all()

    article_payloads = [KnowledgeArticleOut.model_validate(article).model_dump() for article in articles]
    resource_payloads = [ResourceOut.model_validate(resource).model_dump() for resource in resources]

    featured_learning_paths = [
        {
            "title": "Quantum foundations",
            "description": "Build confidence in qubits, superposition, and measurement before moving into algorithms.",
            "duration": "20 min",
            "level": "Beginner",
        },
        {
            "title": "Hands-on Qiskit workflows",
            "description": "Follow a guided path through circuits, transpilation, and execution on simulators.",
            "duration": "35 min",
            "level": "Intermediate",
        },
        {
            "title": "Research-grade error correction",
            "description": "Explore stabilizers, syndrome measurement, and fault-tolerant design patterns.",
            "duration": "45 min",
            "level": "Advanced",
        },
    ]

    tutorials = [
        {
            "title": resource.title,
            "description": resource.description or "A practical walkthrough from the community library.",
            "url": resource.url,
            "type": resource.type,
        }
        for resource in resources[:2]
    ]

    external_references = [
        {
            "title": resource.title,
            "description": resource.description or "Reference material for deeper study.",
            "url": resource.url,
            "category": resource.category or "Reference",
        }
        for resource in resources[:3]
    ]

    beginner_roadmap = [
        "Learn the basics of qubits, superposition, and measurement.",
        "Practice building circuits with a beginner-friendly SDK.",
        "Compare simulators and hardware backends for real experiments.",
        "Join a community discussion and bookmark the concepts you want to revisit.",
    ]

    return {
        "featured_learning_paths": featured_learning_paths,
        "articles": article_payloads,
        "tutorials": tutorials,
        "external_references": external_references,
        "beginner_roadmap": beginner_roadmap,
    }


@router.get("/{slug}")
async def get_learn_article(slug: str, db: AsyncSession = Depends(get_db)) -> Any:
    result = await db.execute(select(KnowledgeArticle).filter(KnowledgeArticle.slug == slug))
    article = result.scalars().first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")

    article.view_count += 1
    await db.commit()
    await db.refresh(article)
    return KnowledgeArticleOut.model_validate(article).model_dump()
