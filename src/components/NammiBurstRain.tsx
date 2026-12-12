"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

interface NammiPiece {
  id: number;
  startX: number;
  startY: number;
  burstX: number;
  burstY: number;
  fallY: number;
  rotate: number;
  scale: number;
  delay: number;
  kind: "nammi" | "bolt";
}

function MiniNammiSvg() {
  return (
    <svg width="56" height="30" viewBox="0 0 56 30" fill="none" aria-hidden="true">
      {/* Body pearl white */}
      <path
        d="M8 21 C8 14, 15 6, 26 6 L37 6 C44 6, 49 12, 50 18 L51 21 C51 23, 49 24, 47 24 L10 24 C8.5 24, 8 22.8, 8 21 Z"
        fill="#FFFFFF"
        stroke="#0F172A"
        strokeWidth="2.2"
      />
      {/* Windows */}
      <path
        d="M17 14 C19 9.5, 24 8.5, 34 8.5 L39 8.5 C42 8.5, 44.5 11, 45.5 14 Z"
        fill="#0F172A"
      />
      {/* Rose-gold / copper side trim */}
      <line x1="19" y1="20" x2="39" y2="20" stroke="#D89B82" strokeWidth="2.4" strokeLinecap="round" />
      {/* Front LED lightbar */}
      <line x1="47" y1="16" x2="51" y2="16" stroke="#00C2FF" strokeWidth="2.5" strokeLinecap="round" />
      {/* Wheels */}
      <circle cx="17" cy="24" r="4.5" fill="#0F172A" stroke="#FFFFFF" strokeWidth="1.5" />
      <circle cx="41" cy="24" r="4.5" fill="#0F172A" stroke="#FFFFFF" strokeWidth="1.5" />
    </svg>
  );
}

interface NammiBurstRainProps {
  active: boolean;
}

export default function NammiBurstRain({ active }: NammiBurstRainProps) {
  const [pieces, setPieces] = useState<NammiPiece[]>([]);

  useEffect(() => {
    if (!active) return;

    const generated: NammiPiece[] = Array.from({ length: 22 }, (_, i) => {
      const angle = (Math.PI * 2 * i) / 22 + (Math.random() - 0.5) * 0.4;
      const dist = 90 + Math.random() * 190;
      return {
        id: Date.now() + i,
        startX: 0,
        startY: 0,
        burstX: Math.cos(angle) * dist,
        burstY: Math.sin(angle) * dist - 40,
        fallY: 260 + Math.random() * 260,
        rotate: (Math.random() - 0.5) * 90,
        scale: 0.72 + Math.random() * 0.55,
        delay: Math.random() * 0.18,
        kind: i % 4 === 0 ? "bolt" : "nammi",
      };
    });

    setPieces(generated);

    const timer = setTimeout(() => {
      setPieces([]);
    }, 2400);

    return () => clearTimeout(timer);
  }, [active]);

  return (
    <AnimatePresence>
      {pieces.length > 0 && (
        <div
          aria-hidden="true"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 90,
            pointerEvents: "none",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {pieces.map((p) => (
            <motion.div
              key={p.id}
              initial={{ x: p.startX, y: p.startY, scale: 0.2, opacity: 0, rotate: 0 }}
              animate={{
                x: [p.startX, p.burstX, p.burstX * 1.15],
                y: [p.startY, p.burstY, p.burstY + p.fallY],
                scale: [0.3, p.scale, p.scale * 0.85],
                opacity: [0, 1, 1, 0],
                rotate: [0, p.rotate, p.rotate * 1.6],
              }}
              transition={{
                duration: 2.0,
                delay: p.delay,
                ease: [0.22, 1, 0.36, 1],
                times: [0, 0.28, 0.75, 1],
              }}
              style={{
                position: "absolute",
                filter: "drop-shadow(0 6px 8px rgba(15, 23, 42, 0.18))",
              }}
            >
              {p.kind === "nammi" ? (
                <MiniNammiSvg />
              ) : (
                <span style={{ fontSize: "1.8rem" }}>⚡</span>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </AnimatePresence>
  );
}
