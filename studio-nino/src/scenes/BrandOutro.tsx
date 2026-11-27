import { AbsoluteFill, Img, getStaticFiles, staticFile } from "remotion";
import { BRAND, COLORS, K } from "../config/brand";
import { E, ip } from "../lib/anim";
import { SANS, SERIF } from "../lib/fonts";

const hasLogo = getStaticFiles().some((s) => s.name === BRAND.logoFile);

/** Lettres qui montent d'un masque, se défloutent et se resserrent. */
const MaskedLetters: React.FC<{ text: string; f: number; at: number; stagger: number; style: React.CSSProperties }> = ({
  text,
  f,
  at,
  stagger,
  style,
}) => {
  const letters = text.split("");
  const mid = (letters.length - 1) / 2;
  return (
    <div style={{ display: "flex", justifyContent: "center", ...style }}>
      {letters.map((ch, i) => {
        // du centre vers l'extérieur : effet « ouverture de rideau »
        const d = at + Math.abs(i - mid) * stagger;
        const p = ip(f, [d, d + 34], [0, 1], E.out);
        return (
          <span key={i} style={{ display: "inline-block", overflow: "hidden", paddingTop: 10, paddingBottom: 14 }}>
            <span
              style={{
                display: "inline-block",
                translate: `0 ${(1 - p) * 110}%`,
                opacity: ip(f, [d, d + 20], [0, 1], E.soft),
                filter: `blur(${(1 - p) * 10}px)`,
                whiteSpace: "pre",
              }}
            >
              {ch === " " ? " " : ch}
            </span>
          </span>
        );
      })}
    </div>
  );
};

/** Signature de campagne : monogramme, nom, filet champagne, accroches, appel à l'action. */
export const BrandOutro: React.FC<{ f: number }> = ({ f }) => {
  const ring = ip(f, [K.logoIn - 14, K.logoIn + 36], [0, 1], E.out);
  const track = ip(f, [K.logoIn, K.logoIn + 90], [0.5, 0.24], E.out);
  const line = ip(f, [K.hairline, K.hairline + 40], [0, 1], E.out);
  const t1 = ip(f, [K.tagline1, K.tagline1 + 30], [0, 1], E.out);
  const t2 = ip(f, [K.tagline2, K.tagline2 + 36], [0, 1], E.out);
  const cta = ip(f, [K.cta, K.cta + 30], [0, 1], E.out);
  const glow = ip(f, [1440, 1480, 1500], [0, 1, 0.7], E.soft);
  const breathe = ip(f, [K.logoIn, 1500], [1.04, 1], E.soft);
  const C = 2 * Math.PI * 58;

  return (
    <AbsoluteFill style={{ alignItems: "center", scale: `${breathe}` }}>
      {/* monogramme / logo */}
      <div style={{ position: "absolute", top: 560, width: 140, height: 140, opacity: ip(f, [K.logoIn - 14, K.logoIn + 10], [0, 1]) }}>
        {hasLogo ? (
          <Img src={staticFile(BRAND.logoFile)} style={{ width: 140, height: 140, objectFit: "contain" }} />
        ) : (
          <>
            <svg width="140" height="140" viewBox="0 0 140 140" style={{ position: "absolute", inset: 0, rotate: "-90deg" }}>
              <circle cx="70" cy="70" r="58" stroke={COLORS.champagne} strokeWidth="1.6" fill="none" strokeDasharray={C} strokeDashoffset={C * (1 - ring)} />
            </svg>
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: SERIF,
                fontWeight: 300,
                fontSize: 74,
                color: COLORS.ivory,
                paddingBottom: 6,
                opacity: ip(f, [K.logoIn, K.logoIn + 24], [0, 1], E.soft),
                filter: `blur(${(1 - ring) * 6}px)`,
              }}
            >
              {BRAND.monogram}
            </div>
          </>
        )}
      </div>

      {/* STUDIO NINO */}
      <div style={{ position: "absolute", top: 760, left: 0, right: 0 }}>
        <MaskedLetters
          text={BRAND.name}
          f={f}
          at={K.logoIn}
          stagger={2.2}
          style={{
            fontFamily: SERIF,
            fontWeight: 400,
            fontSize: 104,
            textShadow: `0 0 ${30 * glow}px rgba(245,236,215,${0.35 * glow})`,
            letterSpacing: `${track}em`,
            paddingLeft: `${track}em`,
            color: COLORS.ivory,
            lineHeight: 1,
          }}
        />
      </div>

      {/* THE NINO EXPERIENCE */}
      <div
        style={{
          position: "absolute",
          top: 935,
          fontFamily: SANS,
          fontWeight: 500,
          fontSize: 32,
          letterSpacing: `${0.42 + (1 - t1) * 0.2}em`,
          paddingLeft: "0.42em",
          color: COLORS.champagne,
          opacity: t1,
          filter: `blur(${(1 - t1) * 6}px)`,
        }}
      >
        {BRAND.campaign}
      </div>

      {/* filet champagne */}
      <div
        style={{
          position: "absolute",
          top: 1030,
          width: 420 * line,
          height: 1.5,
          background: `linear-gradient(90deg, rgba(205,185,147,0), ${COLORS.champagne} 20%, ${COLORS.champagne} 80%, rgba(205,185,147,0))`,
        }}
      />

      {/* BEYOND THE HAIRCUT. */}
      <div
        style={{
          position: "absolute",
          top: 1080,
          fontFamily: SERIF,
          fontStyle: "italic",
          fontWeight: 300,
          fontSize: 76,
          letterSpacing: "0.04em",
          color: COLORS.ivory,
          opacity: t2,
          translate: `0 ${(1 - t2) * 26}px`,
          filter: `blur(${(1 - t2) * 8}px)`,
        }}
      >
        {BRAND.signature}
      </div>

      {/* Appel à l'action */}
      <div
        style={{
          position: "absolute",
          bottom: 250,
          textAlign: "center",
          opacity: cta,
          translate: `0 ${(1 - cta) * 20}px`,
        }}
      >
        <div style={{ fontFamily: SANS, fontWeight: 300, fontSize: 46, color: COLORS.ivory, letterSpacing: "0.02em" }}>{BRAND.cta}</div>
        <div
          style={{
            fontFamily: SERIF,
            fontSize: 50,
            color: COLORS.champagne,
            marginTop: 16,
            letterSpacing: "0.08em",
            opacity: ip(f, [K.cta + 10, K.cta + 36], [0, 1], E.out),
          }}
        >
          {BRAND.city}
        </div>
      </div>
    </AbsoluteFill>
  );
};
