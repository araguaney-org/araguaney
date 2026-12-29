"""El mapa de centros (Fase 38): toda la red, solo lectura, sin datos de contacto.

El mapa trae cifras y un adelanto de la gente de cada centro; el resto llega por
páginas (`/v1/centers/{id}/people`) y la búsqueda corre en la base.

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
    page = client.get(
        f"/v1/centers/{world.center_a.id}/people", params={"role": "coordinator"}, headers=world.token(solo_a)
    )
    assert "@test.local" not in page.text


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


# ── Por partes: cifras, adelanto y páginas ──────────────────────────────────


def _volunteers(world, n: int, *, inactive: int = 0) -> None:
    for i in range(n):
        _user(
            world,
            f"vol{i:02d}@test.local",
            center=world.center_a,
            center_role="volunteer",
            full_name=f"Voluntario {i:02d}",
            active=i >= inactive,
        )
    world.db.commit()


def _group(center: dict, role: str) -> dict:
    return next(g for g in center["groups"] if g["role"] == role)


def test_the_map_sends_counts_and_only_a_preview(client, world, solo_a):
    _volunteers(world, 9, inactive=2)
    a = _by_id(client.get("/v1/centers/map", headers=world.token(solo_a)))[str(world.center_a.id)]
    vol = _group(a, "volunteer")
    assert (vol["total"], vol["active"], vol["matched"]) == (9, 7, None)
    assert [p["name"] for p in vol["preview"]] == [f"Voluntario {i:02d}" for i in range(6)]
    coord = _group(a, "coordinator")
    assert (coord["total"], coord["active"], len(coord["preview"])) == (1, 1, 1)
    # `people` es el mismo adelanto, coordinación primero.
    assert len(a["people"]) == 7 and a["people"][0]["center_role"] == "coordinator"


def test_the_rest_comes_by_pages(client, world, solo_a):
    _volunteers(world, 9)
    url = f"/v1/centers/{world.center_a.id}/people"
    first = client.get(url, params={"role": "volunteer", "limit": 4}, headers=world.token(solo_a)).json()
    second = client.get(url, params={"role": "volunteer", "offset": 4, "limit": 4}, headers=world.token(solo_a)).json()
    assert first["total"] == second["total"] == 9
    names = [p["name"] for p in first["items"] + second["items"]]
    assert names == [f"Voluntario {i:02d}" for i in range(8)]


def test_search_ignores_accents_and_case_and_runs_in_the_database(client, world, solo_a):
    _user(world, "dc@test.local", center=world.center_b, center_role="volunteer", full_name="Diego CÁRDENAS")
    _user(world, "al@test.local", center=world.center_a, center_role="volunteer", full_name="Álvaro Ruiz")
    world.db.commit()
    found = _by_id(client.get("/v1/centers/map", params={"q": "cardenas"}, headers=world.token(solo_a)))
    assert set(found) == {str(world.center_b.id)}
    vol = _group(found[str(world.center_b.id)], "volunteer")
    assert vol["matched"] == 1 and [p["name"] for p in vol["preview"]] == ["Diego CÁRDENAS"]

    page = client.get(
        f"/v1/centers/{world.center_a.id}/people",
        params={"role": "volunteer", "q": "ALVARO"},
        headers=world.token(solo_a),
    ).json()
    assert [p["name"] for p in page["items"]] == ["Álvaro Ruiz"]


def test_search_by_center_or_manager_shows_the_normal_preview(client, world, solo_a):
    found = _by_id(client.get("/v1/centers/map", params={"q": "centro a"}, headers=world.token(solo_a)))
    assert set(found) == {str(world.center_a.id)}
    assert _group(found[str(world.center_a.id)], "coordinator")["matched"] is None

    by_manager = _by_id(client.get("/v1/centers/map", params={"q": "solo a"}, headers=world.token(solo_a)))
    assert set(by_manager) == {str(world.center_a.id)}


def test_a_one_letter_search_is_ignored_and_wildcards_are_literal(client, world, solo_a):
    every = _by_id(client.get("/v1/centers/map", params={"q": "a"}, headers=world.token(solo_a)))
    assert len(every) == 2
    none = client.get("/v1/centers/map", params={"q": "%%"}, headers=world.token(solo_a))
    assert none.status_code == 200 and none.json() == []


def test_people_pages_are_for_national_admins_and_real_centers(client, world, solo_a):
    url = f"/v1/centers/{world.center_a.id}/people"
    assert client.get(url, params={"role": "volunteer"}, headers=world.token(world.coordinator_a)).status_code == 403
    assert client.get(url, params={"role": "national_admin"}, headers=world.token(solo_a)).status_code == 422
    assert client.get(url, params={"role": "volunteer", "limit": 500}, headers=world.token(solo_a)).status_code == 422
    missing = "/v1/centers/00000000-0000-0000-0000-000000000000/people"
    assert client.get(missing, params={"role": "volunteer"}, headers=world.token(solo_a)).status_code == 404


def test_a_center_found_by_its_name_keeps_its_whole_preview(client, world, solo_a):
    """Si coincide el centro, se enseña completo aunque también coincida alguien
    de su gente: lo buscado es el centro, y «+N más» no debe filtrar."""
    _user(world, "ca@test.local", center=world.center_a, center_role="volunteer", full_name="Centro Apellido")
    _user(world, "zz@test.local", center=world.center_a, center_role="volunteer", full_name="Zacarías")
    world.db.commit()
    a = _by_id(client.get("/v1/centers/map", params={"q": "centro a"}, headers=world.token(solo_a)))[
        str(world.center_a.id)
    ]
    vol = _group(a, "volunteer")
    assert vol["matched"] is None
    assert {p["name"] for p in vol["preview"]} == {"Centro Apellido", "Zacarías"}
