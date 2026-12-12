"use client";

import { useEffect, useRef } from "react";

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
}

interface SmokePuff {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
}

export default function AmbientMotionCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const sparks: Spark[] = Array.from({ length: 42 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: -0.6 - Math.random() * 1.4,
      vy: -0.25 + Math.random() * 0.5,
      size: 1.2 + Math.random() * 2.2,
      alpha: 0.25 + Math.random() * 0.55,
      color: Math.random() > 0.35 ? "#00f0ff" : "#b8ff00",
    }));

    const smoke: SmokePuff[] = Array.from({ length: 12 }, () => ({
      x: Math.random() * width,
      y: height * (0.55 + Math.random() * 0.45),
      r: 90 + Math.random() * 130,
      vx: -0.2 - Math.random() * 0.35,
      vy: -0.15 - Math.random() * 0.25,
      alpha: 0.025 + Math.random() * 0.03,
    }));

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener("resize", handleResize);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Subtle atmospheric EV mist/smoke
      for (const puff of smoke) {
        puff.x += puff.vx;
        puff.y += puff.vy;
        if (puff.x + puff.r < 0) puff.x = width + puff.r;
        if (puff.y + puff.r < 0) puff.y = height + puff.r;

        const grad = ctx.createRadialGradient(
          puff.x,
          puff.y,
          puff.r * 0.1,
          puff.x,
          puff.y,
          puff.r
        );
        grad.addColorStop(0, `rgba(0, 240, 255, ${puff.alpha})`);
        grad.addColorStop(1, "rgba(0, 240, 255, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(puff.x, puff.y, puff.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // High-speed electric sparks / light streaks
      for (const s of sparks) {
        s.x += s.vx;
        s.y += s.vy;

        if (s.x < -30) {
          s.x = width + 20;
          s.y = Math.random() * height;
        }
        if (s.y < -10) s.y = height + 10;
        if (s.y > height + 10) s.y = -10;

        ctx.save();
        ctx.globalAlpha = s.alpha;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.size;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 8, s.y - s.vy * 4);
        ctx.stroke();
        ctx.restore();
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="ambient-canvas" aria-hidden="true" />;
}
