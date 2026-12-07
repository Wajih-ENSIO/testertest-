import type { ReactNode } from "react";

/* ------------------------------------------------------------------ *
 * Tiny pixel-art renderer: ASCII map + colour legend -> crisp rects.
 * ------------------------------------------------------------------ */
export function Pixels({
  art,
  colors,
  dx = 0,
  dy = 0,
}: {
  art: string[];
  colors: Record<string, string>;
  dx?: number;
  dy?: number;
}) {
  const out: ReactNode[] = [];
  for (let y = 0; y < art.length; y++) {
    const row = art[y];
    for (let x = 0; x < row.length; x++) {
      const fill = colors[row[x]];
      if (!fill) continue;
      out.push(<rect key={`${x}:${y}`} x={dx + x} y={dy + y} width={1} height={1} fill={fill} />);
    }
  }
  return <>{out}</>;
}

export type HeroState = "idle" | "walk" | "attack" | "cheer" | "drink" | "rest" | "hurt" | "levelup" | "fallen";

const HERO_COLORS: Record<string, string> = {
  A: "#d3dcec", // steel light
  S: "#9dabc7", // steel mid
  D: "#6a7793", // steel dark
  G: "#f2c14e", // gold
  g: "#b8862b", // gold deep
  H: "#f4f1ff", // white hair
  h: "#cbc5e8", // hair shadow
  W: "#ffffff", // hair highlight
  F: "#f4cda6", // skin
  f: "#dda87f", // skin shadow
  E: "#2b1c44", // eye socket
  C: "#a8324a", // cape
  c: "#7c2136", // cape shadow
  L: "#6b4a32", // leather
  l: "#48301f", // leather dark
  B: "#a9b7d6", // blade edge
  I: "#eef4ff", // blade shine
  w: "#79dcff", // water
  K: "#8a5a34", // flask
};

const HEAD = [
  "..HHHHHH..",
  ".HHHHHHHH.",
  "HHWWWWWWHH",
  "HWWWWWWWWH",
  "HGGGGGGGGH",
  "HFFFFFFFFH",
  "HFEEFFEEFH",
  "HfFFFFFFfH",
  ".HFFFFFFH.",
  ".HHFFFFHH.",
  "..hFFFFh..",
];

const HAIR_BACK = [
  "HH..........HH",
  "HHH........HHH",
  "HHh........hHH",
  "Hhh........hhH",
  "Hh..........hH",
  "Hh..........hH",
  "hh..........hh",
  "h............h",
  "h............h",
  ".h..........h.",
  "..h........h..",
  "...h......h...",
  "....h....h....",
  ".....h..h.....",
  "......hh......",
];

const TORSO = [
  "..AAAAAAAA..",
  ".AAGGGGGGAA.",
  ".ASAAAAAASA.",
  ".ASAAGGAASA.",
  ".ASAGGGGASA.",
  ".ASAAGGAASA.",
  ".ASSSSSSSSA.",
  ".LLLLLLLLLL.",
  ".LLLGGLLLLL.",
  "..DDDDDDDD..",
];

const ARM = [".SS.", "AAAA", "AGGA", ".SS.", ".SS.", ".DD.", ".FF.", ".FF."];
const ARM_R = [".SS.", "AAAA", "AGGA", ".SS.", ".SS.", ".DD.", ".FF.", ".FF."];

const LEG = ["DDDD", ".SS.", ".SS.", ".SS.", ".DD.", ".DD.", ".LL.", "LLLL", "llll"];

const SWORD = [
  "..II..",
  "..BI..",
  "..BI..",
  "..BI..",
  "..BI..",
  "..BI..",
  "..BI..",
  "..BI..",
  "..BI..",
  "..BI..",
  "..BI..",
  "..BI..",
  "GGGGGG",
  "gGGGGg",
  "..LL..",
  "..LL..",
  "..GG..",
];

const FLASK = ["..LL.", ".KKKK", ".KwwK", ".KwwK", ".KKKK", "..KK."];

/** Bent arm holding the waterskin to the lips (drinking pose). */
const DRINK_ARM = [
  "...KKK..",
  "..KwwwK.",
  "..KwwwK.",
  "...KKK..",
  "...FAA..",
  ".....AA.",
  ".....AA.",
  "....AAA.",
];

