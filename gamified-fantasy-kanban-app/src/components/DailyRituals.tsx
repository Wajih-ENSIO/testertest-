"use client";

import { useMemo, useState } from "react";
import { useGame } from "@/lib/store";
import { dayKey } from "@/lib/game";
import { Icon } from "./icons";

type Ritual = {
  title: string;
  description: string;
  minutes: number;
  difficulty: "trivial" | "easy" | "medium";
  attribute: "str" | "dex" | "con" | "int" | "wis" | "cha";
  tags: string[];
};

const RITUALS: Ritual[] = [
  { title: "Set the day's compass", description: "Choose the one important outcome and your first concrete step.", minutes: 5, difficulty: "trivial", attribute: "int", tags: ["planning"] },
  { title: "Drink from the well", description: "Take a hydration pause and refill your water.", minutes: 2, difficulty: "trivial", attribute: "con", tags: ["wellbeing"] },
  { title: "Leave the chair", description: "Walk, stretch or take a short movement break between desk sessions.", minutes: 8, difficulty: "easy", attribute: "con", tags: ["movement"] },
  { title: "Protect a focus block", description: "Give one meaningful task 25 minutes without switching context.", minutes: 25, difficulty: "medium", attribute: "int", tags: ["work", "study"] },
  { title: "Read a few pages", description: "Spend 15–20 minutes learning something useful or interesting.", minutes: 20, difficulty: "easy", attribute: "int", tags: ["learning"] },
  { title: "Restore the camp", description: "Reset your desk or one small area so tomorrow starts lighter.", minutes: 5, difficulty: "trivial", attribute: "wis", tags: ["home"] },
  { title: "Close the day's ledger", description: "Name one win, one loose end and one thing to let go of.", minutes: 5, difficulty: "easy", attribute: "wis", tags: ["reflection"] },
  { title: "Prepare tomorrow's first step", description: "Write down the first action so you don't have to decide in the morning.", minutes: 3, difficulty: "trivial", attribute: "int", tags: ["planning"] },
];

const STARTER_TITLES = ["Set the day's compass", "Leave the chair", "Close the day's ledger"];

export function DailyRituals() {
  const { state, createTask, busy } = useGame();
  const [addingPack, setAddingPack] = useState(false);
  const doneId = state?.columns.find((column) => column.kind === "done")?.id;
  const activeId = state?.columns.find((column) => column.kind === "active")?.id ?? state?.columns[0]?.id;
  const today = dayKey();
  const weeklyReviewExists = (state?.tasks ?? []).some((task) => task.title === "Review the week" && task.recurrence === "weekly" && task.columnId !== doneId);
  const openTitles = useMemo(() => new Set(
    (state?.tasks ?? [])
      .filter((task) => task.kind === "daily" && task.columnId !== doneId)
      .map((task) => task.title),
  ), [state?.tasks, doneId]);
  const completedToday = useMemo(() => new Set(
    (state?.tasks ?? [])
      .filter((task) => task.kind === "daily" && task.completedAt && dayKey(new Date(task.completedAt)) === today)
      .map((task) => task.title),
  ), [state?.tasks, today]);

  const addRitual = async (ritual: Ritual) => {
    await createTask({
      title: ritual.title,
      notes: ritual.description,
      kind: "daily",
      difficulty: ritual.difficulty,
      priority: "normal",
      estimateMinutes: ritual.minutes,
      attribute: ritual.attribute,
      tags: ritual.tags,
      columnId: activeId,
    });
  };

  const addStarterPack = async () => {
    setAddingPack(true);
    try {
      for (const ritual of RITUALS.filter((item) => STARTER_TITLES.includes(item.title))) {
        if (!openTitles.has(ritual.title) && !completedToday.has(ritual.title)) await addRitual(ritual);
      }
    } finally {
      setAddingPack(false);
    }
  };

  return (
    <section className="panel p-3 sm:p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-pixel text-[10px] uppercase tracking-[0.16em] text-gold/80">A steadier rhythm</p>
          <h3 className="title-carve mt-1 text-xl">Daily quest suggestions</h3>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-parchment-dim">Small anchors for planning, movement, focus and reflection. Pick the ones that fit the day; none are compulsory.</p>
        </div>
        <button className="btn btn-gold !py-2 !text-[11px]" onClick={() => void addStarterPack()} disabled={busy || addingPack}>
          <Icon name="sparkle" size={12} /> {addingPack ? "Adding…" : "Add 3 daily anchors"}
        </button>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
        {RITUALS.map((ritual) => {
          const exists = openTitles.has(ritual.title);
          const done = completedToday.has(ritual.title);
          return (
            <article key={ritual.title} className="rounded-xl border border-edge/70 bg-stone/65 p-3">
              <div className="flex items-start justify-between gap-2">
                <h4 className="text-sm font-semibold text-parchment">{ritual.title}</h4>
                <span className="chip shrink-0 text-parchment-dim">{ritual.minutes}m</span>
              </div>
              <p className="mt-1 min-h-10 text-[11px] leading-relaxed text-parchment-dim">{ritual.description}</p>
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="chip text-arcane">{ritual.attribute.toUpperCase()}</span>
                <button
                  className="btn btn-ghost !py-1 !px-2 !text-[10px]"
                  disabled={busy || exists || done}
                  onClick={() => void addRitual(ritual)}
                >
                  {done ? "Done today" : exists ? "On your list" : "Add daily"}
                </button>
              </div>
            </article>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gold/25 bg-gold/5 p-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-parchment">Review the week</p>
          <p className="mt-0.5 text-[11px] text-parchment-dim">A 20-minute weekly quest to notice what worked, clear stale tasks and choose next week's priorities.</p>
        </div>
        <button
          className="btn btn-ghost !py-1.5 !text-[11px]"
          disabled={busy || weeklyReviewExists}
          onClick={() => void createTask({ title: "Review the week", notes: "What moved forward? What got stuck? What can be simplified? Choose three priorities for the coming week.", kind: "quest", recurrence: "weekly", difficulty: "medium", priority: "normal", estimateMinutes: 20, attribute: "wis", tags: ["planning", "reflection"], columnId: activeId })}
        >
          {weeklyReviewExists ? "Already scheduled" : "Add weekly quest"}
        </button>
      </div>
      <p className="mt-3 text-[10px] text-parchment-dim">Suggested starter rhythm: morning compass · one movement break · evening ledger. Start with three anchors, then add more only if they genuinely help.</p>
    </section>
  );
}
