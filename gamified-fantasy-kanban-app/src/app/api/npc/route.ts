import { NextResponse } from "next/server";
import { loadState, npcTalk } from "@/lib/server";

export const dynamic = "force-dynamic";

const INTENTS = ["chat", "greet", "tip", "gift", "bounty"] as const;

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const intent = (INTENTS as readonly string[]).includes(String(body.intent))
    ? (String(body.intent) as (typeof INTENTS)[number])
    : "chat";
  const { fx, npcLine } = await npcTalk(intent);
  const state = await loadState();
  return NextResponse.json({ state, fx, npcLine });
}
