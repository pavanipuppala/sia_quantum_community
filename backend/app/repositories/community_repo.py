from typing import List, Optional
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.community import Community
from app.schemas.community import CommunityCreate


class CommunityRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def get_all(self, q: Optional[str] = None, category: Optional[str] = None, difficulty: Optional[str] = None) -> List[Community]:
        stmt = select(Community).order_by(Community.created_at.desc())

        if q:
            like_q = f"%{q}%"
            stmt = stmt.where(
                (Community.name.ilike(like_q)) |
                (Community.description.ilike(like_q)) |
                (Community.category.ilike(like_q))
            )

        if category and category != "All":
            stmt = stmt.where(Community.category.ilike(category))

        if difficulty and difficulty != "All":
            stmt = stmt.where(Community.difficulty.ilike(difficulty))

        result = await self.session.execute(stmt)
        return list(result.scalars().all())

    async def get_by_slug(self, slug: str) -> Optional[Community]:
        result = await self.session.execute(select(Community).where(Community.slug == slug))
        return result.scalar_one_or_none()

    async def create(self, community_in: CommunityCreate) -> Community:
        community = Community(**community_in.model_dump())
        self.session.add(community)
        await self.session.commit()
        await self.session.refresh(community)
        return community

    async def count(self) -> int:
        result = await self.session.execute(select(func.count(Community.id)))
        return int(result.scalar_one() or 0)
