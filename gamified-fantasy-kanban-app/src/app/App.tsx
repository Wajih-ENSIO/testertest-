"use client";

import { useCallback, useEffect, useState } from "react";
import { GameProvider, useGame, type GameState } from "@/lib/store";
import { HeroPanel } from "@/components/HeroPanel";
import { SagePanel, LedgerPanel } from "@/components/SagePanel";
import { Board } from "@/components/Board";
import { TaskDialog, type DialogTarget } from "@/components/TaskDialog";
import { AmbientDust, Bar, FallenOverlay, LevelUpOverlay, Toasts } from "@/components/Fx";
import { Icon, type IconName } from "@/components/icons";
import type { Task } from "@/db/schema";
import { levelProgress } from "@/lib/game";

type MobileTab = "hero" | "board" | "sage" | "log";

export default function App({ initial }: { initial: GameState | null }) {
  return (
    <GameProvider initial={initial}>
      <Shell />
    </GameProvider>
  );
}

function Shell() {
  const { state, ready } = useGame();
  const [dialog, setDialog] = useState<DialogTarget>(null);
  const [tab, setTab] = useState<MobileTab>("board");
  const [ledgerTab, setLedgerTab] = useState<"market" | "satchel" | "chronicle">("chronicle");

  const onEdit = useCallback((task: Task | null, columnId?: string) => setDialog({ task, columnId }), []);

  useEffect(() => {
    document.body.style.overflow = dialog ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [dialog]);

  // Desktop shortcut: N inscribes a new quest.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      const typing = el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable);
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key.toLowerCase() === "n" && !dialog) {
        e.preventDefault();
        onEdit(null);
      }
      if (e.key.toLowerCase() === "m") {
        setLedgerTab((t) => (t === "market" ? "chronicle" : "market"));
        setTab("log");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dialog, onEdit]);

  if (!ready || !state) return <BootScreen />;

  const hero = state.hero;
  const { need, pct } = levelProgress(hero.level, hero.xp);
  const doneCol = state.columns.find((c) => c.kind === "done");
  const openCount = state.tasks.filter((t) => t.columnId !== doneCol?.id).length;
  const doneCount = state.tasks.filter((t) => t.columnId === doneCol?.id).length;

  return (
    <div className="relative min-h-dvh">
      <div className="realm-bg" aria-hidden />
      <AmbientDust count={14} />
      <div className="vignette" aria-hidden />

      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[1560px] flex-col px-2.5 pb-[calc(env(safe-area-inset-bottom)+74px)] pt-2.5 lg:px-5 lg:pb-5">
        {/* ---------------- Top bar ---------------- */}
        <header className="panel mb-2.5 px-3 py-2 lg:mb-3.5 lg:px-4">
         <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-2.5">
            <span className="relative grid size-9 shrink-0 place-items-center rounded-lg border border-gold/40 bg-[linear-gradient(180deg,#3a2c62,#1a1233)]">
              <span className="glow-pulse absolute inset-0 rounded-lg" style={{ background: "radial-gradient(circle, rgba(242,193,78,0.3), transparent 70%)" }} />
              <Icon name="sword" size={17} className="relative text-gold" />
            </span>
            <div className="leading-none">
              <h1 className="title-carve text-[17px] lg:text-[20px]">
                CODEX
              </h1>
              <p className="mt-0.5 font-pixel text-[8.5px] uppercase tracking-[0.22em] text-parchment-dim/75 lg:text-[9.5px]">
                Your life · Your character · Your campaign
              </p>
            </div>
          </div>

          <div className="mx-1 hidden h-8 w-px bg-white/10 sm:block" />

          {/* hero strip (desktop) */}
          <div className="hidden min-w-0 flex-1 items-center gap-3 sm:flex">
            <Stat icon="heart" value={`${Math.round(hero.hp)}/${hero.maxHp}`} color={hero.hp / hero.maxHp < 0.3 ? "#ff5c72" : "#e0455b"} label="HP" />
            <Stat icon="sparkle" value={`${hero.xp}/${need}`} color="#63b3ff" label="XP" bar={pct} />
            <Stat icon="gem" value={`${Math.round(hero.mp)}/${hero.maxMp}`} color="#a76bf0" label="MP" />
            <Stat icon="coin" value={hero.gold} color="#f2c14e" label="Gold" />
            <Stat icon="flame" value={hero.streak} color="#f0803c" label="Streak" />
            <Stat icon="scroll" value={`${openCount}/${doneCount}`} color="#9d8cff" label="Open/Done" />
          </div>

          <div className="ml-auto flex items-center gap-1.5">
            <span className="hidden items-center gap-1.5 rounded-lg border border-gold/30 bg-gold/10 px-2 py-1 md:flex">
              <span className="grid size-5 place-items-center rounded-full border border-gold/50 bg-void/60 font-pixel text-[10px] text-gold">
                {hero.level}
              </span>
              <span className="font-pixel text-[10px] uppercase tracking-[0.1em] text-gold/90">{hero.epithet}</span>
            </span>
            <button className="btn btn-gold !py-1.5 !text-[11px]" onClick={() => onEdit(null)}>
              <Icon name="plus" size={13} />
              <span className="hidden sm:inline">New</span>
            </button>
          </div>
         </div>

          {/* compact vitals — small screens */}
          <div className="mt-2 flex items-center gap-2 sm:hidden">
            <div className="flex-1">
              <Bar
                value={hero.hp}
                max={hero.maxHp}
                color={hero.hp / hero.maxHp < 0.3 ? "#ff5c72" : "#e0455b"}
                icon="heart"
                showNumbers={false}
                height={7}
              />
            </div>
            <div className="flex-1">
              <Bar value={hero.xp} max={need} color="#63b3ff" icon="sparkle" showNumbers={false} height={7} />
            </div>
            <span className="flex shrink-0 items-center gap-1 rounded-md border border-gold/30 bg-gold/10 px-1.5 py-[3px] font-pixel text-[11px] text-gold">
              <Icon name="coin" size={11} />
              {hero.gold}
            </span>
            <span className="grid size-6 shrink-0 place-items-center rounded-full border border-gold/40 bg-void/60 font-pixel text-[10px] text-gold">
              {hero.level}
            </span>
            <span className="flex shrink-0 items-center gap-1 rounded-md border border-ember/30 bg-ember/10 px-1.5 py-[3px] font-pixel text-[11px] text-ember">
              <Icon name="flame" size={11} />
              {hero.streak}
            </span>
          </div>
        </header>

        {/* ---------------- Layout ---------------- */}
        <main className="grid flex-1 gap-2.5 lg:grid-cols-[250px_minmax(0,1fr)_300px] xl:grid-cols-[280px_minmax(0,1fr)_350px] lg:gap-3.5">
          {/* left: hero */}
          <div className={`${tab === "hero" ? "block" : "hidden"} lg:block`}>
            <div className="flex flex-col gap-2.5 lg:sticky lg:top-3.5">
              <HeroPanel />
              <div className="lg:hidden">
                <SagePanel />
              </div>
            </div>
          </div>

          {/* centre: board */}
          <div className={`min-w-0 ${tab === "board" ? "block" : "hidden"} lg:block`}>
            <Board onEdit={onEdit} />
          </div>

          {/* right: sage + ledger */}
          <div className={`${tab === "sage" || tab === "log" ? "flex" : "hidden"} flex-col gap-2.5 lg:flex`}>
            <div className={tab === "log" ? "hidden lg:block" : "block"}>
              <SagePanel />
            </div>
            <div className={tab === "sage" ? "hidden lg:flex lg:flex-1" : "flex flex-1 flex-col"}>
              <LedgerPanel tab={ledgerTab} setTab={setLedgerTab} />
            </div>
          </div>
        </main>

        <footer className="mt-3 hidden items-center justify-between px-1 font-pixel text-[9.5px] uppercase tracking-[0.16em] text-parchment-dim/45 lg:flex">
          <span>Drag by the rune grip · Tap a card to amend · Double-tap title to edit</span>
          <span>Questline v1.0 — the ember keeps your score</span>
        </footer>
      </div>

      {/* ---------------- Mobile tab bar ---------------- */}
      <nav className="fixed inset-x-0 bottom-0 z-[70] border-t border-white/8 bg-[linear-gradient(180deg,rgba(12,9,26,0.92),rgba(7,5,15,0.99))] px-2 pb-[env(safe-area-inset-bottom)] pt-1.5 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-md items-stretch justify-between gap-1">
          {(
            [
              ["hero", "Hero", "user"],
              ["board", "Quests", "scroll"],
              ["sage", "Sage", "chat"],
              ["log", "Ledger", "book"],
            ] as [MobileTab, string, IconName][]
          ).map(([id, label, icon]) => (
            <button
              key={id}
              className="tab flex flex-1 flex-col items-center gap-0.5 !px-1 !py-1.5"
              data-active={tab === id ? "yes" : "no"}
              onClick={() => setTab(id)}
            >
              <Icon name={icon} size={15} />
              <span className="!text-[9px]">{label}</span>
              {id === "board" && openCount > 0 && (
                <span className="absolute -top-0.5 right-3 rounded-full bg-gold px-1 font-pixel text-[9px] text-void">{openCount}</span>
              )}
            </button>
          ))}
        </div>
      </nav>

      <Toasts />
      <LevelUpOverlay />
      <FallenOverlay />
      <TaskDialog target={dialog} onClose={() => setDialog(null)} />
    </div>
  );
}

