import { Audio } from "@remotion/media";
import { Sequence, getStaticFiles, staticFile } from "remotion";
import { K, MEDIA, TIMELINE } from "../config/brand";

/**
 * Sound design synchronisé sur timeline.json (mêmes frames que l'image).
 * Tous les sons sont ORIGINAUX, synthétisés par scripts/generate-audio.py (aucune banque payante).
 */
type Cue = { at: number; file: string; volume?: number };

const shotCuts = TIMELINE.haircutShots.slice(1).map((s) => s.from);
const snips = [K.snip1, K.snip2, K.snip3];
const opens = [K.open1, K.open2, K.open3, K.open4];

export const CUES: Cue[] = [
  { at: 0, file: "sub-boom.wav", volume: 0.8 },
  { at: K.lightSweep, file: "shimmer.wav", volume: 0.5 },
  { at: K.pullBackStart - 6, file: "whoosh-long.wav", volume: 0.55 },
  { at: K.logoWake + 50, file: "metal-shing.wav", volume: 0.45 },
  { at: K.pullBackEnd - 4, file: "whoosh-in.wav", volume: 0.7 },
  ...opens.map((at) => ({ at, file: "scissor-open.wav", volume: 0.55 })),
  ...snips.map((at) => ({ at: at - 1, file: "scissor-snip.wav", volume: 1 })),
  ...snips.map((at) => ({ at, file: "cut-tick.wav", volume: 0.5 })),
  { at: K.finalSnip - 1, file: "scissor-snip.wav", volume: 1 },
  { at: K.finalSnip, file: "impact.wav", volume: 0.9 },
  { at: K.finalSnip + 2, file: "whoosh-out.wav", volume: 0.6 },
  { at: K.finalSnip + 10, file: "whoosh-long.wav", volume: 0.65 },
  { at: K.screenOn, file: "screen-on.wav", volume: 0.55 },
  { at: K.pushInStart + 6, file: "whoosh-in.wav", volume: 0.65 },
  { at: K.tapService, file: "tap.wav", volume: 0.7 },
  { at: K.tapService + 4, file: "swipe.wav", volume: 0.25 },
  { at: K.tapContinue1, file: "tap.wav", volume: 0.6 },
  { at: K.tapDate, file: "tap.wav", volume: 0.7 },
  { at: K.tapTime, file: "tap.wav", volume: 0.7 },
  { at: K.tapTime + 4, file: "swipe.wav", volume: 0.25 },
  { at: K.tapConfirm, file: "tap.wav", volume: 0.75 },
  { at: K.confirmCheck, file: "confirm.wav", volume: 0.8 },
  { at: K.pulse, file: "shimmer.wav", volume: 0.5 },
  { at: K.diveStart, file: "dive.wav", volume: 0.9 },
  { at: K.haircutStart, file: "impact.wav", volume: 0.8 },
  ...shotCuts.map((at, i) => ({ at, file: i === shotCuts.length - 1 ? "shimmer.wav" : "whoosh-out.wav", volume: i === shotCuts.length - 1 ? 0.55 : 0.32 })),
  { at: K.finalImpact, file: "sub-boom.wav", volume: 0.7 },
  { at: K.logoIn - 4, file: "metal-shing.wav", volume: 0.5 },
  { at: K.cta - 6, file: "signature.wav", volume: 0.9 },
];

const has = (f: string) => getStaticFiles().some((s) => s.name === f);

export const SoundDesign: React.FC = () => (
  <>
    {has(MEDIA.music) ? <Audio src={staticFile(MEDIA.music)} volume={0.85} /> : null}
    {CUES.map((c, i) =>
      has(`audio/sfx/${c.file}`) ? (
        <Sequence key={i} from={c.at} name={`sfx ${c.file}`} layout="none">
          <Audio src={staticFile(`audio/sfx/${c.file}`)} volume={c.volume ?? 1} />
        </Sequence>
      ) : null,
    )}
  </>
);
