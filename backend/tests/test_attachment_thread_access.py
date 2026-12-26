"""Un adjunto solo se confirma en un hilo al que se tiene acceso.

Antes se revisaba que el archivo fuera de quien lo sube, pero no el hilo: quien
conociera el id de un hilo privado podía colarle un archivo.
"""

import uuid
from unittest.mock import MagicMock, patch

import pytest
from fastapi import HTTPException

from app.schemas.messaging import ConfirmAttachmentRequest
from app.services.thread_service import ThreadService


def _service(*, participant: bool):
    svc = ThreadService(MagicMock())
    svc.repo = MagicMock()
    svc.repo.find_by_id.return_value = MagicMock(id=uuid.uuid4(), thread_type="PRIVATE")
    svc.repo.is_participant.return_value = participant
    return svc


def _request(user_id, **target):
    return ConfirmAttachmentRequest(
        r2_key=f"attachments/{user_id}/x/archivo.pdf", filename="archivo.pdf",
        content_type="application/pdf", size_bytes=10, **target,
    )


def _confirm(svc, req, user):
    with (
        patch.object(ThreadService, "_require_r2"),
        patch("app.services.thread_service.object_exists", return_value=True),
    ):
        return svc.confirm_attachment(req, user)


def test_an_outsider_cannot_attach_to_a_private_thread():
    user = MagicMock(id=uuid.uuid4())
    with pytest.raises(HTTPException) as raised:
        _confirm(_service(participant=False), _request(user.id, thread_id=str(uuid.uuid4())), user)
    assert raised.value.status_code == 403


def test_a_participant_can_attach():
    user = MagicMock(id=uuid.uuid4())
    svc = _service(participant=True)
    with patch("app.services.thread_service.AttachmentOut.model_validate", return_value="ok"):
        assert _confirm(svc, _request(user.id, thread_id=str(uuid.uuid4())), user) == "ok"


def test_an_attachment_needs_a_thread_or_a_reply():
    user = MagicMock(id=uuid.uuid4())
    with pytest.raises(HTTPException) as raised:
        _confirm(_service(participant=True), _request(user.id), user)
    assert raised.value.status_code == 422
