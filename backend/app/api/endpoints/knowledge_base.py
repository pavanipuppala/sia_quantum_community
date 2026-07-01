from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List, Any
import uuid

from app.database.session import get_db
from app.models.knowledge_article import KnowledgeArticle
from app.schemas.knowledge_article import KnowledgeArticleCreate, KnowledgeArticleUpdate, KnowledgeArticleOut

router = APIRouter()

@router.get("/", response_model=List[KnowledgeArticleOut])
async def get_articles(db: AsyncSession = Depends(get_db)) -> Any:
    result = await db.execute(select(KnowledgeArticle))
    return result.scalars().all()

@router.get("/{slug}", response_model=KnowledgeArticleOut)
async def get_article_by_slug(slug: str, db: AsyncSession = Depends(get_db)) -> Any:
    result = await db.execute(select(KnowledgeArticle).filter(KnowledgeArticle.slug == slug))
    article = result.scalars().first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    # Increment view count
    article.view_count += 1
    await db.commit()
    await db.refresh(article)
    return article

@router.post("/", response_model=KnowledgeArticleOut)
async def create_article(article_in: KnowledgeArticleCreate, author_id: str, db: AsyncSession = Depends(get_db)) -> Any:
    # MVP: explicitly passing author_id. In prod, extract from token.
    db_obj = KnowledgeArticle(
        id=str(uuid.uuid4()),
        author_id=author_id,
        **article_in.dict()
    )
    db.add(db_obj)
    await db.commit()
    await db.refresh(db_obj)
    return db_obj

@router.put("/{id}", response_model=KnowledgeArticleOut)
async def update_article(id: str, article_in: KnowledgeArticleUpdate, db: AsyncSession = Depends(get_db)) -> Any:
    result = await db.execute(select(KnowledgeArticle).filter(KnowledgeArticle.id == id))
    article = result.scalars().first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    
    update_data = article_in.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(article, field, value)
        
    await db.commit()
    await db.refresh(article)
    return article

@router.delete("/{id}")
async def delete_article(id: str, db: AsyncSession = Depends(get_db)) -> Any:
    result = await db.execute(select(KnowledgeArticle).filter(KnowledgeArticle.id == id))
    article = result.scalars().first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    await db.delete(article)
    await db.commit()
    return {"status": "success"}
