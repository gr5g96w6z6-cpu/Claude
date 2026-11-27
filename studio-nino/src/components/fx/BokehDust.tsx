import { AbsoluteFill, random, useCurrentFrame } from "remotion";

/** Particules discrètes hors du plan de netteté — profondeur de champ simulée. */
export const BokehDust: React.FC<{ count?: number; opacity?: number; seed?: string }> = ({
  count = 22,
  opacity = 1,
  seed = "dust",
}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity }}>
      {Array.from({ length: count }).map((_, i) => {
        const r = (k: string) => random(`${seed}-${i}-${k}`);
        const size = 6 + r("s") * 34;
        const depth = r("d");
        const x = r("x") * 1080 + Math.sin(f / (140 + r("p") * 120) + i) * 30 * depth;
        const y = ((r("y") * 2100 - f * (0.12 + depth * 0.35)) % 2100 + 2100) % 2100 - 90;
        const tw = 0.5 + 0.5 * Math.sin(f / (40 + r("t") * 50) + i * 3);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: size,
              height: size,
              borderRadius: "50%",
              background: i % 4 === 0 ? "rgba(205,185,147,0.9)" : "rgba(245,242,235,0.9)",
              opacity: (0.04 + 0.1 * depth) * (0.6 + 0.4 * tw),
              filter: `blur(${2 + (1 - depth) * 7}px)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
