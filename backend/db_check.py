import asyncio
from sqlalchemy.future import select
from sqlalchemy import func
from app.database.session import AsyncSessionLocal
from app.models.user import User
from app.models.question import Question
from app.models.answer import Answer
from app.models.comment import Comment
from app.models.vote import Vote
from app.models.tag import Tag
from app.models.bookmark import Bookmark

async def check_db():
    async with AsyncSessionLocal() as session:
        # Users count
        users = (await session.execute(select(func.count(User.id)))).scalar()
        # Questions count
        questions = (await session.execute(select(func.count(Question.id)))).scalar()
        # Answers count
        answers = (await session.execute(select(func.count(Answer.id)))).scalar()
        # Comments count
        comments = (await session.execute(select(func.count(Comment.id)))).scalar()
        # Votes count
        votes = (await session.execute(select(func.count(Vote.id)))).scalar()
        # Bookmarks count
        bookmarks = (await session.execute(select(func.count(Bookmark.id)))).scalar()
        # Tags count
        tags = (await session.execute(select(func.count(Tag.id)))).scalar()
        
        print(f"Users: {users}")
        print(f"Questions: {questions}")
        print(f"Answers: {answers}")
        print(f"Comments: {comments}")
        print(f"Votes: {votes}")
        print(f"Bookmarks: {bookmarks}")
        print(f"Tags: {tags}")

if __name__ == "__main__":
    asyncio.run(check_db())
