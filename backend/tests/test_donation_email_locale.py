"""Los correos a la persona donante salen en el idioma en que anunció la donación.

La web pública existe en español, inglés y portugués; antes los cuatro correos
de la donación salían siempre en español, y el enlace de confirmación llevaba a
la página en español aunque se hubiera registrado desde /pt/doar.
"""

from unittest.mock import MagicMock, patch
from uuid import uuid4

import pytest
from pydantic import ValidationError

from app import email as email_module
from app.email_text import (
    CHROME,
    CONFIRM_PATH,
    DONATION_EMAILS,
    EMAIL_LOCALES,
    RECEPTION_LABEL,
    resolve_email_locale,
)
from app.schemas.donation import DonationCreate
from app.services.donation_service import DonationService


def _payload(**kwargs):
    data = {
        "donor": {"donor_type": "fisica", "first_name": "Ana", "last_name": "Rios",
                  "email": "ana@example.com"},
        "items": [{"free_text": "20 latas de atum", "quantity": 20, "unit": "latas"}],
        "terms_accepted": True,
    }
    data.update(kwargs)
    return DonationCreate(**data)


@pytest.fixture
def sent():
    """Captura lo que se mandaría a Resend."""
    calls: list[dict] = []
    with patch.object(email_module, "_send", side_effect=lambda **kw: calls.append(kw)):
        yield calls


# ── Textos ───────────────────────────────────────────────────────────────────

def test_every_language_has_the_same_texts():
    """Un texto agregado en un idioma y olvidado en otro rompería la plantilla."""
    reference = {email: set(texts) for email, texts in DONATION_EMAILS["es"].items()}
    for locale in EMAIL_LOCALES:
        assert {e: set(t) for e, t in DONATION_EMAILS[locale].items()} == reference
        assert set(CHROME[locale]) == set(CHROME["es"])
        assert set(RECEPTION_LABEL[locale]) == set(RECEPTION_LABEL["es"])
        assert locale in CONFIRM_PATH


@pytest.mark.parametrize("value", [None, "", "fr", "PT"])
def test_unknown_language_falls_back_to_spanish(value):
    assert resolve_email_locale(value) == "es"


# ── Correos ──────────────────────────────────────────────────────────────────

def test_confirmation_in_portuguese_links_to_the_portuguese_page(sent):
    email_module.send_donation_confirmation_email("ana@example.com", "Ana", "tok123", "pt")
    mail = sent[0]
    assert mail["subject"] == "Confirme sua doação"
    assert '<html lang="pt-BR">' in mail["html"]
    assert "/pt/doar/confirmar?token=tok123" in mail["html"]
    assert "Confirmar minha doação" in mail["html"]
    assert "Coordenação de centros de coleta" in mail["html"]
    assert "Confirma tu correo" not in mail["html"]


def test_confirmation_without_language_stays_in_spanish(sent):
    """Un trabajo encolado antes del cambio llega sin idioma."""
    email_module.send_donation_confirmation_email("ana@example.com", "Ana", "tok123")
    mail = sent[0]
    assert mail["subject"] == "Confirma tu donación"
    assert '<html lang="es">' in mail["html"]
    assert "/donar/confirmar?token=tok123" in mail["html"]


def test_registered_email_carries_the_language_to_the_manage_page(sent):
    email_module.send_donation_registered_email("a@example.com", "DN-ABC123", "mtok", "pt")
    mail = sent[0]
    assert mail["subject"] == "Sua doação DN-ABC123 está pronta"
    assert "/donacion/mtok?lang=pt" in mail["html"]
    assert "Seu código de doação" in mail["html"]


def test_registered_email_in_spanish_keeps_the_plain_manage_link(sent):
    email_module.send_donation_registered_email("a@example.com", "DN-ABC123", "mtok", "es")
    assert "/donacion/mtok\"" in sent[0]["html"]


