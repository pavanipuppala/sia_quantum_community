import pytest
from httpx import AsyncClient, ASGITransport

from app.main import app


@pytest.mark.parametrize("anyio_backend", ["asyncio"])
@pytest.mark.anyio
async def test_learn_endpoint_returns_grouped_content():
    transport = ASGITransport(app=app)
    async with app.router.lifespan_context(app):
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            response = await client.get("/api/v1/learn")
            assert response.status_code == 200

            payload = response.json()
            assert "featured_learning_paths" in payload
            assert "articles" in payload
            assert "tutorials" in payload
            assert "external_references" in payload
            assert "beginner_roadmap" in payload

            assert len(payload["featured_learning_paths"]) >= 3
            assert len(payload["articles"]) >= 3
            assert len(payload["tutorials"]) >= 2
            assert len(payload["external_references"]) >= 3
            assert len(payload["beginner_roadmap"]) >= 4

            first_article = payload["articles"][0]
            detail_response = await client.get(f"/api/v1/learn/{first_article['slug']}")
            assert detail_response.status_code == 200
            assert detail_response.json()["slug"] == first_article["slug"]