function Stat({
  icon,
  value,
  color,
  label,
  bar,
}: {
  icon: IconName;
  value: string | number;
  color: string;
  label: string;
  bar?: number;
}) {
  return (
    <div className="tooltip min-w-0" data-tip={label}>
      <div className="flex items-center gap-1.5">
        <Icon name={icon} size={13} style={{ color }} />
        <span className="font-pixel text-[12.5px] tabular-nums leading-none" style={{ color }}>
          {value}
        </span>
      </div>
      {bar !== undefined && (
        <span className="mt-1 block h-[3px] w-full max-w-[92px] overflow-hidden rounded-full bg-black/60">
          <span className="block h-full rounded-full transition-[width] duration-700" style={{ width: `${bar}%`, background: color }} />
        </span>
      )}
    </div>
  );
}

function BootScreen() {
  return (
    <div className="relative grid min-h-dvh place-items-center px-6">
      <div className="realm-bg" aria-hidden />
      <div className="relative text-center">
        <div className="mx-auto mb-4 grid size-14 place-items-center rounded-xl border border-gold/40 bg-night-2">
          <Icon name="sword" size={26} className="glow-pulse text-gold" />
        </div>
        <h1 className="title-carve text-3xl">CODEX</h1>
        <p className="mt-2 font-pixel text-[11px] uppercase tracking-[0.2em] text-parchment-dim">Lighting the ember…</p>
        <div className="mx-auto mt-4 h-1 w-40 overflow-hidden rounded-full bg-black/60">
          <span className="block h-full w-1/3 rounded-full bg-gold" style={{ animation: "shimmer 1.2s linear infinite" }} />
        </div>
      </div>
    </div>
  );
}
