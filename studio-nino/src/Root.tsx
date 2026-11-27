import { Composition, Folder } from "remotion";
import { DURATION, FPS, K } from "./config/brand";
import { HaircutSequence } from "./scenes/HaircutSequence";
import { Main } from "./scenes/Main";
import { SceneIphone } from "./scenes/SceneIphone";
import { SceneOutro } from "./scenes/SceneOutro";
import { SceneScissors } from "./scenes/SceneScissors";

const base = { width: 1080, height: 1920, fps: FPS };

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="StudioNino" component={Main} durationInFrames={DURATION} {...base} />
    <Folder name="Scenes">
      <Composition id="S1-S2-Scissors" component={SceneScissors} durationInFrames={K.splitEnd} {...base} />
      <Composition id="S3-iPhone" component={SceneIphone} defaultProps={{ offset: K.finalSnip }} durationInFrames={K.diveEnd - K.finalSnip} {...base} />
      <Composition id="S4-Haircut" component={HaircutSequence} defaultProps={{ offset: K.haircutStart }} durationInFrames={1290 - K.haircutStart} {...base} />
      <Composition id="S5-Outro" component={SceneOutro} defaultProps={{ offset: K.finalImpact }} durationInFrames={1500 - K.finalImpact} {...base} />
    </Folder>
  </>
);
