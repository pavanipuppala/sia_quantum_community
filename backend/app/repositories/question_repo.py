import uuid

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.question import Question
from app.schemas.question import QuestionCreate, QuestionUpdate


class QuestionRepository:

    @staticmethod
    async def create(
        db: AsyncSession,
        data: QuestionCreate,
        author_id: str,
    ) -> Question:

        question = Question(
            id=str(uuid.uuid4()),
            title=data.title,
            content=data.content,
            board_id=data.board_id,
            tags=data.tags,
            category=data.category,
            difficulty=data.difficulty,
            status=data.status,
            author_id=author_id,
        )

        db.add(question)
        await db.commit()
        await db.refresh(question)

        return question

    @staticmethod
    async def get_all(db: AsyncSession):

        result = await db.execute(
            select(Question).order_by(Question.created_at.desc())
        )

        return result.scalars().all()

    @staticmethod
    async def get_by_id(db: AsyncSession, question_id: str):

        result = await db.execute(
            select(Question).where(Question.id == question_id)
        )

        return result.scalar_one_or_none()

    @staticmethod
    async def update(
        db: AsyncSession,
        question: Question,
        data: QuestionUpdate,
    ):

        update_data = data.model_dump(exclude_unset=True)

        for key, value in update_data.items():
            setattr(question, key, value)

        await db.commit()
        await db.refresh(question)

        return question

    @staticmethod
    async def delete(
        db: AsyncSession,
        question: Question,
    ):

        await db.delete(question)
        await db.commit()