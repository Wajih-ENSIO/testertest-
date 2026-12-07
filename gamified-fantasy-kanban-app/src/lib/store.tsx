"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { ChronicleRow, Column, Hero, InventoryRow, Npc, Task } from "@/db/schema";
import type { HeroState } from "@/components/sprites";

export type GameState = {
  hero: Hero;
  columns: Column[];
  tasks: Task[];
  inventory: InventoryRow[];
  chronicle: ChronicleRow[];
  npc: Npc;
};

export type Fx = {
  xp?: number;
  gold?: number;
  hp?: number;
  mp?: number;
  crit?: boolean;
  levelUps?: number;
  loot?: { id: string; name: string; icon: string }[];
  title?: string;
  message?: string;
  sprite?: HeroState;
  npcLine?: string;
  statPoints?: number;
};

export type FloatText = { id: number; text: string; color: string; dx: number; dy: number };
export type Toast = { id: number; title: string; message?: string; tone: "gold" | "good" | "bad" | "arcane" };

type Ctx = {
  state: GameState | null;
  ready: boolean;
  busy: boolean;
  sprite: HeroState;
  setSprite: (s: HeroState, ms?: number) => void;
  bark: { id: number; text: string } | null;
  say: (text: string, ms?: number) => void;
  npcSay: { id: number; text: string } | null;
  npcTalking: boolean;
  floats: FloatText[];
  toasts: Toast[];
  levelUp: { id: number; level: number } | null;
  closeLevelUp: () => void;
  pushFloat: (text: string, color?: string, dx?: number, dy?: number) => void;
  dismissToast: (id: number) => void;
  createTask: (p: Partial<Task> & { title: string }) => Promise<void>;
  updateTask: (id: string, patch: Record<string, unknown>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  moveTask: (id: string, columnId: string, orderedIds: string[]) => Promise<void>;
  habit: (id: string, delta: number) => Promise<void>;
  act: (action: string, payload?: Record<string, unknown>) => Promise<void>;
  talk: (intent: "chat" | "greet" | "tip" | "gift" | "bounty") => Promise<void>;
  refresh: () => Promise<void>;
};

const GameCtx = createContext<Ctx | null>(null);

let seq = 1;
const nextId = () => seq++;

async function call<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { "content-type": "application/json", ...(init?.headers ?? {}) },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `${res.status} ${res.statusText}`);
  }
  return res.json() as Promise<T>;
}

const post = (url: string, body: unknown) =>
  call<{ state: GameState; fx?: Fx; npcLine?: string }>(url, {
    method: "POST",
    body: JSON.stringify(body),
  });

