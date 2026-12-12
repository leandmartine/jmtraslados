"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCw } from "lucide-react";

const FRAMES = [
  { src: "/images/360/7.jpg", angle: "315°", label: "3/4 Frente" },
  { src: "/images/360/0.jpg", angle: "0°", label: "Frente" },
  { src: "/images/360/1.jpg", angle: "45°", label: "3/4 Der." },
  { src: "/images/360/2.jpg", angle: "90°", label: "Perfil Der." },
  { src: "/images/360/3.jpg", angle: "135°", label: "3/4 Trasera" },
  { src: "/images/360/4.jpg", angle: "180°", label: "Trasera" },
  { src: "/images/360/5.jpg", angle: "225°", label: "3/4 Izq." },
  { src: "/images/360/6.jpg", angle: "270°", label: "Perfil Izq." },
];

export default function CarViewer360() {
  const [index, setIndex] = useState(0);
  const [autoSpin, setAutoSpin] = useState(true);
  const [dragging, setDragging] = useState(false);
  const startX = useRef<number | null>(null);
  const accumX = useRef(0);

  // Auto-spin smoothly when enabled and not dragging
  useEffect(() => {
    if (!autoSpin || dragging) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % FRAMES.length);
    }, 520);
    return () => clearInterval(timer);
  }, [autoSpin, dragging]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setAutoSpin(false);
    setDragging(true);
    startX.current = e.clientX;
    accumX.current = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || startX.current === null) return;
    const dx = e.clientX - startX.current;
    startX.current = e.clientX;
    accumX.current += dx;

    const threshold = 34;
    if (Math.abs(accumX.current) >= threshold) {
      const step = accumX.current > 0 ? 1 : -1;
      accumX.current = 0;
      setIndex((prev) => (prev + step + FRAMES.length) % FRAMES.length);
    }
  };

  const handlePointerUp = () => {
    setDragging(false);
    startX.current = null;
  };

  const current = FRAMES[index];

  return (
    <div>
      <div
        className="car-stage"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{
          cursor: dragging ? "grabbing" : "grab",
          touchAction: "pan-y",
          userSelect: "none",
          background: "#e2e8f0",
        }}
      >
        {/* Pre-render all frames stacked so rotation is 100% instant with zero flicker */}
        <div style={{ position: "relative", width: "100%", aspectRatio: "16 / 10" }}>
          {FRAMES.map((frame, i) => (
            <img
              key={frame.src}
              src={frame.src}
              alt={`Dongfeng Nammi 330 EU vista ${frame.label}`}
              draggable={false}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                opacity: i === index ? 1 : 0,
                pointerEvents: "none",
                transition: "opacity 90ms linear",
              }}
            />
          ))}
        </div>

        {/* Top badge */}
        <div
          style={{
            position: "absolute",
            top: 12,
            left: 12,
            right: 12,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            pointerEvents: "none",
          }}
        >
          <span
            style={{
              background: "var(--volt)",
              color: "var(--ink)",
              border: "2px solid var(--ink)",
              boxShadow: "0 3px 0 var(--ink)",
              borderRadius: 999,
              padding: "4px 11px",
              fontFamily: "var(--font-mono)",
              fontSize: "0.72rem",
              fontWeight: 800,
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
            }}
          >
            <RotateCw size={13} /> VISTA 360° · {current.angle}
          </span>

          <span
            style={{
              background: "rgba(15, 23, 42, 0.8)",
              color: "#ffffff",
              borderRadius: 999,
              padding: "4px 10px",
              fontSize: "0.72rem",
              fontWeight: 700,
            }}
          >
            👆 Deslizá para girar
          </span>
        </div>

        {/* Bottom quick controls */}
        <div
          style={{
            position: "absolute",
            left: 12,
            right: 12,
            bottom: 12,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 8,
          }}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setAutoSpin((v) => !v)}
            className="hud-pill"
            style={{
              background: autoSpin ? "var(--cyan)" : "#ffffff",
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              pointerEvents: "auto",
            }}
          >
            {autoSpin ? <Pause size={14} /> : <Play size={14} />}
            {autoSpin ? "Pausar giro" : "Girar 360°"}
          </button>

          <div style={{ display: "flex", gap: 6 }}>
            {[
              { label: "Frente", idx: 1 },
              { label: "Perfil", idx: 3 },
              { label: "Trasera", idx: 5 },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setAutoSpin(false);
                  setIndex(preset.idx);
                }}
                className="hud-pill"
                style={{
                  background: index === preset.idx ? "var(--volt)" : "#ffffff",
                  pointerEvents: "auto",
                }}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Angle scrubber dots */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: 6,
          marginTop: 10,
        }}
      >
        {FRAMES.map((frame, i) => (
          <button
            key={frame.angle}
            type="button"
            aria-label={`Ver ángulo ${frame.angle}`}
            onClick={() => {
              setAutoSpin(false);
              setIndex(i);
            }}
            style={{
              width: i === index ? 24 : 9,
              height: 9,
              borderRadius: 999,
              background: i === index ? "var(--ink)" : "#cbd5e1",
              border: "1.5px solid var(--ink)",
              transition: "width 0.18s ease, background 0.18s ease",
            }}
          />
        ))}
      </div>
    </div>
  );
}
