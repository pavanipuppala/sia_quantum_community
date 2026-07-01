from sqlalchemy import Column, String, Text, Integer, ForeignKey, DateTime
from datetime import datetime
from app.database.base_class import Base

class Resource(Base):
    __tablename__ = "resources"

    id = Column(String, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    
    type = Column(String, nullable=False) # e.g., 'pdf', 'lecture_notes', 'slides', 'paper', 'github_link', 'external_link'
    url = Column(String, nullable=False)
    
    uploaded_by = Column(String, ForeignKey("users.id"), nullable=False)
    
    category = Column(String, index=True, nullable=True)
    
    downloads_or_views = Column(Integer, default=0)
    
    created_at = Column(DateTime, default=datetime.utcnow)
