"""La administración nacional ve todos los centros y opera solo los asignados (Fase 37).

Corre la aplicación real con tokens reales: el candado vive en
`get_current_user` y en cada `flush` (`app/utils/write_scope.py`), así que una
prueba que sustituyera la autenticación no lo estaría probando.

`world.admin` lleva los dos centros (como dejó la migración a quien ya existía).
Aquí se agrega `solo_a`, que lleva únicamente el centro A: lo que importa es lo
que **no** puede hacer en B.
"""

import pytest

from app.models.center_manager import CenterManager
from app.models.user import User


@pytest.fixture()
def solo_a(world):
    user = User(
        email="solo-a@test.local",
        username="solo-a",
        hashed_password="x",
        is_active=True,
        is_verified=True,
        role="user",
        center_role="national_admin",
        country_code="MX",
    )
    world.db.add(user)
    world.db.flush()
    world.db.add(CenterManager(center_id=world.center_a.id, user_id=user.id))
    world.db.commit()
    return user


@pytest.fixture()
def superadmin(world):
    user = User(
        email="root@test.local",
        username="root",
        hashed_password="x",
        is_active=True,
        is_verified=True,
        role="superadmin",
    )
    world.db.add(user)
    world.db.commit()
    return user


def _code(resp) -> str | None:
    body = resp.json()
    detail = body.get("detail", body)
    if isinstance(detail, dict):
        return detail.get("code") or (detail.get("error") or {}).get("code")
    return body.get("code") or (body.get("error") or {}).get("code")


# ── Ver: todo ────────────────────────────────────────────────────────────────


def test_lists_every_center_and_marks_which_it_runs(client, world, solo_a):
    resp = client.get("/v1/centers", headers=world.token(solo_a))
    assert resp.status_code == 200
    flags = {c["id"]: c["can_manage"] for c in resp.json()}
    assert flags == {str(world.center_a.id): True, str(world.center_b.id): False}


def test_reads_the_detail_of_a_center_it_does_not_run(client, world, solo_a):
    resp = client.get(f"/v1/shipments/{world.b['shipment'].id}", headers=world.token(solo_a))
    assert resp.status_code == 200


# ── Operar: solo lo asignado ────────────────────────────────────────────────


def test_edits_its_own_center(client, world, solo_a):
    resp = client.patch(
        f"/v1/centers/{world.center_a.id}", json={"name": "A renombrado"}, headers=world.token(solo_a)
    )
    assert resp.status_code == 200


def test_cannot_edit_a_center_it_does_not_run(client, world, solo_a):
    resp = client.patch(
        f"/v1/centers/{world.center_b.id}", json={"name": "B ajeno"}, headers=world.token(solo_a)
    )
    assert resp.status_code == 403
    assert _code(resp) == "CENTER_NOT_ASSIGNED"
    world.db.rollback()
    assert world.center_b.name == "Centro B"


def test_cannot_add_people_to_a_center_it_does_not_run(client, world, solo_a):
    payload = {"email": "nuevo@test.local", "username": "nuevo", "center_role": "volunteer"}
    resp = client.post(f"/v1/centers/{world.center_b.id}/users", json=payload, headers=world.token(solo_a))
    assert resp.status_code == 403
    # La prueba comparte la sesión con la petición; en producción cada
    # petición tiene la suya y se cierra.
    world.db.rollback()
    assert world.db.query(User).filter_by(email="nuevo@test.local").first() is None


def test_adds_people_to_its_own_center(client, world, solo_a):
    payload = {"email": "nuevo@test.local", "username": "nuevo", "center_role": "volunteer"}
    resp = client.post(f"/v1/centers/{world.center_a.id}/users", json=payload, headers=world.token(solo_a))
    assert resp.status_code == 201


def test_cannot_open_a_pallet_in_a_center_it_does_not_run(client, world, solo_a):
    resp = client.post(
        "/v1/pallets", json={"center_id": str(world.center_b.id)}, headers=world.token(solo_a)
    )
    assert resp.status_code == 403
    assert _code(resp) == "CENTER_NOT_ASSIGNED"


def test_opens_a_pallet_in_its_own_center(client, world, solo_a):
    resp = client.post(
        "/v1/pallets", json={"center_id": str(world.center_a.id)}, headers=world.token(solo_a)
    )
    assert resp.status_code == 201


def test_a_new_center_belongs_to_whoever_creates_it(client, world, solo_a):
    resp = client.post("/v1/centers", json={"name": "Centro Nuevo"}, headers=world.token(solo_a))
    assert resp.status_code == 201
    center_id = resp.json()["id"]
    managers = client.get(f"/v1/centers/{center_id}/managers", headers=world.token(solo_a)).json()
    assert [m["id"] for m in managers] == [str(solo_a.id)]
    # Y lo puede operar en la misma sesión.
    again = client.patch(f"/v1/centers/{center_id}", json={"name": "Ya mío"}, headers=world.token(solo_a))
    assert again.status_code == 200


