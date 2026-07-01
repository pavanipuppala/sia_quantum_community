import pytest
import uuid
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.core.security import create_password_reset_token
from app.database.session import AsyncSessionLocal
from app.repositories.user_repo import UserRepository

@pytest.mark.anyio
async def test_full_auth_and_profile_flow():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Register a new user with a unique username and email
        unique_id = str(uuid.uuid4())[:8]
        username = f"testuser_{unique_id}"
        email = f"testuser_{unique_id}@example.com"
        password = "Password123!"
        
        register_data = {
            "email": email,
            "username": username,
            "full_name": f"Test User {unique_id}",
            "password": password
        }
        
        response = await client.post("/api/v1/auth/register", json=register_data)
        assert response.status_code == 200
        user_data = response.json()
        assert user_data["username"] == username
        assert user_data["email"] == email
        user_id = user_data["id"]
        
        # 2. Login with credentials (email)
        login_data = {
            "username": email,
            "password": password
        }
        response = await client.post("/api/v1/auth/login", data=login_data)
        assert response.status_code == 200
        token_data = response.json()
        assert "access_token" in token_data
        access_token = token_data["access_token"]
        
        # 3. Get current user /me
        headers = {"Authorization": f"Bearer {access_token}"}
        response = await client.get("/api/v1/auth/me", headers=headers)
        assert response.status_code == 200
        me_data = response.json()
        assert me_data["username"] == username
        assert me_data["email"] == email
        
        # 4. Profile checking (Phase 1 profile endpoint)
        response = await client.get(f"/api/v1/profiles/{user_id}", headers=headers)
        if response.status_code == 404:
            # Create profile
            profile_in = {
                "bio": "Quantum mechanics enthusiast",
                "institution": "Max Planck Institute",
                "skills": "Python, Physics",
                "interests": "Quantum Computing",
                "is_private": False
            }
            create_response = await client.post(f"/api/v1/profiles/?user_id={user_id}", json=profile_in, headers=headers)
            assert create_response.status_code == 200
            profile_data = create_response.json()
            assert profile_data["institution"] == "Max Planck Institute"
            assert profile_data["username"] == username
        else:
            assert response.status_code == 200
            profile_data = response.json()
            assert profile_data["username"] == username

        # 5. Forgot Password
        from unittest.mock import patch
        
        # Test 5a: Production flow (with SMTP_HOST configured)
        with patch("app.api.endpoints.auth.settings.SMTP_HOST", "smtp.mock.com"):
            with patch("app.api.endpoints.auth.send_password_reset_email") as mock_send:
                response = await client.post("/api/v1/auth/forgot-password", json={"email": email})
                assert response.status_code == 200
                assert response.json()["detail"] == "Password reset email has been sent successfully."
                mock_send.assert_called_once()
                
        # Test 5b: Development flow (without SMTP_HOST)
        with patch("app.api.endpoints.auth.settings.SMTP_HOST", None):
            response = await client.post("/api/v1/auth/forgot-password", json={"email": email})
            assert response.status_code == 200
            assert response.json()["detail"] == "Password reset link has been generated and logged locally (Development Mode)."
        
        # Get the user's hashed password from DB
        async with AsyncSessionLocal() as db:
            repo = UserRepository(db)
            db_user = await repo.get_by_email(email)
            hashed_password = db_user.hashed_password
        
        reset_token = create_password_reset_token(email, hashed_password)
        
        # 6. Reset Password
        new_password = "NewPassword123!"
        reset_data = {
            "email": email,
            "token": reset_token,
            "password": new_password
        }
        response = await client.post("/api/v1/auth/reset-password", json=reset_data)
        assert response.status_code == 200
        assert response.json()["detail"] == "Password has been reset successfully."
        
        # 7. Login with new password
        login_data_new = {
            "username": email,
            "password": new_password
        }
        response = await client.post("/api/v1/auth/login", data=login_data_new)
        assert response.status_code == 200
        token_data_new = response.json()
        assert "access_token" in token_data_new
