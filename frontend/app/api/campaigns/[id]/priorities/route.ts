import { auth } from "@/auth"
import { NextRequest, NextResponse } from "next/server"

const API_URL = process.env.API_URL ?? "http://localhost:8000"

type Params = { params: Promise<{ id: string }> }

// Lectura del editor de prioridades. Las escrituras van por server actions.
export async function GET(_request: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.accessToken) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 })

  const { id } = await params
  const res = await fetch(`${API_URL}/v1/campaigns/${encodeURIComponent(id)}/priorities`, {
    headers: { Authorization: `Bearer ${session.accessToken}` },
    next: { revalidate: 0 },
  })
  const body = await res.json().catch(() => ({ error: { code: "UPSTREAM", message: "Error" } }))
  return NextResponse.json(body, { status: res.status })
}
