"""Textos de los correos que se mandan en el idioma de quien los recibe.

Por ahora solo los de la persona donante: se registra desde la web pública,
que existe en español, inglés y portugués, y cada donación guarda el idioma en
que se anunció (`donations.locale`). Los correos del panel siguen en español.

Las plantillas no llevan texto propio: lo reciben de aquí como `t`, y el
encabezado y el pie compartidos como `chrome`. Así una sola plantilla sirve a
los tres idiomas y un texto nuevo no puede quedar traducido a medias, porque
las pruebas comparan las claves de cada idioma.
"""

from typing import Literal

EmailLocale = Literal["es", "en", "pt"]
EMAIL_LOCALES: tuple[EmailLocale, ...] = ("es", "en", "pt")
DEFAULT_EMAIL_LOCALE: EmailLocale = "es"

HTML_LANG: dict[EmailLocale, str] = {"es": "es", "en": "en", "pt": "pt-BR"}


def resolve_email_locale(value: str | None) -> EmailLocale:
    """Un idioma desconocido (o un trabajo encolado antes de existir el
    parámetro) cae en español, el idioma de siempre."""
    return value if value in EMAIL_LOCALES else DEFAULT_EMAIL_LOCALE  # type: ignore[return-value]


CHROME: dict[EmailLocale, dict[str, str]] = {
    "es": {
        "tagline": "Coordinación de centros de acopio",
        "footer": "Plataforma de coordinación de donaciones humanitarias",
    },
    "en": {
        "tagline": "Collection center coordination",
        "footer": "Humanitarian donation coordination platform",
    },
    "pt": {
        "tagline": "Coordenação de centros de coleta",
        "footer": "Plataforma de coordenação de doações humanitárias",
    },
}

# Ruta de la página de confirmación en cada idioma (ver ROUTE_SLUGS en el front).
CONFIRM_PATH: dict[EmailLocale, str] = {
    "es": "/donar/confirmar",
    "en": "/en/donate/confirm",
    "pt": "/pt/doar/confirmar",
}

RECEPTION_LABEL: dict[EmailLocale, dict[str, str]] = {
    "es": {"RECEIVED": "Recibido", "MISSING": "No llegó", "REJECTED": "No aceptado"},
    "en": {"RECEIVED": "Received", "MISSING": "Did not arrive", "REJECTED": "Not accepted"},
    "pt": {"RECEIVED": "Recebido", "MISSING": "Não chegou", "REJECTED": "Não aceito"},
}

