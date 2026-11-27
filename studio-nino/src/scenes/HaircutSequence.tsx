import { Video } from "@remotion/media";
import { AbsoluteFill, Easing, Sequence, staticFile, useCurrentFrame } from "remotion";
import { GlintStreak } from "../components/fx/GlintStreak";
import { BRAND, COLORS, GRADE_OVERLAY, K, MEDIA, TIMELINE } from "../config/brand";
import { E, ip, smoothNoise } from "../lib/anim";
import { SANS, SERIF } from "../lib/fonts";

/**
 * SCÈNE 4 (14 → 21 s) — vraie coupe Studio Nino (rushes IMG_6836 / IMG_5870).
 * Montage calé sur le tempo (120 BPM : 1 plan = 2 temps), caméra numérique sur chaque plan
 * (push, dérive, micro-tremblé), transitions masquées : lumière, filé horizontal,
 * lame, punch-in, filé vertical, flare. Ralenti 60 ips sur le résultat final.
 */

type Tr = "light" | "whipX" | "blade" | "punch" | "whipY" | "flare";
const TR: Tr[] = ["light", "whipX", "blade", "punch", "whipY", "flare"];
const TR_LEN = 9;
const OUT_LEN = 9; // le plan sortant continue sous l'entrant

const SHOTS = TIMELINE.haircutShots;

const enterStyle = (tr: Tr, p: number): React.CSSProperties => {
  const q = 1 - p;
  switch (tr) {
    case "whipX":
      return { translate: `${q * 1080}px 0`, filter: `blur(${q * 16}px)` };
    case "whipY":
      return { translate: `0 ${q * 1920}px`, filter: `blur(${q * 16}px)` };
    case "blade": {
      // diagonale tranchante (angle des lames)
      const a = -700 + p * 2600;
      return { clipPath: `polygon(0px 0px, ${a}px 0px, ${a - 900}px 1920px, 0px 1920px)` };
    }
    case "punch":
      return { scale: `${1 + q * 0.45}`, filter: `blur(${q * 6}px) brightness(${1 + q * 0.8})` };
    default:
      return {};
  }
};

const exitStyle = (tr: Tr | undefined, p: number): React.CSSProperties => {
  if (tr === "whipX") return { translate: `${-p * 1080}px 0`, filter: `blur(${p * 16}px)` };
  if (tr === "whipY") return { translate: `0 ${-p * 1920}px`, filter: `blur(${p * 16}px)` };
  if (tr === "punch") return { scale: `${1 + p * 0.25}` };
  return {};
};

