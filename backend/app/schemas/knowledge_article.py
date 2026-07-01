from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional

class KnowledgeArticleBase(BaseModel):
    title: str
    content: str
    category: Optional[str] = None
    difficulty: Optional[str] = None

class KnowledgeArticleCreate(KnowledgeArticleBase):
    pass

class KnowledgeArticleOut(KnowledgeArticleBase):
    id: str
    slug: str
    author_id: str
    original_discussion_id: Optional[str]
    reading_time_minutes: int
    is_featured: bool
    is_instructor_verified: bool
    view_count: int
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(from_attributes=True)

class KnowledgeArticleUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    category: Optional[str] = None
    difficulty: Optional[str] = None
    is_featured: Optional[bool] = None
    is_instructor_verified: Optional[bool] = None
