"""Listados de solicitudes y transferencias: una cuenta de centro sin centro no
ve nada, en vez de verlo todo. Mismo criterio que `tenant_scope`.

`users.center_id` es `ON DELETE SET NULL`: borrar un centro deja a su gente sin
centro, y en estos dos listados `None` significaba "todos los centros".
"""

from app.models.user import User


def _orphan(world) -> User:
    user = User(email="huerfana@test.local", username="huerfana", hashed_password="x",
                is_active=True, is_verified=True, role="user",
                center_id=None, center_role="coordinator")
    world.db.add(user)
    world.db.commit()
    return user


def test_a_center_account_without_center_sees_no_requests(world, client):
    response = client.get("/v1/requests", headers=world.token(_orphan(world)))
    assert response.status_code == 403
    assert response.json()["error"]["code"] == "NO_CENTER_ASSIGNED"


def test_a_center_account_without_center_sees_no_transfers(world, client):
    response = client.get("/v1/transfers", headers=world.token(_orphan(world)))
    assert response.status_code == 403


def test_national_admin_still_sees_every_request(world, client):
    response = client.get("/v1/requests", headers=world.token(world.admin))
    assert response.status_code == 200
    assert any(r["title"] == "Solicitud de A" for r in response.json())
