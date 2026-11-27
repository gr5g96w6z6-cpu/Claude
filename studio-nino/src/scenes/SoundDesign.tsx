import { Audio } from "@remotion/media";
import { Sequence, getStaticFiles, staticFile } from "remotion";
import { USE_RECORDING } from "../components/ui/FreshaBooking";
import { SHOW_FRESHA_SPLASH } from "../components/ui/FreshaRecording";
import { K, MEDIA, TIMELINE } from "../config/brand";

/**
 * Sound design synchronisé sur timeline.json.
 * Tous les sons sont ORIGINAUX, synthétisés par scripts/generate-audio.py
 * (aucune banque payante). Remplacez n'importe quel fichier de public/audio/.
 */
type Cue = { at: number; file: string; volume?: number };

const shotCuts = TIMELINE.haircutShots.slice(1).map((s) => s.from);

export const CUES: Cue[] = [
  { at: K.phoneEmerge - 6, file: "sub-boom.wav", volume: 1 },
  { at: K.lightSweep, file: "shimmer.wav", volume: 0.55 },
  { at: K.turnStart + 8, file: "whoosh-long.wav", volume: 0.8 },
  { at: K.screenOn, file: "screen-on.wav", volume: 0.6 },
  { at: K.pushInStart + 10, file: "whoosh-in.wav", volume: 0.75 },
  ...(USE_RECORDING && SHOW_FRESHA_SPLASH ? [{ at: K.freshaSplash, file: "screen-on.wav", volume: 0.45 }] : []),
  { at: K.tapService, file: "tap.wav", volume: 0.7 },
  { at: K.tapContinue1, file: "tap.wav", volume: 0.6 },
  { at: K.datePage, file: "swipe.wav", volume: 0.35 },
  { at: K.tapDate, file: "tap.wav", volume: 0.7 },
  { at: K.tapTime, file: "tap.wav", volume: 0.7 },
  // pages « vérifier » : uniquement dans l'interface recréée (absentes de l'enregistrement réel)
  ...(USE_RECORDING
    ? []
    : [
        { at: K.tapContinue2, file: "tap.wav", volume: 0.6 },
        { at: K.reviewPage, file: "swipe.wav", volume: 0.35 },
      ]),
  { at: K.tapConfirm, file: "tap.wav", volume: 0.75 },
  { at: K.confirmCheck, file: "confirm.wav", volume: 0.8 },
  { at: K.uiExit, file: "whoosh-out.wav", volume: 0.9 },
  { at: K.pivotStart + 10, file: "whoosh-long.wav", volume: 0.55 },
  { at: K.glint - 10, file: "metal-shing.wav", volume: 0.9 },
  { at: K.matchCut, file: "sub-boom.wav", volume: 0.6 },
  { at: K.scissorsSettle - 40, file: "whoosh-long.wav", volume: 0.4 },
  { at: K.bladesOpen, file: "scissor-open.wav", volume: 0.8 },
  { at: K.snip - 1, file: "scissor-snip.wav", volume: 1 },
  { at: K.snip, file: "impact.wav", volume: 0.8 },
  ...shotCuts.map((at) => ({ at, file: "cut-tick.wav", volume: 0.45 })),
  { at: K.finalImpact, file: "impact.wav", volume: 1 },
  { at: K.logoIn - 4, file: "shimmer.wav", volume: 0.7 },
  { at: K.tagline2, file: "sub-boom.wav", volume: 0.35 },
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
