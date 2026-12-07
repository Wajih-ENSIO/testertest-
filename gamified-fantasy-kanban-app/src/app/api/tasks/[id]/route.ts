import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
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

  // Habit nudges are atomic. Positive actions earn a small reward; a slip is
  // recorded without taking HP, XP, gold, or the habit streak away.
  if (typeof body.delta === "number") {
    const delta = body.delta > 0 ? 1 : -1;
    const outcome = await db.transaction(async (tx) => {
      const [lockedTask] = await tx.select().from(tasks).where(eq(tasks.id, id)).for("update");
      if (!lockedTask) return null;
      const [hero] = await tx.select().from(heroes).where(eq(heroes.id, HERO_ID)).for("update");
      if (!hero) return null;

      if (delta > 0) {
        const d = DIFFICULTIES[lockedTask.difficulty as Difficulty];
        const xp = Math.round(d.xp * 0.35);
        const gold = Math.round(d.gold * 0.3);
        await tx.update(heroes).set({ xp: hero.xp + xp, gold: hero.gold + gold }).where(eq(heroes.id, HERO_ID));
        await tx.update(tasks)
          .set({ value: lockedTask.value + 0.5, streak: lockedTask.streak + 1, completions: lockedTask.completions + 1 })
          .where(eq(tasks.id, id));
        return { xp, gold, delta };
      }

      await tx.update(tasks).set({ value: lockedTask.value - 0.5 }).where(eq(tasks.id, id));
      return { xp: 0, gold: 0, delta };
    });
    if (!outcome) return NextResponse.json({ error: "Quest or hero not found." }, { status: 404 });
    const state = await loadState();
    return NextResponse.json({
      state,
      fx: outcome.delta > 0
        ? {
            xp: outcome.xp,
            gold: outcome.gold,
            sprite: "attack",
            title: "Habit kept",
            message: `${task.title} · +${outcome.xp} XP · +${outcome.gold} gold`,
          }
        : {
            sprite: "idle",
            title: "A moment to learn",
            message: `${task.title} recorded as a setback. Your progress and health remain intact.`,
          },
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


