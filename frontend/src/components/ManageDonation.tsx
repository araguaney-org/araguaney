"use client"

import { useState } from "react"

import {
  cancelManagedDonation,
  confirmPhoto,
  deletePhoto,
  getPhotoUploadUrl,
  getPhotoUrl,
  updateManagedItems,
  type ManagedDonation as Donation,
  type ManagedPhoto,
} from "@/lib/donation-actions"
import type { Locale } from "@/lib/routes"

const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"]
const MAX_PHOTO_BYTES = 5 * 1024 * 1024
const MAX_PHOTOS = 5

/* Textos de la página de gestión. Llega desde el correo de la donación, que
 * sale en el idioma en que se anunció; la página sigue en ese mismo idioma. */
const TEXT: Record<Locale, {
  saved: string
  cancelled: string
  badType: string
  tooBig: string
  prepareFailed: string
  uploadFailed: string
  registerFailed: string
  deleteFailed: string
  yourDonation: string
  isCancelled: string
  alreadyReceived: string
  itemsH2: string
  itemsHelp: string
  addAnother: string
  photosH2: string
  photosHelp: (max: number) => string
  photo: (n: number) => string
  view: string
  remove: string
  uploading: string
  addPhoto: string
  saving: string
  save: string
  confirmCancel: string
  yesCancel: string
  no: string
  cancelDonation: string
}> = {
  es: {
    saved: "Guardamos los cambios.",
    cancelled: "Cancelamos tu donación. Gracias de todas formas.",
    badType: "Solo aceptamos fotos JPEG, PNG o WebP.",
    tooBig: "Cada foto puede pesar hasta 5 MB.",
    prepareFailed: "No pudimos preparar la subida. Inténtalo de nuevo.",
    uploadFailed: "No pudimos subir la foto. Revisa tu conexión e inténtalo de nuevo.",
    registerFailed: "La foto se subió pero no pudimos registrarla. Inténtalo de nuevo.",
    deleteFailed: "No pudimos borrar la foto.",
    yourDonation: "Tu donación",
    isCancelled: "Esta donación está cancelada.",
    alreadyReceived: "El centro ya recibió esta donación, así que aquí solo puedes consultarla.",
    itemsH2: "Qué vas a donar",
    itemsHelp: "Escríbelo como lo dirías. En el centro verifican lo que traes contra esta lista.",
    addAnother: "+ Agregar otro",
    photosH2: "Fotos (opcional)",
    photosHelp: (max) =>
      `Ayudan al centro a saber qué esperar. No se publican: solo las ve el centro que recibe tu donación. Hasta ${max}, de 5 MB cada una.`,
    photo: (n) => `Foto ${n}`,
    view: "Ver",
    remove: "Quitar",
    uploading: "Subiendo…",
    addPhoto: "Agregar una foto",
    saving: "Guardando…",
    save: "Guardar cambios",
    confirmCancel: "¿Seguro? Esto no se puede deshacer.",
    yesCancel: "Sí, cancelar",
    no: "No",
    cancelDonation: "Cancelar mi donación",
  },
  en: {
    saved: "Your changes are saved.",
    cancelled: "We cancelled your donation. Thank you anyway.",
    badType: "We only accept JPEG, PNG or WebP photos.",
    tooBig: "Each photo can be up to 5 MB.",
    prepareFailed: "We could not prepare the upload. Please try again.",
    uploadFailed: "We could not upload the photo. Check your connection and try again.",
    registerFailed: "The photo was uploaded but we could not register it. Please try again.",
    deleteFailed: "We could not delete the photo.",
    yourDonation: "Your donation",
    isCancelled: "This donation is cancelled.",
    alreadyReceived: "The center already received this donation, so you can only view it here.",
    itemsH2: "What you will donate",
    itemsHelp: "Write it the way you would say it. At the center they check what you bring against this list.",
    addAnother: "+ Add another",
    photosH2: "Photos (optional)",
    photosHelp: (max) =>
      `They help the center know what to expect. They are not published: only the center that receives your donation sees them. Up to ${max}, 5 MB each.`,
    photo: (n) => `Photo ${n}`,
    view: "View",
    remove: "Remove",
    uploading: "Uploading…",
    addPhoto: "Add a photo",
    saving: "Saving…",
    save: "Save changes",
    confirmCancel: "Are you sure? This cannot be undone.",
    yesCancel: "Yes, cancel",
    no: "No",
    cancelDonation: "Cancel my donation",
  },
  pt: {
    saved: "Salvamos as alterações.",
    cancelled: "Cancelamos sua doação. Obrigado mesmo assim.",
    badType: "Só aceitamos fotos JPEG, PNG ou WebP.",
    tooBig: "Cada foto pode ter até 5 MB.",
    prepareFailed: "Não conseguimos preparar o envio. Tente de novo.",
    uploadFailed: "Não conseguimos enviar a foto. Verifique sua conexão e tente de novo.",
    registerFailed: "A foto foi enviada, mas não conseguimos registrá-la. Tente de novo.",
    deleteFailed: "Não conseguimos apagar a foto.",
    yourDonation: "Sua doação",
    isCancelled: "Esta doação está cancelada.",
    alreadyReceived: "O centro já recebeu esta doação, então aqui você só pode consultá-la.",
    itemsH2: "O que você vai doar",
    itemsHelp: "Escreva como você diria. No centro, conferem o que você trouxer com esta lista.",
    addAnother: "+ Adicionar outro",
    photosH2: "Fotos (opcional)",
    photosHelp: (max) =>
      `Ajudam o centro a saber o que esperar. Não são publicadas: só o centro que recebe sua doação as vê. Até ${max}, de 5 MB cada.`,
    photo: (n) => `Foto ${n}`,
    view: "Ver",
    remove: "Remover",
    uploading: "Enviando…",
    addPhoto: "Adicionar uma foto",
    saving: "Salvando…",
    save: "Salvar alterações",
    confirmCancel: "Tem certeza? Isso não pode ser desfeito.",
    yesCancel: "Sim, cancelar",
    no: "Não",
    cancelDonation: "Cancelar minha doação",
  },
}

