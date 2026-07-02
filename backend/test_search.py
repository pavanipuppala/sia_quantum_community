import asyncio
import sys
import os

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database.session import AsyncSessionLocal, engine
from app.database.base_class import Base
from app.models.question import Question
from app.models.tag import Tag, question_tags
from app.models.user import User
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from app.api.endpoints.questions import get_questions
import uuid

async def run_test():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        
    async with AsyncSessionLocal() as db:
        # Create user
        user = User(id="user1", username="testuser", email="test@test.com", hashed_password="pw", role="user")
        db.add(user)
        
        # Create questions
        questions = [
            ("Quantum Computing Basics", "An introduction to quantum gates.", ["quantum", "physics"]),
            ("Error Correction", "How to fix quantum errors.", ["error correction"]),
            ("Superposition explained", "What is it?", ["superposition"]),
            ("Quantam physics for beginners", "Typo in title.", ["physics"]),
            ("Just a regular post", "Nothing to do with quentam or anything.", []),
            ("Qiskit tutorial", "IBM quantum.", ["qiskit"]),
            ("QUANTUM supremacy", "Google quantum.", []),
        ]
        
        tags = {}
        for title, content, t_names in questions:
            q = Question(id=str(uuid.uuid4()), title=title, content=content, author_id=user.id, status="published", is_deleted=False)
            db.add(q)
            for t in t_names:
                if t not in tags:
                    tag = Tag(id=str(uuid.uuid4()), name=t)
                    db.add(tag)
                    tags[t] = tag
                q.tag_relations.append(tags[t])
        
        await db.commit()
        
        # Test exact match
        print("--- SEARCH: quantum ---")
        res = await get_questions(db=db, q="quantum")
        for i, q in enumerate(res["items"]):
            print(f"{i+1}. {q.title} (Tags: {q.tags})")

        print("\n--- SEARCH: quantam ---")
        res = await get_questions(db=db, q="quantam")
        for i, q in enumerate(res["items"]):
            print(f"{i+1}. {q.title} (Tags: {q.tags})")

asyncio.run(run_test())
