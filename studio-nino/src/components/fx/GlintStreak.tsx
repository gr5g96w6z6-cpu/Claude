import { AbsoluteFill } from "remotion";

/**
 * Reflet anamorphique fin le long d'une ligne (tranche de l'iPhone → lame).
 * intensity 0..1, angle en degrés (0 = vertical), pos 0..1 le long de la ligne.
 */
export const GlintStreak: React.FC<{ intensity: number; angleDeg: number; pos: number }> = ({
  intensity,
  angleDeg,
  pos,
}) => {
  if (intensity <= 0.001) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 2400,
          height: 2400,
          marginLeft: -1200,
          marginTop: -1200,
          rotate: `${angleDeg}deg`,
        }}
      >
        {/* ligne de lumière */}
        <div
          style={{
            position: "absolute",
            left: 1200 - 3,
            top: 0,
            width: 6,
            height: 2400,
            background: `linear-gradient(180deg, transparent 0%, rgba(255,250,240,${0.0}) ${pos * 100 - 30}%, rgba(255,250,240,${intensity}) ${pos * 100}%, rgba(255,250,240,0) ${pos * 100 + 30}%, transparent 100%)`,
            filter: "blur(1.5px)",
          }}
        />
        {/* halo */}
        <div
          style={{
            position: "absolute",
            left: 1200 - 60,
            top: 0,
            width: 120,
            height: 2400,
            background: `linear-gradient(180deg, transparent ${pos * 100 - 22}%, rgba(230,215,185,${0.35 * intensity}) ${pos * 100}%, transparent ${pos * 100 + 22}%)`,
            filter: "blur(30px)",
          }}
        />
        {/* point chaud + flare horizontal anamorphique */}
        <div
          style={{
            position: "absolute",
            left: 1200 - 700,
            top: pos * 2400 - 3,
            width: 1400,
            height: 6,
            background: `radial-gradient(ellipse at center, rgba(255,248,235,${0.9 * intensity}) 0%, rgba(255,248,235,0) 70%)`,
            filter: "blur(2px)",
            rotate: `${-angleDeg}deg`,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 1200 - 90,
            top: pos * 2400 - 90,
            width: 180,
            height: 180,
            borderRadius: "50%",
            background: `radial-gradient(circle, rgba(255,250,240,${intensity}) 0%, rgba(255,240,215,${0.25 * intensity}) 35%, transparent 70%)`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
