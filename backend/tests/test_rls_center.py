"""Qué centro ve cada cuenta en la base (Fase 36).

Sale de la base, no del token: un claim viejo no amplía ni recorta nada. La
prueba de que la política filtra de verdad vive en tests/test_postgres_driver.py,
contra un Postgres real y con un rol que no se salta RLS.
"""

import uuid
from types import SimpleNamespace
from unittest.mock import MagicMock

from app.utils.rls import ALL_CENTERS, NO_CENTER, RLS_CENTER_KEY, all_centers, rls_center_for


def _user(role="user", center_role="coordinator", center_id=None):
    return SimpleNamespace(role=role, center_role=center_role, center_id=center_id)


def test_a_center_account_sees_its_center():
    center = uuid.uuid4()
    assert rls_center_for(_user(center_id=center)) == str(center)


def test_national_admin_and_superadmin_see_every_center():
    assert rls_center_for(_user(center_role="national_admin")) == ALL_CENTERS
    assert rls_center_for(_user(role="superadmin", center_role=None)) == ALL_CENTERS


def test_a_center_account_without_center_sees_nothing():
    assert rls_center_for(_user(center_id=None)) == NO_CENTER


def test_all_centers_restores_the_previous_center():
    session = MagicMock()
    session.info = {RLS_CENTER_KEY: "centro-a"}
    session.in_transaction.return_value = False
    with all_centers(session):
        assert session.info[RLS_CENTER_KEY] == ALL_CENTERS
    assert session.info[RLS_CENTER_KEY] == "centro-a"
