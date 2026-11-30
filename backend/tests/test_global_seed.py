# Global seed spots: presence, counts and no duplication after restart
import os
import subprocess
import time
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")
GLOBAL = ["Grand Central Terminal Info Booth", "Times Square NYPD Precinct", "King's Cross St Pancras Station",
          "St Thomas' Hospital A&E", "Cubbon Park Police Station", "MG Road Metro Station"]
NAGPUR = ["GCOEN Main Gate Security Post", "Khapri Metro Station", "MIHAN Community Help Center",
          "Airport South Metro Safe Zone", "Sitabuldi Inter-Change Helpdesk", "VNIT Main Gate"]


def _names():
    r = requests.get(f"{BASE_URL}/api/spots", timeout=20)
    assert r.status_code == 200
    return [s["name"] for s in r.json()], r.json()


def test_twelve_spots_with_globals():
    names, data = _names()
    for n in GLOBAL + NAGPUR:
        assert names.count(n) == 1, n
    seeded = [s for s in data if s["name"] in GLOBAL + NAGPUR]
    assert len(seeded) == 12
    ts = next(s for s in data if s["name"] == "Times Square NYPD Precinct")
    assert ts["category"] == "safe_space" and abs(ts["lat"] - 40.7577) < 1e-4 and ts["verified"] is True
    assert "_id" not in ts


def test_restart_does_not_duplicate():
    before, _ = _names()
    subprocess.run(["sudo", "supervisorctl", "restart", "backend"], check=True, capture_output=True)
    for _ in range(30):
        time.sleep(2)
        try:
            if requests.get(f"{BASE_URL}/api/", timeout=5).status_code == 200:
                break
        except Exception:
            pass
    after, _ = _names()
    assert len(after) == len(before)
    for n in GLOBAL + NAGPUR:
        assert after.count(n) == 1, n
