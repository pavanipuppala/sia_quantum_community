import asyncio
from sqlalchemy.future import select
from sqlalchemy import func
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from app.models.user import User
from app.models.question import Question
from app.models.answer import Answer
from app.models.comment import Comment
from app.models.vote import Vote
from app.models.tag import Tag
from app.models.bookmark import Bookmark

# Connect to the local SQLite DB
sqlite_engine = create_async_engine("sqlite+aiosqlite:///./quantum_community.db", echo=False)
SqliteSessionLocal = async_sessionmaker(bind=sqlite_engine, class_=AsyncSession, expire_on_commit=False)

async def check_db():
    async with SqliteSessionLocal() as session:
        try:
            users = (await session.execute(select(func.count(User.id)))).scalar()
            questions = (await session.execute(select(func.count(Question.id)))).scalar()
            answers = (await session.execute(select(func.count(Answer.id)))).scalar()
            comments = (await session.execute(select(func.count(Comment.id)))).scalar()
            votes = (await session.execute(select(func.count(Vote.id)))).scalar()
            bookmarks = (await session.execute(select(func.count(Bookmark.id)))).scalar()
            tags = (await session.execute(select(func.count(Tag.id)))).scalar()
            
            print(f"SQLite DB contains:")
            print(f"Users: {users}")
            print(f"Questions: {questions}")
            print(f"Answers: {answers}")
            print(f"Comments: {comments}")
            print(f"Votes: {votes}")
            print(f"Bookmarks: {bookmarks}")
            print(f"Tags: {tags}")
        except Exception as e:
            print(f"Error querying SQLite DB: {e}")

if __name__ == "__main__":
    asyncio.run(check_db())
