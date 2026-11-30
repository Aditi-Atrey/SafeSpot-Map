# SafeSpot Map API regression tests: spots list/create/validation, confirm votes, device votes
import os
import uuid
import pytest
import requests
from pymongo import MongoClient

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")
API = f"{BASE_URL}/api"

_mongo = MongoClient(os.environ.get("MONGO_URL", "mongodb://localhost:27017"))
_db = _mongo[os.environ.get("DB_NAME", "test_database")]

CREATED = []


def dev():
    return f"TEST_dev_{uuid.uuid4().hex[:12]}"


@pytest.fixture(scope="module", autouse=True)
def cleanup():
    yield
    for sid in CREATED:
        _db.spots.delete_one({"id": sid})
        _db.votes.delete_many({"spot_id": sid})


def make_spot(**over):
    body = dict(name="TEST_Spot Alpha", category="safe_space", lat=21.1, lng=79.05, rating=4,
                tags=["CCTV", " CCTV ", "Well-Lit"], description="test desc")
    body.update(over)
    r = requests.post(f"{API}/spots", json=body)
    if r.status_code == 201:
        CREATED.append(r.json()["id"])
    return r


# Seeded spots
class TestSeed:
    def test_seeded_spots(self):
        r = requests.get(f"{API}/spots")
        assert r.status_code == 200
        data = r.json()
        names = {s["name"]: s for s in data}
        expected = {
            "GCOEN Main Gate Security Post": True, "Khapri Metro Station": True,
            "Sitabuldi Inter-Change Helpdesk": True, "VNIT Main Gate": False,
            "Airport South Metro Safe Zone": False, "MIHAN Community Help Center": False,
        }
        for n, v in expected.items():
            assert n in names, n
            assert names[n]["verified"] is v
            assert "_id" not in names[n]

    def test_filters(self):
        r = requests.get(f"{API}/spots", params={"category": "transit"})
        assert r.status_code == 200 and all(s["category"] == "transit" for s in r.json())
        r = requests.get(f"{API}/spots", params={"verified": "true"})
        assert all(s["verified"] for s in r.json())
        assert requests.get(f"{API}/spots", params={"category": "bad"}).status_code == 422

    def test_get_404(self):
        assert requests.get(f"{API}/spots/nonexistent-id").status_code == 404


# Create + validation
class TestCreate:
    def test_create_and_get(self):
        r = make_spot()
        assert r.status_code == 201
        s = r.json()
        assert s["votes"] == 0 and s["verified"] is False and s["rating"] == 4 and s["rating_count"] == 1
        assert s["tags"] == ["CCTV", "Well-Lit"]
        g = requests.get(f"{API}/spots/{s['id']}")
        assert g.status_code == 200 and g.json()["name"] == "TEST_Spot Alpha"
        assert any(x["id"] == s["id"] for x in requests.get(f"{API}/spots").json())

    @pytest.mark.parametrize("over", [
        {"name": "A"}, {"category": "park"}, {"rating": 0}, {"rating": 6}, {"lat": 100}, {"lng": 200},
        {"name": "  "},
    ])
    def test_validation(self, over):
        r = make_spot(**over)
        assert r.status_code == 422, f"{over} -> {r.status_code} {r.text[:200]}"


# Confirm voting
class TestConfirm:
    def test_confirm_flow(self):
        s = make_spot(name="TEST_Confirm", rating=3).json()
        d = dev()
        r = requests.post(f"{API}/spots/{s['id']}/confirm", json={"device_id": d})
        assert r.status_code == 200
        u = r.json()
        assert u["votes"] == 1 and u["rating_count"] == 2 and u["rating"] == 4.0
        r2 = requests.post(f"{API}/spots/{s['id']}/confirm", json={"device_id": d})
        assert r2.status_code == 409
        assert requests.get(f"{API}/spots/{s['id']}").json()["votes"] == 1
        v = requests.get(f"{API}/votes/{d}")
        assert v.status_code == 200 and v.json() == [s["id"]]

    def test_verify_at_20(self):
        s = make_spot(name="TEST_Verify").json()
        last = None
        for i in range(20):
            last = requests.post(f"{API}/spots/{s['id']}/confirm", json={"device_id": dev()}).json()
            if i == 18:
                assert last["verified"] is False and last["votes"] == 19
        assert last["votes"] == 20 and last["verified"] is True

    def test_confirm_errors(self):
        assert requests.post(f"{API}/spots/nope/confirm", json={"device_id": dev()}).status_code == 404
        s = make_spot(name="TEST_Err").json()
        assert requests.post(f"{API}/spots/{s['id']}/confirm", json={"device_id": "short"}).status_code == 422
        assert requests.get(f"{API}/votes/{dev()}").json() == []
