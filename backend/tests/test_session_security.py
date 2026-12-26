"""Sesiones: qué token abre la API y cuándo deja de abrirla.

Dos reglas, las dos de la auditoría de seguridad de diciembre de 2026:

1. **Solo un token de acceso abre la API.** El token parcial del segundo factor
   está firmado con la misma llave; si `get_current_user` lo aceptara, quien
   tiene la contraseña se saltaría el TOTP y además podría cambiar la contraseña
   para obtener una sesión completa sin haber dado nunca el código.
2. **Cambiar la contraseña cierra las demás sesiones.** Restablecerla, cambiarla,
   que una administración la reinicie o desactivar la cuenta revoca los refresh
   tokens y sube `token_version`, que mata también los tokens de acceso vigentes.
   Si no, quien robó una sesión la conserva después de que la víctima reaccione.

Los tokens emitidos antes de este cambio no traen `typ` ni `tv` y siguen
sirviendo hasta que algo de lo anterior los invalide: desplegar no saca a nadie.
"""

import os
import uuid
from datetime import datetime, timedelta, timezone

os.environ.setdefault("DATABASE_URL", "postgresql://test:test@localhost/test")
os.environ.setdefault("SECRET_KEY", "test-secret-key-for-unit-tests-only-32-chars")
os.environ.setdefault("FRONTEND_URL", "http://localhost:3000")

import jwt  # noqa: E402
import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import create_engine  # noqa: E402
from sqlalchemy.dialects.postgresql import JSONB  # noqa: E402
from sqlalchemy.ext.compiler import compiles  # noqa: E402
from sqlalchemy.orm import sessionmaker  # noqa: E402
from sqlalchemy.pool import StaticPool  # noqa: E402


@compiles(JSONB, "sqlite")
def _jsonb_as_json(element, compiler, **kw):  # noqa: ANN001, ANN003
    return "JSON"


from app.config import settings  # noqa: E402
from app.database import Base, get_db  # noqa: E402
from app.main import app  # noqa: E402
from app.models.center import Center  # noqa: E402
from app.models.user import User  # noqa: E402
from app.services.auth_service import AuthService  # noqa: E402
from app.utils.rate_limit import limiter  # noqa: E402

PASSWORD = "una-contrasena-de-prueba-1"
NEW_PASSWORD = "otra-contrasena-de-prueba-2"


@pytest.fixture
def ctx():
    engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    Base.metadata.create_all(engine)
    make_session = sessionmaker(bind=engine, autoflush=False, autocommit=False)

    def override_get_db():
        db = make_session()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    limiter.enabled = False
    try:
        yield TestClient(app), make_session
    finally:
        limiter.enabled = True
        app.dependency_overrides.pop(get_db, None)
        Base.metadata.drop_all(engine)
        engine.dispose()


def _seed(make_session, *, email: str = "op@test.local", role: str = "user",
          center_role: str = "coordinator", totp: bool = False,
          center_id: uuid.UUID | None = None) -> tuple[uuid.UUID, uuid.UUID]:
    db = make_session()
    if center_id is None:
        center = Center(name="Centro", country_code="MX")
        db.add(center)
        db.flush()
        center_id = center.id
    user = User(
        email=email,
        username=email.split("@")[0],
        hashed_password=AuthService.hash_password(PASSWORD),
        is_active=True,
        is_verified=True,
        role=role,
        center_id=None if center_role == "national_admin" else center_id,
        center_role=center_role,
        totp_enabled=totp,
        totp_secret="placeholder" if totp else None,
    )
    db.add(user)
    db.commit()
    ids = (user.id, center_id)
    db.close()
    return ids


def _login(api: TestClient, email: str = "op@test.local", password: str = PASSWORD):
    return api.post("/v1/auth/login", data={"username": email, "password": password})


