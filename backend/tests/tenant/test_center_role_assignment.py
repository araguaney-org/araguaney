"""Qué rol puede dar cada quien dentro de un centro, y a quién puede reiniciar.

La coordinación da de alta voluntariado, nunca otra coordinación. No es una
cuestión de jerarquía: la revisión de riesgo de la Fase 20 impide que quien
capturó una donación atípica la apruebe, y eso solo funciona si una persona no
puede fabricarse una segunda cuenta de coordinación con otro correo suyo y
aprobar desde ahí. La auditoría de diciembre de 2026 lo demostró de punta a
punta.

La misma regla vale para "Reiniciar contraseña": la coordinación reinicia a su
voluntariado, no a otra coordinación, a la que dejaría fuera a media operación.
"""

from app.models.user import User


def _add_user(world, email: str, center_role: str, center=None) -> User:
    user = User(
        email=email,
        username=email.split("@")[0],
        hashed_password="x",
        is_active=True,
        is_verified=True,
        role="user",
        center_id=(center or world.center_a).id,
        center_role=center_role,
    )
    world.db.add(user)
    world.db.commit()
    return user


def _invite(client, world, actor, center_role: str, email: str):
    return client.post(
        f"/v1/centers/{world.center_a.id}/users",
        headers=world.token(actor),
        json={"email": email, "username": email.split("@")[0], "center_role": center_role},
    )


def test_a_coordinator_cannot_create_another_coordinator(world, client):
    response = _invite(client, world, world.coordinator_a, "coordinator", "otra@test.local")
    assert response.status_code == 403
    assert response.json()["detail"]["code"] == "ROLE_NOT_ALLOWED"


def test_a_coordinator_can_still_create_volunteers(world, client):
    response = _invite(client, world, world.coordinator_a, "volunteer", "vol@test.local")
    assert response.status_code == 201


def test_national_admin_can_create_a_coordinator(world, client):
    response = _invite(client, world, world.admin, "coordinator", "nueva-coord@test.local")
    assert response.status_code == 201


def test_a_coordinator_cannot_reset_a_peer_coordinator(world, client):
    peer = _add_user(world, "par@test.local", "coordinator")
    response = client.post(
        f"/v1/centers/{world.center_a.id}/users/{peer.id}/reinvite",
        headers=world.token(world.coordinator_a),
    )
    # Mismo 404 que una cuenta que no existe: no confirma quién es.
    assert response.status_code == 404


def test_a_coordinator_can_reset_their_volunteer(world, client):
    volunteer = _add_user(world, "vol2@test.local", "volunteer")
    response = client.post(
        f"/v1/centers/{world.center_a.id}/users/{volunteer.id}/reinvite",
        headers=world.token(world.coordinator_a),
    )
    assert response.status_code == 200


def test_national_admin_cannot_reset_a_platform_account_with_a_center(world, client):
    platform = _add_user(world, "plataforma@test.local", "coordinator")
    platform.role = "superadmin"
    world.db.commit()
    response = client.post(
        f"/v1/centers/{world.center_a.id}/users/{platform.id}/reinvite",
        headers=world.token(world.admin),
    )
    assert response.status_code == 404
