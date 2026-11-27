import { Composition, Folder } from "remotion";
import { DURATION, FPS, K } from "./config/brand";
import { Main } from "./scenes/Main";
import { SceneIphone } from "./scenes/SceneIphone";
import { FreshaBooking } from "./components/ui/FreshaBooking";
import { IphoneToScissorsTransition } from "./scenes/IphoneToScissorsTransition";
import { HaircutSequence } from "./scenes/HaircutSequence";
import { FinalReveal } from "./scenes/FinalReveal";

const base = { width: 1080, height: 1920, fps: FPS };

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="StudioNino" component={Main} durationInFrames={DURATION} {...base} />
    <Folder name="Scenes">
      <Composition id="S1-iPhone" component={SceneIphone} durationInFrames={K.pushInEnd} {...base} />
      <Composition id="S2-Booking" component={FreshaBooking} defaultProps={{ offset: K.uiHandoff }} durationInFrames={K.uiExit - K.uiHandoff} {...base} />
      <Composition id="S3-Transition" component={IphoneToScissorsTransition} defaultProps={{ offset: 640 }} durationInFrames={K.maskEnd - 640} {...base} />
      <Composition id="S4-Haircut" component={HaircutSequence} defaultProps={{ offset: K.snip }} durationInFrames={1290 - K.snip} {...base} />
      <Composition id="S5-Final" component={FinalReveal} defaultProps={{ offset: K.finalImpact }} durationInFrames={1500 - K.finalImpact} {...base} />
    </Folder>
  </>
);
