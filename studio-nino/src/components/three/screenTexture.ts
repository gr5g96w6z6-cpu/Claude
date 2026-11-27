import { BRAND, COLORS, DEMO_BOOKING, SERVICES, fmtPrice } from "../../config/brand";
import { SANS, SERIF } from "../../lib/fonts";

export const SCREEN_TEX_W = 720;
export const SCREEN_TEX_H = 1560;

/**
 * Écran de démarrage STUDIO NINO (identique en composition au splash DOM
 * de FreshaBooking pour un raccord invisible lors de la plongée dans l'écran).
 * t : 0..1 progression de l'apparition.
 */
export const drawLogoScreen = (ctx: CanvasRenderingContext2D, t: number) => {
  const w = SCREEN_TEX_W;
  const h = SCREEN_TEX_H;
  ctx.globalAlpha = 1;
  ctx.fillStyle = COLORS.black;
  ctx.fillRect(0, 0, w, h);

  const g = ctx.createRadialGradient(w / 2, h * 0.46, 10, w / 2, h * 0.46, h * 0.55);
  g.addColorStop(0, `rgba(205,185,147,${0.16 * t})`);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  const cy = h * 0.46;
  const a = (from: number, to: number) => Math.max(0, Math.min(1, (t - from) / (to - from)));

  // monogramme
  ctx.globalAlpha = a(0, 0.45);
  ctx.strokeStyle = COLORS.champagne;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(w / 2, cy - 150, 46, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * a(0, 0.6));
  ctx.stroke();
  ctx.fillStyle = COLORS.ivory;
  ctx.font = `300 54px ${SERIF}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(BRAND.monogram, w / 2, cy - 147);

  // nom
  ctx.globalAlpha = a(0.2, 0.75);
  ctx.font = `400 64px ${SERIF}`;
  (ctx as unknown as { letterSpacing: string }).letterSpacing = `${18 + 10 * (1 - a(0.2, 0.9))}px`;
  ctx.fillText(BRAND.name, w / 2 + 9, cy);

  // filet
  ctx.globalAlpha = a(0.45, 0.9);
  const lw = 160 * a(0.45, 0.95);
  ctx.fillStyle = COLORS.champagne;
  ctx.fillRect(w / 2 - lw / 2, cy + 58, lw, 1.5);

  ctx.globalAlpha = a(0.6, 1);
  ctx.fillStyle = COLORS.ivoryDim;
  ctx.font = `500 17px ${SANS}`;
  (ctx as unknown as { letterSpacing: string }).letterSpacing = "7px";
  ctx.fillText(BRAND.campaign, w / 2 + 3, cy + 104);
  (ctx as unknown as { letterSpacing: string }).letterSpacing = "0px";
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
