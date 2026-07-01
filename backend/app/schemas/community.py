from typing import List, Optional
from pydantic import BaseModel, Field
from datetime import datetime


class CommunityBase(BaseModel):
    name: str
    slug: str
    description: str
    category: str
    icon: Optional[str] = "🌐"
    banner: Optional[str] = None
    member_count: int = 0
    question_count: int = 0
    discussion_count: int = 0
    resource_count: int = 0
    difficulty: Optional[str] = "Intermediate"
    is_trending: bool = False
    moderators: List[str] = Field(default_factory=list)
    recent_questions: List[dict] = Field(default_factory=list)
    recent_discussions: List[dict] = Field(default_factory=list)
    resources: List[dict] = Field(default_factory=list)


class CommunityRead(CommunityBase):
    id: str
    created_at: datetime


class CommunityCreate(CommunityBase):
    pass
