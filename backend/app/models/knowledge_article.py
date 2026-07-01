from sqlalchemy import Column, String, Text, Integer, ForeignKey, Boolean, DateTime
from datetime import datetime
from app.database.base_class import Base

class KnowledgeArticle(Base):
    __tablename__ = "knowledge_articles"

    id = Column(String, primary_key=True, index=True)
    slug = Column(String, unique=True, index=True, nullable=False)
    title = Column(String, nullable=False)
    content = Column(Text, nullable=False) # Markdown
    
    author_id = Column(String, ForeignKey("users.id"), nullable=False)
    original_discussion_id = Column(String, ForeignKey("questions.id"), nullable=True) # If promoted from a discussion
    
    category = Column(String, index=True, nullable=True)
    difficulty = Column(String, index=True, nullable=True)
    reading_time_minutes = Column(Integer, default=5)
    
    is_featured = Column(Boolean, default=False)
    is_instructor_verified = Column(Boolean, default=True) # Always true if published by Instructor
    
    view_count = Column(Integer, default=0)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
