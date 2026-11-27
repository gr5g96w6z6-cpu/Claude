import { AbsoluteFill, Sequence } from "remotion";
import { BokehDust } from "../components/fx/BokehDust";
import { FilmGrain, Vignette } from "../components/fx/FilmGrain";
import { FreshaBooking } from "../components/ui/FreshaBooking";
import { K } from "../config/brand";
import { Backdrop } from "./Backdrop";
import { FinalReveal } from "./FinalReveal";
import { BladeCutMask, HaircutSequence } from "./HaircutSequence";
import { IphoneToScissorsTransition } from "./IphoneToScissorsTransition";
import { SceneIphone } from "./SceneIphone";
import { SoundDesign } from "./SoundDesign";

/**
 * STUDIO NINO — THE NINO EXPERIENCE
 * 1080 × 1920 · 60 fps · 25 s
 * Les scènes se chevauchent volontairement pour des raccords sans coupure.
 */
const S3_FROM = 640;
const S4_FROM = K.snip;
const S5_FROM = K.finalImpact;

export const Main: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#080808" }}>
    <Sequence name="Backdrop" durationInFrames={K.maskEnd + 2}>
      <Backdrop />
    </Sequence>
    <Sequence name="Dust (3D)" durationInFrames={K.maskEnd + 2}>
      <BokehDust />
    </Sequence>

    <Sequence name="1 · The iPhone" durationInFrames={K.pushInEnd + 8}>
      <SceneIphone />
    </Sequence>

    <Sequence name="2 · Réservation" from={K.uiHandoff} durationInFrames={K.uiExit + 12 - K.uiHandoff}>
      <FreshaBooking offset={K.uiHandoff} />
    </Sequence>

    <Sequence name="3 · iPhone → Ciseaux" from={S3_FROM} durationInFrames={K.maskEnd + 2 - S3_FROM}>
      <IphoneToScissorsTransition offset={S3_FROM} />
    </Sequence>

    <Sequence name="4 · The Art of Precision" from={S4_FROM} durationInFrames={1290 - S4_FROM}>
      <BladeCutMask offset={S4_FROM} angleDeg={36}>
        <HaircutSequence offset={S4_FROM} />
      </BladeCutMask>
    </Sequence>

    <Sequence name="5 · Final Reveal" from={S5_FROM} durationInFrames={1500 - S5_FROM}>
      <FinalReveal offset={S5_FROM} />
    </Sequence>

    <Sequence name="Vignette (scènes sombres)" durationInFrames={K.uiHandoff + 20} layout="none">
      <Vignette />
    </Sequence>
    <Sequence name="Vignette (UI, légère)" from={K.uiHandoff + 20} durationInFrames={K.uiExit - K.uiHandoff - 20} layout="none">
      <Vignette strength={0.18} />
    </Sequence>
    <Sequence name="Vignette" from={K.uiExit} layout="none">
      <Vignette />
    </Sequence>
    <FilmGrain />
    <SoundDesign />
  </AbsoluteFill>
);
