from sqlalchemy import Column, String, ForeignKey, Boolean, DateTime
from datetime import datetime
from app.database.base_class import Base

class Notification(Base):
    __tablename__ = "notifications"

    id = Column(String, primary_key=True, index=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=False, index=True)
    
    type = Column(String, nullable=False) # e.g., 'new_answer', 'mention', 'accepted_answer', 'instructor_verified'
    title = Column(String, nullable=False)
    message = Column(String, nullable=False)
    link = Column(String, nullable=True) # URL or path to the resource
    
    is_read = Column(Boolean, default=False)
    
    created_at = Column(DateTime, default=datetime.utcnow)
