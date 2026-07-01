from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime


class BoardBase(BaseModel):
    name: str
    description: str
    category: str
    difficulty: str


class BoardCreate(BoardBase):
    """Schema for creating a new board — id is auto-generated server-side."""
    pass


class BoardUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    difficulty: Optional[str] = None
    is_active: Optional[bool] = None


class BoardRead(BoardBase):
    id: str
    member_count: int
    discussion_count: int
    is_active: bool
    creator_id: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)
