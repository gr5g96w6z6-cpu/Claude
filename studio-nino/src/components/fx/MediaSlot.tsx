import { Video } from "@remotion/media";
import { AbsoluteFill, Img, getStaticFiles, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, TEXTS } from "../../config/brand";
import { SANS, SERIF } from "../../lib/fonts";

const exists = (file: string) => getStaticFiles().some((f) => f.name === file);
const isImage = (file: string) => /\.(jpe?g|png|webp|avif)$/i.test(file);

/**
 * Emplacement média remplaçable.
 * - Si `public/<file>` existe → le vrai rush (vidéo ou photo) est utilisé.
 * - Sinon → PLAN TEMPORAIRE clairement identifié (aucune fausse vidéo de coupe).
 */
export const MediaSlot: React.FC<{
  file: string;
  fallbackFile?: string;
  label: string;
  index?: string;
  rate?: number;
  trimStart?: number;
  tone?: number; // variation de l'éclairage du plan temporaire
}> = ({ file, fallbackFile, label, index, rate = 1, trimStart = 0, tone = 0 }) => {
  const { fps } = useVideoConfig();
  const src = exists(file) ? file : fallbackFile && exists(fallbackFile) ? fallbackFile : null;

  if (src) {
    const style = { width: "100%", height: "100%", objectFit: "cover" as const };
    return (
      <AbsoluteFill style={{ backgroundColor: COLORS.black }}>
        {isImage(src) ? (
          <Img src={staticFile(src)} style={style} />
        ) : (
          <Video
            src={staticFile(src)}
            muted
            playbackRate={rate}
            trimBefore={Math.round(trimStart * fps)}
            style={style}
          />
        )}
      </AbsoluteFill>
    );
  }
  return <Placeholder file={file} label={label} index={index} tone={tone} />;
};

const Placeholder: React.FC<{ file: string; label: string; index?: string; tone: number }> = ({
  file,
  label,
  index,
  tone,
}) => {
  const f = useCurrentFrame();
  const angle = 18 + tone * 37;
  const shift = (f * 1.6) % 400;
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0b0b", overflow: "hidden" }}>
      {/* lumière de plateau : faisceau doux qui dérive */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 70% 45% at ${40 + tone * 25 + Math.sin(f / 50) * 6}% ${35 + tone * 20}%, rgba(205,185,147,0.20), rgba(0,0,0,0) 70%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `repeating-linear-gradient(${angle}deg, rgba(245,242,235,0.035) 0px, rgba(245,242,235,0.035) 1px, transparent 1px, transparent 9px)`,
          backgroundPosition: `${shift}px 0px`,
          maskImage: "radial-gradient(ellipse 60% 50% at 50% 45%, black, transparent 75%)",
        }}
      />
      {/* cadre technique */}
      <div
        style={{
          position: "absolute",
          inset: 90,
          border: "1px solid rgba(245,242,235,0.16)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 120,
          right: 120,
          top: "50%",
          translate: "0 -50%",
          textAlign: "center",
          color: COLORS.ivory,
        }}
      >
        {index ? (
          <div style={{ fontFamily: SANS, fontSize: 30, letterSpacing: 10, color: COLORS.champagne, marginBottom: 28 }}>
            {index}
          </div>
        ) : null}
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 300, fontSize: 92, lineHeight: 1.05 }}>
          {label}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 120,
          right: 120,
          bottom: 150,
          fontFamily: SANS,
          fontSize: 26,
          letterSpacing: 3,
          color: "rgba(245,242,235,0.55)",
          textAlign: "center",
          lineHeight: 1.6,
        }}
      >
        <span style={{ color: COLORS.champagne, letterSpacing: 6 }}>● {TEXTS.placeholderTag}</span>
        <br />
        {TEXTS.placeholderHint} public/{file}
      </div>
    </AbsoluteFill>
  );
};
