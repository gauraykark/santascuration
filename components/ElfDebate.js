"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ELF_META, ElfAvatar, SantaSeal } from "@/components/WorkshopCharacters";

const ELF_ORDER = ["practical", "sentimental", "chaotic"];

function typingDelay(prevLine) {
  // A beat of "typing" that scales a little with how much the previous elf just said.
  return Math.min(1500, 650 + (prevLine?.length || 0) * 6);
}

function TypingBubble({ elf }) {
  const meta = ELF_META[elf];
  const isRight = meta.align === "self-end";
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className={`flex items-end gap-2.5 ${isRight ? "flex-row-reverse" : ""}`}
    >
      <ElfAvatar elf={elf} size={36} />
      <div
        className="flex items-center gap-1 rounded-2xl border px-4 py-3"
        style={{ borderColor: `${meta.colorHex}66`, background: `${meta.colorHex}14` }}
        aria-label={`${meta.name} is typing`}
      >
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="h-1.5 w-1.5 rounded-full"
            style={{ background: meta.colorHex }}
            animate={{ opacity: [0.25, 1, 0.25] }}
            transition={{ repeat: Infinity, duration: 0.9, delay: i * 0.15 }}
          />
        ))}
      </div>
    </motion.div>
  );
}

function Bubble({ turn }) {
  const meta = ELF_META[turn.elf] || ELF_META.practical;
  const isRight = meta.align === "self-end";
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={`flex items-end gap-2.5 ${isRight ? "flex-row-reverse" : ""}`}
    >
      <ElfAvatar elf={turn.elf} size={36} />
      <div
        className={`max-w-[85%] rounded-2xl border px-4 py-3 sm:max-w-[75%] ${
          isRight ? "rounded-br-md" : "rounded-bl-md"
        }`}
        style={{ borderColor: `${meta.colorHex}80`, background: `${meta.colorHex}1f` }}
      >
        <p
          className="mb-1 text-[10px] font-semibold uppercase tracking-[0.2em]"
          style={{ color: meta.colorHex }}
        >
          {meta.name}
        </p>
        <p className="text-sm leading-relaxed text-frost-100">{turn.line}</p>
      </div>
    </motion.div>
  );
}

export default function ElfDebate({ debate, recipient, onDone }) {
  const total = debate.length;
  const [shown, setShown] = useState(0);
  const cardRef = useRef(null);
  const chatRef = useRef(null);

  const finished = shown >= total;

  // Respect reduced-motion: show the whole argument at once.
  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      setShown(total);
    }
  }, [total]);

  // Reveal one line at a time, with a typing bubble before each.
  useEffect(() => {
    if (finished) return undefined;
    const prevLine = shown > 0 ? debate[shown - 1].line : "";
    const delay = shown === 0 ? 900 : typingDelay(prevLine);
    const timer = setTimeout(() => setShown((n) => n + 1), delay);
    return () => clearTimeout(timer);
  }, [shown, finished, debate]);

  // Bring the debate into view once, then let the chat scroll inside its own box
  // so the page itself never jumps around while the elves talk.
  useEffect(() => {
    cardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  useEffect(() => {
    const el = chatRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [shown]);

  const nextElf = !finished ? debate[shown]?.elf : null;

  return (
    <motion.section
      ref={cardRef}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="paper-texture relative scroll-mt-20 overflow-hidden rounded-2xl border border-candle-500/25 bg-gradient-to-b from-[#120e0b] via-[#0d1322] to-[#0b111e] px-4 py-5 shadow-[0_14px_40px_rgba(0,0,0,0.4)] sm:px-7 sm:py-6"
      aria-label="The elves debate the gift ideas"
    >
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-candle-500/60 to-transparent" />

      <div className="mb-5 flex flex-col items-center gap-3 text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-candle-400/80">
          Workshop Debate
        </p>
        <h2 className="font-display text-2xl italic text-frost-100">
          {recipient ? `The elves are arguing about ${recipient}` : "The elves are arguing"}
        </h2>
        <div className="flex flex-wrap items-center justify-center gap-4">
          {ELF_ORDER.map((elf) => (
            <div key={elf} className="flex items-center gap-2">
              <ElfAvatar elf={elf} size={28} />
              <div className="text-left leading-tight">
                <p className="text-[11px] font-medium" style={{ color: ELF_META[elf].colorHex }}>
                  {ELF_META[elf].name}
                </p>
                <p className="text-[10px] text-frost-200/45">{ELF_META[elf].title}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div
        ref={chatRef}
        className="mx-auto flex h-[calc(100vh-420px)] max-h-[460px] min-h-[220px] max-w-2xl flex-col gap-3.5 overflow-y-auto px-1 py-1"
        aria-live="polite"
      >
        {debate.slice(0, shown).map((turn, i) => (
          <Bubble key={i} turn={turn} />
        ))}
        <AnimatePresence>{nextElf && <TypingBubble key={`t-${shown}`} elf={nextElf} />}</AnimatePresence>
      </div>

      <div className="mt-5 flex flex-col items-center gap-3">
        <AnimatePresence mode="wait">
          {finished ? (
            <motion.div
              key="santa"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="flex flex-wrap items-center justify-center gap-4 rounded-xl border border-candle-500/30 bg-candle-500/5 px-6 py-3 text-center"
            >
              <SantaSeal size={40} />
              <p className="font-display text-lg italic text-frost-100">
                Santa has heard enough.
              </p>
              <button
                type="button"
                onClick={onDone}
                className="rounded-full bg-candle-500 px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-midnight-900 shadow-glow transition-colors hover:bg-candle-400"
              >
                Reveal Santa&apos;s pick
              </button>
            </motion.div>
          ) : (
            <motion.button
              key="skip"
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShown(total)}
              className="text-[11px] uppercase tracking-[0.2em] text-frost-200/45 transition-colors hover:text-candle-400"
            >
              Skip the argument
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}
