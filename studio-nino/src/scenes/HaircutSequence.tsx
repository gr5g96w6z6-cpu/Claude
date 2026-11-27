import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { MediaSlot } from "../components/fx/MediaSlot";
import { COLORS, K, MEDIA, TEXTS, TIMELINE } from "../config/brand";
import { E, ip, smoothNoise } from "../lib/anim";
import { SANS, SERIF } from "../lib/fonts";

/**
 * SCÈNE 4 — THE ART OF PRECISION (15 → 21 s).
 * Montage calé sur le tempo (120 BPM → 1 temps = 30 frames).
 * Chaque plan : caméra numérique (push-in, dérive, speed ramp de zoom),
 * transitions masquées alternées : coupe franche, volet « lame », volet « peigne ».
 */

type Tr = "cut" | "blade" | "comb";
const TRANSITIONS: Tr[] = ["cut", "cut", "blade", "cut", "comb", "blade", "cut"];
const TR_LEN = 10;

const DIGITAL_MOVES = [
  { s: [1.18, 1.06], x: [-20, 10], y: [0, -30], r: [-1.2, 0.4] }, // macro ciseaux : recul lent
  { s: [1.0, 1.12], x: [0, 0], y: [20, -20], r: [0, 0] },
  { s: [1.08, 1.02], x: [40, -40], y: [0, 0], r: [0.6, -0.6] },
  { s: [1.25, 1.12], x: [0, 0], y: [-20, 20], r: [0, 0] }, // texture macro
  { s: [1.02, 1.1], x: [-30, 20], y: [0, 0], r: [-0.4, 0.4] },
  { s: [1.1, 1.03], x: [0, 0], y: [40, -10], r: [0, 0] },
  { s: [1.0, 1.08], x: [10, -10], y: [10, -10], r: [0.3, 0] },
];

const wipeClip = (t: Tr, p: number) => {
  if (t === "blade") {
    // diagonale tranchante qui balaie le cadre
    const a = -400 + p * 2300;
    return `polygon(0px 0px, ${a}px 0px, ${a - 700}px 1920px, 0px 1920px)`;
  }
  if (t === "comb") {
    // dents de peigne : bandes verticales qui s'élargissent en cascade
    const teeth = 12;
    const w = 1080 / teeth;
    const pts: string[] = [];
    for (let i = 0; i < teeth; i++) {
      const local = Math.max(0, Math.min(1, p * 1.6 - (i / teeth) * 0.6));
      const h = local * 1920;
      const x0 = i * w;
      pts.push(`${x0}px 0px, ${x0 + w}px 0px, ${x0 + w}px ${h}px, ${x0}px ${h}px, ${x0}px 0px`);
    }
    return `polygon(evenodd, ${pts.join(", ")})`;
  }
  return undefined;
};

const Shot: React.FC<{ i: number; from: number; to: number }> = ({ i, from, to }) => {
  const f = useCurrentFrame() + from; // frame absolue
  const shot = TIMELINE.haircutShots[i];
  const media = MEDIA.shots[shot.id];
  const mv = DIGITAL_MOVES[i];
  // speed ramp numérique : la caméra freine au milieu du plan puis accélère vers la coupe
  const t = ip(f, [from, to], [0, 1], E.cine);
  const punch = TRANSITIONS[i] === "cut" && i > 0 ? ip(f, [from, from + 8], [1.06, 1], E.out) : 1;
  const tr = TRANSITIONS[i];
  const clip = i > 0 && tr !== "cut" ? wipeClip(tr, ip(f, [from, from + TR_LEN], [0, 1], E.cine)) : undefined;
  const shake = smoothNoise(f / 14, i) * 2;

  return (
    <AbsoluteFill style={{ clipPath: clip, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          scale: `${(mv.s[0] + (mv.s[1] - mv.s[0]) * t) * punch}`,
          translate: `${mv.x[0] + (mv.x[1] - mv.x[0]) * t + shake}px ${mv.y[0] + (mv.y[1] - mv.y[0]) * t}px`,
          rotate: `${mv.r[0] + (mv.r[1] - mv.r[0]) * t}deg`,
        }}
      >
        <MediaSlot
          file={media.file}
          label={media.label}
          index={`0${i + 1}`}
          rate={media.rate}
          trimStart={media.trimStart}
          tone={i / 6}
        />
      </AbsoluteFill>
      {/* étalonnage commun : noirs denses, hautes lumières crème */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,8,8,0.35), rgba(8,8,8,0) 30%, rgba(8,8,8,0) 65%, rgba(8,8,8,0.6))" }} />
      {/* légende éditoriale */}
      <div
        style={{
          position: "absolute",
          left: 96,
          bottom: 300,
          fontFamily: SERIF,
          fontStyle: "italic",
          fontSize: 64,
          fontWeight: 300,
          color: COLORS.ivory,
          opacity: ip(f, [from + 4, from + 16, to - 4, to], [0, 1, 1, 0], E.soft),
          translate: `${ip(f, [from + 4, to], [0, 18], E.linear)}px 0`,
        }}
      >
        <span style={{ fontFamily: SANS, fontStyle: "normal", fontSize: 26, letterSpacing: 8, color: COLORS.champagne, marginRight: 26 }}>
          0{i + 1}
        </span>
        {media.caption}
      </div>
    </AbsoluteFill>
  );
};

