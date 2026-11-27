import { AbsoluteFill } from "remotion";
import { HeroStage } from "../components/three/HeroStage";

/** SCÈNE 1 — THE IPHONE (0 → 5 s) : obscurité, balayage lumineux, orbite, rotation 180°, écran. */
export const SceneIphone: React.FC = () => (
  <AbsoluteFill>
    <HeroStage offset={0} />
  </AbsoluteFill>
);
