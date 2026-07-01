from sqlalchemy import Column, String, Integer, ForeignKey, UniqueConstraint
from app.database.base_class import Base

class Vote(Base):
    __tablename__ = "votes"

    id = Column(String, primary_key=True, index=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    
    parent_type = Column(String, nullable=False) # 'question' or 'answer'
    parent_id = Column(String, nullable=False) 
    
    value = Column(Integer, nullable=False) # 1 for upvote, -1 for downvote

    __table_args__ = (
        UniqueConstraint('user_id', 'parent_type', 'parent_id', name='uq_user_vote'),
    )
