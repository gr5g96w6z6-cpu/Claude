import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COLORS, K } from "../config/brand";
import { E, ip } from "../lib/anim";

/** Fond de studio : noir profond + halo très doux qui s'éveille avec la lumière. */
export const Backdrop: React.FC = () => {
  const f = useCurrentFrame();
  const glow = ip(f, [K.phoneEmerge, 160], [0, 1], E.soft) * ip(f, [K.pushInStart, K.pushInEnd], [1, 0.4], E.soft);
  const glow2 = ip(f, [K.uiExit, K.pullBackEnd + 20], [0, 1], E.soft);
  const g = Math.max(glow, f > 600 ? glow2 : 0);
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.black }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 65% 42% at 50% 46%, rgba(60,56,50,${0.55 * g}) 0%, rgba(20,19,18,${0.4 * g}) 45%, rgba(8,8,8,0) 80%)`,
        }}
      />
    </AbsoluteFill>
  );
};