export function GameProvider({ initial, children }: { initial: GameState | null; children: ReactNode }) {
  const [state, setState] = useState<GameState | null>(initial);
  const [ready, setReady] = useState(Boolean(initial));
  const [busy, setBusy] = useState(false);
  const [sprite, setSpriteRaw] = useState<HeroState>("idle");
  const [bark, setBark] = useState<{ id: number; text: string } | null>(null);
  const [npcSay, setNpcSay] = useState<{ id: number; text: string } | null>(null);
  const [npcTalking, setNpcTalking] = useState(false);
  const [floats, setFloats] = useState<FloatText[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [levelUp, setLevelUp] = useState<{ id: number; level: number } | null>(null);

  const spriteTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const barkTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const npcTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const holdSprite = useRef(false);

  const setSprite = useCallback((s: HeroState, ms = 1100) => {
    if (holdSprite.current && s === "idle") return;
    if (s !== "idle") holdSprite.current = false;
    if (spriteTimer.current) clearTimeout(spriteTimer.current);
    setSpriteRaw(s);
    if (s !== "idle" && ms > 0) {
      spriteTimer.current = setTimeout(() => setSpriteRaw("idle"), ms);
    }
  }, []);

  const holdPose = useCallback((s: HeroState, ms: number) => {
    holdSprite.current = true;
    if (spriteTimer.current) clearTimeout(spriteTimer.current);
    setSpriteRaw(s);
    spriteTimer.current = setTimeout(() => {
      holdSprite.current = false;
      setSpriteRaw("idle");
    }, ms);
  }, []);

  const say = useCallback((text: string, ms = 3200) => {
    if (!text) return;
    if (barkTimer.current) clearTimeout(barkTimer.current);
    setBark({ id: nextId(), text });
    barkTimer.current = setTimeout(() => setBark(null), ms);
  }, []);

  const speak = useCallback((text: string, ms = 6500) => {
    if (!text) return;
    if (npcTimer.current) clearTimeout(npcTimer.current);
    setNpcTalking(true);
    setNpcSay({ id: nextId(), text });
    npcTimer.current = setTimeout(() => setNpcTalking(false), Math.min(ms, 2600));
  }, []);

  const pushFloat = useCallback((text: string, color = "#f2c14e", dx = 0, dy = 0) => {
    const id = nextId();
    setFloats((f) => [...f.slice(-8), { id, text, color, dx, dy }]);
    setTimeout(() => setFloats((f) => f.filter((x) => x.id !== id)), 1600);
  }, []);

  const toast = useCallback((t: Omit<Toast, "id">) => {
    const id = nextId();
    setToasts((list) => [...list.slice(-3), { ...t, id }]);
    setTimeout(() => setToasts((list) => list.filter((x) => x.id !== id)), 4200);
  }, []);

  const dismissToast = useCallback((id: number) => setToasts((list) => list.filter((t) => t.id !== id)), []);
  const closeLevelUp = useCallback(() => setLevelUp(null), []);

  const applyFx = useCallback(
    (fx?: Fx, npcLine?: string) => {
      if (!fx) {
        if (npcLine) speak(npcLine);
        return;
      }
      if (fx.xp) pushFloat(`${fx.xp > 0 ? "+" : ""}${fx.xp} XP`, "#8fd3ff", -26, -6);
      if (fx.gold) pushFloat(`${fx.gold > 0 ? "+" : ""}${fx.gold} G`, "#f2c14e", 26, 2);
      if (fx.hp) pushFloat(`${fx.hp > 0 ? "+" : ""}${fx.hp} HP`, fx.hp > 0 ? "#5fd6a4" : "#ff6b81", 0, -18);
      if (fx.mp) pushFloat(`${fx.mp > 0 ? "+" : ""}${fx.mp} MP`, "#c86bf0", 6, 16);
      if (fx.loot?.length) {
        for (const l of fx.loot) toast({ title: "Loot!", message: `${l.icon} ${l.name}`, tone: "gold" });
      }
      if (fx.sprite) {
        if (fx.sprite === "rest") holdPose("rest", 5200);
        else if (fx.sprite === "drink") setSprite("drink", 1700);
        else if (fx.sprite === "attack") setSprite("attack", 900);
        else if (fx.sprite === "levelup") setSprite("levelup", 2600);
        else if (fx.sprite === "hurt") setSprite("hurt", 900);
        else if (fx.sprite === "cheer") setSprite("cheer", 1400);
        else if (fx.sprite === "walk") setSprite("walk", 1400);
      }
      if (fx.title || fx.message) {
        toast({
          title: fx.title ?? "Chronicle",
          message: fx.message,
          tone: fx.crit ? "gold" : (fx.hp ?? 0) < 0 || (fx.gold ?? 0) < 0 ? "bad" : fx.xp ? "good" : "arcane",
        });
      }
      if (fx.levelUps) setLevelUp({ id: nextId(), level: (fx.levelUps ?? 0) });
      if (npcLine) speak(npcLine);
      else if (fx.npcLine) speak(fx.npcLine);
    },
    [holdPose, pushFloat, setSprite, speak, toast],
  );

  const absorb = useCallback(
    (res: { state: GameState; fx?: Fx; npcLine?: string }) => {
      setState(res.state);
      applyFx(res.fx, res.npcLine);
    },
    [applyFx],
  );

  const refresh = useCallback(async () => {
    // Bootstrap is an explicit POST; the state endpoint itself remains read-only.
    await call<{ ok: boolean }>("/api/bootstrap", { method: "POST", body: "{}" });
    const res = await call<{ state: GameState }>("/api/state");
    setState(res.state);
    setReady(true);
  }, []);

  useEffect(() => {
    if (initial) return;
    refresh().catch(() => setReady(true));
  }, [initial, refresh]);

  // Level-up overlay needs the real level number.
  useEffect(() => {
    if (levelUp && state) setLevelUp({ id: levelUp.id, level: state.hero.level });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state?.hero.level]);

  const guard = useCallback(
    async (fn: () => Promise<void>) => {
      setBusy(true);
      try {
        await fn();
      } catch (e) {
        toast({ title: "The magic fizzled", message: e instanceof Error ? e.message : "Unknown error", tone: "bad" });
      } finally {
        setBusy(false);
      }
    },
    [toast],
  );

  const value = useMemo<Ctx>(
    () => ({
      state,
      ready,
      busy,
      sprite,
      setSprite,
      bark,
      say,
      npcSay,
      npcTalking,
      floats,
      toasts,
      levelUp,
      closeLevelUp,
      pushFloat,
      dismissToast,
      createTask: (p) =>
        guard(async () => {
          const res = await post("/api/tasks", p);
          absorb(res);
        }),
      updateTask: (id, patch) =>
        guard(async () => {
          const res = await call<{ state: GameState; fx?: Fx }>(`/api/tasks/${id}`, {
            method: "PATCH",
            body: JSON.stringify(patch),
          });
          absorb(res);
        }),
      deleteTask: (id) =>
        guard(async () => {
          const res = await call<{ state: GameState; fx?: Fx }>(`/api/tasks/${id}`, { method: "DELETE" });
          absorb(res);
        }),
      moveTask: (id, columnId, orderedIds) =>
        guard(async () => {
          const res = await post("/api/move", { taskId: id, columnId, orderedIds });
          absorb(res);
        }),
      habit: (id, delta) =>
        guard(async () => {
          const res = await call<{ state: GameState; fx?: Fx }>(`/api/tasks/${id}`, {
            method: "PATCH",
            body: JSON.stringify({ delta }),
          });
          absorb(res);
        }),
      act: (action, payload) =>
        guard(async () => {
          const res = await post("/api/action", { action, ...(payload ?? {}) });
          absorb(res);
        }),
      talk: (intent) =>
        guard(async () => {
          const res = await post("/api/npc", { intent });
          absorb(res);
        }),
      refresh,
    }),
    [absorb, bark, busy, closeLevelUp, dismissToast, floats, guard, levelUp, npcSay, npcTalking, pushFloat, ready, refresh, say, setSprite, sprite, state, toasts],
  );

  return <GameCtx.Provider value={value}>{children}</GameCtx.Provider>;
}

export function useGame(): Ctx {
  const ctx = useContext(GameCtx);
  if (!ctx) throw new Error("useGame must be used inside GameProvider");
  return ctx;
}

/** Convenience selectors */
export function useHero() {
  const { state } = useGame();
  return state?.hero ?? null;
}
