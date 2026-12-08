import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { tasks } from "@/db/schema";
import { loadState, nudgeHabit } from "@/lib/server";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Params) {
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const [task] = await db.select().from(tasks).where(eq(tasks.id, id));
  if (!task) return NextResponse.json({ error: "Quest not found." }, { status: 404 });

  // Habit actions are processed by the game service so XP, level-ups, and history stay consistent.
  if (typeof body.delta === "number") {
    if (task.kind !== "habit") {
      return NextResponse.json({ error: "This quest is not a habit." }, { status: 400 });
    }
    const result = await nudgeHabit(id, body.delta);
    if (!result) return NextResponse.json({ error: "Quest or hero not found." }, { status: 404 });
    const state = await loadState();
    return NextResponse.json({ state, fx: result.fx });
  }

  const patch: Record<string, unknown> = {};
  if (typeof body.title === "string" && body.title.trim()) patch.title = body.title.trim().slice(0, 140);
  if (typeof body.notes === "string") patch.notes = body.notes.slice(0, 1200);
  if (typeof body.difficulty === "string") patch.difficulty = body.difficulty;
  if (["quest", "daily", "habit"].includes(body.kind)) {
    patch.kind = body.kind;
    if (body.kind !== "quest") { patch.recurrence = "none"; patch.seriesId = null; }
  }
  if (Array.isArray(body.tags)) patch.tags = body.tags.map((t: unknown) => String(t)).slice(0, 6);
  if (["low", "normal", "high", "urgent"].includes(body.priority)) patch.priority = body.priority;
  if (body.estimateMinutes === null || (Number.isInteger(body.estimateMinutes) && body.estimateMinutes > 0)) patch.estimateMinutes = body.estimateMinutes === null ? null : Math.min(body.estimateMinutes, 1440);
  if (body.attribute === null || ["str", "dex", "con", "int", "wis", "cha"].includes(body.attribute)) patch.attribute = body.attribute;
  if (task.kind === "quest" && body.kind !== "daily" && body.kind !== "habit" && ["none", "daily", "weekly", "monthly"].includes(body.recurrence)) {
    patch.recurrence = body.recurrence;
    patch.seriesId = body.recurrence === "none" ? null : task.seriesId ?? task.id;
  }
  if (Array.isArray(body.subtasks)) patch.subtasks = body.subtasks.slice(0, 30).map((s: unknown) => ({ id: String((s as { id?: unknown })?.id ?? crypto.randomUUID().slice(0, 12)), title: String((s as { title?: unknown })?.title ?? "").trim().slice(0, 120), done: Boolean((s as { done?: unknown })?.done) })).filter((s: { title: string }) => s.title);
  if (body.due !== undefined) patch.due = body.due ? String(body.due).slice(0, 10) : null;
  if (typeof body.recurrencePaused === "boolean") patch.recurrencePaused = body.recurrencePaused;
  if (typeof body.position === "number") patch.position = body.position;
  if (typeof body.columnId === "string") patch.columnId = body.columnId;

  if (typeof body.recurrencePaused === "boolean" && task.kind === "quest" && task.recurrence !== "none") {
    const seriesId = task.seriesId ?? task.id;
    if (task.seriesId) await db.update(tasks).set({ recurrencePaused: body.recurrencePaused }).where(eq(tasks.seriesId, seriesId));
    else await db.update(tasks).set({ recurrencePaused: body.recurrencePaused }).where(eq(tasks.id, id));
    delete patch.recurrencePaused;
  }
  if (Object.keys(patch).length) await db.update(tasks).set(patch).where(eq(tasks.id, id));
  const state = await loadState();
  return NextResponse.json({ state, fx: { message: "Quest updated" } });
}

export async function DELETE(_req: Request, { params }: Params) {
  const { id } = await params;
  const [task] = await db.select().from(tasks).where(eq(tasks.id, id));
  await db.delete(tasks).where(eq(tasks.id, id));
  const state = await loadState();
  return NextResponse.json({
    state,
    fx: { sprite: "idle", title: "Quest abandoned", message: task ? `${task.title} torn from the scroll` : "" },
  });
}


