from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_me_unauthenticated_returns_401() -> None:
    client.cookies.clear()
    response = client.get("/api/v1/auth/me")
    assert response.status_code == 401


def test_demo_login_physician_persists_cookie_and_allows_prescribe() -> None:
    client.cookies.clear()
    login_res = client.post("/api/v1/auth/demo-login", json={"role": "PHYSICIAN"})
    assert login_res.status_code == 200
    assert login_res.json()["practitioner_role"] == "PHYSICIAN"
    assert "zenith_access_token" in login_res.cookies

    me_res = client.get("/api/v1/auth/me")
    assert me_res.status_code == 200
    assert me_res.json()["full_name"] == "Dr. Elena Vance, MD"

    scope_res = client.get("/api/v1/auth/scope-check/prescribe")
    assert scope_res.status_code == 200


def test_nurse_blocked_from_physician_prescribe_scope_and_logout_clears_cookie() -> None:
    client.cookies.clear()
    login_res = client.post("/api/v1/auth/demo-login", json={"role": "NURSE"})
    assert login_res.status_code == 200

    scope_res = client.get("/api/v1/auth/scope-check/prescribe")
    assert scope_res.status_code == 403

    logout_res = client.post("/api/v1/auth/logout")
    assert logout_res.status_code == 200

    me_after_logout = client.get("/api/v1/auth/me")
    assert me_after_logout.status_code == 401
