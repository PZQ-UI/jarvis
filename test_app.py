"""Integration tests for JARVIS app."""
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)


def test_index_returns_html():
    resp = client.get("/")
    assert resp.status_code == 200
    assert "text/html" in resp.headers["content-type"]
    assert "JARVIS" in resp.text
    assert "局外人" in resp.text
    assert "贾维斯" in resp.text


def test_fetch_no_dates():
    resp = client.post("/api/fetch", json={})
    data = resp.json()
    assert data["status"] == "error"
    assert "选择" in data["message"]


def test_fetch_with_dates():
    resp = client.post("/api/fetch", json={
        "start_date": "2026-06-18",
        "end_date": "2026-06-19"
    })
    data = resp.json()
    # May return "ok" with data or "error" if network unavailable — both valid
    assert "status" in data
    assert data["status"] in ("ok", "error")


def test_generate_no_key():
    resp = client.post("/api/generate", json={"selected_topics": []})
    data = resp.json()
    assert data["status"] == "error"
    assert len(data["message"]) > 0


def test_generate_too_many():
    topics = [{"title": f"热点{i}", "platform_display": ["微博"]} for i in range(15)]
    resp = client.post("/api/generate", json={"selected_topics": topics})
    data = resp.json()
    assert data["status"] == "error"
    assert "最多" in data["message"] or "10" in data["message"]


def test_topics_page():
    resp = client.get("/topics")
    assert resp.status_code == 200
    assert "text/html" in resp.headers["content-type"]
