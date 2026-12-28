"use client";

import { useTranslations } from "next-intl";
import type { CSSProperties } from "react";
import { focus } from "@/components/ui/styles";
import { saveMotion, useIsMotionPaused } from "@/lib/motion";

/** Pauses the background animations of the whole site. */
export function MotionButton() {
  const t = useTranslations("common.motion");
  const isPaused = useIsMotionPaused();
  return (
    <button
      type="button"
      onClick={() => saveMotion(!isPaused)}
      className={`absolute right-3 bottom-7 min-h-10 rounded-md bg-surface/85 px-3 text-xs text-foreground motion-reduce:hidden ${focus}`}
    >
      {isPaused ? t("play") : t("pause")}
    </button>
  );
}

/** Fan leaves of a sugar palm: a ball of long points. */
function palmCrown(size: number) {
  const leaves = 22;
  const points = Array.from({ length: leaves * 2 }, (_, index) => {
    const angle = (index * Math.PI) / leaves;
    const radius = index % 2 ? size * 0.55 : size * (index % 4 ? 0.9 : 1.05);
    return `${(Math.cos(angle) * radius).toFixed(1)} ${(Math.sin(angle) * radius * 0.86).toFixed(1)}`;
  });
  return `M${points.join("L")}Z`;
}

/** A sugar palm (thnaot), the national tree. */
export function Palm({ x, ground, height, size }: { x: number; ground: number; height: number; size: number }) {
  return (
    <g className="scene-palm" style={{ transformOrigin: `${x}px ${ground}px`, animationDelay: `${-(x % 6)}s` }}>
      <path d={`M${x - 3} ${ground}L${x - 1.5} ${ground - height}H${x + 1.5}L${x + 3} ${ground}Z`} fill="var(--temple)" />
      <path d={palmCrown(size)} transform={`translate(${x} ${ground - height})`} fill="var(--temple)" />
    </g>
  );
}

const WATER_LINE = 128;

function Water() {
  return (
    <>
      <rect x="-1400" y={WATER_LINE} width="4300" height="90" fill="var(--water)" />
      {["90 60 30 110", "160 90 40 130", "70 150 200 90"].map((dash, index) => (
        <path
          key={dash}
          d={`M-1800 ${WATER_LINE + 14 + index * 22}H3300`}
          strokeDasharray={dash}
          className="scene-ripple"
          style={{ animationDuration: `${15 + index * 4}s` }}
        />
      ))}
    </>
  );
}

/** A steep roof seen from the side. Each end of the ridge has a horn (chofa). */
function hallRoof(x: number, eave: number, half: number, height: number) {
  const ridge = half * 0.74;
  const top = eave - height;
  return `M${x - half} ${eave}Q${x - ridge - 2} ${eave - height * 0.35} ${x - ridge} ${top}L${x - ridge - 5} ${top - 8}L${x - ridge + 6} ${top}H${x + ridge - 6}L${x + ridge + 5} ${top - 8}L${x + ridge} ${top}Q${x + ridge + 2} ${eave - height * 0.35} ${x + half} ${eave}Z`;
}

/** A steep pointed gable that faces us, with a horn on top. */
const gable = (x: number, eave: number, half: number, height: number) =>
  `M${x - half} ${eave}Q${x - half * 0.35} ${eave - height * 0.4} ${x} ${eave - height}l2 -9l1 10Q${x + half * 0.4} ${eave - height * 0.4} ${x + half} ${eave}Z`;

/** A slender spire of shrinking rings. */
function spire(x: number, base: number, height: number) {
  const ring = (at: number) => `${(height * 0.13 * (1 - at) ** 1.3).toFixed(1)}`;
  return [0, 0.14, 0.27, 0.39, 0.5]
    .map((at) => `M${x - +ring(at)} ${base - height * at}h${+ring(at) * 2}l-2 ${-height * 0.14}h${-(+ring(at) * 2 - 4)}Z`)
    .concat(`M${x - 3} ${base - height * 0.62}L${x} ${base - height}L${x + 3} ${base - height * 0.62}Z`)
    .join("");
}

type HallProps = { x: number; width: number; hasSpire?: boolean };

