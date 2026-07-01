from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional

class NotificationBase(BaseModel):
    type: str
    title: str
    message: str
    link: Optional[str] = None
    is_read: bool = False

class NotificationOut(NotificationBase):
    id: str
    user_id: str
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

class NotificationCreate(NotificationBase):
    user_id: str
