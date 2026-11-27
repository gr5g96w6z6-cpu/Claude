import { COLORS } from "../../config/brand";
import { E, ip } from "../../lib/anim";
import { SANS } from "../../lib/fonts";

/** Barre d'état iOS (heure fixe façon keynote). */
export const StatusBar: React.FC<{ dark?: boolean }> = ({ dark = false }) => {
  const c = dark ? COLORS.ivory : COLORS.ui.text;
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 130,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "28px 80px 0 96px",
        fontFamily: SANS,
        fontWeight: 600,
        fontSize: 38,
        color: c,
        zIndex: 20,
      }}
    >
      <span>9:41</span>
      {/* Dynamic Island */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 34,
          width: 290,
          height: 84,
          marginLeft: -145,
          borderRadius: 42,
          background: "#000",
        }}
      />
      <span style={{ display: "flex", gap: 14, alignItems: "center" }}>
        <svg width="46" height="28" viewBox="0 0 46 28">
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={i * 12} y={20 - i * 6} width="8" height={8 + i * 6} rx="2" fill={c} />
          ))}
        </svg>
        <svg width="40" height="28" viewBox="0 0 40 28">
          <path d="M20 26 L27 18 A11 11 0 0 0 13 18 Z" fill={c} />
          <path d="M6 12 A20 20 0 0 1 34 12" stroke={c} strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M11 17 A13 13 0 0 1 29 17" stroke={c} strokeWidth="4" fill="none" strokeLinecap="round" />
        </svg>
        <svg width="62" height="30" viewBox="0 0 62 30">
          <rect x="1.5" y="1.5" width="52" height="27" rx="8" stroke={c} strokeOpacity="0.45" strokeWidth="3" fill="none" />
          <rect x="6" y="6" width="43" height="18" rx="4" fill={c} />
          <rect x="56" y="10" width="4" height="10" rx="2" fill={c} fillOpacity="0.45" />
        </svg>
      </span>
    </div>
  );
};

/** Indicateur tactile : contact + onde de pression, centré sur (x, y). */
export const Touch: React.FC<{ f: number; at: number; x: number; y: number }> = ({ f, at, x, y }) => {
  const t = f - at;
  if (t < -14 || t > 26) return null;
  const approach = ip(t, [-14, 0], [0, 1], E.out);
  const press = ip(t, [-2, 3, 10], [1, 0.82, 1], E.soft);
  const leave = ip(t, [8, 26], [1, 0], E.soft);
  const ring = ip(t, [0, 22], [0, 1], E.out);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, zIndex: 50, pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          width: 120,
          height: 120,
          left: -60,
          top: -60,
          borderRadius: "50%",
          background: "rgba(30,30,30,0.20)",
          border: "2px solid rgba(255,255,255,0.65)",
          boxShadow: "0 8px 30px rgba(0,0,0,0.18)",
          opacity: approach * leave,
          scale: `${(1.3 - 0.3 * approach) * press}`,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 120,
          height: 120,
          left: -60,
          top: -60,
          borderRadius: "50%",
          border: "3px solid rgba(105,80,243,0.55)",
          opacity: t >= 0 ? 1 - ring : 0,
          scale: `${1 + ring * 1.4}`,
        }}
      />
    </div>
  );
};

/** Échelle « pression » d'un élément touché à la frame `at`. */
export const pressScale = (f: number, at: number) => ip(f, [at - 3, at + 2, at + 12], [1, 0.965, 1], E.soft);

export const PrimaryButton: React.FC<{ label: string; sub?: string; f: number; at: number; visible: number }> = ({
  label,
  sub,
  f,
  at,
  visible,
}) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 0,
      padding: "36px 64px 92px",
      background: "#fff",
      borderTop: `1px solid ${COLORS.ui.line}`,
      translate: `0 ${(1 - visible) * 300}px`,
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      zIndex: 30,
    }}
  >
    <div style={{ fontFamily: SANS }}>
      {sub ? <div style={{ fontSize: 34, color: COLORS.ui.textMuted }}>{sub}</div> : null}
    </div>
    <div
      style={{
        background: COLORS.ui.accent,
        color: COLORS.ui.accentText,
        fontFamily: SANS,
        fontWeight: 600,
        fontSize: 40,
        borderRadius: 60,
        padding: "34px 84px",
        scale: `${pressScale(f, at)}`,
        filter: `brightness(${ip(f, [at - 2, at + 2, at + 12], [1, 1.5, 1])})`,
      }}
    >
      {label}
    </div>
  </div>
);
