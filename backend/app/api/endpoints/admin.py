from fastapi import APIRouter, Depends, HTTPException
from typing import List
from pydantic import BaseModel
from app.api.dependencies import get_current_active_superuser

router = APIRouter(dependencies=[Depends(get_current_active_superuser)])

# Mock models for now
class AnalyticsResponse(BaseModel):
    total_users: int
    active_discussions: int
    reported_spam: int

class UserResponse(BaseModel):
    id: str
    username: str
    role: str

@router.get("/analytics", response_model=AnalyticsResponse)
async def get_admin_analytics():
    return AnalyticsResponse(
        total_users=1250,
        active_discussions=342,
        reported_spam=12
    )

@router.get("/users", response_model=List[UserResponse])
async def get_users():
    return [
        UserResponse(id="user_1", username="admin_john", role="admin"),
        UserResponse(id="user_2", username="student_jane", role="student"),
    ]

@router.put("/users/{user_id}/role")
async def update_user_role(user_id: str, role: str):
    return {"message": "Role updated successfully"}

@router.get("/reports")
async def get_reports():
    return [
        {"id": "rep_1", "type": "spam", "status": "pending", "target_id": "q_123", "target_type": "question", "reported_by": "user_2"},
        {"id": "rep_2", "type": "harassment", "status": "pending", "target_id": "user_456", "target_type": "user", "reported_by": "user_1"}
    ]

@router.put("/reports/{report_id}/resolve")
async def resolve_report(report_id: str, action: str):
    # Action can be "dismiss" or "ban" or "remove_content"
    return {"message": f"Report {report_id} resolved with action: {action}"}