DONATION_EMAILS: dict[EmailLocale, dict[str, dict[str, str]]] = {
    "es": {
        "confirm": {
            "subject": "Confirma tu donación",
            "preheader": "Confirma tu correo para registrar tu donación y recibir tu código QR.",
            "title": "Confirma tu correo",
            "body": "Registraste una donación en Araguaney. Confirma este correo para que quede lista y recibas tu código QR. El enlace es de un solo uso.",
            "button": "Confirmar mi donación",
            "footer": "Si no registraste ninguna donación, ignora este correo o escríbenos a",
        },
        "registered": {
            "subject": "Tu donación {code} está lista",
            "preheader": "Tu donación quedó registrada. Lleva este código al centro de acopio.",
            "title": "Tu donación está lista",
            "body": "Ya quedó registrada. Muestra este código en el centro de acopio: quien te reciba lo escanea y solo verifica lo que traes, sin tener que capturarlo todo de nuevo.",
            "button": "Ver o editar mi donación",
            "code_label": "Tu código de donación",
            "note": "Puedes editar lo que llevas o cancelarla hasta que la entregues. Después de la entrega el registro queda como constancia y ya no se modifica.",
            "footer": "Si no reconoces esta donación, ignora este correo o escríbenos a",
        },
        "received": {
            "subject": "Recibimos tu donación {code}",
            "preheader": "Tu donación llegó al centro de acopio. Este es el resumen.",
            "title": "Recibimos tu donación",
            "body": "{center_name} recibió tu donación {code}. Gracias: lo que dejaste ya está en la cadena que la lleva a donde hace falta.",
            "note": "Si algo no coincide con lo que entregaste, escríbenos y lo revisamos con el centro.",
            "footer": "¿Dudas sobre esta donación? Escríbenos a",
        },
        "shipped": {
            "subject": "Tu donación {code} salió en un envío",
            "preheader": "Lo que donaste ya va en camino a donde hace falta.",
            "title": "Tu donación salió en un envío",
            "body": "Lo que entregaste con la donación {code} va en el envío {shipment_reference}, que acaba de salir del centro. Gracias por ser parte de esto.",
            "note": "Un envío se prepara con cajas de un solo tipo de producto y su manifiesto, para que pueda cruzar sin atorarse. Lo tuyo ya está en ese orden.",
            "footer": "¿Dudas sobre esta donación? Escríbenos a",
        },
    },
    "en": {
        "confirm": {
            "subject": "Confirm your donation",
            "preheader": "Confirm your email to register your donation and get your QR code.",
            "title": "Confirm your email",
            "body": "You registered a donation on Araguaney. Confirm this email so it is ready and you get your QR code. The link can be used only once.",
            "button": "Confirm my donation",
            "footer": "If you did not register a donation, ignore this email or write to us at",
        },
        "registered": {
            "subject": "Your donation {code} is ready",
            "preheader": "Your donation is registered. Bring this code to the collection center.",
            "title": "Your donation is ready",
            "body": "It is now registered. Show this code at the collection center: whoever receives you scans it and only checks what you bring, without entering everything again.",
            "button": "View or edit my donation",
            "code_label": "Your donation code",
            "note": "You can edit what you are bringing or cancel it until you drop it off. After drop-off the record stays as proof and can no longer be changed.",
            "footer": "If you do not recognize this donation, ignore this email or write to us at",
        },
        "received": {
            "subject": "We received your donation {code}",
            "preheader": "Your donation reached the collection center. Here is the summary.",
            "title": "We received your donation",
            "body": "{center_name} received your donation {code}. Thank you: what you left is already on its way to where it is needed.",
            "note": "If anything does not match what you dropped off, write to us and we will check it with the center.",
            "footer": "Questions about this donation? Write to us at",
        },
        "shipped": {
            "subject": "Your donation {code} left in a shipment",
            "preheader": "What you donated is on its way to where it is needed.",
            "title": "Your donation left in a shipment",
            "body": "What you dropped off with donation {code} is in shipment {shipment_reference}, which just left the center. Thank you for being part of this.",
            "note": "A shipment is packed in boxes of a single product type with its manifest, so it can cross without getting stuck. Yours is already in that order.",
            "footer": "Questions about this donation? Write to us at",
        },
    },
    "pt": {
        "confirm": {
            "subject": "Confirme sua doação",
            "preheader": "Confirme seu e-mail para registrar sua doação e receber seu QR code.",
            "title": "Confirme seu e-mail",
            "body": "Você registrou uma doação no Araguaney. Confirme este e-mail para que ela fique pronta e você receba seu QR code. O link só pode ser usado uma vez.",
            "button": "Confirmar minha doação",
            "footer": "Se você não registrou nenhuma doação, ignore este e-mail ou escreva para",
        },
        "registered": {
            "subject": "Sua doação {code} está pronta",
            "preheader": "Sua doação foi registrada. Leve este código ao centro de coleta.",
            "title": "Sua doação está pronta",
            "body": "Ela já foi registrada. Mostre este código no centro de coleta: quem receber você vai escaneá-lo e só conferir o que você trouxe, sem precisar registrar tudo de novo.",
            "button": "Ver ou editar minha doação",
            "code_label": "Seu código de doação",
            "note": "Você pode editar o que vai levar ou cancelar até entregá-la. Depois da entrega, o registro fica como comprovante e não pode mais ser alterado.",
            "footer": "Se você não reconhece esta doação, ignore este e-mail ou escreva para",
        },
        "received": {
            "subject": "Recebemos sua doação {code}",
            "preheader": "Sua doação chegou ao centro de coleta. Este é o resumo.",
            "title": "Recebemos sua doação",
            "body": "{center_name} recebeu sua doação {code}. Obrigado: o que você deixou já está a caminho de onde é necessário.",
            "note": "Se algo não corresponder ao que você entregou, escreva para nós e verificamos com o centro.",
            "footer": "Dúvidas sobre esta doação? Escreva para",
        },
        "shipped": {
            "subject": "Sua doação {code} saiu em um envio",
            "preheader": "O que você doou já está a caminho de onde é necessário.",
            "title": "Sua doação saiu em um envio",
            "body": "O que você entregou com a doação {code} está no envio {shipment_reference}, que acabou de sair do centro. Obrigado por fazer parte disso.",
            "note": "Um envio é preparado com caixas de um só tipo de produto e seu manifesto, para que possa passar sem ficar retido. O seu já está nessa ordem.",
            "footer": "Dúvidas sobre esta doação? Escreva para",
        },
    },
}


def donation_text(locale: str | None, email: str, **values: str) -> dict[str, str]:
    """Los textos de un correo de donación, con sus valores ya sustituidos."""
    raw = DONATION_EMAILS[resolve_email_locale(locale)][email]
    return {key: text.format(**values) for key, text in raw.items()}
