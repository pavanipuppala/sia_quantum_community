from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional

class AnswerBase(BaseModel):
    content: str
    question_id: str

class AnswerCreate(AnswerBase):
    pass

class AnswerRead(AnswerBase):
    id: str
    author_id: str
    is_accepted: bool
    is_instructor_verified: bool
    vote_count: int
    created_at: datetime
    updated_at: datetime
    author_username: Optional[str] = None
    model_config = ConfigDict(from_attributes=True)

class AnswerUpdate(BaseModel):
    content: Optional[str] = None
    is_accepted: Optional[bool] = None
    is_instructor_verified: Optional[bool] = None
