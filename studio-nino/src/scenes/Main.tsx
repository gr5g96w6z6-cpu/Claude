import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { FilmGrain, Vignette } from "../components/fx/FilmGrain";
import { K } from "../config/brand";
import { E, ip } from "../lib/anim";
import { HaircutSequence } from "./HaircutSequence";
import { SceneIphone } from "./SceneIphone";
import { SceneOutro } from "./SceneOutro";
import { SceneScissors } from "./SceneScissors";
import { SoundDesign } from "./SoundDesign";

/**
 * STUDIO NINO — THE NINO EXPERIENCE · 1080 × 1920 · 60 ips · 25 s
 * Un seul mouvement continu : les scènes se chevauchent et se transmettent le relais
 * (coupe de lame → iPhone, plongée dans l'écran → coupe réelle, noir → logo).
 */

const ANGLE = (62 * Math.PI) / 180; // direction des lames à la dernière fermeture

/** La dernière fermeture tranche l'image : une fente s'ouvre le long des lames. */
const BladeSplit: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const p = ip(f, [K.finalSnip, K.splitEnd], [0, 1], E.cine);
  const g = p * 1250;
  const dx = Math.cos(ANGLE);
  const dy = -Math.sin(ANGLE);
  const nx = -dy;
  const ny = dx;
  const L = 2400;
  const cx = 540;
  const cy = 900;
  const pt = (s: number, n: number) => `${cx + dx * s + nx * n}px ${cy + dy * s + ny * n}px`;
  const clip =
    p <= 0
      ? undefined
      : `polygon(evenodd, -10px -10px, 1090px -10px, 1090px 1930px, -10px 1930px, -10px -10px, ${pt(-L, -g)}, ${pt(L, -g)}, ${pt(L, g)}, ${pt(-L, g)}, ${pt(-L, -g)})`;
  const edge = ip(f, [K.finalSnip - 1, K.finalSnip + 3, K.splitEnd], [0, 1, 0], E.soft);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: clip, scale: `${1 + p * 0.12}` }}>{children}</AbsoluteFill>
      {edge > 0.01
        ? [-1, 1].map((side) => (
            <div
              key={side}
              style={{
                position: "absolute",
                left: cx - 1600,
                top: cy - 2,
                width: 3200,
                height: 4,
                background: `rgba(255,250,240,${edge})`,
                boxShadow: `0 0 40px 10px rgba(255,240,215,${0.6 * edge})`,
                rotate: `${-62}deg`,
                translate: `${nx * g * side * (1 + p * 0.12)}px ${ny * g * side * (1 + p * 0.12)}px`,
              }}
            />
          ))
        : null}
    </AbsoluteFill>
  );
};

export const Main: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#080808" }}>
    <Sequence name="3 · iPhone & réservation" from={K.finalSnip - 10} durationInFrames={K.diveEnd + 4 - (K.finalSnip - 10)}>
      <SceneIphone offset={K.finalSnip - 10} />
    </Sequence>

    <Sequence name="1-2 · Ciseaux & mots" durationInFrames={K.splitEnd + 2}>
      <BladeSplit>
        <SceneScissors />
      </BladeSplit>
    </Sequence>

    <Sequence name="4 · La coupe" from={K.haircutStart} durationInFrames={1290 - K.haircutStart}>
      <HaircutSequence offset={K.haircutStart} />
    </Sequence>

    <Sequence name="5 · The Nino Experience" from={K.finalImpact}>
      <SceneOutro offset={K.finalImpact} />
    </Sequence>

    <Sequence name="Vignette" durationInFrames={K.uiHandoff + 10} layout="none">
      <Vignette strength={0.4} />
    </Sequence>
    <Sequence name="Vignette (UI, très légère)" from={K.uiHandoff + 10} durationInFrames={K.haircutStart - K.uiHandoff - 10} layout="none">
      <Vignette strength={0.1} />
    </Sequence>
    <Sequence name="Vignette" from={K.haircutStart} layout="none">
      <Vignette strength={0.4} />
    </Sequence>
    <FilmGrain opacity={0.06} />
    <SoundDesign />
  </AbsoluteFill>
);
