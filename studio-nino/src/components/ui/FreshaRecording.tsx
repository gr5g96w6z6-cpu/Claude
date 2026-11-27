import { Video } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile, useVideoConfig } from "remotion";
import { COLORS, K, MEDIA } from "../../config/brand";
import { E, ip } from "../../lib/anim";
import { Touch } from "./Primitives";

const REC_H = 2346; // hauteur du rush converti (largeur 1080)
const FADE = 6;

const segLen = (s: { srcStart: number; srcEnd: number; rate: number }, fps: number) =>
  Math.round(((s.srcEnd - s.srcStart) / s.rate) * fps);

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
    <AbsoluteFill style={{ backgroundColor: COLORS.ui.bg }}>
      {segs.map((s, i) => {
        const len = segLen(s, fps);
        // temps source à la frame courante → panoramique vertical
        const src = s.srcStart + ((f - s.from) / fps) * s.rate;
        const ys = s.pan.map((p) => p[0]);
        const vs = s.pan.map((p) => p[1]);
        const y = ys.length > 1 ? ip(src, ys, vs, E.ios) : vs[0];
        const opacity = i === 0 ? 1 : ip(f, [s.from, s.from + FADE], [0, 1], E.soft);
        return (
          <Sequence key={i} from={s.from - base} durationInFrames={len + (i < segs.length - 1 ? FADE : 0)} layout="none">
            <AbsoluteFill style={{ opacity, backgroundColor: COLORS.ui.bg }}>
              <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: REC_H, translate: `0 ${y}px` }}>
                <Video
                  src={staticFile(MEDIA.booking.file)}
                  muted
                  trimBefore={Math.round(s.srcStart * fps)}
                  playbackRate={s.rate}
                  style={{ width: 1080, height: REC_H }}
                />
              </div>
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
