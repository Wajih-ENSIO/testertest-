import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { columns, tasks } from "@/db/schema";
import { loadState } from "@/lib/server";
import type { Difficulty, TaskKind } from "@/lib/game";

export const dynamic = "force-dynamic";

const uid = () => crypto.randomUUID().slice(0, 12);

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const title = String(body.title ?? "").trim().slice(0, 140);
  if (!title) return NextResponse.json({ error: "A quest needs a name." }, { status: 400 });

  const cols = await db.select().from(columns).orderBy(asc(columns.position));
  const target = cols.find((c) => c.id === body.columnId) ?? cols[0];
  const existing = await db.select().from(tasks).where(eq(tasks.columnId, target.id));
  const position = existing.length ? Math.max(...existing.map((t) => t.position)) + 1 : 0;

  const id = uid();
  const kind = (["quest", "daily", "habit"] as TaskKind[]).includes(body.kind) ? body.kind : "quest";
  const recurrence = kind === "quest" && (["none", "daily", "weekly", "monthly"] as const).includes(body.recurrence) ? body.recurrence : "none";
  await db.insert(tasks).values({
    id,
    columnId: target.id,
    title,
    notes: String(body.notes ?? "").slice(0, 1200),
    difficulty: (["trivial", "easy", "medium", "hard", "epic"] as Difficulty[]).includes(body.difficulty)
      ? body.difficulty
      : "medium",
    kind,
    tags: Array.isArray(body.tags) ? body.tags.map((t: unknown) => String(t)).slice(0, 6) : [],
    priority: (["low", "normal", "high", "urgent"] as const).includes(body.priority) ? body.priority : "normal",
    estimateMinutes: Number.isInteger(body.estimateMinutes) && body.estimateMinutes > 0 ? Math.min(body.estimateMinutes, 1440) : null,
    attribute: (["str", "dex", "con", "int", "wis", "cha"] as const).includes(body.attribute) ? body.attribute : null,
    recurrence,
    seriesId: recurrence === "none" ? null : id,
    subtasks: Array.isArray(body.subtasks) ? body.subtasks.slice(0, 30).map((s: unknown) => ({ id: crypto.randomUUID().slice(0, 12), title: String((s as { title?: unknown })?.title ?? "").trim().slice(0, 120), done: false })).filter((s: { title: string }) => s.title) : [],
    due: body.due ? String(body.due).slice(0, 10) : null,
    position,
  });

  const state = await loadState();
  const created = state.tasks.find((t) => t.id === id) ?? null;
  return NextResponse.json({
    state,
    fx: { sprite: "walk", title: "Quest inscribed", message: `${title} added to ${target.title}` },
    task: created,
  });
}
