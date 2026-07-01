import uuid
import pytest
from httpx import AsyncClient, ASGITransport

from app.main import app


@pytest.mark.anyio
async def test_profile_details_endpoint_returns_profile_sections():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        unique_id = str(uuid.uuid4())[:8]
        username = f"profile_user_{unique_id}"
        email = f"profile_user_{unique_id}@example.com"
        password = "Password123!"

        register_response = await client.post(
            "/api/v1/auth/register",
            json={
                "email": email,
                "username": username,
                "full_name": f"Profile User {unique_id}",
                "password": password,
            },
        )
        assert register_response.status_code == 200
        user_data = register_response.json()

        login_response = await client.post(
            "/api/v1/auth/login",
            data={"username": email, "password": password},
        )
        assert login_response.status_code == 200
        token = login_response.json()["access_token"]

        headers = {"Authorization": f"Bearer {token}"}
        response = await client.get(f"/api/v1/profiles/{user_data['id']}/details", headers=headers)
        assert response.status_code == 200

        payload = response.json()
        assert "profile" in payload
        assert "stats" in payload
        assert "questions" in payload
        assert "answers" in payload
        assert "bookmarks" in payload
        assert "activity" in payload
        assert payload["profile"]["username"] == username
