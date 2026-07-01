import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_admin_analytics_requires_auth():
    response = client.get("/api/v1/admin/analytics")
    # Should be 401 because no token provided
    assert response.status_code == 401

def test_instructor_analytics_requires_auth():
    response = client.get("/api/v1/instructor/analytics")
    assert response.status_code == 401
