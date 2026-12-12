"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

interface IgnitionLoaderProps {
  onComplete: () => void;
}

export default function IgnitionLoader({ onComplete }: IgnitionLoaderProps) {
  const [speed, setSpeed] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const start = performance.now();
    const duration = 1850;
    let frame = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(elapsed / duration, 1);
      // Fast EV torque curve (easeOutExpo)
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      const current = Math.round(eased * 100);
      setSpeed(current);

      if (t < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          setVisible(false);
          onComplete();
        }, 280);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [onComplete]);

  const circumference = 2 * Math.PI * 96;
  const dashOffset = circumference - (speed / 100) * circumference;

  const statusText =
    speed < 35
      ? "ENCENDIENDO MOTOR ELÉCTRICO..."
      : speed < 80
        ? "CARGA 100% ⚡ ACELERANDO..."
        : "¡MODO TURBO ACTIVO! 🚀";

  const handleSkip = () => {
    setVisible(false);
    onComplete();
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="ignition-overlay"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: 1.08,
            filter: "blur(8px)",
            transition: { duration: 0.48, ease: [0.22, 1, 0.36, 1] },
          }}
        >
          <div className="ignition-smoke" />

          <motion.div
            className="ignition-dial"
            initial={{ scale: 0.82, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.35 }}
          >
            <svg className="ignition-ring" viewBox="0 0 220 220">
              <circle
                cx="110"
                cy="110"
                r="96"
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="8"
              />
              <circle
                cx="110"
                cy="110"
                r="96"
                fill="none"
                stroke={speed > 75 ? "#b8ff00" : "#00f0ff"}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
              />
            </svg>
            <span className="ignition-speed">{speed}</span>
            <span className="ignition-unit">KM/H · EV</span>
          </motion.div>

          <motion.div
            className="ignition-brand"
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.15 }}
          >
            JM TRASLADOS ⚡
          </motion.div>
          <div className="ignition-status">{statusText}</div>

          <button type="button" className="ignition-skip" onClick={handleSkip}>
            Entrar ya →
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
