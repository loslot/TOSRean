"use client";

import { useId, type ReactNode } from "react";
import { MotionButton, Palm } from "./khmer-art";

const HORIZON = 232;

/** Half of the outline of a lotus-bud tower, as [distance from the middle, height] points. */
function towerSide(width: number, height: number) {
  const tiers = 8;
  const points: [number, number][] = [];
  for (let tier = 0; tier < tiers; tier++) {
    const at = (step: number) => (width / 2) * (1 - (step / tiers) ** 2.1);
    const bottom = (height * 0.88 * tier) / tiers;
    const top = (height * 0.88 * (tier + 1)) / tiers;
    points.push([at(tier), bottom], [at(tier) * 0.98, bottom + (top - bottom) * 0.55], [at(tier + 0.7) * 0.9, top]);
  }
  points.push([1.5, height * 0.9], [0, height]);
  return points;
}

function tower(x: number, base: number, width: number, height: number) {
  const side = towerSide(width, height);
  const point = (dx: number, dy: number) => `${(x + dx).toFixed(1)} ${(base - dy).toFixed(1)}`;
  const left = side.map(([dx, dy]) => point(-dx, dy));
  const right = side.toReversed().map(([dx, dy]) => point(dx, dy));
  return `M${[...left, ...right].join("L")}Z`;
}

/** A gallery with the curved stone roof of Angkor. */
const gallery = (x: number, y: number, width: number, height: number) =>
  `M${x} ${y + height}V${y + 7}H${x - 4}Q${x + 2} ${y} ${x + 12} ${y}H${x + width - 12}Q${x + width - 2} ${y} ${x + width + 4} ${y + 7}H${x + width}V${y + height}Z`;

/** A pointed gate roof, with the gable facing us. */
const gate = (x: number, base: number, width: number, height: number) =>
  `M${x - width / 2} ${base}V${base - height * 0.5}Q${x - width * 0.2} ${base - height * 0.6} ${x} ${base - height}Q${x + width * 0.2} ${base - height * 0.6} ${x + width / 2} ${base - height * 0.5}V${base}Z`;

const TEMPLE = [
  tower(720, 158, 66, 128),
  tower(640, 172, 50, 92),
  tower(800, 172, 50, 92),
  tower(556, 200, 40, 72),
  tower(884, 200, 40, 72),
  gallery(612, 156, 216, 24),
  gallery(548, 176, 344, 26),
  gallery(440, 200, 560, HORIZON - 200),
  gate(720, HORIZON, 64, 62),
  gate(446, HORIZON, 40, 44),
  gate(994, HORIZON, 40, 44),
].join("");

const PILLARS = Array.from({ length: 44 }, (_, index) => 454 + index * 12.3).filter((x) => Math.abs(x - 720) > 36);

const PALMS = [
  { x: 150, height: 128, size: 34 },
  { x: 214, height: 92, size: 27 },
  { x: 330, height: 66, size: 21 },
  { x: 1122, height: 74, size: 22 },
  { x: 1236, height: 134, size: 35 },
  { x: 1310, height: 98, size: 28 },
];

const TREES = "M-1400 232V214Q-1250 200-1100 212T-800 208T-500 213T-200 206T60 212T260 207T440 216V232ZM1000 232V216Q1080 204 1180 210T1400 206T1700 213T2000 207T2300 212T2600 206T2900 214V232Z";

/** Khmer letters and code symbols that rise like lanterns. Only those at the edges rise beside the text. Left in %, times in seconds. */
const LANTERNS = [
  { text: "ក", left: 4, size: 30, time: 19, delay: 0 },
  { text: "{ }", left: 13, size: 20, time: 23, delay: 9 },
  { text: "រ", left: 23, size: 24, time: 21, delay: 15 },
  { text: "ខ", left: 34, size: 28, time: 25, delay: 4 },
  { text: "</>", left: 43, size: 18, time: 20, delay: 12 },
  { text: "ត", left: 52, size: 26, time: 24, delay: 18 },
  { text: "=>", left: 61, size: 20, time: 22, delay: 2 },
  { text: "ម", left: 71, size: 30, time: 26, delay: 13 },
  { text: "( )", left: 80, size: 20, time: 19, delay: 7 },
  { text: "ស", left: 88, size: 28, time: 23, delay: 17 },
  { text: "អ", left: 95, size: 24, time: 21, delay: 5 },
];

const RIPPLES = [
  { y: 243, dash: "90 60 30 110", time: 14 },
  { y: 257, dash: "50 120 140 70", time: 19 },
  { y: 273, dash: "160 90 40 130", time: 16 },
  { y: 292, dash: "70 150 200 90", time: 23 },
  { y: 310, dash: "220 120 60 160", time: 20 },
];

/** Sunrise (or moonrise in dark mode) at Angkor Wat, behind the children. */
export function AngkorScene({ children, className = "" }: { children: ReactNode; className?: string }) {
  // Next.js keeps earlier pages hidden in the document, so fixed ids could be there twice.
  const id = useId();
  const glow = `url(#${id}-glow)`;

  return (
    <div className={`scene relative isolate overflow-hidden pb-60 md:pb-76 ${className}`}>
      <div aria-hidden="true" className="absolute inset-0 -z-10 select-none">
        <div className="absolute inset-0 overflow-hidden">
          {LANTERNS.map(({ text, left, size, time, delay }) => (
            <span
              key={text}
              lang="km"
              className={`scene-lantern ${left < 9 || left > 90 ? "scene-lantern-high" : ""}`}
              style={{ left: `${left}%`, fontSize: size, animationDuration: `${time}s`, animationDelay: `${-delay}s` }}
            >
              {text}
            </span>
          ))}
        </div>
        <svg viewBox="0 0 1440 320" className="absolute bottom-3 left-1/2 h-56 w-auto max-w-none -translate-x-1/2 overflow-visible md:h-72">
          <defs>
            <radialGradient id={`${id}-glow`}>
              <stop offset="0.3" stopColor="var(--glow)" stopOpacity="0.9" />
              <stop offset="1" stopColor="var(--glow)" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g className="scene-sun">
            <circle cx="720" cy="150" r="230" fill={glow} className="scene-glow" />
            <circle cx="720" cy="150" r="84" fill="var(--sun)" />
          </g>
          <path d={TREES} fill="var(--temple-far)" />
          <g id={`${id}-temple`}>
            <path d={TEMPLE} fill="var(--temple)" />
            {PILLARS.map((x) => (
              <rect key={x} x={x.toFixed(1)} y="214" width="5" height="13" fill="var(--temple-light)" />
            ))}
            <path d="M711 232V210Q720 200 729 210V232Z" fill="var(--temple-light)" />
          </g>
          {PALMS.map((palm) => (
            <Palm key={palm.x} ground={HORIZON} {...palm} />
          ))}
          <rect x="-1400" y={HORIZON} width="4300" height="90" fill="var(--water)" />
          <use href={`#${id}-temple`} transform={`translate(0 ${HORIZON * 1.5}) scale(1 -.5)`} opacity="0.28" />
          <ellipse cx="720" cy="276" rx="230" ry="44" fill={glow} className="scene-glow" />
          {RIPPLES.map(({ y, dash, time }) => (
            <path
              key={y}
              d={`M-1800 ${y}H3300`}
              strokeDasharray={dash}
              className="scene-ripple"
              style={{ animationDuration: `${time}s` }}
            />
          ))}
        </svg>
      </div>
      {children}
      <MotionButton />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 bg-background">
        <div className="kbach bg-gold" />
      </div>
    </div>
  );
}
