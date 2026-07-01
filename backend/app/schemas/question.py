from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional, List

class QuestionBase(BaseModel):
    title: str
    content: str
    board_id: Optional[str] = None
    tags: Optional[str] = None # Comma-separated on input
    category: Optional[str] = None
    difficulty: Optional[str] = None
    status: str = 'published'

class QuestionCreate(QuestionBase):
    pass

class LastActivity(BaseModel):
    type: str  # "question" | "answer" | "comment"
    username: str
    created_at: str

class QuestionRead(BaseModel):
    id: str
    title: str
    content: str
    board_id: Optional[str] = None
    category: Optional[str] = None
    difficulty: Optional[str] = None
    status: str
    author_id: str
    view_count: int
    vote_count: int
    created_at: datetime
    updated_at: datetime
    
    slug: Optional[str] = None
    tags: List[str] = []
    author_username: Optional[str] = None
    answer_count: int = 0
    is_bookmarked: bool = False
    last_activity: Optional[LastActivity] = None

    model_config = ConfigDict(from_attributes=True)

class QuestionsListResponse(BaseModel):
    items: List[QuestionRead]
    total: int

class QuestionUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    tags: Optional[str] = None # Comma-separated on input
    category: Optional[str] = None
    difficulty: Optional[str] = None
    status: Optional[str] = None
