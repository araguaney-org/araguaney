"""
Slack Bot notifications via chat.postMessage.

Usage:
    from app.utils.slack import notify_slack
    await notify_slack("Hello!", channel=settings.slack_alert_channel)

The bot must be invited to each channel before it can post:
    /invite @BotName

Requires SLACK_BOT_TOKEN (xoxb-...) in environment.
All failures are silently swallowed — Slack never blocks a user request.
"""

import logging

import httpx

from app.config import settings

logger = logging.getLogger(__name__)

_SLACK_API = "https://slack.com/api/chat.postMessage"


async def notify_slack(text: str, channel: str) -> None:
    """Post a message to a Slack channel via the bot.

    No-op when SLACK_BOT_TOKEN or the channel are not configured — la
    observabilidad es opcional y su ausencia no puede romper una petición.
    Never raises — failures are logged as warnings only.
    """
    if not settings.slack_bot_token or not channel:
        return
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            await client.post(
                _SLACK_API,
                headers={"Authorization": f"Bearer {settings.slack_bot_token}"},
                json={"channel": channel, "text": text},
            )
    except Exception as exc:
        logger.warning("Slack notification failed (channel=%s): %s", channel, exc)


def notify_slack_sync(text: str, channel: str) -> None:
    """Variante síncrona de `notify_slack`, para código que no corre en el loop.

    Mismas reglas: no-op sin token o canal, y nunca levanta.
    """
    if not settings.slack_bot_token or not channel:
        return
    try:
        with httpx.Client(timeout=5.0) as client:
            client.post(
                _SLACK_API,
                headers={"Authorization": f"Bearer {settings.slack_bot_token}"},
                json={"channel": channel, "text": text},
            )
    except Exception as exc:
        logger.warning("Slack notification failed (channel=%s): %s", channel, exc)
