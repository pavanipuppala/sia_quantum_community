import pytest
from httpx import AsyncClient, ASGITransport

from app.main import app


@pytest.mark.parametrize("anyio_backend", ["asyncio"])
@pytest.mark.anyio
async def test_get_communities_list_and_detail():
    transport = ASGITransport(app=app)
    async with app.router.lifespan_context(app):
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            list_response = await client.get("/api/v1/communities")
            assert list_response.status_code == 200

            communities = list_response.json()
            assert isinstance(communities, list)
            assert len(communities) >= 10

            first = communities[0]
            assert first["slug"]
            assert first["name"]
            assert first["category"]
            assert first["member_count"] >= 0

            detail_response = await client.get(f"/api/v1/communities/{first['slug']}")
            assert detail_response.status_code == 200

            detail = detail_response.json()
            assert detail["slug"] == first["slug"]
            assert detail["name"] == first["name"]
