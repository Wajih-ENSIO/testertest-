import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { heroes, tasks } from "@/db/schema";
import { HERO_ID, loadState } from "@/lib/server";
import { DIFFICULTIES, type Difficulty } from "@/lib/game";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Params) {
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const [task] = await db.select().from(tasks).where(eq(tasks.id, id));
  if (!task) return NextResponse.json({ error: "Quest not found." }, { status: 404 });

  // Habit-style +/− nudge
  if (typeof body.delta === "number") {
    const delta = body.delta > 0 ? 1 : -1;
    const d = DIFFICULTIES[task.difficulty as Difficulty];
    const [hero] = await db.select().from(heroes).where(eq(heroes.id, HERO_ID));
    if (delta > 0) {
      const xp = Math.round(d.xp * 0.35);
      const gold = Math.round(d.gold * 0.3);
      await db.update(heroes).set({ xp: hero.xp + xp, gold: hero.gold + gold }).where(eq(heroes.id, HERO_ID));
      await db
        .update(tasks)
        .set({ value: sql`${tasks.value} + 0.5`, streak: task.streak + 1, completions: task.completions + 1 })
        .where(eq(tasks.id, id));
      const state = await loadState();
      return NextResponse.json({
        state,
        fx: {
          xp,
          gold,
          sprite: "attack",
          title: "Habit kept",
          message: `${task.title} · +${xp} XP · +${gold} gold`,
        },
      });
    }
    const loss = Math.round(d.hp * 0.6);
    await db
      .update(heroes)
      .set({ hp: sql`GREATEST(0, ${heroes.hp} - ${loss})` })
      .where(eq(heroes.id, HERO_ID));
    await db.update(tasks).set({ value: sql`${tasks.value} - 0.5`, streak: 0 }).where(eq(tasks.id, id));
    const state = await loadState();
    return NextResponse.json({
      state,
      fx: { hp: -loss, sprite: "hurt", title: "Habit slipped", message: `${task.title} · −${loss} HP` },
    });
  }

  const patch: Record<string, unknown> = {};
  if (typeof body.title === "string" && body.title.trim()) patch.title = body.title.trim().slice(0, 140);
  if (typeof body.notes === "string") patch.notes = body.notes.slice(0, 1200);
  if (typeof body.difficulty === "string") patch.difficulty = body.difficulty;
  if (typeof body.kind === "string") patch.kind = body.kind;
  if (Array.isArray(body.tags)) patch.tags = body.tags.map((t: unknown) => String(t)).slice(0, 6);
  if (body.due !== undefined) patch.due = body.due ? String(body.due).slice(0, 10) : null;
  if (typeof body.position === "number") patch.position = body.position;
  if (typeof body.columnId === "string") patch.columnId = body.columnId;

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


