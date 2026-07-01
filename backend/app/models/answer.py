from sqlalchemy import Column, String, Text, Integer, ForeignKey, Boolean, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database.base_class import Base

class Answer(Base):
    __tablename__ = "answers"

    id = Column(String, primary_key=True, index=True)
    content = Column(Text, nullable=False) # Markdown
    author_id = Column(String, ForeignKey("users.id"), nullable=False)
    question_id = Column(String, ForeignKey("questions.id"), nullable=False)
    
    is_accepted = Column(Boolean, default=False)
    is_instructor_verified = Column(Boolean, default=False)
    is_official = Column(Boolean, default=False)
    
    vote_count = Column(Integer, default=0)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
