import uuid
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import or_
from typing import Optional, List

from app.models.board import DiscussionBoard
from app.schemas.board import BoardCreate, BoardUpdate


class BoardRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def get_all(
        self,
        q: Optional[str] = None,
        category: Optional[str] = None,
        difficulty: Optional[str] = None,
        skip: int = 0,
        limit: int = 100,
    ) -> List[DiscussionBoard]:
        stmt = select(DiscussionBoard).where(DiscussionBoard.is_active == True)

        if q:
            stmt = stmt.where(
                or_(
                    DiscussionBoard.name.ilike(f"%{q}%"),
                    DiscussionBoard.description.ilike(f"%{q}%"),
                )
            )
        if category:
            stmt = stmt.where(DiscussionBoard.category.ilike(category))
        if difficulty:
            stmt = stmt.where(DiscussionBoard.difficulty.ilike(difficulty))

        stmt = stmt.order_by(DiscussionBoard.created_at.desc()).offset(skip).limit(limit)
        result = await self.session.execute(stmt)
        return result.scalars().all()

    async def get_by_id(self, board_id: str) -> Optional[DiscussionBoard]:
        result = await self.session.execute(
            select(DiscussionBoard).where(
                DiscussionBoard.id == board_id,
                DiscussionBoard.is_active == True,
            )
        )
        return result.scalars().first()

    async def get_by_name(self, name: str) -> Optional[DiscussionBoard]:
        result = await self.session.execute(
            select(DiscussionBoard).where(DiscussionBoard.name == name)
        )
        return result.scalars().first()

    async def create(self, board_in: BoardCreate, creator_id: str) -> DiscussionBoard:
        board = DiscussionBoard(
            id=str(uuid.uuid4()),
            name=board_in.name,
            description=board_in.description,
            category=board_in.category,
            difficulty=board_in.difficulty,
            creator_id=creator_id,
        )
        self.session.add(board)
        await self.session.commit()
        await self.session.refresh(board)
        return board

    async def update(self, board: DiscussionBoard, board_in: BoardUpdate) -> DiscussionBoard:
        update_data = board_in.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(board, field, value)
        self.session.add(board)
        await self.session.commit()
        await self.session.refresh(board)
        return board

    async def delete(self, board: DiscussionBoard) -> DiscussionBoard:
        """Soft delete — sets is_active = False."""
        board.is_active = False
        self.session.add(board)
        await self.session.commit()
        return board