const Shot: React.FC<{ i: number }> = ({ i }) => {
  const shot = SHOTS[i];
  const f = useCurrentFrame() + shot.from; // frame absolue
  const m = MEDIA.shots[shot.id];
  const last = i === SHOTS.length - 1;
  const t = ip(f, [shot.from, shot.to], [0, 1], last ? E.soft : E.linear);
  // accélération maîtrisée de la caméra numérique avant une transition filée
  const nextTr = TR[i + 1];
  const ramp = nextTr === "whipX" || nextTr === "whipY" ? ip(f, [shot.to - 16, shot.to], [0, 0.08], E.in) : 0;
  const zoom = m.zoom[0] + (m.zoom[1] - m.zoom[0]) * t + ramp;
  const pIn = ip(f, [shot.from, shot.from + TR_LEN], [0, 1], E.cine);
  const pOut = ip(f, [shot.to, shot.to + OUT_LEN], [0, 1], E.in);
  const shake = { x: smoothNoise(f / 18, i) * 4, y: smoothNoise(f / 21, i + 9) * 4 };
  const enter = i > 0 ? enterStyle(TR[i], pIn) : {};
  const exit = exitStyle(nextTr, pOut);
  const filters = [enter.filter, exit.filter, last ? GRADE_OVERLAY.resultFilter : undefined].filter(Boolean).join(" ");
  return (
    <AbsoluteFill style={{ ...enter, ...exit, filter: filters || undefined, overflow: "hidden", backgroundColor: COLORS.black }}>
      <AbsoluteFill
        style={{
          scale: `${zoom}`,
          transformOrigin: m.origin,
          translate: `${shake.x}px ${shake.y}px`,
        }}
      >
        <Video
          src={staticFile(m.file)}
          muted
          playbackRate={m.rate}
          trimBefore={Math.round(m.trimStart * 60)}
          style={{ width: 1080, height: 1920 }}
        />
      </AbsoluteFill>
      {/* étalonnage complémentaire : vignettage + densité dans les hautes lumières */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 80% 62% at 50% 45%, rgba(0,0,0,0) ${GRADE_OVERLAY.vignetteStart}%, ${GRADE_OVERLAY.vignette} 100%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, ${GRADE_OVERLAY.top} 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 62%, ${GRADE_OVERLAY.bottom} 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};

const Caption: React.FC<{ f: number }> = ({ f }) => {
  const idx = SHOTS.findIndex((s) => f >= s.from && f < s.to);
  if (idx < 0 || idx >= SHOTS.length - 1) return null;
  const s = SHOTS[idx];
  const a = ip(f, [s.from + 6, s.from + 18, s.to - 8, s.to], [0, 1, 1, 0], E.soft);
  const caption = MEDIA.shots[s.id].caption;
  return (
    <div
      style={{
        position: "absolute",
        left: 96,
        top: 1500,
        fontFamily: SANS,
        color: COLORS.ivory,
        opacity: a,
        translate: `${(1 - a) * -16}px 0`,
      }}
    >
      <div style={{ fontSize: 22, letterSpacing: "0.5em", opacity: 0.55, marginBottom: 18 }}>
        0{idx + 1} — 05
      </div>
      <div style={{ fontSize: 34, fontWeight: 400, letterSpacing: "0.42em" }}>{caption}</div>
      <div style={{ marginTop: 22, width: 300, height: 1.5, background: "rgba(245,242,235,0.2)" }}>
        <div style={{ width: `${ip(f, [s.from, s.to], [0, 100], E.linear)}%`, height: "100%", background: COLORS.ivory }} />
      </div>
    </div>
  );
};

/** « MORE THAN A HAIRCUT. » révélé mot à mot sur le résultat final. */
const Signature: React.FC<{ f: number }> = ({ f }) => {
  const keys = [K.word1, K.word2, K.word3];
  const out = ip(f, [K.finalImpact - 6, K.finalImpact + 16], [0, 1], E.in);
  const line = (i: number, node: React.ReactNode, style: React.CSSProperties) => {
    const p = ip(f, [keys[i], keys[i] + 22], [0, 1], E.out);
    return (
      <div style={{ overflow: "hidden", paddingBottom: 8 }}>
        <div
          style={{
            translate: `0 ${(1 - p) * 110}%`,
            opacity: p,
            filter: `blur(${(1 - p) * 8}px)`,
            ...style,
          }}
        >
          {node}
        </div>
      </div>
    );
  };
  return (
    <div
      style={{
        position: "absolute",
        left: 96,
        right: 96,
        top: 1150,
        color: COLORS.ivory,
        opacity: 1 - out,
        filter: out > 0 ? `blur(${out * 10}px)` : undefined,
      }}
    >
      {line(0, BRAND.signature[0], { fontFamily: SANS, fontWeight: 600, fontSize: 132, letterSpacing: "0.06em", lineHeight: 1 })}
      {line(1, BRAND.signature[1].toLowerCase(), {
        fontFamily: SERIF,
        fontStyle: "italic",
        fontWeight: 400,
        fontSize: 124,
        lineHeight: 1,
        color: "#d9d6cf",
        marginLeft: 6,
      })}
      {line(2, BRAND.signature[2], { fontFamily: SANS, fontWeight: 600, fontSize: 132, letterSpacing: "0.06em", lineHeight: 1 })}
    </div>
  );
};

export const HaircutSequence: React.FC<{ offset: number }> = ({ offset }) => {
  const f = useCurrentFrame() + offset;
  const lightIn = ip(f, [K.haircutStart, K.haircutStart + 30], [1, 0], Easing.bezier(0.2, 0.6, 0.3, 1));
  const firstZoom = ip(f, [K.haircutStart, K.haircutStart + 40], [1.25, 1], E.out);
  const flare = ip(f, [K.resultStart - 6, K.resultStart, K.resultStart + 22], [0, 1, 0], E.soft);
  const bladeGlint = (() => {
    const s = SHOTS[2].from;
    return { i: ip(f, [s - 2, s + 2, s + TR_LEN + 4], [0, 1, 0], E.soft), pos: ip(f, [s, s + TR_LEN], [0.1, 0.9], E.cine) };
  })();
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.black }}>
      <AbsoluteFill style={{ scale: `${firstZoom}` }}>
        {SHOTS.map((s, i) => (
          <Sequence
            key={s.id}
            from={s.from - offset}
            durationInFrames={s.to - s.from + (i < SHOTS.length - 1 ? OUT_LEN : 0)}
            name={`Plan ${s.id}`}
            style={{ zIndex: i }}
          >
            <Shot i={i} />
          </Sequence>
        ))}
      </AbsoluteFill>
      <GlintStreak intensity={bladeGlint.i} angleDeg={25} pos={bladeGlint.pos} />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 70% 50% at 30% 30%, rgba(255,236,205,${flare}), rgba(255,236,205,${flare * 0.3}) 60%, rgba(0,0,0,0) 100%)`,
          mixBlendMode: "screen",
        }}
      />
      <Caption f={f} />
      <Signature f={f} />
      <AbsoluteFill style={{ background: "#fffdf8", opacity: lightIn }} />
    </AbsoluteFill>
  );
};
