from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.session import get_db
from app.repositories.community_repo import CommunityRepository
from app.schemas.community import CommunityCreate, CommunityRead

router = APIRouter()


@router.get("", response_model=List[CommunityRead])
async def get_communities(
    q: Optional[str] = Query(None, description="Search communities by name or description"),
    category: Optional[str] = Query(None, description="Filter by category"),
    difficulty: Optional[str] = Query(None, description="Filter by difficulty"),
    db: AsyncSession = Depends(get_db),
):
    repo = CommunityRepository(db)
    communities = await repo.get_all(q=q, category=category, difficulty=difficulty)
    return communities


@router.get("/{slug}", response_model=CommunityRead)
async def get_community(slug: str, db: AsyncSession = Depends(get_db)):
    repo = CommunityRepository(db)
    community = await repo.get_by_slug(slug)
    if not community:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Community not found")
    return community


@router.post("", response_model=CommunityRead, status_code=status.HTTP_201_CREATED)
async def create_community(community_in: CommunityCreate, db: AsyncSession = Depends(get_db)):
    repo = CommunityRepository(db)
    community = await repo.create(community_in)
    return community
