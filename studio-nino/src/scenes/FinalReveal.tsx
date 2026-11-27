import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BokehDust } from "../components/fx/BokehDust";
import { MediaSlot } from "../components/fx/MediaSlot";
import { K, MEDIA } from "../config/brand";
import { E, ip } from "../lib/anim";
import { BrandOutro } from "./BrandOutro";

/**
 * SCÈNE 5 — THE FINAL REVEAL (21 → 25 s).
 * Révélation du résultat par un balayage de lumière, mouvement de caméra
 * « orbital » en perspective, assombrissement, puis signature de marque.
 */
export const FinalReveal: React.FC<{ offset: number }> = ({ offset }) => {
  const f = useCurrentFrame() + offset;
  const s = K.finalImpact;
  const reveal = ip(f, [s, s + 26], [0, 1], E.out);
  const darken = ip(f, [K.darken, K.logoIn + 20], [0, 0.93], E.soft);
  return (
    <AbsoluteFill style={{ perspective: 1600 }}>
      <AbsoluteFill
        style={{
          // révélation : la lumière « balaie » le résultat de bas en haut
          maskImage: `linear-gradient(0deg, black ${reveal * 130 - 30}%, transparent ${reveal * 130}%)`,
          WebkitMaskImage: `linear-gradient(0deg, black ${reveal * 130 - 30}%, transparent ${reveal * 130}%)`,
          scale: `${ip(f, [s, 1500], [1.18, 1.02], E.out)}`,
          rotate: `0 1 0 ${ip(f, [s, 1500], [5, -3], E.soft)}deg`,
          translate: `${ip(f, [s, 1500], [30, -20], E.soft)}px 0px`,
          filter: `blur(${ip(f, [K.darken, K.logoIn + 40], [0, 6], E.soft)}px)`,
        }}
      >
        <MediaSlot file={MEDIA.result.file} fallbackFile={MEDIA.result.fallbackImage} label={MEDIA.result.label} tone={0.6} />
      </AbsoluteFill>
      {/* lisière lumineuse du balayage */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(0deg, transparent ${reveal * 130 - 34}%, rgba(245,236,215,${0.35 * (1 - reveal)}) ${reveal * 130 - 2}%, transparent ${reveal * 130 + 4}%)`,
          mixBlendMode: "screen",
        }}
      />
      <AbsoluteFill style={{ backgroundColor: `rgba(8,8,8,${darken})` }} />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 70% 40% at 50% 47%, rgba(205,185,147,${0.09 * ip(f, [K.logoIn, K.logoIn + 60], [0, 1])}), transparent 70%)`,
        }}
      />
      <BokehDust count={14} opacity={ip(f, [K.logoIn, K.logoIn + 60], [0, 0.8])} seed="outro" />
      <BrandOutro f={f} />
    </AbsoluteFill>
  );
};
