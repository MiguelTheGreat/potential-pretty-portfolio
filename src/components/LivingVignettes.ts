import { clamp } from '../scene/flightPaths';

/**
 * Charming Flat Ink-and-Pastel Editorial Background Vignettes (PonPon / New Yorker warmth).
 * Every scene uses crisp dark ink outlines (#181413 on light skies, #fff6f0 on charcoal)
 * and flat solid warm pastel fills — tucked strictly along the lower horizon & outer corners
 * so they bring Abigail's career story to life without ever competing with typography!
 */

function drawPerson(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  shirt: string,
  hair: string,
  ink: string,
  leftArmAng: number,
  rightArmAng: number,
  headTilt = 0
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Torso (rounded editorial sweater)
  ctx.fillStyle = shirt;
  ctx.beginPath();
  ctx.roundRect(-14, -28, 28, 30, 10);
  ctx.fill();
  ctx.stroke();

  // Left arm
  ctx.save();
  ctx.translate(-12, -20);
  ctx.rotate(leftArmAng);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-14, 12);
  ctx.stroke();
  ctx.restore();

  // Right arm
  ctx.save();
  ctx.translate(12, -20);
  ctx.rotate(rightArmAng);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(14, 12);
  ctx.stroke();
  ctx.restore();

  // Head + charming hair cap
  ctx.save();
  ctx.translate(0, -40);
  ctx.rotate(headTilt);
  ctx.fillStyle = '#f8d5bd';
  ctx.beginPath();
  ctx.arc(0, 0, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = hair;
  ctx.beginPath();
  ctx.arc(0, -3, 11.2, Math.PI * 1.05, Math.PI * 2.05);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Minimal friendly eyes
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.arc(-3.5, 0.5, 1.3, 0, Math.PI * 2);
  ctx.arc(3.5, 0.5, 1.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

export function drawLivingVignettes(
  ctx: CanvasRenderingContext2D,
  progress: number,
  tSec: number,
  w: number,
  h: number
) {
  const s = clamp(Math.min(w, h) / 760, 0.65, 1.05);

  // =========================================================================
  // 0. COVER — Runway Ground-Crew Marshaller Waving Glowing Wands + Suitcase
  // =========================================================================
  const a0 = clamp(1 - Math.abs(progress - 0) * 2.3, 0, 1);
  if (a0 > 0.02) {
    ctx.save();
    ctx.globalAlpha = a0 * 0.92;
    const gx = w * 0.16;
    const gy = h - 10;
    const wave = Math.sin(tSec * 3.8) * 0.42;

    // Marshaller in warm safety-coral vest waving twin amber wands!
    drawPerson(ctx, gx, gy, s * 1.05, '#e87654', '#2a201e', '#181413', -2.3 + wave, -0.85 - wave, Math.sin(tSec * 1.9) * 0.06);

    // Glowing marshalling wands in hands
    ctx.save();
    ctx.translate(gx, gy);
    ctx.scale(s * 1.05, s * 1.05);
    ctx.strokeStyle = '#181413';
    ctx.lineWidth = 1.6;
    ctx.fillStyle = '#f2b84b';
    // Left wand
    ctx.save();
    ctx.translate(-12, -20);
    ctx.rotate(-2.3 + wave);
    ctx.beginPath();
    ctx.roundRect(-24, 9, 13, 5, 2.5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    // Right wand
    ctx.save();
    ctx.translate(12, -20);
    ctx.rotate(-0.85 - wave);
    ctx.beginPath();
    ctx.roundRect(11, 9, 13, 5, 2.5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Cute vintage travel suitcase beside marshaller
    ctx.fillStyle = '#d99a5b';
    ctx.beginPath();
    ctx.roundRect(34, -22, 28, 20, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#c23932';
    ctx.fillRect(41, -22, 5, 20);
    ctx.restore();
    ctx.restore();
  }

  // =========================================================================
  // 1. ABOUT — Creative Strategy Desk Duo (Laptops + Floating Chart Doodles)
  // =========================================================================
  const a1 = clamp(1 - Math.abs(progress - 1) * 2.3, 0, 1);
  if (a1 > 0.02) {
    ctx.save();
    ctx.globalAlpha = a1 * 0.9;
    const dx = w * 0.80;
    const dy = h - 8;
    const typeBob = Math.sin(tSec * 7.5) * 0.14;

    // Two strategists collaborating at a warm oak desk
    drawPerson(ctx, dx - 32 * s, dy - 16 * s, s * 0.9, '#c23932', '#261d1a', '#181413', 0.25 + typeBob, -0.35 - typeBob, Math.sin(tSec * 1.6) * 0.05);
    drawPerson(ctx, dx + 34 * s, dy - 16 * s, s * 0.9, '#5d92c9', '#3b2820', '#181413', 0.35 - typeBob, -0.25 + typeBob, -Math.sin(tSec * 1.4) * 0.06);

    ctx.save();
    ctx.translate(dx, dy);
    ctx.scale(s, s);
    ctx.strokeStyle = '#181413';
    ctx.lineWidth = 2;

    // Desk top
    ctx.fillStyle = '#f5e1c8';
    ctx.beginPath();
    ctx.roundRect(-78, -22, 156, 22, 6);
    ctx.fill();
    ctx.stroke();

    // Twin open laptops
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-48, -22);
    ctx.lineTo(-42, -38);
    ctx.lineTo(-18, -38);
    ctx.lineTo(-22, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(48, -22);
    ctx.lineTo(42, -38);
    ctx.lineTo(18, -38);
    ctx.lineTo(22, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Floating rising mini bar-chart bubble above desk!
    const floatY = -72 + Math.sin(tSec * 2.1) * 5;
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath();
    ctx.roundRect(-22, floatY, 44, 28, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#c23932';
    ctx.fillRect(-13, floatY + 15, 6, 8);
    ctx.fillStyle = '#e5a93c';
    ctx.fillRect(-3, floatY + 10, 6, 13);
    ctx.fillStyle = '#4aa17d';
    ctx.fillRect(7, floatY + 6, 6, 17);
    ctx.restore();
    ctx.restore();
  }

  // =========================================================================
  // 3. AWARDS — Celebrating Teammates Tossing Confetti & Raising Cups
  // =========================================================================
  const a3 = clamp(1 - Math.abs(progress - 3) * 2.3, 0, 1);
  if (a3 > 0.02) {
    ctx.save();
    ctx.globalAlpha = a3 * 0.92;
    const cx = w * 0.50;
    const cy = h - 8;
    const cheer1 = Math.sin(tSec * 4.4) * 0.25;
    const cheer2 = Math.cos(tSec * 4.0) * 0.25;

    drawPerson(ctx, cx - 54 * s, cy - Math.abs(Math.sin(tSec * 3.6)) * 6, s * 0.92, '#c23932', '#261d1a', '#181413', -2.2 + cheer1, -0.9 - cheer1);
    drawPerson(ctx, cx, cy - Math.abs(Math.cos(tSec * 3.8)) * 7, s * 0.96, '#e5a93c', '#3d2a22', '#181413', -2.3 - cheer2, -0.8 + cheer2);
    drawPerson(ctx, cx + 54 * s, cy - Math.abs(Math.sin(tSec * 3.4 + 1)) * 6, s * 0.92, '#5a8ec7', '#1f1816', '#181413', -2.1 + cheer2, -1.0 - cheer1);

    // Floating festive flat confetti dots above the team
    const colors = ['#c23932', '#e5a93c', '#4aa17d', '#5a8ec7', '#ffffff'];
    for (let i = 0; i < 9; i++) {
      const px = cx + (i - 4) * 24 * s + Math.sin(tSec * 2 + i) * 8;
      const py = cy - 72 * s - ((tSec * 22 + i * 19) % 44) * s;
      ctx.fillStyle = colors[i % colors.length];
      ctx.beginPath();
      ctx.arc(px, py, 3.2 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // =========================================================================
  // 4. PANTENE BANGKOK — Broadcast Camera Crew + Rising Social-Buzz Hearts
  // =========================================================================
  const a4 = clamp(1 - Math.abs(progress - 4) * 2.3, 0, 1);
  if (a4 > 0.02) {
    ctx.save();
    ctx.globalAlpha = a4 * 0.9;
    const bx = w * 0.34;
    const by = h - 8;

    drawPerson(ctx, bx + 28 * s, by, s * 0.9, '#c23932', '#231b19', '#181413', 0.55, -0.3, -0.06);

    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(s, s);
    ctx.strokeStyle = '#181413';
    ctx.lineWidth = 2;

    // Broadcast camera on tripod
    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.lineTo(-2, -32);
    ctx.lineTo(8, 0);
    ctx.stroke();

    ctx.fillStyle = '#2d2827';
    ctx.beginPath();
    ctx.roundRect(-22, -48, 32, 18, 4);
    ctx.fill();
    ctx.stroke();
    // Lens hood
    ctx.fillStyle = '#e5a93c';
    ctx.beginPath();
    ctx.moveTo(-22, -44);
    ctx.lineTo(-32, -49);
    ctx.lineTo(-32, -29);
    ctx.lineTo(-22, -34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Blinking ON-AIR red dot
    if (Math.sin(tSec * 5) > 0) {
      ctx.fillStyle = '#c23932';
      ctx.beginPath();
      ctx.arc(2, -42, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Floating social-buzz hearts & sparkles rising from the lens!
    for (let i = 0; i < 4; i++) {
      const lift = ((tSec * 26 + i * 24) % 72);
      const hx = -40 - lift * 0.35 + Math.sin(tSec * 3 + i) * 6;
      const hy = -42 - lift;
      ctx.globalAlpha = a4 * (1 - lift / 72) * 0.9;
      ctx.fillStyle = i % 2 === 0 ? '#c23932' : '#e5a93c';
      ctx.beginPath();
      ctx.arc(hx, hy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.restore();
  }

  // =========================================================================
  // 5. MAGGI PASKO — Creator Kitchen Vignette (Steaming Pot + Ring Light!)
  // =========================================================================
  const a5 = clamp(1 - Math.abs(progress - 5) * 2.3, 0, 1);
  if (a5 > 0.02) {
    ctx.save();
    ctx.globalAlpha = a5 * 0.9;
    const kx = w * 0.18;
    const ky = h - 8;
    const stir = Math.sin(tSec * 4.5) * 0.25;

    drawPerson(ctx, kx - 18 * s, ky - 14 * s, s * 0.9, '#e5a93c', '#261d1a', '#181413', 0.3, -0.45 + stir, 0.05);

    ctx.save();
    ctx.translate(kx, ky);
    ctx.scale(s, s);
    ctx.strokeStyle = '#181413';
    ctx.lineWidth = 2;

    // Kitchen counter
    ctx.fillStyle = '#f3dcc4';
    ctx.beginPath();
    ctx.roundRect(-58, -20, 116, 20, 6);
    ctx.fill();
    ctx.stroke();

    // Steaming Noche Buena pot
    ctx.fillStyle = '#c23932';
    ctx.beginPath();
    ctx.roundRect(-4, -36, 30, 16, 4);
    ctx.fill();
    ctx.stroke();

    // Gentle animated steam curls
    ctx.strokeStyle = 'rgba(194, 57, 50, 0.45)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 3; i++) {
      const st = ((tSec * 18 + i * 12) % 28);
      ctx.beginPath();
      ctx.arc(6 + i * 7, -40 - st, 3.5, Math.PI * 0.5, Math.PI * 1.5);
      ctx.stroke();
    }

    // Creator ring-light on stand!
    ctx.strokeStyle = '#181413';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(46, -20);
    ctx.lineTo(46, -54);
    ctx.stroke();
    ctx.fillStyle = '#fff9e6';
    ctx.beginPath();
    ctx.arc(46, -64, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff6f0';
    ctx.beginPath();
    ctx.arc(46, -64, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
    ctx.restore();
  }

  // =========================================================================
  // 6. TOP WINS — War-Room Trio Beside an Animated Rising ROI Chart Easel
  // =========================================================================
  const a6 = clamp(1 - Math.abs(progress - 6) * 2.3, 0, 1);
  if (a6 > 0.02) {
    ctx.save();
    ctx.globalAlpha = a6 * 0.9;
    const wx = w * 0.82;
    const wy = h - 8;

    drawPerson(ctx, wx - 36 * s, wy, s * 0.9, '#18181a', '#2b201c', '#181413', 0.3, -1.25 + Math.sin(tSec * 2.6) * 0.14);
    drawPerson(ctx, wx + 46 * s, wy, s * 0.88, '#4aa17d', '#3b2820', '#181413', 0.4, -0.3);

    ctx.save();
    ctx.translate(wx, wy);
    ctx.scale(s, s);
    ctx.strokeStyle = '#181413';
    ctx.lineWidth = 2;

    // Easel legs + whiteboard
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(4, -54);
    ctx.lineTo(22, 0);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(-16, -62, 42, 34, 5);
    ctx.fill();
    ctx.stroke();

    // Animated rising crimson ROI trendline
    const pulse = 0.5 + 0.5 * Math.sin(tSec * 2.4);
    ctx.strokeStyle = '#c23932';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-10, -34);
    ctx.lineTo(0, -42);
    ctx.lineTo(8, -39);
    ctx.lineTo(20, -54 - pulse * 3);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  // =========================================================================
  // 7. SPEAKING (Deep Charcoal) — Lit Podium & Nodding Audience Row
  // =========================================================================
  const a7 = clamp(1 - Math.abs(progress - 7) * 2.3, 0, 1);
  if (a7 > 0.02) {
    ctx.save();
    ctx.globalAlpha = a7 * 0.88;
    const sx = w * 0.50;
    const sy = h - 6;

    // Cozy row of 5 attentive audience silhouettes in cream ink along the bottom edge
    for (let i = -2; i <= 2; i++) {
      const ax = sx + i * 44 * s;
      const nod = Math.sin(tSec * 2.4 + i * 1.1) * 2.2;
      ctx.save();
      ctx.translate(ax, sy);
      ctx.scale(s, s);
      ctx.fillStyle = '#25262b';
      ctx.strokeStyle = '#fff6f0';
      ctx.lineWidth = 1.6;
      // Shoulders
      ctx.beginPath();
      ctx.arc(0, 6, 16, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
      // Head
      ctx.beginPath();
      ctx.arc(0, -14 + nod, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // =========================================================================
  // 8. INSIDE MY STRATEGIC MIND — Analysts Plotting a Live Reach Curve
  // =========================================================================
  const a8 = clamp(1 - Math.abs(progress - 8) * 2.3, 0, 1);
  if (a8 > 0.02) {
    ctx.save();
    ctx.globalAlpha = a8 * 0.9;
    const mx = w * 0.16;
    const my = h - 8;

    drawPerson(ctx, mx - 24 * s, my, s * 0.9, '#5a8ec7', '#261d1a', '#181413', 0.3, -1.0 + Math.sin(tSec * 2.2) * 0.15);

    ctx.save();
    ctx.translate(mx + 18 * s, my);
    ctx.scale(s, s);
    ctx.strokeStyle = '#181413';
    ctx.lineWidth = 2;

    // Sketchbook easel with smooth plateau curve
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath();
    ctx.roundRect(-22, -52, 48, 34, 6);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#c23932';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-15, -24);
    ctx.quadraticCurveTo(-4, -46, 20, -45);
    ctx.stroke();

    // Moving glowing dot sliding along the reach plateau curve!
    const u = (tSec * 0.35) % 1;
    const inv = 1 - u;
    const dotX = inv * inv * -15 + 2 * inv * u * -4 + u * u * 20;
    const dotY = inv * inv * -24 + 2 * inv * u * -46 + u * u * -45;
    ctx.fillStyle = '#e5a93c';
    ctx.strokeStyle = '#181413';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(dotX, dotY, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  // =========================================================================
  // 9. CONNECT (Deep Charcoal) — Waving Aviator Beside the Glowing Runway
  // =========================================================================
  const a9 = clamp(1 - Math.abs(progress - 9) * 2.3, 0, 1);
  if (a9 > 0.02) {
    ctx.save();
    ctx.globalAlpha = a9 * 0.92;
    const fx = w * 0.16;
    const fy = h - 8;
    const wave = Math.sin(tSec * 4.2) * 0.35;

    drawPerson(ctx, fx, fy, s * 1.0, '#c23932', '#3a261e', '#fff6f0', 0.35, -2.35 + wave, Math.sin(tSec * 1.8) * 0.07);
    ctx.restore();
  }
}
