from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List, Any
import uuid

from app.database.session import get_db
from app.models.resource import Resource
from app.schemas.resource import ResourceCreate, ResourceOut

router = APIRouter()

@router.get("/", response_model=List[ResourceOut])
async def get_resources(db: AsyncSession = Depends(get_db)) -> Any:
    result = await db.execute(select(Resource).order_by(Resource.created_at.desc()))
    return result.scalars().all()

@router.post("/", response_model=ResourceOut)
async def create_resource(resource_in: ResourceCreate, uploaded_by: str, db: AsyncSession = Depends(get_db)) -> Any:
    db_obj = Resource(
        id=str(uuid.uuid4()),
        uploaded_by=uploaded_by,
        **resource_in.dict()
    )
    db.add(db_obj)
    await db.commit()
    await db.refresh(db_obj)
    return db_obj
