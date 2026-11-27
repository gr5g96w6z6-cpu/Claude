import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

/**
 * Polices embarquées (SIL Open Font License) dans public/fonts :
 * rendu hors-ligne, déterministe. Cormorant Garamond = typographie éditoriale,
 * Inter = interface & capitales espacées.
 */
export const SERIF = "Cormorant Garamond";
export const SANS = "Inter";

loadFont({ family: SERIF, url: staticFile("fonts/CormorantGaramond.woff2"), weight: "300 700", style: "normal" });
loadFont({ family: SERIF, url: staticFile("fonts/CormorantGaramond-Italic.woff2"), weight: "300 700", style: "italic" });
loadFont({ family: SANS, url: staticFile("fonts/Inter.woff2"), weight: "100 900", style: "normal" });
