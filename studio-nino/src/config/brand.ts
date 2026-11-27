/**
 * STUDIO NINO — configuration centrale.
 *
 * Tout ce qui est « éditorial » se change ici : couleurs, textes, tarifs,
 * médias, logo. Le timing (frames) vit dans ./timeline.json, partagé avec
 * le générateur audio (scripts/generate-audio.py).
 *
 * MÉDIAS : déposez vos fichiers dans /public aux chemins indiqués.
 * Tant qu'un fichier est absent, un plan temporaire clairement identifié
 * s'affiche à sa place (voir components/fx/MediaSlot.tsx).
 */
import timeline from "./timeline.json";

export const TIMELINE = timeline;
export const FPS = timeline.fps;
export const DURATION = timeline.durationInFrames;
export const K = timeline.keys;
export const SCENES = timeline.scenes;

export const COLORS = {
  black: "#080808",
  blackSoft: "#111111",
  ivory: "#F5F2EB",
  ivoryDim: "rgba(245,242,235,0.62)",
  titanium: "#3B3A38",
  titaniumLight: "#8D8A85",
  steel: "#DCDCE0",
  champagne: "#CDB993",
  champagneSoft: "rgba(205,185,147,0.55)",
  // Interface de réservation (esprit Fresha : clair, net, CTA noir)
  ui: {
    bg: "#F5F5F5", // fond mesuré sur les captures Fresha
    card: "#FFFFFF",
    surface: "#FFFFFF",
    line: "#E6E6E8",
    text: "#0D0D0D",
    textMuted: "#6B6B70",
    accent: "#0D0D0D",
    accentText: "#FFFFFF",
    selected: "#6950F3", // violet Fresha (mesuré sur les captures)
    success: "#00A36C",
  },
};

export const BRAND = {
  name: "STUDIO NINO",
  nameDisplay: "Studio Nino",
  campaign: "THE NINO EXPERIENCE",
  words: ["PRECISION.", "TEXTURE.", "IDENTITY."],
  signature: ["MORE", "THAN A", "HAIRCUT."],
  cta: "Réservez votre expérience.",
  city: "SAINT-MARD",
  address: "Saint-Mard, France",
};

/**
 * LOGO OFFICIEL — uniquement les fichiers de public/assets/.
 * - PNG : fichier fourni (3840 × 1097, blanc sur transparent), utilisé pour les apparitions 2D.
 * - SVG : vectorisation fidèle du même PNG (potrace), utilisée pour l'extrusion 3D chromée.
 * Ratio identique au PNG : aucune déformation, aucune police de substitution.
 */
export const LOGO = {
  png: "assets/studio-nino-logo-white.png",
  svg: "assets/studio-nino-logo-white.svg",
  w: 3840,
  h: 1097,
};

export type Service = {
  id: string;
  name: string;
  price: number;
  duration: string;
  description: string;
};

/** Prestations telles qu'affichées sur la page Fresha de Studio Nino. */
export const SERVICES: Service[] = [
  {
    id: "coupe-barbe",
    name: "Coupe et Barbe",
    price: 37,
    duration: "1h",
    description: "Une coupe classique et un soin de barbe raffiné",
  },
  {
    id: "coupe",
    name: "Coupe classique",
    price: 22,
    duration: "30 min",
    description: "Une expérience de coiffure intemporelle",
  },
  {
    id: "degrade",
    name: "Coupe dégradé à blanc",
    price: 27,
    duration: "45 min",
    description: "Une coupe tendance pour les hommes en quête de sophistication",
  },
  {
    id: "barbe",
    name: "Barbe",
    price: 15,
    duration: "30 min",
    description: "Taille et soin de la barbe",
  },
];

/**
 * Parcours de démonstration — AUCUNE réservation réelle n'est effectuée.
 * Calé sur l'enregistrement d'écran fourni : Coupe et Barbe, jeudi 3 décembre, 10:00.
 */
export const DEMO_BOOKING = {
  serviceId: "coupe-barbe",
  days: [
    { dow: "jeu.", day: 3, long: "jeudi" },
    { dow: "ven.", day: 4, long: "vendredi" },
    { dow: "sam.", day: 5, long: "samedi" },
    { dow: "dim.", day: 6, long: "dimanche" },
    { dow: "lun.", day: 7, long: "lundi" },
    { dow: "mar.", day: 8, long: "mardi" },
  ],
  monthLabel: "décembre",
  year: 2026,
  selectedDayIndex: 0,
  times: ["10:00", "10:15", "10:30", "10:45", "11:00", "11:15", "11:30", "14:00", "14:15"],
  endTime: "11:00",
  selectedTimeIndex: 0,
  staff: "Nino",
  demoNotice: "Démonstration — aucune réservation réelle",
};

