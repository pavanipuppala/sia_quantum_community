from sqlalchemy import Column, String, Text, ForeignKey, DateTime
from datetime import datetime
from app.database.base_class import Base

class Comment(Base):
    __tablename__ = "comments"

    id = Column(String, primary_key=True, index=True)
    content = Column(Text, nullable=False)
    author_id = Column(String, ForeignKey("users.id"), nullable=False)
    
    # Generic relation to either a Question or an Answer
    parent_type = Column(String, nullable=False) # 'question' or 'answer'
    parent_id = Column(String, nullable=False) 
    
    created_at = Column(DateTime, default=datetime.utcnow)