interface Row {
  key: string
  free_text: string
  quantity: string
  unit: string
}

const toRows = (d: Donation): Row[] =>
  d.items.map((i) => ({
    key: i.id ?? crypto.randomUUID(),
    free_text: i.free_text ?? "",
    quantity: String(i.quantity),
    unit: i.unit,
  }))

export default function ManageDonation({
  token,
  donation,
  locale = "es",
}: {
  token: string
  donation: Donation
  locale?: Locale
}) {
  const t = TEXT[locale]
  const [rows, setRows] = useState<Row[]>(toRows(donation))
  const [photos, setPhotos] = useState<ManagedPhoto[]>(donation.photos ?? [])
  const [status, setStatus] = useState(donation.status)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [confirmingCancel, setConfirmingCancel] = useState(false)

  // Desde que el centro la recibe manda su inventario: aquí solo se lee.
  const editable = status === "REGISTERED"

  const setRow = (key: string, field: keyof Row, value: string) =>
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, [field]: value } : r)))

  async function save() {
    setSaving(true)
    setError(null)
    setMessage(null)
    const items = rows
      .filter((r) => r.free_text.trim() && r.unit.trim())
      .map((r) => ({
        free_text: r.free_text.trim(),
        quantity: parseInt(r.quantity, 10) || 1,
        unit: r.unit.trim(),
      }))

    const result = await updateManagedItems(token, items, locale)
    setSaving(false)
    if (result.ok) setMessage(t.saved)
    else setError(result.error)
  }

  async function cancel() {
    setSaving(true)
    const result = await cancelManagedDonation(token, locale)
    setSaving(false)
    if (result.ok) {
      setStatus("CANCELLED")
      setMessage(t.cancelled)
    } else {
      setError(result.error)
    }
  }

  async function upload(file: File) {
    setError(null)
    if (!PHOTO_TYPES.includes(file.type)) {
      setError(t.badType)
      return
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setError(t.tooBig)
      return
    }

    setUploading(true)
    // Tres pasos: pedir la URL firmada, subir directo al almacenamiento y
    // avisarle al backend. La foto nunca pasa por nuestro servidor.
    const target = await getPhotoUploadUrl(token, file.type, file.size)
    if (target === null) {
      setUploading(false)
      setError(t.prepareFailed)
      return
    }

    try {
      const put = await fetch(target.upload_url, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      })
      if (!put.ok) throw new Error("upload failed")
    } catch {
      setUploading(false)
      setError(t.uploadFailed)
      return
    }

    const photo = await confirmPhoto(token, target.storage_key, file.type, file.size)
    setUploading(false)
    if (photo === null) setError(t.registerFailed)
    else setPhotos((ps) => [...ps, photo])
  }

  async function viewPhoto(photoId: string) {
    const url = await getPhotoUrl(token, photoId)
    if (url) window.open(url, "_blank", "noopener,noreferrer")
  }

  async function removePhoto(photoId: string) {
    if (await deletePhoto(token, photoId)) {
      setPhotos((ps) => ps.filter((p) => p.id !== photoId))
    } else {
      setError(t.deleteFailed)
    }
  }

  const input =
    "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-amber-400 disabled:bg-zinc-50 disabled:text-zinc-500"

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">{t.yourDonation}</p>
        <h1 className="font-mono text-2xl font-bold text-zinc-900">{donation.code}</h1>
        {!editable && (
          <p className="mt-2 rounded-lg bg-zinc-100 px-3 py-2 text-sm text-zinc-600">
            {status === "CANCELLED"
              ? t.isCancelled
              : t.alreadyReceived}
          </p>
        )}
      </div>

      <section>
        <h2 className="text-sm font-semibold text-zinc-900">{t.itemsH2}</h2>
        <p className="mb-3 text-xs text-zinc-500">
          {t.itemsHelp}
        </p>
        <div className="space-y-3">
          {rows.map((r) => (
            <div key={r.key} className="grid grid-cols-12 gap-2">
              <input
                className={`${input} col-span-12 sm:col-span-6`}
                value={r.free_text}
                disabled={!editable}
                onChange={(e) => setRow(r.key, "free_text", e.target.value)}
              />
              <input
                className={`${input} col-span-4 sm:col-span-2`}
                type="number"
                min={1}
                value={r.quantity}
                disabled={!editable}
                onChange={(e) => setRow(r.key, "quantity", e.target.value)}
              />
              <input
                className={`${input} col-span-5 sm:col-span-3`}
                value={r.unit}
                disabled={!editable}
                onChange={(e) => setRow(r.key, "unit", e.target.value)}
              />
              {editable && rows.length > 1 && (
                <button
                  type="button"
                  onClick={() => setRows((rs) => rs.filter((x) => x.key !== r.key))}
                  className="col-span-3 text-xs text-zinc-400 hover:text-zinc-700 sm:col-span-1"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>
        {editable && (
          <button
            type="button"
            onClick={() =>
              setRows((rs) => [...rs, { key: crypto.randomUUID(), free_text: "", quantity: "1", unit: "" }])
            }
            className="mt-3 text-sm text-amber-700 hover:underline"
          >
            {t.addAnother}
          </button>
        )}
      </section>

      <section>
        <h2 className="text-sm font-semibold text-zinc-900">{t.photosH2}</h2>
        <p className="mb-3 text-xs text-zinc-500">
          {t.photosHelp(MAX_PHOTOS)}
        </p>

        {photos.length > 0 && (
          <ul className="mb-3 space-y-2">
            {photos.map((p, i) => (
              <li
                key={p.id}
                className="flex items-center justify-between rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm"
              >
                <span className="text-zinc-700">{t.photo(i + 1)}</span>
                <span className="flex gap-3">
                  <button type="button" onClick={() => viewPhoto(p.id)} className="text-amber-700 hover:underline">
                    {t.view}
                  </button>
                  {editable && (
                    <button type="button" onClick={() => removePhoto(p.id)} className="text-zinc-400 hover:text-zinc-700">
                      {t.remove}
                    </button>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}

        {editable && photos.length < MAX_PHOTOS && (
          <label className="inline-block cursor-pointer rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-50">
            {uploading ? t.uploading : t.addPhoto}
            <input
              type="file"
              accept={PHOTO_TYPES.join(",")}
              className="hidden"
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0]
                e.target.value = ""          // permite volver a elegir la misma
                if (file) upload(file)
              }}
            />
          </label>
        )}
      </section>

      {message && <p className="text-sm text-emerald-700">{message}</p>}
      {error && <p className="text-sm text-red-700">{error}</p>}

      {editable && (
        <div className="flex flex-wrap items-center gap-4 border-t border-zinc-200 pt-6">
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="rounded-xl bg-amber-400 px-6 py-3 text-sm font-semibold text-amber-950 hover:opacity-90 disabled:opacity-50"
          >
            {saving ? t.saving : t.save}
          </button>

          {confirmingCancel ? (
            <span className="flex items-center gap-3 text-sm">
              <span className="text-zinc-600">{t.confirmCancel}</span>
              <button type="button" onClick={cancel} disabled={saving} className="font-medium text-red-700 hover:underline">
                {t.yesCancel}
              </button>
              <button type="button" onClick={() => setConfirmingCancel(false)} className="text-zinc-500 hover:underline">
                {t.no}
              </button>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingCancel(true)}
              className="text-sm text-zinc-500 hover:text-red-700 hover:underline"
            >
              {t.cancelDonation}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