export const HaircutSequence: React.FC<{ offset: number }> = ({ offset }) => {
  const f = useCurrentFrame() + offset;
  const shots = TIMELINE.haircutShots;
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.black }}>
      {shots.map((s, i) => (
        <Sequence key={s.id} from={s.from - offset} durationInFrames={s.to - s.from + (i < shots.length - 1 ? TR_LEN : 0)} name={s.id}>
          <Shot i={i} from={s.from} to={s.to} />
        </Sequence>
      ))}
      {/* titre de séquence */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 240,
          textAlign: "center",
          fontFamily: SANS,
          fontSize: 34,
          fontWeight: 500,
          letterSpacing: 16,
          paddingLeft: 16,
          color: COLORS.ivory,
          opacity: ip(f, [K.maskEnd - 6, K.maskEnd + 14, 1040, 1060], [0, 1, 1, 0], E.soft),
          filter: `blur(${ip(f, [K.maskEnd - 6, K.maskEnd + 14], [8, 0], E.out)}px)`,
        }}
      >
        {TEXTS.precisionTitle}
        <div
          style={{
            margin: "28px auto 0",
            height: 1.5,
            width: ip(f, [K.maskEnd, K.maskEnd + 30], [0, 260], E.out),
            background: COLORS.champagne,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

/**
 * Masque synchronisé sur la fermeture des lames : une fente s'ouvre le long de
 * l'axe des ciseaux et s'élargit jusqu'à révéler toute la scène suivante.
 */
export const BladeCutMask: React.FC<{ offset: number; angleDeg: number; children: React.ReactNode }> = ({
  offset,
  angleDeg,
  children,
}) => {
  const f = useCurrentFrame() + offset;
  const p = ip(f, [K.snip, K.maskEnd], [0, 1], E.in);
  const w = 2 + p * 1500; // demi-largeur de la fente
  const a = (angleDeg * Math.PI) / 180;
  const dx = Math.sin(a);
  const dy = -Math.cos(a);
  const nx = Math.cos(a);
  const ny = Math.sin(a);
  const cx = 540;
  const cy = 960;
  const L = 2400;
  const pt = (s: number, n: number) => `${cx + dx * s + nx * n}px ${cy + dy * s + ny * n}px`;
  const clip = f >= K.maskEnd ? undefined : `polygon(${pt(-L, -w)}, ${pt(L, -w)}, ${pt(L, w)}, ${pt(-L, w)})`;
  const edge = ip(f, [K.snip, K.snip + 4, K.maskEnd], [0, 1, 0], E.soft);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: clip }}>{children}</AbsoluteFill>
      {edge > 0.01 && f < K.maskEnd
        ? [-1, 1].map((side) => (
            <div
              key={side}
              style={{
                position: "absolute",
                left: cx + nx * w * side - 2,
                top: cy + ny * w * side - L,
                width: 4,
                height: L * 2,
                rotate: `${angleDeg}deg`,
                background: `rgba(245,242,235,${edge})`,
                boxShadow: `0 0 30px 6px rgba(225,210,180,${0.6 * edge})`,
              }}
            />
          ))
        : null}
    </AbsoluteFill>
  );
};
