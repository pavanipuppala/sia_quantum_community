from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List, Any
import uuid

from app.database.session import get_db
from app.models.notification import Notification
from app.schemas.notification import NotificationCreate, NotificationOut

router = APIRouter()

@router.get("/{user_id}", response_model=List[NotificationOut])
async def get_user_notifications(user_id: str, db: AsyncSession = Depends(get_db)) -> Any:
    result = await db.execute(
        select(Notification).filter(Notification.user_id == user_id).order_by(Notification.created_at.desc())
    )
    return result.scalars().all()

@router.post("/", response_model=NotificationOut)
async def create_notification(notif_in: NotificationCreate, db: AsyncSession = Depends(get_db)) -> Any:
    db_obj = Notification(
        id=str(uuid.uuid4()),
        **notif_in.dict()
    )
    db.add(db_obj)
    await db.commit()
    await db.refresh(db_obj)
    return db_obj

@router.put("/{id}/read")
async def mark_as_read(id: str, db: AsyncSession = Depends(get_db)) -> Any:
    result = await db.execute(select(Notification).filter(Notification.id == id))
    notif = result.scalars().first()
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found")
    
    notif.is_read = True
    await db.commit()
    return {"status": "success"}

@router.delete("/{id}")
async def delete_notification(id: str, db: AsyncSession = Depends(get_db)) -> Any:
    result = await db.execute(select(Notification).filter(Notification.id == id))
    notif = result.scalars().first()
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found")
    
    await db.delete(notif)
    await db.commit()
    return {"status": "success"}
