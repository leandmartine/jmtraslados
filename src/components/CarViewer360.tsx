"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, MapPin, Pause, Play, RotateCw } from "lucide-react";

const FRAMES = [
  { src: "/images/360/7.jpg", angle: "315°", label: "3/4 Izq.", place: "Aeropuerto de Carrasco ✈️" },
  { src: "/images/360/0.jpg", angle: "0°", label: "Frente", place: "Letras de Montevideo 🇺🇾" },
  { src: "/images/360/1.jpg", angle: "45°", label: "45° Frente", place: "Rambla de Pocitos 🌊" },
  { src: "/images/360/2.jpg", angle: "90°", label: "Perfil Der.", place: "Plaza Independencia 🏛️" },
  { src: "/images/360/3.jpg", angle: "135°", label: "3/4 Trasera", place: "Rambla de Carrasco 🌴" },
  { src: "/images/360/4.jpg", angle: "180°", label: "Trasera", place: "Faro Punta Carretas 🗼" },
  { src: "/images/360/5.jpg", angle: "225°", label: "3/4 Izq.", place: "Mercado del Puerto 🥩" },
  { src: "/images/360/6.jpg", angle: "270°", label: "Perfil Izq.", place: "Estadio Centenario ⚽" },
];

// Arranca fijo en 45° (index 2 = Rambla de Pocitos)
const INITIAL_INDEX = 2;

export default function CarViewer360() {
  const [index, setIndex] = useState(INITIAL_INDEX);
  const [autoSpin, setAutoSpin] = useState(false);
  const [dragging, setDragging] = useState(false);
  const startX = useRef<number | null>(null);
  const accumX = useRef(0);

  useEffect(() => {
    if (!autoSpin || dragging) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % FRAMES.length);
    }, 520);
    return () => clearInterval(timer);
  }, [autoSpin, dragging]);

  const stepFrame = (delta: number) => {
    setAutoSpin(false);
    setIndex((prev) => (prev + delta + FRAMES.length) % FRAMES.length);
  };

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

    const threshold = 32;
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
        <div style={{ position: "relative", width: "100%", aspectRatio: "16 / 10" }}>
          {FRAMES.map((frame, i) => (
            <img
              key={frame.src}
              src={frame.src}
              alt={`Dongfeng Nammi 330 EU ${frame.angle} en ${frame.place}`}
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

        {/* Top badges: ángulo + ubicación Montevideo */}
        <div
          style={{
            position: "absolute",
            top: 10,
            left: 10,
            right: 10,
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 6,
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
              padding: "4px 10px",
              fontFamily: "var(--font-mono)",
              fontSize: "0.72rem",
              fontWeight: 800,
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
            }}
          >
            <RotateCw size={12} /> 360° · {current.angle}
          </span>

          <span
            style={{
              background: "#ffffff",
              color: "var(--ink)",
              border: "2px solid var(--ink)",
              boxShadow: "0 3px 0 var(--ink)",
              borderRadius: 999,
              padding: "4px 10px",
              fontSize: "0.74rem",
              fontWeight: 800,
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            <MapPin size={12} /> {current.place}
          </span>
        </div>

        {/* Bottom controls: flechas manuales + girar automático + 45° reset */}
        <div
          style={{
            position: "absolute",
            left: 10,
            right: 10,
            bottom: 10,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 8,
          }}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <div style={{ display: "flex", gap: 6 }}>
            <button
              type="button"
              onClick={() => stepFrame(-1)}
              className="hud-pill"
              aria-label="Girar a la izquierda"
              style={{ pointerEvents: "auto", display: "grid", placeItems: "center", padding: "6px 9px" }}
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={() => stepFrame(1)}
              className="hud-pill"
              aria-label="Girar a la derecha"
              style={{ pointerEvents: "auto", display: "grid", placeItems: "center", padding: "6px 9px" }}
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <span
            style={{
              background: "rgba(15, 23, 42, 0.78)",
              color: "#ffffff",
              borderRadius: 999,
              padding: "5px 10px",
              fontSize: "0.7rem",
              fontWeight: 700,
              pointerEvents: "none",
            }}
          >
            👆 Arrastrá para girar
          </span>

          <button
            type="button"
            onClick={() => setAutoSpin((v) => !v)}
            className="hud-pill"
            style={{
              background: autoSpin ? "var(--cyan)" : "#ffffff",
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              pointerEvents: "auto",
            }}
          >
            {autoSpin ? <Pause size={13} /> : <Play size={13} />}
            {autoSpin ? "Pausar" : "Auto"}
          </button>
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
            aria-label={`Ver ángulo ${frame.angle} - ${frame.place}`}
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