/** A hall of the Royal Palace: columns, three stacked roofs and a gabled entrance. */
function PalaceHall({ x, width, hasSpire = false }: HallProps) {
  const half = width / 2;
  const unit = width / 10;
  const eave = WATER_LINE - 22;
  const columns = Array.from({ length: 9 }, (_, index) => x - half * 0.88 + index * half * 0.22);
  return (
    <g fill="var(--temple-far)" stroke="var(--gold)" strokeWidth="0.8" strokeLinejoin="round">
      {hasSpire && <path d={spire(x, eave - unit * 3, 52)} />}
      <path d={hallRoof(x, eave - unit * 1.5, half * 0.55, unit * 1.7)} />
      <path d={hallRoof(x, eave - unit * 0.75, half * 0.78, unit * 1.7)} />
      <path d={hallRoof(x, eave, half, unit * 1.7)} />
      <path d={`M${x - half * 0.92} ${eave}H${x + half * 0.92}V${WATER_LINE}H${x - half * 0.92}Z`} stroke="none" />
      <path d={columns.map((column) => `M${column} ${eave + 2}V${WATER_LINE - 5}`).join("")} strokeWidth="2" opacity="0.7" />
      <path d={gable(x, eave + 2, unit * 1.7, unit * 3)} />
      <path d={gable(x, eave + 2, unit * 1.1, unit * 1.9)} />
      <path d={`M${x - unit * 1.2} ${eave + 2}h${unit * 2.4}V${WATER_LINE}h${-unit * 2.4}Z`} />
    </g>
  );
}

function RacingBoat({ x, y, time, shirt }: { x: number; y: number; time: number; shirt: string }) {
  const paddlers = Array.from({ length: 13 }, (_, index) => 52 + index * 15);
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="scene-boat" style={{ animationDuration: `${time}s`, animationDelay: `${-time * 0.45}s` }}>
        {paddlers.map((seat) => (
          <g key={seat}>
            <path d={`M${seat - 5} 10L${seat - 2} -4H${seat + 4}L${seat + 5} 10Z`} fill={shirt} />
            <circle cx={seat + 2} cy="-9" r="4" fill="var(--temple)" />
          </g>
        ))}
        <path d="M-12 -20Q18 6 60 7H238Q288 5 318 -22Q292 22 238 24H60Q12 22 -12 -20Z" fill="var(--temple)" />
        <path d="M22 9Q40 13 62 13H238Q264 13 284 5" fill="none" stroke="var(--gold)" strokeWidth="2" />
        {/* Racing boats have painted eyes on the bow. */}
        <ellipse cx="270" cy="12" rx="5" ry="3.5" fill="var(--sun)" />
        <circle cx="271" cy="12" r="1.8" fill="var(--temple)" />
        <path d="M-10 -19V-46L12 -39L-10 -32Z" fill="var(--krama)" />
        {paddlers.map((seat) => (
          <path
            key={seat}
            d={`M${seat + 3} 2L${seat + 9} 30`}
            stroke="var(--gold)"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="scene-paddle"
            style={{ transformOrigin: `${seat + 3}px 2px` }}
          />
        ))}
      </g>
    </g>
  );
}

/** The boat race of the Water Festival (Bon Om Touk) in front of the Royal Palace. */
export function BoatRace() {
  return (
    <>
      <path d={`M250 ${WATER_LINE}V${WATER_LINE - 9}H1190V${WATER_LINE}Z`} fill="var(--temple-far)" />
      <PalaceHall x={350} width={110} />
      <PalaceHall x={1090} width={110} />
      <PalaceHall x={530} width={130} hasSpire />
      <PalaceHall x={910} width={130} hasSpire />
      <PalaceHall x={720} width={170} />
      <Water />
      <RacingBoat x={690} y={126} time={46} shirt="var(--krama)" />
      <RacingBoat x={400} y={156} time={38} shirt="var(--brand)" />
    </>
  );
}

function Kite({ x, y, scale, color }: { x: number; y: number; scale: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="scene-kite" style={{ animationDelay: `${-(x % 7)}s` }}>
        <path d={`M0 0Q${x < 720 ? 40 : -40} 90 ${x < 720 ? 130 : -130} ${168 - y}`} fill="none" stroke="var(--temple)" strokeWidth="0.8" opacity="0.6" />
        <g transform={`scale(${scale})`} stroke="var(--temple)" strokeWidth="1">
          {[-14, 0, 14].map((tail) => (
            <path key={tail} d={`M${tail} 36q-7 14 0 26t0 26`} fill="none" stroke={color} strokeWidth="3" className="scene-tail" style={{ transformOrigin: `${tail}px 36px` }} />
          ))}
          <path d="M0 -36V36" />
          <path d="M-46 0Q-20 -22 0 -22Q20 -22 46 0Q20 11 0 11Q-20 11 -46 0Z" fill={color} />
          <path d="M-25 34Q0 20 25 34Q0 45 -25 34Z" fill={color} />
          <path d="M-32 -3Q0 -19 32 -3" fill="none" stroke="var(--sun)" />
          {/* The bow on top hums in the wind and gives the Khleng Ek its name. */}
          <path d="M-28 -28Q0 -44 28 -28M-28 -28H28" fill="none" stroke="var(--gold)" strokeWidth="2" />
        </g>
      </g>
    </g>
  );
}