def _bearer(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def _assert_session_dead(api: TestClient, session: dict) -> None:
    assert api.get("/v1/auth/me", headers=_bearer(session["access_token"])).status_code == 401
    refreshed = api.post("/v1/auth/refresh", json={"refresh_token": session["refresh_token"]})
    assert refreshed.status_code == 401


# ── 1. Solo un token de acceso abre la API ─────────────────────────────────────


def test_partial_totp_token_does_not_open_the_api(ctx):
    api, make_session = ctx
    _seed(make_session, totp=True)
    response = _login(api)
    assert response.status_code == 202
    partial = response.json()["partial_token"]

    assert api.get("/v1/auth/me", headers=_bearer(partial)).status_code == 401


def test_partial_totp_token_cannot_become_a_session_by_changing_the_password(ctx):
    api, make_session = ctx
    _seed(make_session, totp=True)
    partial = _login(api).json()["partial_token"]

    response = api.patch(
        "/v1/auth/me/password",
        headers=_bearer(partial),
        json={"current_password": PASSWORD, "new_password": NEW_PASSWORD},
    )
    assert response.status_code == 401


def test_partial_totp_token_cannot_replace_the_second_factor(ctx):
    api, make_session = ctx
    _seed(make_session, totp=True)
    partial = _login(api).json()["partial_token"]

    assert api.post("/v1/auth/totp/setup", headers=_bearer(partial)).status_code == 401


def test_new_access_tokens_declare_their_type_and_version(ctx):
    api, make_session = ctx
    _seed(make_session)
    session = _login(api).json()

    claims = jwt.decode(session["access_token"], settings.secret_key, algorithms=[settings.algorithm])
    assert claims["typ"] == "access"
    assert claims["tv"] == 0


def test_tokens_issued_before_the_change_keep_working(ctx):
    """Un token sin `typ` ni `tv` es uno emitido antes de este cambio: vale."""
    api, make_session = ctx
    user_id, center_id = _seed(make_session)
    legacy = jwt.encode(
        {
            "sub": str(user_id),
            "exp": datetime.now(timezone.utc) + timedelta(minutes=5),
            "jti": str(uuid.uuid4()),
            "center_id": str(center_id),
            "center_role": "coordinator",
        },
        settings.secret_key,
        algorithm=settings.algorithm,
    )
    assert api.get("/v1/auth/me", headers=_bearer(legacy)).status_code == 200


# ── 2. Cambiar la contraseña cierra las demás sesiones ─────────────────────────


def test_changing_the_password_closes_every_other_session(ctx):
    api, make_session = ctx
    _seed(make_session)
    stolen = _login(api).json()
    owner = _login(api).json()

    response = api.patch(
        "/v1/auth/me/password",
        headers=_bearer(owner["access_token"]),
        json={"current_password": PASSWORD, "new_password": NEW_PASSWORD},
    )
    assert response.status_code == 200

    _assert_session_dead(api, stolen)
    _assert_session_dead(api, owner)
    # La sesión que devuelve el cambio es la única que queda viva.
    fresh = response.json()
    assert api.get("/v1/auth/me", headers=_bearer(fresh["access_token"])).status_code == 200
    refreshed = api.post("/v1/auth/refresh", json={"refresh_token": fresh["refresh_token"]})
    assert refreshed.status_code == 200


def test_resetting_the_password_closes_every_session(ctx):
    api, make_session = ctx
    user_id, _ = _seed(make_session)
    stolen = _login(api).json()

    db = make_session()
    user = db.get(User, user_id)
    raw_token = "token-de-restablecimiento-de-prueba"
    user.reset_password_token = AuthService.hash_reset_token(raw_token)
    user.reset_password_token_expires_at = datetime.now(timezone.utc) + timedelta(hours=1)
    db.commit()
    db.close()

    response = api.post(
        "/v1/auth/reset-password", json={"token": raw_token, "new_password": NEW_PASSWORD}
    )
    assert response.status_code == 200
    _assert_session_dead(api, stolen)


def test_reset_token_is_stored_hashed(ctx):
    """Un respaldo de la base no debe entregar enlaces de restablecimiento usables."""
    api, make_session = ctx
    user_id, _ = _seed(make_session)

    assert api.post("/v1/auth/forgot-password", json={"email": "op@test.local"}).status_code == 200

    db = make_session()
    stored = db.get(User, user_id).reset_password_token
    db.close()
    assert stored is not None
    assert len(stored) == 64 and all(c in "0123456789abcdef" for c in stored)


def test_a_coordinator_reinviting_a_volunteer_closes_their_sessions(ctx):
    api, make_session = ctx
    coordinator_id, center_id = _seed(make_session, email="coord@test.local")
    volunteer_id, _ = _seed(
        make_session, email="vol@test.local", center_role="volunteer", center_id=center_id
    )
    stolen = _login(api, "vol@test.local").json()
    coordinator = _login(api, "coord@test.local").json()

    response = api.post(
        f"/v1/centers/{center_id}/users/{volunteer_id}/reinvite",
        headers=_bearer(coordinator["access_token"]),
    )
    assert response.status_code == 200, response.text
    _assert_session_dead(api, stolen)


def test_studio_reinvite_closes_the_sessions(ctx):
    api, make_session = ctx
    volunteer_id, _ = _seed(make_session, email="vol@test.local", center_role="volunteer")
    _seed(make_session, email="sa@test.local", role="superadmin", center_role="national_admin")
    stolen = _login(api, "vol@test.local").json()
    admin = _login(api, "sa@test.local").json()

    response = api.post(
        f"/v1/studio/users/{volunteer_id}/reinvite", headers=_bearer(admin["access_token"])
    )
    assert response.status_code == 200
    _assert_session_dead(api, stolen)


def test_deactivating_from_studio_closes_the_sessions_for_good(ctx):
    """Reactivar no resucita las sesiones de antes de la desactivación."""
    api, make_session = ctx
    volunteer_id, _ = _seed(make_session, email="vol@test.local", center_role="volunteer")
    _seed(make_session, email="sa@test.local", role="superadmin", center_role="national_admin")
    stolen = _login(api, "vol@test.local").json()
    admin = _bearer(_login(api, "sa@test.local").json()["access_token"])

    assert api.patch(f"/v1/studio/users/{volunteer_id}", headers=admin,
                     json={"is_active": False}).status_code == 200
    assert api.patch(f"/v1/studio/users/{volunteer_id}", headers=admin,
                     json={"is_active": True}).status_code == 200
    _assert_session_dead(api, stolen)


# ── 3. Endurecimiento de cuentas (Fase 35, tareas 11 a 13) ────────────────────


def _full_session(api: TestClient, email: str = "op@test.local") -> dict[str, str]:
    return _bearer(_login(api, email).json()["access_token"])


def test_totp_setup_is_refused_while_a_second_factor_is_active(ctx):
    """Reemplazar un segundo factor activo exige desactivarlo antes, y desactivarlo
    exige un código válido: un token robado no basta para quedarse con el TOTP."""
    api, make_session = ctx
    user_id, _ = _seed(make_session)
    headers = _full_session(api)
    db = make_session()
    user = db.get(User, user_id)
    user.totp_enabled = True
    user.totp_secret = "placeholder"
    db.commit()
    db.close()

    response = api.post("/v1/auth/totp/setup", headers=headers)
    assert response.status_code == 409
    assert response.json()["error"]["code"] == "TOTP_ALREADY_ENABLED"


def test_totp_setup_still_works_when_no_second_factor_is_active(ctx):
    api, make_session = ctx
    _seed(make_session)
    response = api.post("/v1/auth/totp/setup", headers=_full_session(api))
    assert response.status_code == 200
    assert response.json()["secret"]


def _seed_with_temporary_password(make_session, *, expires_in: timedelta) -> tuple[uuid.UUID, uuid.UUID]:
    user_id, center_id = _seed(make_session)
    db = make_session()
    user = db.get(User, user_id)
    user.must_change_password = True
    user.temp_password_expires_at = datetime.now(timezone.utc) + expires_in
    db.commit()
    db.close()
    return user_id, center_id


def test_a_temporary_password_only_opens_the_password_change(ctx):
    """Con la contraseña temporal se entra solo a cambiarla. La bandera la respetan
    la web y la app, pero un cliente no está obligado: el servidor la aplica."""
    api, make_session = ctx
    _, center_id = _seed_with_temporary_password(make_session, expires_in=timedelta(days=1))
    headers = _full_session(api)

    blocked = api.get(f"/v1/centers/{center_id}/users", headers=headers)
    assert blocked.status_code == 403
    assert blocked.json()["error"]["code"] == "PASSWORD_CHANGE_REQUIRED"
    assert api.get("/v1/auth/me", headers=headers).status_code == 200

    changed = api.patch(
        "/v1/auth/me/password",
        headers=headers,
        json={"current_password": PASSWORD, "new_password": NEW_PASSWORD},
    )
    assert changed.status_code == 200
    fresh = _bearer(changed.json()["access_token"])
    assert api.get(f"/v1/centers/{center_id}/users", headers=fresh).status_code == 200


def test_an_expired_temporary_password_no_longer_signs_in(ctx):
    api, make_session = ctx
    _seed_with_temporary_password(make_session, expires_in=timedelta(minutes=-1))
    response = _login(api)
    assert response.status_code == 401
    assert response.json()["error"]["code"] == "TEMP_PASSWORD_EXPIRED"


def test_reinviting_sets_a_deadline_on_the_temporary_password(ctx):
    api, make_session = ctx
    _, center_id = _seed(make_session, email="coord@test.local")
    volunteer_id, _ = _seed(
        make_session, email="vol@test.local", center_role="volunteer", center_id=center_id
    )
    response = api.post(
        f"/v1/centers/{center_id}/users/{volunteer_id}/reinvite",
        headers=_full_session(api, "coord@test.local"),
    )
    assert response.status_code == 200

    db = make_session()
    user = db.get(User, volunteer_id)
    deadline = user.temp_password_expires_at
    db.close()
    assert user.must_change_password is True
    assert deadline is not None
    remaining = deadline.replace(tzinfo=timezone.utc) - datetime.now(timezone.utc)
    assert timedelta(days=6) < remaining <= timedelta(days=7)


def test_studio_rejects_a_weak_password_chosen_by_the_admin(ctx):
    api, make_session = ctx
    _seed(make_session, email="sa@test.local", role="superadmin", center_role="national_admin")
    _, center_id = _seed(make_session, email="otro@test.local")
    response = api.post(
        "/v1/studio/users",
        headers=_full_session(api, "sa@test.local"),
        json={
            "email": "nueva@test.local",
            "username": "nueva",
            "center_id": str(center_id),
            "center_role": "volunteer",
            "password": "corta",
        },
    )
    assert response.status_code == 422


def test_public_self_registration_is_closed(ctx):
    """El registro abierto venía del boilerplate y ninguna pantalla lo usa: solo
    servía para apartar el correo de alguien que después no podría darse de alta."""
    api, _ = ctx
    response = api.post(
        "/v1/auth/register",
        json={"email": "alguien@test.local", "username": "alguien", "password": "abcdefgh1"},
    )
    assert response.status_code == 403
    assert response.json()["error"]["code"] == "REGISTRATION_CLOSED"


def test_resetting_the_password_unblocks_an_expired_temporary_password(ctx):
    """Quien dejó vencer la contraseña temporal y la restablece por correo vuelve
    a entrar: restablecer prueba el control del correo."""
    api, make_session = ctx
    user_id, _ = _seed_with_temporary_password(make_session, expires_in=timedelta(minutes=-1))
    assert _login(api).json()["error"]["code"] == "TEMP_PASSWORD_EXPIRED"

    db = make_session()
    user = db.get(User, user_id)
    raw_token = "token-de-restablecimiento-de-prueba"
    user.reset_password_token = AuthService.hash_reset_token(raw_token)
    user.reset_password_token_expires_at = datetime.now(timezone.utc) + timedelta(hours=1)
    db.commit()
    db.close()

    reset = api.post("/v1/auth/reset-password", json={"token": raw_token, "new_password": NEW_PASSWORD})
    assert reset.status_code == 200
    response = _login(api, password=NEW_PASSWORD)
    assert response.status_code == 200
    headers = _bearer(response.json()["access_token"])
    assert api.get("/v1/auth/me", headers=headers).status_code == 200


def test_refresh_does_not_stretch_an_expired_temporary_password(ctx):
    api, make_session = ctx
    user_id, _ = _seed_with_temporary_password(make_session, expires_in=timedelta(days=1))
    session = _login(api).json()

    db = make_session()
    db.get(User, user_id).temp_password_expires_at = datetime.now(timezone.utc) - timedelta(minutes=1)
    db.commit()
    db.close()

    refreshed = api.post("/v1/auth/refresh", json={"refresh_token": session["refresh_token"]})
    assert refreshed.status_code == 401
    assert refreshed.json()["error"]["code"] == "TEMP_PASSWORD_EXPIRED"


# ── 4. Higiene de autenticación (Fase 35, tarea 20) ──────────────────────────


def _enable_real_totp(make_session, user_id) -> str:
    import pyotp

    from app.utils.crypto import encrypt_value

    secret = pyotp.random_base32()
    db = make_session()
    user = db.get(User, user_id)
    user.totp_enabled = True
    user.totp_secret = encrypt_value(secret)
    db.commit()
    db.close()
    return secret


def test_a_disabled_account_is_only_revealed_to_whoever_has_its_password(ctx):
    """Con contraseña equivocada, deshabilitada o inexistente responden igual."""
    api, make_session = ctx
    user_id, _ = _seed(make_session)
    db = make_session()
    db.get(User, user_id).is_active = False
    db.commit()
    db.close()

    wrong = _login(api, password="no-es-la-contraseña-9")
    assert wrong.status_code == 401
    assert wrong.json()["error"]["code"] == "INVALID_CREDENTIALS"
    assert _login(api).status_code == 403


def test_a_totp_code_cannot_be_used_twice(ctx):
    import pyotp

    api, make_session = ctx
    user_id, _ = _seed(make_session)
    secret = _enable_real_totp(make_session, user_id)
    code = pyotp.TOTP(secret).now()

    first = api.post("/v1/auth/totp/challenge",
                     json={"partial_token": _login(api).json()["partial_token"], "code": code})
    assert first.status_code == 200
    replay = api.post("/v1/auth/totp/challenge",
                      json={"partial_token": _login(api).json()["partial_token"], "code": code})
    assert replay.status_code == 400
    assert replay.json()["error"]["code"] == "INVALID_TOTP_CODE"


def test_wrong_totp_codes_count_towards_the_account_lockout(ctx):
    """Con la contraseña y muchas IP, el código de seis dígitos se podía probar
    sin límite por cuenta. Los fallos cuentan ahora para el mismo bloqueo."""
    from app.services import auth_service

    api, make_session = ctx
    user_id, _ = _seed(make_session)
    _enable_real_totp(make_session, user_id)

    for _ in range(auth_service._LOCKOUT_THRESHOLD):
        partial = _login(api).json()["partial_token"]
        api.post("/v1/auth/totp/challenge", json={"partial_token": partial, "code": "000000"})

    db = make_session()
    locked_until = db.get(User, user_id).lockout_until
    db.close()
    assert locked_until is not None
    assert _login(api).status_code == 429


def test_a_locked_account_cannot_keep_guessing_with_its_partial_token(ctx):
    """El token parcial dura minutos: el bloqueo tiene que valer también ahí."""
    import pyotp

    from app.services import auth_service

    api, make_session = ctx
    user_id, _ = _seed(make_session)
    secret = _enable_real_totp(make_session, user_id)
    partial = _login(api).json()["partial_token"]

    for _ in range(auth_service._LOCKOUT_THRESHOLD):
        api.post("/v1/auth/totp/challenge", json={"partial_token": partial, "code": "000000"})

    after_lock = api.post("/v1/auth/totp/challenge",
                          json={"partial_token": partial, "code": pyotp.TOTP(secret).now()})
    assert after_lock.status_code == 429
