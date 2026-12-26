# Rotación de secretos

Qué hacer cuando un secreto se filtra o hay que cambiarlo. Este documento no
guarda ningún valor: dice dónde vive cada secreto, qué se rompe al cambiarlo y en
qué orden hacerlo para no tumbar la operación.

Regla general: **un secreto filtrado se rota el mismo día.** Si además se sospecha
que alguien lo usó, revisar la auditoría (`/studio/audit`) y Sentry de esas fechas.

Para generar un valor nuevo:

```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

---

## `SECRET_KEY` (firma de los JWT)

- **Dónde:** Railway, servicios `araguaney backend` y `araguaney worker`.
- **Qué se rompe:** todos los tokens de acceso y los tokens parciales del segundo
  factor dejan de valer. Todo el mundo, web y app, vuelve a iniciar sesión. Los
  refresh tokens no dependen de esta llave (se guardan con hash), pero el token de
  acceso que emiten sí, así que la sesión se recupera sola con el siguiente
  refresh.
- **Orden:** cambiarla en los dos servicios a la vez y redesplegar.
- **No afecta** las columnas cifradas, siempre que `ENCRYPTION_KEY` esté definida.
  En producción el arranque falla sin ella (`app/utils/production_guard.py`).

## `ENCRYPTION_KEY` (columnas cifradas)

- **Dónde:** Railway, backend y worker, con el **mismo** valor.
- **Qué cifra:** los secretos TOTP del segundo factor, entre otras columnas.
- **Qué se rompe:** cambiarla sin más deja ilegible todo lo cifrado con la anterior.
  Quien tenga segundo factor ya no podría completar el inicio de sesión.
- **Orden:** hoy `app/utils/crypto.py` usa una sola llave, así que rotarla exige un
  paso de recifrado: descifrar con la llave vieja y volver a cifrar con la nueva,
  en una sola transacción. Ese script todavía no existe. Si la llave se filtró y
  no hay tiempo para escribirlo, la salida segura es pedir a quien tenga segundo
  factor que lo desactive y lo vuelva a configurar, y borrar los secretos viejos.

## `INTERNAL_API_SECRET` (firma del servidor de Next)

- **Dónde:** Railway (backend) y Vercel (producción), con el **mismo** valor.
- **Qué firma:** la IP del visitante y las escrituras públicas que mandan correo
  (`X-Internal-Auth`). Con `REQUIRE_SIGNED_PUBLIC_WRITES=true`, si los dos valores
  no coinciden se rompen donar, la solicitud de centro y unirse por enlace.
- **Orden:**
  1. En Railway, poner `REQUIRE_SIGNED_PUBLIC_WRITES=false`.
  2. Cambiar el valor en Railway y en Vercel, y redesplegar los dos.
  3. Iniciar sesión en la web y buscar en el log del backend
     `Firma interna del servidor de Next verificada`. Si sale
     `Firma interna inválida`, los valores no coinciden.
  4. Volver a poner `REQUIRE_SIGNED_PUBLIC_WRITES=true`.

## `CLOUDFLARE_SHARED_SECRET` (modo Cloudflare-only)

- **Dónde:** Railway (backend), Vercel (producción) y la Transform Rule de
  Cloudflare que agrega `X-Origin-Auth`.
- **Qué se rompe:** con `CLOUDFLARE_ONLY=true`, un valor que no coincide bloquea
  todas las peticiones con 403, incluido el login.
- **Orden:**
  1. En Railway, poner `CLOUDFLARE_ONLY=false`.
  2. Cambiar el valor en la Transform Rule de Cloudflare, en Railway y en Vercel, y
     redesplegar.
  3. Comprobar que la web y la API responden.
  4. Volver a poner `CLOUDFLARE_ONLY=true`.

## `RESEND_WEBHOOK_SECRET` y `RESEND_API_KEY`

- **Dónde:** el panel de Resend y Railway (backend y worker para la API key).
- **Qué se rompe:** con el secreto del webhook desalineado, los rebotes de correo
  dejan de registrarse; con la API key revocada, no sale ningún correo.
- **Orden:** generar el valor nuevo en Resend, ponerlo en Railway, redesplegar y
  revocar el viejo en Resend.

## Credenciales de terceros (Sentry, Firebase, Cloudinary, proveedor de IA)

Se generan y revocan en el panel de cada proveedor. Orden: crear la nueva, ponerla
en Railway o Vercel, redesplegar, comprobar y solo entonces revocar la vieja.
