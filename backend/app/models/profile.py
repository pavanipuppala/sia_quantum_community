from sqlalchemy import Column, String, Text, Integer, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from app.database.base_class import Base

class Profile(Base):
    __tablename__ = "profiles"

    id = Column(String, primary_key=True, index=True)
    user_id = Column(String, ForeignKey("users.id"), unique=True, nullable=False)
    
    avatar_url = Column(String, nullable=True)
    cover_image_url = Column(String, nullable=True)
    bio = Column(Text, nullable=True)
    institution = Column(String, nullable=True)
    location = Column(String, nullable=True)
    website = Column(String, nullable=True)
    skills = Column(String, nullable=True) # Comma separated
    interests = Column(String, nullable=True) # Comma separated
    followers_count = Column(Integer, default=0)
    following_count = Column(Integer, default=0)
    
    learning_rank = Column(String, default="Novice")
    learning_points = Column(Integer, default=0)
    
    # Pre-calculated counters
    questions_asked = Column(Integer, default=0)
    answers_given = Column(Integer, default=0)
    verified_answers = Column(Integer, default=0)
    
    is_private = Column(Boolean, default=False)
