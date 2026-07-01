from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional

class CommentBase(BaseModel):
    content: str
    parent_type: str
    parent_id: str

class CommentCreate(CommentBase):
    pass

class CommentRead(CommentBase):
    id: str
    author_id: str
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

class CommentUpdate(BaseModel):
    content: Optional[str] = None
