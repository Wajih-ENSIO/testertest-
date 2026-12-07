import { NextResponse } from "next/server";
import { loadState, runAction, type CampAction } from "@/lib/server";

export const dynamic = "force-dynamic";

const ALLOWED: CampAction[] = [
  "drink",
  "rest",
  "sharpen",
  "meditate",
  "pet",
  "use",
  "buy",
  "equip",
  "unequip",
  "allocate",
  "nightfall",
  "revive",
  "rename",
];

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const action = String(body.action ?? "") as CampAction;
  if (!ALLOWED.includes(action)) {
    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  }
  const { fx } = await runAction(action, {
    itemId: body.itemId ? String(body.itemId) : undefined,
    stat: body.stat,
    name: body.name ? String(body.name) : undefined,
  });
  const state = await loadState();
  return NextResponse.json({ state, fx });
}
