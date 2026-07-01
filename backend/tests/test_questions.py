import pytest
import uuid
from httpx import AsyncClient, ASGITransport
from sqlalchemy import delete
from app.main import app
from app.database.session import AsyncSessionLocal
from app.models.question import Question
from app.models.bookmark import Bookmark
from app.models.tag import Tag

@pytest.mark.anyio
async def test_questions_module_flow():
    # Clean tables to ensure clean state
    async with AsyncSessionLocal() as db:
        await db.execute(delete(Bookmark))
        await db.execute(delete(Question))
        await db.execute(delete(Tag))
        await db.commit()
        
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Register and login to get auth token
        unique_id = str(uuid.uuid4())[:8]
        username = f"q_tester_{unique_id}"
        email = f"q_tester_{unique_id}@example.com"
        password = "Password123!"
        
        reg_res = await client.post("/api/v1/auth/register", json={
            "email": email,
            "username": username,
            "full_name": f"Question Tester {unique_id}",
            "password": password
        })
        assert reg_res.status_code == 200
        
        login_res = await client.post("/api/v1/auth/login", data={
            "username": email,
            "password": password
        })
        assert login_res.status_code == 200
        token = login_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        
        # 2. Create a new question and check slug generation
        q_title = "How does Grover's search algorithm operate?"
        q_payload = {
            "title": q_title,
            "content": "Can someone explain the query steps of Grover's search algorithm and amplitude amplification?",
            "category": "Algorithms",
            "difficulty": "intermediate",
            "tags": "grover,search,algorithms",
            "status": "published"
        }
        create_res = await client.post("/api/v1/questions", json=q_payload, headers=headers)
        assert create_res.status_code == 200
        q_data = create_res.json()
        assert q_data["title"] == q_title
        assert q_data["slug"] == "how-does-grovers-search-algorithm-operate"
        q_id = q_data["id"]
        q_slug = q_data["slug"]
        
        # 3. Create a duplicate title question and verify unique slug suffixing
        dup_res = await client.post("/api/v1/questions", json=q_payload, headers=headers)
        assert dup_res.status_code == 200
        assert dup_res.json()["slug"] == "how-does-grovers-search-algorithm-operate-1"
        
        # 4. Fetch detail by ID or Slug
        get_id_res = await client.get(f"/api/v1/questions/{q_id}")
        assert get_id_res.status_code == 200
        assert get_id_res.json()["slug"] == q_slug
        
        get_slug_res = await client.get(f"/api/v1/questions/{q_slug}")
        assert get_slug_res.status_code == 200
        assert get_slug_res.json()["id"] == q_id
        
        # 5. Verify view count session increment (by default not incremented, incremented only if increment_view=true)
        views_before = get_slug_res.json()["view_count"]
        inc_res = await client.get(f"/api/v1/questions/{q_slug}?increment_view=true")
        assert inc_res.status_code == 200
        assert inc_res.json()["view_count"] == views_before + 1
        
        # 6. Test Bookmarking (POST/DELETE)
        # Verify initial bookmark state
        assert get_slug_res.json()["is_bookmarked"] is False
        
        bookmark_res = await client.post(f"/api/v1/questions/{q_id}/bookmark", headers=headers)
        assert bookmark_res.status_code == 200
        assert bookmark_res.json()["is_bookmarked"] is True
        
        # Query details again to confirm bookmarked status is resolved
        check_bk_res = await client.get(f"/api/v1/questions/{q_slug}", headers=headers)
        assert check_bk_res.json()["is_bookmarked"] is True
        
        unbookmark_res = await client.delete(f"/api/v1/questions/{q_id}/bookmark", headers=headers)
        assert unbookmark_res.status_code == 200
        assert unbookmark_res.json()["is_bookmarked"] is False
        
        # 7. Test search, pagination, and sorting
        search_res = await client.get("/api/v1/questions?q=grover")
        assert search_res.status_code == 200
        assert len(search_res.json()["items"]) >= 2
        
        filter_res = await client.get("/api/v1/questions?category=Algorithms&difficulty=intermediate")
        assert filter_res.status_code == 200
        assert len(filter_res.json()["items"]) >= 2
        
        tags_res = await client.get("/api/v1/questions?tags=search")
        assert tags_res.status_code == 200
        assert len(tags_res.json()["items"]) >= 2
        
        sort_res = await client.get("/api/v1/questions?sort=votes")
        assert sort_res.status_code == 200
        
        # 8. Test Related Questions
        rel_res = await client.get(f"/api/v1/questions/{q_id}/related")
        assert rel_res.status_code == 200
        
        # 9. Test Permissions and Soft Delete
        del_res = await client.delete(f"/api/v1/questions/{q_id}", headers=headers)
        assert del_res.status_code == 200
        
        # Confirm soft-deleted question is hidden from listing
        list_res = await client.get("/api/v1/questions")
        all_ids = [item["id"] for item in list_res.json()["items"]]
        assert q_id not in all_ids
        
        # Confirm soft-deleted question returns 404 on direct fetch
        fetch_del_res = await client.get(f"/api/v1/questions/{q_id}")
        assert fetch_del_res.status_code == 404