/** Rice plants in six groups that move one after another, like wind over the field. */
const RICE = Array.from({ length: 6 }, (_, group) =>
  Array.from({ length: 26 }, (_, index) => {
    const x = -900 + (index * 6 + group) * 22;
    return `M${x} 178Q${x - 3} 164 ${x - 9} 157M${x} 178V152M${x} 178Q${x + 3} 164 ${x + 9} 156`;
  }).join(""),
);

/** Khleng Ek kites over the rice fields after the harvest. */
export function KiteField() {
  return (
    <>
      <path d="M-1400 170V146Q-900 134-400 146T300 140T900 146T1500 138T2900 146V170Z" fill="var(--temple-far)" />
      <Palm x={250} ground={166} height={86} size={25} />
      <Palm x={296} ground={166} height={62} size={20} />
      <Palm x={1190} ground={166} height={92} size={26} />
      {/* A wooden house on stilts. */}
      <path d="M1040 166V138H1034V116L1026 118L1050 92H1102L1126 118L1118 116V138H1112V166H1107V138H1079V166H1073V138H1045V166Z" fill="var(--temple)" />
      <path d="M1048 120H1060V131H1048ZM1092 120H1104V131H1092Z" fill="var(--temple-light)" />
      <Kite x={420} y={40} scale={0.95} color="var(--krama)" />
      <Kite x={985} y={26} scale={0.75} color="var(--brand)" />
      <Kite x={90} y={64} scale={0.6} color="var(--gold)" />
      <path d="M-1400 164H2900V220H-1400Z" fill="var(--field)" />
      {RICE.map((plants, group) => (
        <path key={group} d={plants} stroke="var(--rice)" strokeWidth="2" fill="none" className="scene-rice" style={{ animationDelay: `${-group * 0.6}s` }} />
      ))}
    </>
  );
}

const PETAL = "M0 0C-11 -12 -9 -31 0 -40C9 -31 11 -12 0 0Z";

function Lotus({ x, y, scale, delay }: { x: number; y: number; scale: number; delay: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M0 0Q4 24 0 60" stroke="var(--field)" strokeWidth="4" fill="none" />
      {[-74, 74, -50, 50, -26, 26, 0].map((angle, index) => (
        <path
          key={angle}
          d={PETAL}
          fill={index < 4 ? "var(--lotus)" : "var(--lotus-light)"}
          stroke="var(--lotus)"
          strokeWidth="0.8"
          className="scene-petal"
          style={{ "--angle": `${angle}deg`, animationDelay: `${-delay}s` } as CSSProperties}
        />
      ))}
    </g>
  );
}

const PADS = [-260, -90, 70, 215, 330, 470, 640, 790, 930, 1085, 1230, 1370, 1540, 1700];

/** Lotus flowers that open and close on a pond. */
export function LotusPond() {
  return (
    <>
      <path d="M-1400 130V112Q-900 100-400 112T300 106T900 113T1500 104T2900 112V130Z" fill="var(--temple-far)" />
      <Palm x={180} ground={WATER_LINE} height={84} size={24} />
      <Palm x={1260} ground={WATER_LINE} height={96} size={27} />
      <Palm x={1310} ground={WATER_LINE} height={66} size={20} />
      <Water />
      {PADS.map((x, index) => (
        <ellipse key={x} cx={x} cy={158 + (index % 3) * 13} rx={44 + (index % 4) * 8} ry="8" fill="var(--field)" />
      ))}
      {PADS.filter((_, index) => index % 4 !== 3).map((x, index) => (
        <Lotus key={x} x={x + 14} y={142 + (index % 3) * 13} scale={0.75 + (index % 3) * 0.2} delay={index * 2.3} />
      ))}
    </>
  );
}
