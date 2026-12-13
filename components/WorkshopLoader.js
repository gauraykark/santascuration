"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ElfAvatar } from "@/components/WorkshopCharacters";

const ELVES = ["practical", "sentimental", "chaotic"];

const STATUS_LINES = [
  "Unsealing your brief in the North Pole Atelier...",
  "Scoring 5 contenders on utility, sentiment & delight...",
  "Practical Elf is auditing price-per-use...",
  "Sentimental Elf is weighing the emotional story...",
  "Santa is assigning final ranks #1 through #5...",
];

export default function WorkshopLoader({ recipientName }) {
  const [lineIndex, setLineIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setLineIndex((prev) => (prev + 1) % STATUS_LINES.length);
    }, 1700);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-6 rounded-2xl border border-candle-500/20 bg-[#0b111e]/85 px-8 py-12 text-center shadow-[0_24px_60px_rgba(0,0,0,0.45)] backdrop-blur-md">
      <div className="flex items-center gap-5">
        {ELVES.map((elf, idx) => (
          <motion.div
            key={elf}
            animate={{ y: [0, -10, 0] }}
            transition={{
              repeat: Infinity,
              duration: 1.2,
              ease: "easeInOut",
              delay: idx * 0.2,
            }}
          >
            <ElfAvatar elf={elf} size={50} />
          </motion.div>
        ))}
      </div>

      <div className="space-y-2">
        <p className="text-[11px] uppercase tracking-[0.26em] text-candle-400/80">
          {recipientName
            ? `Curating & Ranking for ${recipientName}`
            : "Curating & Ranking 5 Gift Ideas"}
        </p>

        <div className="h-7">
          <AnimatePresence mode="wait">
            <motion.p
              key={lineIndex}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.28 }}
              className="font-display text-lg italic text-frost-100/90"
            >
              {STATUS_LINES[lineIndex]}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      {/* Subtle indeterminate atelier bar */}
      <div className="h-0.5 w-48 overflow-hidden rounded-full bg-frost-200/10">
        <motion.div
          className="h-full w-20 rounded-full bg-gradient-to-r from-transparent via-candle-400 to-transparent"
          animate={{ x: [-80, 200] }}
          transition={{ repeat: Infinity, duration: 1.35, ease: "easeInOut" }}
        />
      </div>
    </div>
  );
}
