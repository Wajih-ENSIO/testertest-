import type { CSSProperties } from "react";

export type IconName =
  | "sword"
  | "shield"
  | "heart"
  | "drop"
  | "flame"
  | "moon"
  | "star"
  | "coin"
  | "scroll"
  | "plus"
  | "minus"
  | "trash"
  | "pencil"
  | "grip"
  | "check"
  | "close"
  | "chevronL"
  | "chevronR"
  | "arrowL"
  | "arrowR"
  | "sparkle"
  | "book"
  | "gem"
  | "bell"
  | "boot"
  | "user"
  | "chat"
  | "gift"
  | "target"
  | "zap"
  | "clock"
  | "satchel"
  | "eye";

const PATHS: Record<IconName, string[]> = {
  sword: ["M20 4 10.5 13.5", "M7.6 12.4 11.6 16.4", "M8.6 15.4 4 20", "M17.2 3h3.8v3.8"],
  shield: ["M12 3 20 6v5.6c0 4.6-3.4 7.9-8 9.4-4.6-1.5-8-4.8-8-9.4V6z", "M12 7.5v8"],
  heart: ["M12 20.3S4.4 15.7 4.4 10.4A4 4 0 0 1 12 8.3a4 4 0 0 1 7.6 2.1c0 5.3-7.6 9.9-7.6 9.9z"],
  drop: ["M12 3.4s5.6 6.1 5.6 9.6a5.6 5.6 0 1 1-11.2 0C6.4 9.5 12 3.4 12 3.4z"],
  flame: ["M12 3s4.6 4.1 4.6 8.4A4.6 4.6 0 0 1 12 21a4.6 4.6 0 0 1-4.6-9.6C8.6 8 12 3 12 3z", "M12 12.5s1.7 1.6 1.7 3.2A1.7 1.7 0 0 1 12 18a1.7 1.7 0 0 1-1.7-2.3c.4-1.6 1.7-3.2 1.7-3.2z"],
  moon: ["M20.2 14.6A8.6 8.6 0 0 1 9.4 3.8a8.6 8.6 0 1 0 10.8 10.8z"],
  star: ["M12 3.4l2.6 5.4 5.9.8-4.3 4.1 1.1 5.9L12 16.8l-5.3 2.8 1.1-5.9L3.5 9.6l5.9-.8z"],
  coin: ["M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z", "M12 8.4v7.2", "M14.2 9.9h-2.9a1.5 1.5 0 0 0 0 3h1.4a1.5 1.5 0 0 1 0 3H9.8"],
  scroll: ["M6.5 4h11v16h-11z", "M6.5 4A2 2 0 0 0 4.5 6v1.5h2", "M6.5 20a2 2 0 0 1-2-2v-1.5h2", "M9.5 8.5h5", "M9.5 12h5"],
  plus: ["M12 5v14", "M5 12h14"],
  minus: ["M5 12h14"],
  trash: ["M4.5 7h15", "M9.5 7V4h5v3", "M6.5 7l1 13h9l1-13"],
  pencil: ["M4 20h4L20 8l-4-4L4 16z", "M14.5 5.5 18.5 9.5"],
  grip: [],
  check: ["M4.5 12.5 9.5 18 20 6.5"],
  close: ["M6 6l12 12", "M18 6 6 18"],
  chevronL: ["M15 5l-7 7 7 7"],
  chevronR: ["M9 5l7 7-7 7"],
  arrowL: ["M19 12H5", "M11 6l-6 6 6 6"],
  arrowR: ["M5 12h14", "M13 6l6 6-6 6"],
  sparkle: ["M12 3l1.9 5.4L19 10.3l-5.1 1.9L12 17.6l-1.9-5.4L5 10.3l5.1-1.9z", "M18.5 15.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"],
  book: ["M4.5 5.5A2.5 2.5 0 0 1 7 3h12.5v14.5H7A2.5 2.5 0 0 0 4.5 20z", "M4.5 20A2.5 2.5 0 0 1 7 17.5h12.5V21H7"],
  gem: ["M7.5 4h9L21 9l-9 11L3 9z", "M3 9h18", "M9.5 9 12 20", "M14.5 9 12 20", "M7.5 4 9.5 9", "M16.5 4 14.5 9"],
  bell: ["M6 9.5a6 6 0 1 1 12 0c0 4 1.6 5.6 1.6 5.6H4.4S6 13.5 6 9.5z", "M10 18.4a2 2 0 0 0 4 0"],
  boot: ["M3 17.5h9.5l7-3.5v4.5H3z", "M6 14V5.5h4l1.2 4.5"],
  user: ["M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8z", "M4.6 20.2a7.4 7.4 0 0 1 14.8 0"],
  chat: ["M4 5h16v10.5H9.5L4 20z", "M8 9h8", "M8 12h5"],
  gift: ["M4 9.5h16V13H4z", "M5.5 13h13v7.5h-13z", "M12 9.5v11", "M12 9.5S9.6 4.5 7.6 6s2.3 3.5 4.4 3.5z", "M12 9.5s2.4-5 4.4-3.5-2.3 3.5-4.4 3.5z"],
  target: ["M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z", "M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z", "M12 2v3", "M12 19v3", "M2 12h3", "M19 12h3"],
  zap: ["M13.5 3 5.5 14h5.5l-1 7 8.5-11.5h-5.7z"],
  clock: ["M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z", "M12 7.8V12l3 1.9"],
  satchel: ["M4.5 8.5h15V20h-15z", "M8.5 8.5V6a3.5 3.5 0 0 1 7 0v2.5", "M4.5 13h15", "M10.5 13v3h3v-3"],
  eye: ["M2.5 12S6 6.5 12 6.5 21.5 12 21.5 12 18 17.5 12 17.5 2.5 12 2.5 12z", "M12 9.4a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 0 0 0-5.2z"],
};

export function Icon({
  name,
  size = 16,
  className = "",
  style,
  strokeWidth = 1.8,
}: {
  name: IconName;
  size?: number;
  className?: string;
  style?: CSSProperties;
  strokeWidth?: number;
}) {
  if (name === "grip") {
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} className={className} style={style} aria-hidden>
        {[8, 12, 16].map((y) =>
          [9, 15].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r={1.5} fill="currentColor" />),
        )}
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={style}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {PATHS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
