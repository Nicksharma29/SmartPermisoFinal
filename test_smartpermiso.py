"""SmartPermiso backend tests: auth, results, tutor."""
import uuid
import pytest
import requests
import os

BASE_URL = os.environ.get('EXPO_PUBLIC_BACKEND_URL', 'https://dgt-master.preview.emergentagent.com').rstrip('/')

# Shared user state across this module
@pytest.fixture(scope="module")
def test_user():
    suffix = uuid.uuid4().hex[:8]
    return {
        "name": "TEST User",
        "email": f"testuser+{suffix}@sp.com",
        "password": "pass123",
    }

@pytest.fixture(scope="module")
def auth_state(test_user):
    """Register once, return token + user."""
    r = requests.post(f"{BASE_URL}/api/auth/register", json=test_user, timeout=20)
    assert r.status_code == 200, f"register failed: {r.status_code} {r.text}"
    data = r.json()
    return {"token": data["token"], "user": data["user"]}


# ── Health ─────────────────────────────────────────────
class TestHealth:
    def test_root(self):
        r = requests.get(f"{BASE_URL}/api/", timeout=10)
        assert r.status_code == 200
        assert r.json().get("ok") is True


# ── Auth ───────────────────────────────────────────────
class TestAuth:
    def test_register_returns_token_and_user(self, auth_state, test_user):
        assert auth_state["token"]
        assert auth_state["user"]["email"] == test_user["email"].lower()
        assert auth_state["user"]["name"] == test_user["name"]
        assert "id" in auth_state["user"]

    def test_register_duplicate_email_400(self, test_user):
        r = requests.post(f"{BASE_URL}/api/auth/register", json=test_user, timeout=15)
        assert r.status_code == 400

    def test_register_weak_password_400(self):
        r = requests.post(f"{BASE_URL}/api/auth/register", json={
            "name": "Weak", "email": f"weak+{uuid.uuid4().hex[:6]}@sp.com", "password": "ab"
        }, timeout=15)
        assert r.status_code == 400

    def test_login_success(self, test_user):
        r = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": test_user["email"], "password": test_user["password"]
        }, timeout=15)
        assert r.status_code == 200
        body = r.json()
        assert body["token"]
        assert body["user"]["email"] == test_user["email"].lower()

    def test_login_wrong_password_401(self, test_user):
        r = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": test_user["email"], "password": "wrong-password"
        }, timeout=15)
        assert r.status_code == 401

    def test_me_with_valid_token(self, auth_state):
        h = {"Authorization": f"Bearer {auth_state['token']}"}
        r = requests.get(f"{BASE_URL}/api/auth/me", headers=h, timeout=15)
        assert r.status_code == 200
        assert r.json()["id"] == auth_state["user"]["id"]

    def test_me_without_token_401(self):
        r = requests.get(f"{BASE_URL}/api/auth/me", timeout=15)
        assert r.status_code == 401

    def test_me_with_invalid_token_401(self):
        h = {"Authorization": "Bearer notavalidjwt"}
        r = requests.get(f"{BASE_URL}/api/auth/me", headers=h, timeout=15)
        assert r.status_code == 401


# ── Exam Results ───────────────────────────────────────
class TestResults:
    def test_save_and_get_result(self, auth_state):
        h = {"Authorization": f"Bearer {auth_state['token']}"}
        payload = {
            "score": 25, "total": 30, "wrong": [3, 7, 15, 22, 28],
            "time_seconds": 1450,
            "category_stats": {"signs": {"correct": 8, "total": 10}}
        }
        r = requests.post(f"{BASE_URL}/api/results", json=payload, headers=h, timeout=15)
        assert r.status_code == 200, r.text
        created = r.json()
        assert created["score"] == 25
        assert created["total"] == 30
        assert "id" in created and "date" in created

        # Verify persistence via GET
        r2 = requests.get(f"{BASE_URL}/api/results", headers=h, timeout=15)
        assert r2.status_code == 200
        items = r2.json()
        assert any(it["id"] == created["id"] for it in items)
        match = next(it for it in items if it["id"] == created["id"])
        assert match["score"] == 25
        assert match["wrong"] == [3, 7, 15, 22, 28]

    def test_results_requires_auth(self):
        r = requests.get(f"{BASE_URL}/api/results", timeout=15)
        assert r.status_code == 401


# ── AI Tutor (Claude Sonnet 4.5) ───────────────────────
class TestTutor:
    def test_tutor_chat_spanish(self):
        sid = f"test-{uuid.uuid4().hex[:10]}"
        payload = {
            "session_id": sid,
            "message": "¿Cuál es el límite de velocidad en ciudad?",
            "language": "es",
            "history": []
        }
        r = requests.post(f"{BASE_URL}/api/tutor/chat", json=payload, timeout=60)
        assert r.status_code == 200, r.text
        body = r.json()
        assert "reply" in body
        assert isinstance(body["reply"], str)
        assert len(body["reply"]) > 10
