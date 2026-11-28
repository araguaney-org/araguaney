"""La API dice qué versión de los términos hay que aceptar.

`POST /v1/auth/me/accept-terms` exige la versión vigente y rechaza cualquier
otra con 409. Hasta ahora ninguna respuesta la publicaba, así que un cliente
tenía que escribirla a mano y quedaba roto en la siguiente actualización legal:
la app nativa mandaba `current` y nunca pudo aceptar. Desde los términos 1.3
(2026-11-28) la versión viaja en el login, en `GET /v1/auth/me` y en la propia
respuesta de aceptar.
"""

from app.legal import CURRENT_TERMS_VERSION
from tests.test_login_endpoint import _log_in, _seed_user, client  # noqa: F401


def _bearer(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def test_login_and_me_publish_the_version_to_accept(client):  # noqa: F811
    api, sessions = client
    _seed_user(sessions)

    session = _log_in(api).json()
    assert session["current_terms_version"] == CURRENT_TERMS_VERSION
    assert session["must_accept_terms"] is True

    me = api.get("/v1/auth/me", headers=_bearer(session["access_token"])).json()
    assert me["current_terms_version"] == CURRENT_TERMS_VERSION
    assert me["must_accept_terms"] is True


def test_accepting_with_the_published_version_clears_the_flag(client):  # noqa: F811
    api, sessions = client
    _seed_user(sessions)
    token = _log_in(api).json()["access_token"]

    version = api.get("/v1/auth/me", headers=_bearer(token)).json()["current_terms_version"]
    response = api.post(
        "/v1/auth/me/accept-terms", json={"version": version}, headers=_bearer(token)
    )

    assert response.status_code == 200
    assert response.json() == {
        "accepted_terms_version": CURRENT_TERMS_VERSION,
        "must_accept_terms": False,
        "current_terms_version": CURRENT_TERMS_VERSION,
    }
    me = api.get("/v1/auth/me", headers=_bearer(token)).json()
    assert me["must_accept_terms"] is False


def test_a_placeholder_version_is_still_refused(client):  # noqa: F811
    """Lo que mandaba la app nativa: el backend no adivina qué quiso aceptar."""
    api, sessions = client
    _seed_user(sessions)
    token = _log_in(api).json()["access_token"]

    response = api.post(
        "/v1/auth/me/accept-terms", json={"version": "current"}, headers=_bearer(token)
    )

    assert response.status_code == 409
