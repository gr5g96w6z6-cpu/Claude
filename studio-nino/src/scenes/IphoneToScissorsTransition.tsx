import { AbsoluteFill, useCurrentFrame } from "remotion";
import { GlintStreak } from "../components/fx/GlintStreak";
import { HeroStage } from "../components/three/HeroStage";
import { K } from "../config/brand";
import { E, ip } from "../lib/anim";

/**
 * SCÈNE 3 — recul rapide, pivot, reflet sur la tranche,
 * MATCH CUT tranche titane → lame d'acier, ciseaux en rotation, macro, ouverture / fermeture.
 */
export const IphoneToScissorsTransition: React.FC<{ offset: number }> = ({ offset }) => {
  const f = useCurrentFrame() + offset;
  const glint = ip(f, [K.glint - 6, K.matchCut - 2, K.matchCut + 2, K.matchCut + 16], [0, 1, 1, 0], E.soft);
  const pos = ip(f, [K.glint - 6, K.matchCut + 16], [0.25, 0.72], E.cine);
  // éclat sec sur la fermeture des lames
  const snip = ip(f, [K.snip - 3, K.snip, K.snip + 10], [0, 0.85, 0], E.soft);
  // les objets « se fendent » légèrement pendant la découpe
  const push = ip(f, [K.snip, K.maskEnd], [1, 1.1], E.out);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ scale: `${push}` }}>
        <HeroStage offset={offset} />
      </AbsoluteFill>
      <GlintStreak intensity={glint} angleDeg={24} pos={pos} />
      <GlintStreak intensity={snip} angleDeg={36} pos={0.5} />
    </AbsoluteFill>
  );
};
