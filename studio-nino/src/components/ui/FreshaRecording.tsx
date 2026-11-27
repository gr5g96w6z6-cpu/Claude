import { Video } from "@remotion/media";
import { AbsoluteFill, Sequence, getStaticFiles, staticFile, useVideoConfig } from "remotion";
import { COLORS, K, MEDIA } from "../../config/brand";
import { E, ip } from "../../lib/anim";
import { Touch } from "./Primitives";

const REC_H = 2346; // hauteur des rushes convertis (largeur 1080)
const FADE = 6;

const segLen = (s: { srcStart: number; srcEnd: number; rate: number }, fps: number) =>
  Math.round(((s.srcEnd - s.srcStart) / s.rate) * fps);

const SPLASH = MEDIA.freshaSplash;
export const SHOW_FRESHA_SPLASH = SPLASH.show && getStaticFiles().some((s) => s.name === SPLASH.file);

/** Écran de lancement Fresha (enregistrement fourni), légère respiration d'ouverture d'app. */
const FreshaSplash: React.FC<{ f: number; base: number }> = ({ f, base }) => (
  <Sequence from={SPLASH.from - base} durationInFrames={SPLASH.to - SPLASH.from} layout="none">
    <AbsoluteFill
      style={{
        backgroundColor: "#4b1ee0",
        opacity: ip(f, [SPLASH.from, SPLASH.from + 8], [0, 1], E.soft),
        scale: `${ip(f, [SPLASH.from, SPLASH.to], [1.08, 1], E.out)}`,
      }}
    >
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: REC_H, translate: `0 ${SPLASH.panY}px` }}>
        <Video
          src={staticFile(SPLASH.file)}
          muted
          trimBefore={Math.round(SPLASH.srcStart * 60)}
          style={{ width: 1080, height: REC_H }}
        />
      </div>
    </AbsoluteFill>
  </Sequence>
);

/**
 * Parcours de réservation RÉEL (enregistrement d'écran Fresha fourni),
 * monté en segments accélérés + caméra numérique qui suit l'action,
 * avec indicateurs tactiles synchronisés sur le son.
 * f = frame absolue ; `base` = frame absolue où démarre la Sequence parente.
 */
export const FreshaRecording: React.FC<{ f: number; base: number }> = ({ f, base }) => {
  const { fps } = useVideoConfig();
  const segs = MEDIA.booking.segments;
  return (
    <AbsoluteFill style={{ backgroundColor: SHOW_FRESHA_SPLASH && f < segs[0].from ? "transparent" : COLORS.ui.bg }}>
      {SHOW_FRESHA_SPLASH ? <FreshaSplash f={f} base={base} /> : null}
      {segs.map((s, i) => {
        const len = segLen(s, fps);
        // temps source à la frame courante → panoramique vertical
        const src = s.srcStart + ((f - s.from) / fps) * s.rate;
        const ys = s.pan.map((p) => p[0]);
        const vs = s.pan.map((p) => p[1]);
        const y = ys.length > 1 ? ip(src, ys, vs, E.ios) : vs[0];
        const fadeIn = i === 0 && !SHOW_FRESHA_SPLASH ? 1 : ip(f, [s.from, s.from + (i === 0 ? 8 : FADE)], [0, 1], E.soft);
        const mask = s.mask ? ip(src, [s.mask.srcTo - 0.06, s.mask.srcTo], [1, 0], E.soft) : 0;
        return (
          <Sequence key={i} from={s.from - base} durationInFrames={len + (i < segs.length - 1 ? FADE : 0)} layout="none">
            <AbsoluteFill
              style={{
                opacity: fadeIn,
                backgroundColor: COLORS.ui.bg,
                scale: i === 0 && SHOW_FRESHA_SPLASH ? `${ip(f, [s.from, s.from + 14], [1.04, 1], E.ios)}` : undefined,
              }}
            >
              <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: REC_H, translate: `0 ${y}px` }}>
                <Video
                  src={staticFile(MEDIA.booking.file)}
                  muted
                  trimBefore={Math.round(s.srcStart * fps)}
                  playbackRate={s.rate}
                  style={{ width: 1080, height: REC_H }}
                />
              </div>
              {s.mask && mask > 0 ? (
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    top: s.mask.top,
                    bottom: 0,
                    backgroundColor: COLORS.ui.bg,
                    opacity: mask,
                  }}
                />
              ) : null}
            </AbsoluteFill>
          </Sequence>
        );
      })}
      {MEDIA.booking.taps.map((t) => (
        <Touch key={t.key} f={f} at={K[t.key as keyof typeof K]} x={t.x} y={t.y} />
      ))}
    </AbsoluteFill>
  );
};
