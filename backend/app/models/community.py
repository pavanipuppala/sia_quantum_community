import uuid
from sqlalchemy import Column, String, Text, Integer, Boolean, DateTime, JSON
from sqlalchemy.sql import func
from app.database.base_class import Base


class Community(Base):
    __tablename__ = "communities"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()), index=True)
    name = Column(String(255), nullable=False, unique=True, index=True)
    slug = Column(String(255), nullable=False, unique=True, index=True)
    description = Column(Text, nullable=False)
    category = Column(String(100), nullable=False, index=True)
    icon = Column(String(50), nullable=True, default="🌐")
    banner = Column(String(500), nullable=True)

    member_count = Column(Integer, default=0, nullable=False)
    question_count = Column(Integer, default=0, nullable=False)
    discussion_count = Column(Integer, default=0, nullable=False)
    resource_count = Column(Integer, default=0, nullable=False)

    difficulty = Column(String(50), default="Intermediate", nullable=False)
    is_trending = Column(Boolean, default=False, nullable=False)

    moderators = Column(JSON, default=list, nullable=False)
    recent_questions = Column(JSON, default=list, nullable=False)
    recent_discussions = Column(JSON, default=list, nullable=False)
    resources = Column(JSON, default=list, nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), onupdate=func.now(), nullable=True)