def test_received_email_translates_each_row_status(sent):
    rows = [{"label": "Atum", "status": "RECEIVED"}, {"label": "Arroz", "status": "MISSING"}]
    email_module.send_donation_received_email("a@example.com", "DN-1", "Centro Sul", rows, "pt")
    html = sent[0]["html"]
    assert sent[0]["subject"] == "Recebemos sua doação DN-1"
    assert "Recebido" in html and "Não chegou" in html
    assert "Centro Sul recebeu sua doação DN-1" in html


def test_received_email_shows_an_already_written_label_as_is(sent):
    """Un trabajo encolado antes del cambio trae la etiqueta ya en español."""
    rows = [{"label": "Atún", "status": "Recibido"}]
    email_module.send_donation_received_email("a@example.com", "DN-1", "Centro", rows)
    assert "Recibido" in sent[0]["html"]


def test_received_email_escapes_the_center_name(sent):
    rows: list = []
    email_module.send_donation_received_email("a@example.com", "DN-1", "<b>X</b>", rows, "en")
    assert "<b>X</b>" not in sent[0]["html"]


def test_shipped_email_in_english(sent):
    email_module.send_donation_shipped_email("a@example.com", "DN-1", "EN-0001", "en")
    assert sent[0]["subject"] == "Your donation DN-1 left in a shipment"
    assert "shipment EN-0001" in sent[0]["html"]


def test_other_emails_keep_the_spanish_header():
    """El encabezado compartido solo cambia cuando la plantilla pasa idioma."""
    html = email_module._render("password_changed.html")
    assert "Coordinación de centros de acopio" in html


# ── Esquema y servicio ───────────────────────────────────────────────────────

def test_the_form_language_is_optional_and_defaults_to_spanish():
    assert _payload().locale == "es"
    assert _payload(locale="pt").locale == "pt"


def test_an_unsupported_language_is_rejected():
    with pytest.raises(ValidationError):
        _payload(locale="fr")


def test_submit_stores_the_language_and_sends_the_email_in_it():
    svc = DonationService(MagicMock())
    with (
        patch("app.services.donation_service.DonationRepository") as MockRepo,
        patch("app.services.donation_service.DonorRepository") as MockDonor,
        patch("app.services.donation_service.enqueue") as mock_enqueue,
    ):
        MockRepo.return_value.find_open_for_email.return_value = None
        MockDonor.return_value.find_or_create_self.return_value = MagicMock(
            id=uuid4(), email="ana@example.com", first_name="Ana"
        )
        donation = svc.submit(_payload(locale="pt"), MagicMock())

    assert donation.locale == "pt"
    assert mock_enqueue.call_args[0][1] == "send_donation_confirmation_email_task"
    assert mock_enqueue.call_args[0][-1] == "pt"


def test_resend_uses_the_language_of_the_donation():
    svc = DonationService(MagicMock())
    donation = MagicMock(status="PENDING_EMAIL", locale="en")
    donation.donor = MagicMock(email="ana@example.com", first_name="Ana")
    with (
        patch("app.services.donation_service.DonationRepository") as MockRepo,
        patch("app.services.donation_service.enqueue") as mock_enqueue,
    ):
        MockRepo.return_value.find_pending_by_email.return_value = donation
        svc.resend("ana@example.com", MagicMock())

    assert mock_enqueue.call_args[0][-1] == "en"


def test_confirming_sends_the_qr_email_in_the_donation_language():
    svc = DonationService(MagicMock())
    donation = MagicMock(status="PENDING_EMAIL", locale="pt", code="DN-ABC123")
    donation.donor = MagicMock(email="ana@example.com")
    with (
        patch("app.services.donation_service.DonationRepository") as MockRepo,
        patch("app.services.donation_service.enqueue") as mock_enqueue,
    ):
        MockRepo.return_value.find_by_verify_token_hash.return_value = donation
        svc.confirm_email("tok", MagicMock())

    args = mock_enqueue.call_args[0]
    assert args[1] == "send_donation_registered_email_task"
    assert args[-1] == "pt"