export const fmtPrice = (n: number) => `${n} €`;

/**
 * Rushes réels Studio Nino (IMG_6836 + IMG_5870), découpés, recadrés 9:16
 * et étalonnés dans public/media/rushes/ (voir README).
 * `rate` : vitesse de lecture ; `zoom` : [début, fin] du push numérique ;
 * `origin` : point de zoom ; `ramp` : accélération maîtrisée en fin de plan.
 */
/**
 * Étalonnage des rushes de coupe (scène 4) :
 *  "warm"     → Warm Cinematic Luxury (public/media/rushes-warm/, scripts/grade-rushes.py) — version actuelle
 *  "original" → étalonnage sombre de la première version (public/media/rushes/)
 */
export const GRADE: "warm" | "original" = "warm";
const RUSHES = GRADE === "warm" ? "media/rushes-warm" : "media/rushes";

/** Calques d'étalonnage posés sur les plans de coupe (vignettage, densité haut/bas pour la lisibilité des textes). */
export const GRADE_OVERLAY =
  GRADE === "warm"
    ? { vignette: "rgba(16,10,5,0.3)", vignetteStart: 55, top: "rgba(16,10,5,0.18)", bottom: "rgba(16,10,5,0.55)", resultFilter: undefined }
    : { vignette: "rgba(0,0,0,0.62)", vignetteStart: 45, top: "rgba(0,0,0,0.35)", bottom: "rgba(0,0,0,0.7)", resultFilter: "brightness(0.9) contrast(1.06)" };

export const MEDIA = {
  shots: {
    sculpt: { file: `${RUSHES}/rush-01-sculpt.mp4`, rate: 0.8, trimStart: 0.1, zoom: [1.16, 1.04], origin: "48% 46%", caption: "LE GESTE" },
    precision: { file: `${RUSHES}/rush-02-precision.mp4`, rate: 0.85, trimStart: 0.2, zoom: [1.04, 1.18], origin: "50% 45%", caption: "LA PRÉCISION" },
    finish: { file: `${RUSHES}/rush-03-finish.mp4`, rate: 1, trimStart: 0.4, zoom: [1.12, 1.0], origin: "50% 40%", caption: "LA FINITION" },
    texture: { file: `${RUSHES}/rush-04-texture.mp4`, rate: 0.9, trimStart: 0.3, zoom: [1.3, 1.12], origin: "55% 42%", caption: "LA TEXTURE" },
    fade: { file: `${RUSHES}/rush-05-fade.mp4`, rate: 0.6, trimStart: 0.2, zoom: [1.02, 1.12], origin: "40% 50%", caption: "LE DÉGRADÉ" },
    result: { file: `${RUSHES}/result.mp4`, rate: 0.55, trimStart: 0.4, zoom: [1.32, 1.16], origin: "34% 30%", caption: "" },
  } as Record<string, { file: string; rate: number; trimStart: number; zoom: number[]; origin: string; caption: string }>,
  /**
   * Scène 3 — enregistrement d'écran Fresha réel (1080 × 2346), découpé en segments accélérés.
   * `pan` = décalage vertical (px) en fonction du temps source (s).
   */
  booking: {
    file: "media/fresha/booking-recording.mp4",
    segments: [
      { from: 574, srcStart: 6.25, srcEnd: 9.2, rate: 2.6, pan: [[6.25, -160], [7.45, -160], [7.85, -426]] },
      { from: 645, srcStart: 12.45, srcEnd: 13.95, rate: 2.0, pan: [[12.45, -160]], mask: { srcTo: 13.14, top: 900 } },
      { from: 693, srcStart: 14.65, srcEnd: 16.72, rate: 2.2, pan: [[14.65, -160], [15.75, -160], [16.1, -426]] },
    ] as {
      from: number;
      srcStart: number;
      srcEnd: number;
      rate: number;
      pan: number[][];
      mask?: { srcTo: number; top: number };
    }[],
    taps: [
      { key: "tapService", x: 944, y: 898 },
      { key: "tapContinue1", x: 857, y: 1816 },
      { key: "tapDate", x: 475, y: 772 },
      { key: "tapTime", x: 540, y: 931 },
      { key: "tapConfirm", x: 857, y: 1816 },
    ],
  },
  freshaSplash: { show: false, file: "media/fresha/fresha-splash.mp4", from: 0, to: 0, srcStart: 0.4, panY: -213 },
  music: "audio/music.wav",
};
