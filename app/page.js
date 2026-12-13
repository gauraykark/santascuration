"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import SnowBackground from "@/components/SnowBackground";
import FairyLights from "@/components/FairyLights";
import OrnamentBranch from "@/components/OrnamentBranch";
import LetterForm from "@/components/LetterForm";
import IntroScene from "@/components/IntroScene";
import WorkshopLoader from "@/components/WorkshopLoader";
import GiftDelivery from "@/components/GiftDelivery";
import SleighBagDrawer from "@/components/SleighBagDrawer";
import { playSleighChime, playTick, playUnwrapChord } from "@/lib/sound";

const BAG_STORAGE_KEY = "santa-workshop-sleigh-bag-v1";
const SOUND_STORAGE_KEY = "santa-workshop-sound";

// view: "form" | "loading" | "debate" | "error"
export default function Home() {
  const [view, setView] = useState("form");
  const [result, setResult] = useState(null);
  const [lastRequest, setLastRequest] = useState(null);
  const [seenGifts, setSeenGifts] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [showIntro, setShowIntro] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [sleighBag, setSleighBag] = useState([]);
  const [bagOpen, setBagOpen] = useState(false);

  useEffect(() => {
    try {
      const savedSound = localStorage.getItem(SOUND_STORAGE_KEY);
      if (savedSound === "false") setSoundEnabled(false);

      const savedBag = localStorage.getItem(BAG_STORAGE_KEY);
      if (savedBag) {
        const parsed = JSON.parse(savedBag);
        if (Array.isArray(parsed)) setSleighBag(parsed);
      }
    } catch {
      // Storage unavailable
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(sleighBag));
    } catch {
      // Ignore quota errors
    }
  }, [sleighBag]);

  function toggleSound() {
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SOUND_STORAGE_KEY, String(next));
      } catch {
        // Ignore
      }
      if (next) playTick(true);
      return next;
    });
  }

  async function runGiftFinder(input, { nudge, isRetry } = {}) {
    playSleighChime(soundEnabled);
    setLastRequest(input);
    setView("loading");
    setErrorMessage("");

    const nextExclude = isRetry ? seenGifts : [];

    try {
      const res = await fetch("/api/gift-finder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...input,
          nudge: nudge || undefined,
          excludeGifts: nextExclude.length ? nextExclude.slice(-15) : undefined,
        }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok || !data) {
        throw new Error(data?.error || "The workshop didn't respond.");
      }

      setResult(data);
      const newNames = (data.giftIdeas || []).map((g) => g.name);
      setSeenGifts((prev) =>
        isRetry ? Array.from(new Set([...prev, ...newNames])) : newNames
      );
      setView("debate");
    } catch (err) {
      setErrorMessage(
        err?.message || "Something went wrong at the North Pole. Mind trying again?"
      );
      setView("error");
    }
  }

  function handleToggleSave(gift) {
    const forWho = lastRequest?.relationship || lastRequest?.recipientName || "";
    setSleighBag((prev) => {
      const exists = prev.some(
        (item) => item.name === gift.name && (item.forWho || "") === forWho
      );
      if (exists) {
        return prev.filter(
          (item) => !(item.name === gift.name && (item.forWho || "") === forWho)
        );
      }
      playTick(soundEnabled);
      return [{ ...gift, forWho }, ...prev];
    });
  }

  const savedNamesForCurrent = useMemo(() => {
    const forWho = lastRequest?.relationship || lastRequest?.recipientName || "";
    return new Set(
      sleighBag
        .filter((item) => (item.forWho || "") === forWho)
        .map((item) => item.name)
    );
  }, [sleighBag, lastRequest]);

  return (
    <main className="workshop-glow relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#060911] px-4 pb-20 pt-20">
      {showIntro && <IntroScene onComplete={() => setShowIntro(false)} />}
      <SnowBackground />
      <FairyLights />

      {/* Top Atelier utility bar */}
      <header className="fixed left-4 right-4 top-4 z-30 flex items-center justify-between sm:left-8 sm:right-8 sm:top-5">
        <div className="hidden items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-frost-200/45 sm:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-candle-400" />
          <span>North Pole Atelier</span>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowIntro(true)}
            className="rounded-full border border-frost-200/15 bg-midnight-900/75 px-3 py-1.5 text-[11px] text-frost-200/70 backdrop-blur-md transition-colors hover:border-candle-500/50 hover:text-candle-400"
          >
            Replay sleigh
          </button>

          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundEnabled ? "Mute workshop chimes" : "Enable workshop chimes"}
            className="rounded-full border border-frost-200/15 bg-midnight-900/75 px-3 py-1.5 text-[11px] text-frost-200/70 backdrop-blur-md transition-colors hover:border-candle-500/50 hover:text-candle-400"
          >
            {soundEnabled ? "Chimes: On" : "Chimes: Off"}
          </button>

          <button
            type="button"
            onClick={() => setBagOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-candle-500/35 bg-midnight-900/80 px-3.5 py-1.5 text-xs font-medium text-candle-400 backdrop-blur-md transition-colors hover:bg-candle-500/15"
          >
            <span>Sleigh Bag</span>
            <span className="rounded-full bg-candle-500 px-1.5 py-0.5 text-[10px] font-bold leading-none text-midnight-900">
              {sleighBag.length}
            </span>
          </button>
        </div>
      </header>

      <div className="relative z-20 w-full max-w-5xl">
        {/* Editorial Title */}
        <div className="mb-4 text-center">
          <p className="mb-1.5 text-[11px] uppercase tracking-[0.28em] text-candle-400/75">
            Est. North Pole · Holiday Curation
          </p>
          <h1 className="font-display text-3xl italic tracking-tight text-frost-100 sm:text-5xl">
            Santa&apos;s Workshop Gift Finder
          </h1>
          <p className="mt-2 text-xs tracking-wide text-frost-200/55 sm:text-sm">
            Balance what matters most, and let Santa curate and rank 5 real gift picks.
          </p>
        </div>

        {view === "form" && !showIntro && <OrnamentBranch />}

        <AnimatePresence mode="wait">
          {view === "form" && !showIntro && (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.4 }}
              className="mt-5"
            >
              <LetterForm
                initialValues={lastRequest}
                onSubmit={(input) => runGiftFinder(input)}
                isLoading={false}
              />
            </motion.div>
          )}

          {view === "loading" && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mt-10 flex justify-center"
            >
              <WorkshopLoader
                recipientName={
                  lastRequest?.relationship || lastRequest?.recipientName
                }
              />
            </motion.div>
          )}

          {view === "error" && (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mx-auto mt-10 flex max-w-md flex-col items-center gap-4 rounded-2xl border border-elf-sentimental/30 bg-midnight-800/75 p-6 text-center backdrop-blur-md"
            >
              <p className="text-sm text-frost-200/85">{errorMessage}</p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setView("form")}
                  className="rounded-full border border-frost-200/20 px-4 py-2 text-xs text-frost-200/75 hover:border-frost-200/45"
                >
                  Edit brief
                </button>
                <button
                  type="button"
                  onClick={() => lastRequest && runGiftFinder(lastRequest)}
                  className="rounded-full bg-candle-500 px-5 py-2 text-xs font-semibold text-midnight-900 hover:bg-candle-400"
                >
                  Try again
                </button>
              </div>
            </motion.div>
          )}

          {view === "debate" && result && (
            <motion.div
              key="debate"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-7"
            >
              <GiftDelivery
                giftIdeas={result.giftIdeas}
                debate={result.debate}
                santaPick={result.santaPick}
                usedFallback={result.usedFallback}
                brief={lastRequest}
                savedNames={savedNamesForCurrent}
                onToggleSave={handleToggleSave}
                onEditLetter={() => setView("form")}
                onOpenGift={() => playUnwrapChord(soundEnabled)}
                onRetry={(nudge) =>
                  lastRequest &&
                  runGiftFinder(lastRequest, { nudge, isRetry: true })
                }
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <SleighBagDrawer
        open={bagOpen}
        items={sleighBag}
        onClose={() => setBagOpen(false)}
        onRemove={(target) =>
          setSleighBag((prev) =>
            prev.filter(
              (item) =>
                !(
                  item.name === target.name &&
                  (item.forWho || "") === (target.forWho || "")
                )
            )
          )
        }
        onClear={() => setSleighBag([])}
      />
    </main>
  );
}
