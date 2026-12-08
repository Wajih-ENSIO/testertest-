"use client";

import { useEffect, useMemo, useState } from "react";
import { useGame } from "@/lib/store";
import { EPITHETS, levelProgress } from "@/lib/game";
import { Icon, type IconName } from "./icons";

/* ------------------------------------------------------------------ */
export function Bar({
  value,
  max,
  color,
  label,
  icon,
  showNumbers = true,
  height = 12,
}: {
  value: number;
  max: number;
  color: string;
  label?: string;
  icon?: IconName;
  showNumbers?: boolean;
  height?: number;
}) {
  const pct = Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100));
  return (
    <div className="w-full">
      {(label || showNumbers) && (
        <div className="mb-1 flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 font-pixel text-[10px] uppercase tracking-[0.14em] text-parchment-dim">
            {icon && <Icon name={icon} size={12} style={{ color }} />}
            {label}
          </span>
          {showNumbers && (
            <span className="font-pixel text-[11px] tabular-nums" style={{ color }}>
              {Math.round(value)}/{max}
            </span>
          )}
        </div>
      )}
      <div className={`bar bar-shimmer`} style={{ height }}>
        <span
          style={{
            width: `${pct}%`,
            background: `linear-gradient(180deg, ${color} 0%, ${color} 45%, rgba(0,0,0,0.35) 130%)`,
            boxShadow: `0 0 14px ${color}66`,
          }}
        />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
const TONE: Record<string, { icon: IconName; color: string }> = {
  gold: { icon: "star", color: "#f2c14e" },
  good: { icon: "check", color: "#5fd6a4" },
  bad: { icon: "zap", color: "#ff6b81" },
  arcane: { icon: "sparkle", color: "#9d8cff" },
};

export function Toasts() {
  const { toasts, dismissToast } = useGame();
  return (
    <div className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top)+8px)] z-[80] flex flex-col items-center gap-2 px-3">
      {toasts.map((t) => {
        const tone = TONE[t.tone] ?? TONE.arcane;
        return (
          <button
            key={t.id}
            onClick={() => dismissToast(t.id)}
            className="pop-in pointer-events-auto flex w-full max-w-sm items-start gap-2.5 rounded-xl border px-3 py-2 text-left"
            style={{
              borderColor: `${tone.color}66`,
              background: "linear-gradient(180deg, rgba(28,20,50,0.97), rgba(14,10,28,0.97))",
              boxShadow: `0 12px 30px rgba(0,0,0,0.55), 0 0 22px ${tone.color}22`,
            }}
          >
            <span
              className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-md"
              style={{ background: `${tone.color}1f`, color: tone.color }}
            >
              <Icon name={tone.icon} size={14} />
            </span>
            <span className="min-w-0">
              <span className="block font-pixel text-[12px] uppercase tracking-[0.1em]" style={{ color: tone.color }}>
                {t.title}
              </span>
              {t.message && (
                <span className="mt-0.5 block truncate text-[12.5px] leading-tight text-parchment/80">{t.message}</span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
export function FloatLayer() {
  const { floats } = useGame();
  return (
    <>
      {floats.map((f) => (
        <span
          key={f.id}
          className="float-text"
          style={{ left: `calc(50% + ${f.dx}px)`, top: `calc(38% + ${f.dy}px)`, color: f.color }}
        >
          {f.text}
        </span>
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ */
export function LevelUpOverlay() {
  const { levelUp, closeLevelUp, state, act } = useGame();
  const [sparkles, setSparkles] = useState<{ id: number; sx: number; sy: number; d: number }[]>([]);

  useEffect(() => {
    if (!levelUp) return;
    const s = Array.from({ length: 18 }, (_, i) => {
      const a = (i / 18) * Math.PI * 2;
      return { id: i, sx: Math.cos(a) * (70 + (i % 4) * 26), sy: Math.sin(a) * (70 + (i % 3) * 22), d: i * 40 };
    });
    setSparkles(s);
  }, [levelUp]);

  if (!levelUp || !state) return null;
  const hero = state.hero;
  const { need, pct } = levelProgress(hero.level, hero.xp);

  return (
    <div className="fixed inset-0 z-[90] grid place-items-center bg-void/82 px-4 backdrop-blur-[3px]">
      <div className="absolute inset-0 overflow-hidden">
        <div className="rays absolute left-1/2 top-1/2 size-[min(120vw,900px)] -translate-x-1/2 -translate-y-1/2 opacity-70" />
      </div>
      <div className="panel panel-gold pop-in relative w-full max-w-md overflow-hidden p-6 text-center">
        <div className="pointer-events-none absolute left-1/2 top-1/2 -z-0">
          <span className="ring-burst absolute -translate-x-1/2 -translate-y-1/2 size-40" />
          <span className="ring-burst absolute -translate-x-1/2 -translate-y-1/2 size-40" style={{ animationDelay: "0.2s" }} />
        </div>
        <div className="relative">
          {sparkles.map((s) => (
            <span key={s.id} className="spark" style={{ ["--sx" as string]: `${s.sx}px`, ["--sy" as string]: `${s.sy}px`, animationDelay: `${s.d}ms` }} />
          ))}
          <p className="kicker">The stars realign</p>
          <h2 className="title-carve mt-1 text-[clamp(2rem,9vw,2.9rem)] leading-none">LEVEL {hero.level}</h2>
          <p className="mt-2 font-display text-sm tracking-[0.16em] text-gold">{hero.epithet}</p>

          <div className="mt-5 grid grid-cols-3 gap-2 text-center">
            <Stat label="Max HP" value={hero.maxHp} color="#ff6b81" />
            <Stat label="Max MP" value={hero.maxMp} color="#c86bf0" />
            <Stat label="Next rank" value={`${need - hero.xp} XP`} color="#8fd3ff" />
          </div>
          <div className="mt-3">
            <Bar value={pct} max={100} color="#8fd3ff" label="Progress" icon="sparkle" showNumbers={false} height={8} />
          </div>

          {hero.statPoints > 0 && (
            <div className="mt-5 rounded-xl border border-gold/30 bg-void/40 p-3">
              <p className="font-pixel text-[11px] uppercase tracking-[0.14em] text-gold">
                {hero.statPoints} attribute point{hero.statPoints > 1 ? "s" : ""} to spend
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(["str", "dex", "con", "int", "wis", "cha"] as const).map((s) => (
                  <button
                    key={s}
                    className="btn btn-ghost justify-between !px-2.5 !py-1.5"
                    onClick={() => act("allocate", { stat: s })}
                  >
                    <span className="uppercase">{s}</span>
                    <span className="text-gold">
                      {(hero as any)[s]} <Icon name="plus" size={11} className="inline" />
                    </span>
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[11px] leading-snug text-parchment-dim">
                STR boosts gold · INT boosts XP · CON raises HP · DEX boosts crits · WIS and CHA shape future perks
              </p>
            </div>
          )}

          <div className="mt-5 flex items-center justify-center gap-2">
            <button className="btn btn-gold" onClick={closeLevelUp}>
              <Icon name="sword" size={14} /> Back to the fray
            </button>
          </div>
          <p className="mt-3 font-pixel text-[10px] uppercase tracking-[0.14em] text-parchment-dim/70">
            Next title: {EPITHETS[Math.min(EPITHETS.length - 1, Math.floor(hero.level / 3))]}
          </p>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: string | number; color: string }) {
  return (
    <div className="rounded-lg border border-white/8 bg-void/40 px-2 py-1.5">
      <p className="font-pixel text-[9px] uppercase tracking-[0.12em] text-parchment-dim">{label}</p>
      <p className="font-pixel text-base" style={{ color }}>
        {value}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
export function FallenOverlay() {
  const { state, act, busy } = useGame();
  const [show, setShow] = useState(false);
  const fallen = (state?.hero.hp ?? 1) <= 0;

  useEffect(() => {
    if (!fallen) {
      setShow(false);
      return;
    }
    const t = setTimeout(() => setShow(true), 700);
    return () => clearTimeout(t);
  }, [fallen]);

  if (!fallen || !show || !state) return null;

  return (
    <div className="fixed inset-0 z-[85] grid place-items-center bg-[#12020a]/85 px-4 backdrop-blur-[2px]">
      <div className="panel pop-in w-full max-w-sm border-blood/40 p-6 text-center">
        <div className="mx-auto mb-3 grid size-12 place-items-center rounded-full border border-blood/40 bg-blood/12 text-blood">
          <Icon name="heart" size={22} />
        </div>
        <h2 className="title-carve text-2xl" style={{ color: "#ffd7de" }}>
          YOU HAVE FALLEN
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-parchment/75">
          The chronicle does not end here — but the ember dims. Rise with half your health and leave a fifth of your
          gold at the grave.
        </p>
        <button className="btn btn-blood mt-5 w-full" disabled={busy} onClick={() => act("revive")}>
          <Icon name="flame" size={14} /> Rise from the ashes
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
export function AmbientDust({ count = 16 }: { count?: number }) {
  const motes = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: (i * 67) % 100,
        top: (i * 41) % 100,
        size: 2 + (i % 3),
        dur: 6 + ((i * 23) % 50) / 6,
        delay: -((i * 31) % 60) / 6,
      })),
    [count],
  );
  return (
    <div className="pointer-events-none fixed inset-0 z-[2] overflow-hidden" aria-hidden>
      {motes.map((m, i) => (
        <span
          key={i}
          className="mote"
          style={{
            left: `${m.left}%`,
            top: `${m.top}%`,
            width: m.size,
            height: m.size,
            animationDuration: `${m.dur}s`,
            animationDelay: `${m.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