const CAPE = [
  "...CCCCCCCCCC...",
  "..CCCCCCCCCCCC..",
  "..CCCCCCCCCCCC..",
  ".CCCCcCCCCcCCCC.",
  ".CCCCcCCCCcCCCC.",
  ".CCCCcCCCCcCCCC.",
  "CCCCCcCCCCcCCCCC",
  "CCCCCcCCCCcCCCCC",
  "CCCCCcCCCCcCCCCC",
  ".CCCCcCCCCcCCCC.",
  ".CCCccCCCCccCCC.",
  ".CCcCCCCCCCCcCC.",
  "..CC..CCCC..CC..",
  "...C...CC...C...",
];

/** The player's adventurer — white hair, steel plate, crimson cape. */
export function HeroSprite({
  state = "idle",
  size = 92,
  className = "",
}: {
  state?: HeroState;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      className={`sprite ${className}`}
      data-state={state}
      viewBox="0 0 24 32"
      width={size}
      height={Math.round((size * 32) / 24)}
      shapeRendering="crispEdges"
      role="img"
      aria-label="Alaric, white-haired adventurer in steel plate"
      style={{ overflow: "visible" }}
    >
      <defs>
        <radialGradient id="heroAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe9a8" stopOpacity="0.85" />
          <stop offset="60%" stopColor="#f2c14e" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#f2c14e" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g className="p-rig">
        <ellipse className="fx-aura" cx="11.5" cy="18" rx="13" ry="16" fill="url(#heroAura)" />

        {/* cape */}
        <g className="p-cape">
          <Pixels art={CAPE} colors={HERO_COLORS} dx={4} dy={12} />
        </g>

        {/* flowing white hair behind */}
        <g className="p-hair">
          <Pixels art={HAIR_BACK} colors={HERO_COLORS} dx={5} dy={4} />
        </g>

        {/* legs */}
        <g className="p-leg-l">
          <Pixels art={LEG} colors={HERO_COLORS} dx={8} dy={21} />
        </g>
        <g className="p-leg-r">
          <Pixels art={LEG} colors={HERO_COLORS} dx={12} dy={21} />
        </g>

        {/* torso */}
        <g className="p-body">
          <Pixels art={TORSO} colors={HERO_COLORS} dx={6} dy={12} />

          {/* arms + sword ride with the body so the idle bob carries them */}
          <g className="p-arm-l">
            <Pixels art={ARM} colors={HERO_COLORS} dx={4} dy={12} />
          </g>
          <g className="p-arm-r">
            <Pixels art={ARM_R} colors={HERO_COLORS} dx={16} dy={12} />
            <g className="p-sword">
              <Pixels art={SWORD} colors={HERO_COLORS} dx={15} dy={3} />
            </g>
            <g className="fx-flask">
              <Pixels art={FLASK} colors={HERO_COLORS} dx={14} dy={13} />
            </g>
          </g>

          {/* drinking pose — bent arm with the waterskin at the lips */}
          <g className="fx-drinkarm">
            <Pixels art={DRINK_ARM} colors={HERO_COLORS} dx={12} dy={6} />
          </g>

          {/* head */}
          <g className="p-head">
            <Pixels art={HEAD} colors={HERO_COLORS} dx={7} dy={1} />
            <g className="p-eye">
              <rect x={10} y={7} width={1} height={1} fill="#a7f5e4" />
            </g>
            <g className="p-eye">
              <rect x={14} y={7} width={1} height={1} fill="#a7f5e4" />
            </g>
            <g className="fx-closed-eyes">
              <rect x={9} y={7} width={2} height={1} fill="#2b1c44" />
              <rect x={13} y={7} width={2} height={1} fill="#2b1c44" />
            </g>
          </g>

          {/* slash arc for attacks */}
          <path
            className="fx-slash"
            d="M14 6 Q22 10 20 20 Q17 13 12 11 Z"
            fill="#ffffff"
            opacity={0}
          />
          <path
            className="fx-slash"
            d="M15 8 Q21 12 19 18"
            stroke="#ffe9a8"
            strokeWidth="0.9"
            fill="none"
            opacity={0}
          />

          {/* water droplets while drinking */}
          <g className="fx-drop">
            <rect x={12} y={9} width={1} height={1} fill="#79dcff" />
            <rect x={13} y={10} width={1} height={1} fill="#a9ecff" />
          </g>

          {/* Z's while resting */}
          <g className="fx-zzz" fill="#cfe4ff" fontFamily="Pixelify Sans, monospace" fontWeight={700}>
            <text x={17} y={7} fontSize={4.5}>
              z
            </text>
            <text x={20} y={3} fontSize={6}>
              Z
            </text>
            <text x={23} y={-1} fontSize={3.5}>
              z
            </text>
          </g>

          {/* damage wash */}
          <rect className="fx-flash" x={0} y={0} width={24} height={32} fill="#ff4d63" opacity={0} />
        </g>
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ *
 * Sylphine — the Ember Sage (female sage with silver braids and a rune staff)
 * ------------------------------------------------------------------ */
const NPC_COLORS: Record<string, string> = {
  H: "#b9a7ee", // silver-lilac hair
  h: "#7662b1", // hair shadow
  F: "#f2c9ad", // skin
  f: "#d99e83", // skin shadow
  E: "#35264f", // eyes
  R: "#59418d", // robe
  r: "#39275f", // robe shadow
  V: "#a98ce8", // robe highlights
  G: "#f2c14e", // antique gold
  g: "#b8862b", // gold shadow
  L: "#76502f", // staff wood
  O: "#6ff2e0", // magic orb
  o: "#d5fff7", // orb core
};

const NPC_HAIR_BACK = [
  "....HHHH....",
  "...HHHHHH...",
  "..HHHHHHHH..",
  ".HHHHHHHHHH.",
  ".HHHHHHHHHH.",
  "..HHHHHHHH..",
  "..HHHHHHHH..",
  "...HHHHHH...",
  "...HHHHHH...",
  "...HHHHHH...",
  "..HH..HH..HH",
  "..HH..HH..HH",
  ".HH...HH...H",
  ".HH...HH...H",
  ".H....H....H",
];

const NPC_FACE = [
  "...FFFF...",
  "..FFFFFF..",
  ".FFFFFFFF.",
  ".FFFEFEFF.",
  ".FFFFFFFF.",
  "..FfFFfF..",
  "...FFFF...",
];

const NPC_CIRCLET = [
  "....GG....",
  "...G..G...",
  "..G....G..",
];

const NPC_ROBE = [
  "....RRRR....",
  "...RRRRRR...",
  "..RRVVVVRR..",
  ".RRRGGGGRRR.",
  "RRRRRRRRRRRR",
  "RRRrrRRRRrrR",
  "RRRrrRRRRrrR",
  ".RRrrRRRRrr.",
  ".RRRRRRRRRR.",
  ".RRVRRRRVRR.",
  "..RRRRRRRR..",
  "..RRVRRRVR..",
  "...RRRRRR...",
  "...RRRRRR...",
  "..RR....RR..",
  ".RR......RR.",
];

const NPC_STAFF = [
  "..L..",
  "..L..",
  "..G..",
  ".GOG.",
  "..O..",
  "..L..",
  "..L..",
  "..L..",
  "..L..",
  "..L..",
  "..L..",
  "..L..",
  "..L..",
  "..L..",
  "..L..",
  "..L..",
  "..L..",
  "..L..",
];

export function NpcSprite({
  size = 74,
  talking = false,
  className = "",
}: {
  size?: number;
  talking?: boolean;
  className?: string;
}) {
  return (
    <svg
      className={`npc ${className}`}
      data-talking={talking ? "yes" : "no"}
      viewBox="0 0 20 28"
      width={size}
      height={Math.round((size * 28) / 20)}
      shapeRendering="crispEdges"
      role="img"
      aria-label="Sylphine, the female Ember Sage"
      style={{ overflow: "visible" }}
    >
      <defs>
        <radialGradient id="sageOrb" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#e8fffb" stopOpacity="1" />
          <stop offset="45%" stopColor="#6ff2e0" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#6ff2e0" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g className="p-float">
        <g className="p-staff">
          <Pixels art={NPC_STAFF} colors={NPC_COLORS} dx={15} dy={7} />
          <g className="fx-orb">
            <circle cx={17} cy={5.5} r={5.5} fill="url(#sageOrb)" />
            <rect x={16} y={4} width={3} height={3} fill="#d5fff7" />
            <rect x={15} y={5} width={5} height={1} fill="#6ff2e0" />
            <rect x={17} y={2} width={1} height={7} fill="#6ff2e0" />
          </g>
        </g>
        <Pixels art={NPC_ROBE} colors={NPC_COLORS} dx={3} dy={11} />
        <g className="p-hair">
          <Pixels art={NPC_HAIR_BACK} colors={NPC_COLORS} dx={4} dy={1} />
        </g>
        <g className="p-hood">
          <Pixels art={NPC_FACE} colors={NPC_COLORS} dx={5} dy={5} />
          <Pixels art={NPC_CIRCLET} colors={NPC_COLORS} dx={5} dy={3} />
          <g className="p-eye">
            <rect x={7} y={9} width={1} height={1} fill="#6ff2e0" />
          </g>
          <g className="p-eye">
            <rect x={11} y={9} width={1} height={1} fill="#6ff2e0" />
          </g>
        </g>
        <path d="M5 11 L4 20 M14 11 L15 20" stroke="#7662b1" strokeWidth="1.2" shapeRendering="crispEdges" />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ *
 * Camp scene — fire, tent, banner, torches, sky
 * ------------------------------------------------------------------ */
export function CampFire({ size = 34 }: { size?: number }) {
  return (
    <svg viewBox="0 0 16 14" width={size} height={Math.round((size * 14) / 16)} aria-hidden>
      <g className="flame">
        <path d="M8 1 C10.6 4 11.6 6.2 11.2 8.4 C10.8 10.8 9.4 12 8 12 C6.6 12 5.2 10.8 4.8 8.4 C4.4 6.2 5.4 4 8 1Z" fill="#f0803c" />
      </g>
      <g className="flame flame-2">
        <path d="M8 3.4 C9.6 5.6 10.2 7 9.9 8.6 C9.6 10.2 8.8 11 8 11 C7.2 11 6.4 10.2 6.1 8.6 C5.8 7 6.4 5.6 8 3.4Z" fill="#f2c14e" />
      </g>
      <g className="flame flame-3">
        <path d="M8 6 C8.8 7.2 9.1 8 9 8.9 C8.9 9.9 8.5 10.4 8 10.4 C7.5 10.4 7.1 9.9 7 8.9 C6.9 8 7.2 7.2 8 6Z" fill="#fff3cf" />
      </g>
      <g fill="#4a3122">
        <rect x={1} y={11.4} width={14} height={1.4} rx={0.7} />
        <rect x={2.4} y={12.6} width={11} height={1.2} rx={0.6} fill="#3a2517" />
      </g>
      <g fill="#6b4a32">
        <rect x={3} y={10.6} width={2} height={1.4} />
        <rect x={11} y={10.6} width={2} height={1.4} />
      </g>
    </svg>
  );
}

export function Embers({ count = 12, className = "" }: { count?: number; className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden>
      {Array.from({ length: count }).map((_, i) => {
        const left = (i * 97) % 100;
        const dur = 5 + ((i * 37) % 60) / 10;
        const delay = -((i * 53) % 90) / 10;
        const dx = ((i % 5) - 2) * 14;
        const s = 2 + (i % 3);
        return (
          <span
            key={i}
            className="ember"
            style={{
              left: `${left}%`,
              width: s,
              height: s,
              animationDuration: `${dur}s`,
              animationDelay: `${delay}s`,
              ["--dx" as string]: `${dx}px`,
            }}
          />
        );
      })}
    </div>
  );
}

export function Stars({ count = 26, className = "" }: { count?: number; className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden>
      {Array.from({ length: count }).map((_, i) => {
        const left = (i * 61) % 100;
        const top = (i * 37) % 62;
        const dur = 2 + ((i * 29) % 40) / 10;
        const delay = -((i * 17) % 40) / 10;
        return (
          <span
            key={i}
            className="star"
            style={{
              left: `${left}%`,
              top: `${top}%`,
              animationDuration: `${dur}s`,
              animationDelay: `${delay}s`,
            }}
          />
        );
      })}
    </div>
  );
}
