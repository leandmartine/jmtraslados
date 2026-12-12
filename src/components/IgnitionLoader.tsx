"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

interface IgnitionLoaderProps {
  onComplete: () => void;
}

const STEPS = [
  "🔋 BATERÍA LFP AL 100%...",
  "❄️ CLIMA AUTOMÁTICO LISTO...",
  "⚡ ¡NOS FUIMOS EN EL NAMMI! 🚀",
];

export default function IgnitionLoader({ onComplete }: IgnitionLoaderProps) {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const start = performance.now();
    const duration = 1750;
    let frame = 0;

    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const pct = Math.round(t * 100);
      setProgress(pct);
      if (t < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          setVisible(false);
          onComplete();
        }, 220);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [onComplete]);

  const msg = progress < 38 ? STEPS[0] : progress < 78 ? STEPS[1] : STEPS[2];

  const handleSkip = () => {
    setVisible(false);
    onComplete();
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="dash-loader"
          initial={{ opacity: 1 }}
          exit={{
            y: "-100%",
            opacity: 0.4,
            transition: { duration: 0.48, ease: [0.22, 1, 0.36, 1] },
          }}
        >
          <div className="dash-road">
            <div className="dash-lane-lines" />
            <motion.div
              className="dash-car-wrap"
              animate={{ x: `${Math.min(progress * 2.7, 260)}px` }}
              transition={{ type: "tween", ease: "linear", duration: 0.05 }}
              style={{ paddingLeft: 14 }}
            >
              <span className="dash-smoke">💨</span>
              <span className="dash-car-emoji">🚗</span>
              <span style={{ fontSize: "1.4rem" }}>⚡</span>
            </motion.div>
          </div>

          <motion.h2
            className="dash-title"
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
          >
            JM TRASLADOS ⚡
          </motion.h2>

          <div className="dash-sub">{msg}</div>

          <div className="dash-bar-outer">
            <div className="dash-bar-inner" style={{ width: `${progress}%` }} />
          </div>

          <button type="button" className="dash-skip" onClick={handleSkip}>
            Entrar ya →
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
