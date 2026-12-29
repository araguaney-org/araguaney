"""El mapa de centros (Fase 38): toda la red, solo lectura, sin datos de contacto.

Corre con tokens reales, como el resto de `tests/tenant`: lo que importa es qué
ve cada quien, y eso lo decide la autenticación verdadera.
"""

import pytest

from app.models.center_manager import CenterManager
from app.models.user import User


def _user(world, email: str, *, center=None, center_role: str, active: bool = True, full_name=None) -> User:
    user = User(
        email=email,
        username=email.split("@")[0],
        full_name=full_name,
        hashed_password="x",
        is_active=active,
        is_verified=True,
        role="user",
        center_id=center.id if center else None,
        center_role=center_role,
        country_code="MX" if center_role == "national_admin" else None,
    )
    world.db.add(user)
    world.db.flush()
    return user


@pytest.fixture()
def solo_a(world):
    user = _user(world, "solo-a@test.local", center_role="national_admin", full_name="Solo A")
    world.db.add(CenterManager(center_id=world.center_a.id, user_id=user.id))
    world.db.commit()
    return user


def _by_id(resp) -> dict:
    assert resp.status_code == 200, resp.text
    return {c["id"]: c for c in resp.json()}


def test_shows_every_center_and_marks_the_ones_it_runs(client, world, solo_a):
    centers = _by_id(client.get("/v1/centers/map", headers=world.token(solo_a)))
    assert set(centers) == {str(world.center_a.id), str(world.center_b.id)}
    assert centers[str(world.center_a.id)]["can_manage"] is True
    assert centers[str(world.center_b.id)]["can_manage"] is False


def test_lists_managers_and_people_of_each_center(client, world, solo_a):
    centers = _by_id(client.get("/v1/centers/map", headers=world.token(solo_a)))
    a = centers[str(world.center_a.id)]
    assert {m["id"] for m in a["managers"]} == {str(world.admin.id), str(solo_a.id)}
    assert [(p["id"], p["center_role"]) for p in a["people"]] == [(str(world.coordinator_a.id), "coordinator")]
    b = centers[str(world.center_b.id)]
    assert {m["id"] for m in b["managers"]} == {str(world.admin.id)}


def test_never_exposes_contact_data(client, world, solo_a):
    resp = client.get("/v1/centers/map", headers=world.token(solo_a))
    body = resp.text
    assert "@test.local" not in body
    for center in resp.json():
        for person in center["people"]:
            assert set(person) == {"id", "name", "center_role", "is_active"}


def test_coordination_comes_first_and_inactive_people_stay_visible(client, world, solo_a):
    _user(world, "aaa-vol@test.local", center=world.center_a, center_role="volunteer", full_name="Aaron")
    _user(world, "zz-vol@test.local", center=world.center_a, center_role="volunteer", active=False, full_name="Zoe")
    world.db.commit()
    a = _by_id(client.get("/v1/centers/map", headers=world.token(solo_a)))[str(world.center_a.id)]
    assert [(p["name"], p["center_role"], p["is_active"]) for p in a["people"]] == [
        ("coord-a", "coordinator", True),
        ("Aaron", "volunteer", True),
        ("Zoe", "volunteer", False),
    ]


def test_a_deactivated_manager_is_not_shown_as_running_the_center(client, world, solo_a):
    gone = _user(world, "gone@test.local", center_role="national_admin", active=False)
    world.db.add(CenterManager(center_id=world.center_b.id, user_id=gone.id))
    world.db.commit()
    b = _by_id(client.get("/v1/centers/map", headers=world.token(solo_a)))[str(world.center_b.id)]
    assert str(gone.id) not in {m["id"] for m in b["managers"]}


def test_people_of_other_kinds_are_left_out(client, world, solo_a):
    """La administración nacional y la plataforma no son gente de un centro."""
    ids = {
        p["id"]
        for c in client.get("/v1/centers/map", headers=world.token(solo_a)).json()
        for p in c["people"]
    }
    assert str(world.admin.id) not in ids
    assert str(solo_a.id) not in ids


def test_a_coordinator_cannot_open_the_map(client, world):
    resp = client.get("/v1/centers/map", headers=world.token(world.coordinator_a))
    assert resp.status_code == 403


def test_needs_a_session(client):
    assert client.get("/v1/centers/map").status_code == 401
