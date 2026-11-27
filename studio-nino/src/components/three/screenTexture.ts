import { BRAND, COLORS, DEMO_BOOKING, SERVICES, fmtPrice } from "../../config/brand";
import { SANS } from "../../lib/fonts";

export const SCREEN_TEX_W = 720;
export const SCREEN_TEX_H = 1560;

/**
 * Écran de démarrage : logo officiel (PNG fourni) sur noir, avec un halo et un reflet
 * qui balaie le logo (masqué par l'alpha du logo → les proportions ne bougent pas).
 * t : 0..1 progression de l'apparition. Même composition que <LogoScreen/> (DOM)
 * pour un raccord invisible lors de la plongée dans l'écran.
 */
export const LOGO_SCREEN_W = 0.66; // largeur du logo / largeur d'écran

let sheenCanvas: HTMLCanvasElement | null = null;

export const drawLogoScreen = (ctx: CanvasRenderingContext2D, t: number, img: HTMLImageElement | null) => {
  const w = SCREEN_TEX_W;
  const h = SCREEN_TEX_H;
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = COLORS.black;
  ctx.fillRect(0, 0, w, h);
  const g = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, h * 0.5);
  g.addColorStop(0, `rgba(120,116,110,${0.22 * t})`);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  if (!img) return;
  const lw = w * LOGO_SCREEN_W;
  const lh = (lw * img.naturalHeight) / img.naturalWidth;
  const x = (w - lw) / 2;
  const y = (h - lh) / 2;
  ctx.globalAlpha = Math.min(1, t * 1.6);
  ctx.drawImage(img, x, y, lw, lh);
  // reflet chromé : dégradé limité à l'alpha du logo
  if (!sheenCanvas) sheenCanvas = document.createElement("canvas");
  sheenCanvas.width = Math.ceil(lw);
  sheenCanvas.height = Math.ceil(lh);
  const sc = sheenCanvas.getContext("2d")!;
  sc.clearRect(0, 0, lw, lh);
  sc.drawImage(img, 0, 0, lw, lh);
  sc.globalCompositeOperation = "source-in";
  const sx = -lw * 0.4 + t * lw * 1.8;
  const lg = sc.createLinearGradient(sx - 120, 0, sx + 120, lh);
  lg.addColorStop(0, "rgba(255,255,255,0)");
  lg.addColorStop(0.5, "rgba(255,255,255,1)");
  lg.addColorStop(1, "rgba(255,255,255,0)");
  sc.fillStyle = lg;
  sc.fillRect(0, 0, lw, lh);
  sc.globalCompositeOperation = "source-over";
  ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = 0.6 * Math.sin(Math.PI * Math.min(1, t));
  ctx.drawImage(sheenCanvas, x, y);
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
};

/** Version simplifiée de l'écran de confirmation, vue lors du recul caméra. */
export const drawConfirmScreen = (ctx: CanvasRenderingContext2D, dim: number) => {
  const w = SCREEN_TEX_W;
  const h = SCREEN_TEX_H;
  const s = SERVICES.find((x) => x.id === DEMO_BOOKING.serviceId)!;
  const day = DEMO_BOOKING.days[DEMO_BOOKING.selectedDayIndex];
  const time = DEMO_BOOKING.times[DEMO_BOOKING.selectedTimeIndex];
  ctx.globalAlpha = 1;
  ctx.fillStyle = COLORS.ui.bg;
  ctx.fillRect(0, 0, w, h);
  const cy = h * 0.36;
  ctx.fillStyle = COLORS.ui.selected;
  ctx.beginPath();
  ctx.arc(w / 2, cy, 70, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(w / 2 - 30, cy + 2);
  ctx.lineTo(w / 2 - 8, cy + 24);
  ctx.lineTo(w / 2 + 34, cy - 22);
  ctx.stroke();
  ctx.fillStyle = COLORS.ui.text;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `700 46px ${SANS}`;
  ctx.fillText("Rendez-vous confirmé", w / 2, cy + 150);
  ctx.fillStyle = COLORS.ui.textMuted;
  ctx.font = `400 28px ${SANS}`;
  ctx.fillText(`${s.name} · ${day.dow} ${day.day} ${DEMO_BOOKING.monthLabel} · ${time}`, w / 2, cy + 210);
  ctx.fillStyle = COLORS.ui.card;
  ctx.fillRect(48, cy + 290, w - 96, 260);
  ctx.fillStyle = COLORS.ui.text;
  ctx.textAlign = "left";
  ctx.font = `600 32px ${SANS}`;
  ctx.fillText(BRAND.nameDisplay, 84, cy + 350);
  ctx.fillStyle = COLORS.ui.textMuted;
  ctx.font = `400 26px ${SANS}`;
  ctx.fillText(BRAND.address, 84, cy + 395);
  ctx.fillStyle = COLORS.ui.text;
  ctx.font = `600 30px ${SANS}`;
  ctx.fillText(`Total  ${fmtPrice(s.price)}`, 84, cy + 490);
  if (dim > 0) {
    ctx.fillStyle = `rgba(0,0,0,${dim})`;
    ctx.fillRect(0, 0, w, h);
  }
};
