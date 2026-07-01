from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional

class ResourceBase(BaseModel):
    title: str
    description: Optional[str] = None
    type: str
    url: str
    category: Optional[str] = None

class ResourceCreate(ResourceBase):
    pass

class ResourceOut(ResourceBase):
    id: str
    uploaded_by: str
    downloads_or_views: int
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)
