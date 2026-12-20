"use client";

/**
 * Animated canvas art for the Pearl-White Dongfeng Nammi 330 EU
 * (matches the real car: pearl-white body, dark cabin, rose-gold trim #d89b82,
 * signature cyan LED lightbar #00c2ff, red taillights #ff5c39, 5-spoke wheels).
 */

/**
 * Side-profile Flying Dongfeng Nammi for Flappy Nammi.
 * Centered at (x, y), ~48x28 visual footprint (matches forgiving 14px hitbox).
 */
export function drawFlyingNammi(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tilt: number,
  wingPhase: number,
  wheelAngle: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);

  // Electric turbo boost flame behind bumper when flapping
  if (wingPhase > 0.15) {
    const flameLen = 10 + wingPhase * 14;
    const grad = ctx.createLinearGradient(-22, 2, -22 - flameLen, 2);
    grad.addColorStop(0, "#c4ff00");
    grad.addColorStop(0.5, "#00c2ff");
    grad.addColorStop(1, "rgba(0, 194, 255, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-21, -2);
    ctx.lineTo(-22 - flameLen, 3);
    ctx.lineTo(-21, 8);
    ctx.closePath();
    ctx.fill();
  }

  // Back wing (behind car body, slightly offset)
  const backWingRot = wingPhase > 0.35 ? -0.58 : 0.28;
  ctx.save();
  ctx.translate(-3, -6);
  ctx.rotate(backWingRot);
  ctx.fillStyle = "#00c2ff";
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-10, -14, -19, -7);
  ctx.quadraticCurveTo(-11, -1, 0, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Pearl-white hatchback body
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-22, 6);
  ctx.bezierCurveTo(-22, -2, -14, -12, -2, -12);
  ctx.lineTo(10, -12);
  ctx.bezierCurveTo(17, -12, 22, -6, 23, 1);
  ctx.lineTo(24, 5);
  ctx.quadraticCurveTo(24, 9, 20, 9);
  ctx.lineTo(-19, 9);
  ctx.quadraticCurveTo(-22, 9, -22, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Subtle lower body shadow for depth
  ctx.fillStyle = "#e2e8f0";
  ctx.beginPath();
  ctx.roundRect(-19, 4, 40, 4, 2);
  ctx.fill();

  // Dark panoramic windows
  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.moveTo(-12, -2);
  ctx.bezierCurveTo(-10, -8, -4, -9.5, 6, -9.5);
  ctx.lineTo(11, -9.5);
  ctx.bezierCurveTo(15, -9.5, 17.5, -6, 18.5, -2);
  ctx.closePath();
  ctx.fill();

  // Gloss reflection on windshield
  ctx.strokeStyle = "rgba(186, 230, 253, 0.75)";
  ctx.lineWidth = 1.6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(8, -7.5);
  ctx.lineTo(14.5, -3.5);
  ctx.stroke();

  // Signature rose-gold / copper lower door trim
  ctx.strokeStyle = "#d89b82";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-10, 4.5);
  ctx.lineTo(11, 4.5);
  ctx.stroke();

  // Signature glowing cyan LED front lightbar + glow
  ctx.fillStyle = "rgba(0, 194, 255, 0.38)";
  ctx.beginPath();
  ctx.arc(22.5, 1, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#00c2ff";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(19, 0.5);
  ctx.lineTo(24, 0.8);
  ctx.stroke();

  // Rear coral taillight
  ctx.strokeStyle = "#ff5c39";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-21.5, 1);
  ctx.lineTo(-18.5, 1);
  ctx.stroke();

  // Front animated electric neon wing (flaps strongly on tap!)
  const frontWingRot = wingPhase > 0.35 ? -0.68 : 0.34;
  ctx.save();
  ctx.translate(1, -2);
  ctx.rotate(frontWingRot);
  ctx.fillStyle = "#c4ff00";
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.quadraticCurveTo(-8, -14, -18, -6);
  ctx.quadraticCurveTo(-9, 1, 2, 3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Spinning wheels (5-spoke Nammi style)
  const drawWheel = (wx: number, wy: number) => {
    ctx.save();
    ctx.translate(wx, wy);
    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.rotate(wheelAngle);
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 3; i++) {
      const a = (Math.PI * 2 * i) / 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 3.6, Math.sin(a) * 3.6);
      ctx.stroke();
    }
    ctx.restore();
  };

  drawWheel(-12.5, 9.5);
  drawWheel(13, 9.5);

  ctx.restore();
}

/**
 * Top-down animated Dongfeng Nammi 330 EU for Nammi Pac-Man.
 * Faces right at angle = 0; rotates smoothly to any heading.
 * Includes animated front electric chomp/headlight beam & power-mode aura!
 */
export function drawTopDownNammi(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  chompPhase: number,
  powerActive: boolean,
  running: boolean
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Power-mode golden/volt aura
  if (powerActive) {
    const pulse = 12.5 + Math.sin(chompPhase * 1.4) * 2.2;
    ctx.fillStyle = "rgba(196, 255, 0, 0.34)";
    ctx.beginPath();
    ctx.arc(0, 0, pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  // Animated front electric "chomp" headlight cone (pulses open/closed as it eats dots)
  const beamOpen = running ? 0.22 + Math.abs(Math.sin(chompPhase)) * 0.42 : 0.35;
  const beamLen = powerActive ? 17 : 13;
  const beamGrad = ctx.createLinearGradient(8, 0, 8 + beamLen, 0);
  beamGrad.addColorStop(0, powerActive ? "rgba(196, 255, 0, 0.85)" : "rgba(0, 194, 255, 0.78)");
  beamGrad.addColorStop(1, "rgba(0, 194, 255, 0)");
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(7, 0);
  ctx.arc(7, 0, beamLen, -beamOpen, beamOpen);
  ctx.closePath();
  ctx.fill();

  // Subtle chassis bounce when driving
  const bounce = running ? Math.sin(chompPhase * 2) * 0.55 : 0;
  ctx.translate(bounce, 0);

  // Soft drop shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
  ctx.beginPath();
  ctx.roundRect(-10, -7, 21, 16, 6);
  ctx.fill();

  // Pearl-white Nammi body (facing +X)
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = powerActive ? "#c4ff00" : "#0f172a";
  ctx.lineWidth = powerActive ? 2 : 1.7;
  ctx.beginPath();
  ctx.roundRect(-10.5, -8, 21, 16, 6);
  ctx.fill();
  ctx.stroke();

  // Rose-gold side trim lines along top & bottom edges
  ctx.strokeStyle = "#d89b82";
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-5, -6.7);
  ctx.lineTo(4, -6.7);
  ctx.moveTo(-5, 6.7);
  ctx.lineTo(4, 6.7);
  ctx.stroke();

  // Dark panoramic windshield + roof
  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.roundRect(-5.5, -5.2, 10.5, 10.4, 3);
  ctx.fill();

  // Cyan reflection across front windshield
  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(2.6, -4.2, 1.8, 8.4);

  // Tiny centered "N" / electric emblem on hood
  ctx.fillStyle = powerActive ? "#c4ff00" : "#00c2ff";
  ctx.beginPath();
  ctx.arc(7.4, 0, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Signature full-width cyan LED front lightbar
  ctx.fillStyle = powerActive ? "#c4ff00" : "#00c2ff";
  ctx.fillRect(9.2, -5.6, 1.8, 11.2);

  // Coral taillights at rear (-X)
  ctx.fillStyle = "#ff5c39";
  ctx.fillRect(-10.3, -5.5, 1.7, 3.2);
  ctx.fillRect(-10.3, 2.3, 1.7, 3.2);

  ctx.restore();
}