def test_the_coordination_is_not_affected(client, world):
    resp = client.post("/v1/pallets", json={}, headers=world.token(world.coordinator_a))
    assert resp.status_code == 201


# ── Asignar ─────────────────────────────────────────────────────────────────


def test_whoever_runs_a_center_can_add_a_peer_by_email(client, world, solo_a):
    resp = client.post(
        f"/v1/centers/{world.center_a.id}/managers",
        json={"email": "ADMIN@test.local"},
        headers=world.token(solo_a),
    )
    assert resp.status_code == 200
    assert {m["id"] for m in resp.json()} == {str(solo_a.id), str(world.admin.id)}
    # Solo el nombre: la administración nacional no lista correos de sus pares.
    assert set(resp.json()[0]) == {"id", "full_name"}


def test_cannot_assign_itself_to_a_center_it_does_not_run(client, world, solo_a):
    resp = client.post(
        f"/v1/centers/{world.center_b.id}/managers",
        json={"email": "solo-a@test.local"},
        headers=world.token(solo_a),
    )
    assert resp.status_code == 403
    assert world.db.get(CenterManager, (world.center_b.id, solo_a.id)) is None


@pytest.mark.parametrize("email", ["nadie@test.local", "coord-a@test.local"])
def test_only_an_active_national_admin_can_be_assigned(client, world, solo_a, email):
    resp = client.post(
        f"/v1/centers/{world.center_a.id}/managers", json={"email": email}, headers=world.token(solo_a)
    )
    assert resp.status_code == 404
    assert _code(resp) == "MANAGER_NOT_FOUND"


def test_the_last_manager_cannot_leave_the_center_alone(client, world, solo_a):
    world.db.query(CenterManager).filter_by(center_id=world.center_a.id, user_id=world.admin.id).delete()
    world.db.commit()
    resp = client.delete(
        f"/v1/centers/{world.center_a.id}/managers/{solo_a.id}", headers=world.token(solo_a)
    )
    assert resp.status_code == 409
    assert _code(resp) == "LAST_MANAGER"


def test_a_manager_can_hand_over_and_leave(client, world, solo_a):
    resp = client.delete(
        f"/v1/centers/{world.center_a.id}/managers/{solo_a.id}", headers=world.token(solo_a)
    )
    assert resp.status_code == 200
    assert [m["id"] for m in resp.json()] == [str(world.admin.id)]
    # Ya no lo opera.
    again = client.patch(
        f"/v1/centers/{world.center_a.id}", json={"name": "x"}, headers=world.token(solo_a)
    )
    assert again.status_code == 403


def test_the_platform_assigns_any_center_from_studio(client, world, solo_a, superadmin):
    resp = client.post(
        f"/v1/studio/centers/{world.center_b.id}/managers",
        json={"email": "solo-a@test.local"},
        headers=world.token(superadmin),
    )
    assert resp.status_code == 200
    ok = client.patch(
        f"/v1/centers/{world.center_b.id}", json={"name": "B ahora mío"}, headers=world.token(solo_a)
    )
    assert ok.status_code == 200


def test_studio_requires_the_platform(client, world, solo_a):
    resp = client.get(f"/v1/studio/centers/{world.center_a.id}/managers", headers=world.token(solo_a))
    assert resp.status_code == 403


# ── Filas hijas: son del centro de su padre ─────────────────────────────────


def _incident(client, world, user, shipment):
    return client.post(
        f"/v1/shipments/{shipment.id}/incidents",
        json={"type": "OTHER", "description": "Caja golpeada"},
        headers=world.token(user),
    )


def test_cannot_log_an_incident_on_another_centers_shipment(client, world, solo_a):
    """El incidente se agrega sin tocar el envío: sin revisar al padre, pasaría."""
    resp = _incident(client, world, solo_a, world.b["shipment"])
    assert resp.status_code == 403
    assert _code(resp) == "CENTER_NOT_ASSIGNED"


def test_logs_an_incident_on_its_own_shipment(client, world, solo_a):
    resp = _incident(client, world, solo_a, world.a["shipment"])
    assert resp.status_code == 201


def test_a_deactivated_manager_does_not_count_as_one(client, world, solo_a):
    """Con la otra cuenta desactivada, `solo_a` es en la práctica la única."""
    world.admin.is_active = False
    world.db.commit()
    managers = client.get(f"/v1/centers/{world.center_a.id}/managers", headers=world.token(solo_a)).json()
    assert [m["id"] for m in managers] == [str(solo_a.id)]
    resp = client.delete(
        f"/v1/centers/{world.center_a.id}/managers/{solo_a.id}", headers=world.token(solo_a)
    )
    assert resp.status_code == 409
    assert _code(resp) == "LAST_MANAGER"
