import { NextResponse } from "next/server";
import { ensureRealm } from "@/lib/server";

export const dynamic = "force-dynamic";

export async function POST() {
  await ensureRealm();
  return NextResponse.json({ ok: true });
}
