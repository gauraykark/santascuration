"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { motion, AnimatePresence } from "motion/react";
import {
  ELF_META,
  GiftPlaceholderArt,
  SantaSeal,
} from "@/components/WorkshopCharacters";
import ElfDebate from "@/components/ElfDebate";

const NUDGES = [
  "More unique",
  "Lower budget",
  "Funnier",
  "More heartfelt",
];

const SORT_OPTIONS = [
  { key: "rank", label: "Best Overall" },
  { key: "thoughtfulness", label: "Thoughtfulness" },
  { key: "utility", label: "Utility" },
  { key: "delight", label: "Delight" },
  { key: "price", label: "Price: Low → High" },
];

const ELF_FILTERS = [
  { key: "all", label: "All Ranks" },
  { key: "practical", label: "Utility-led" },
  { key: "sentimental", label: "Thoughtful" },
  { key: "chaotic", label: "Delight-led" },
];

function BriefHeaderCard({ brief, onEditLetter, onRefresh }) {
  if (!brief) return null;
  const who = brief.relationship || brief.recipientName || "Your Recipient";
  const weights = brief.weights || { utility: 34, thoughtfulness: 33, delight: 33 };

  return (
    <div className="paper-texture relative overflow-hidden rounded-2xl border border-candle-500/25 bg-gradient-to-r from-[#120e0b] via-[#0d1322] to-[#0b111e] px-5 py-4 shadow-[0_14px_40px_rgba(0,0,0,0.4)] backdrop-blur-md sm:px-6">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-candle-500/60 to-transparent" />

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-candle-400/80">
              Curated Brief
            </span>
            <span className="text-frost-200/20">•</span>
            <span className="rounded-md border border-candle-500/30 bg-candle-500/12 px-2 py-0.5 font-display text-xs tabular-nums text-candle-400">
              Budget {brief.budget}
            </span>
          </div>

          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 className="font-display text-2xl italic text-frost-100">
              For {who}
            </h2>
            {brief.interests && (
              <p className="text-xs text-frost-200/60 sm:text-sm">
                into {brief.interests}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11px]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-elf-practical/25 bg-elf-practical/10 px-2.5 py-0.5 text-elf-practical">
              <span className="h-1.5 w-1.5 rounded-full bg-elf-practical" />
              Utility {weights.utility}%
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-elf-sentimental/25 bg-elf-sentimental/10 px-2.5 py-0.5 text-elf-sentimental">
              <span className="h-1.5 w-1.5 rounded-full bg-elf-sentimental" />
              Thoughtfulness {weights.thoughtfulness}%
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-elf-chaotic/25 bg-elf-chaotic/10 px-2.5 py-0.5 text-elf-chaotic">
              <span className="h-1.5 w-1.5 rounded-full bg-elf-chaotic" />
              Delight {weights.delight}%
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 self-start sm:self-center">
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              className="rounded-full border border-frost-200/15 bg-midnight-900/60 px-3.5 py-2 text-xs text-frost-200/80 transition-colors hover:border-candle-500/50 hover:text-candle-400"
            >
              ↻ Ask again
            </button>
          )}
          {onEditLetter && (
            <button
              type="button"
              onClick={onEditLetter}
              className="rounded-full border border-candle-500/45 bg-candle-500/15 px-4 py-2 text-xs font-medium text-candle-400 transition-colors hover:bg-candle-500/25"
            >
              ← Edit brief
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function GiftProductImage({ gift, className = "h-full w-full object-cover" }) {
  const candidates = useMemo(() => {
    const list = Array.isArray(gift.imageCandidates)
      ? gift.imageCandidates.filter(Boolean)
      : [];
    if (gift.imageUrl && !list.includes(gift.imageUrl)) {
      return [gift.imageUrl, ...list];
    }
    return list;
  }, [gift.imageUrl, gift.imageCandidates]);

  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setAttempt(0);
  }, [gift.name, gift.imageUrl]);

  const activeSrc = candidates[attempt];

  if (!activeSrc) {
    return <GiftPlaceholderArt category={gift.category || "wildcard"} />;
  }

  return (
    <img
      src={activeSrc}
      alt={gift.name}
      referrerPolicy="no-referrer"
      onError={() => setAttempt((prev) => prev + 1)}
      className={className}
      loading="lazy"
    />
  );
}

function RatingMeter({ label, score, barColor }) {
  const pct = Math.min(100, Math.max(0, (Number(score || 8) / 10) * 100));
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-frost-200/60">{label}</span>
        <span className="font-medium tabular-nums text-frost-100/85">
          {Number(score || 8).toFixed(1)}
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-frost-200/10">
        <div
          data-score-bar
          className={`h-full rounded-full ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function WrappedParcelGate({ count, brief, onEditLetter, onOpen }) {
  return (
    <div className="flex flex-col gap-6">
      <BriefHeaderCard brief={brief} onEditLetter={onEditLetter} />

      <motion.button
        type="button"
        key="parcel-gate"
        onClick={onOpen}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 1.08 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        className="group mx-auto flex w-full max-w-md flex-col items-center gap-4 rounded-2xl border border-candle-500/30 bg-[#0d1322]/90 px-8 py-9 text-center shadow-[0_24px_65px_rgba(0,0,0,0.55)] backdrop-blur-md"
      >
        <svg
          width="104"
          height="104"
          viewBox="0 0 112 112"
          className="drop-shadow-[0_14px_24px_rgba(0,0,0,0.55)] transition-transform duration-300 group-hover:-translate-y-1"
          aria-hidden="true"
        >
          <circle cx="56" cy="58" r="46" fill="rgba(232,182,90,0.08)" />
          <rect
            x="20"
            y="46"
            width="72"
            height="50"
            rx="6"
            fill="#8c262b"
            stroke="#e8b65a"
            strokeWidth="1.5"
          />
          <rect x="50" y="46" width="12" height="50" fill="#e8b65a" />
          <rect
            x="15"
            y="34"
            width="82"
            height="16"
            rx="4"
            fill="#a62e34"
            stroke="#e8b65a"
            strokeWidth="1.5"
          />
          <rect x="50" y="34" width="12" height="16" fill="#f3cd84" />
          <path
            d="M56 34 C44 16, 26 24, 38 34 Z"
            fill="#e8b65a"
            stroke="#f3cd84"
            strokeWidth="1"
          />
          <path
            d="M56 34 C68 16, 86 24, 74 34 Z"
            fill="#e8b65a"
            stroke="#f3cd84"
            strokeWidth="1"
          />
          <circle cx="56" cy="34" r="5" fill="#f3cd84" />
        </svg>

        <div className="space-y-1.5">
          <p className="text-[11px] uppercase tracking-[0.26em] text-candle-400">
            Ranked Dossier Ready
          </p>
          <p className="font-display text-2xl italic text-frost-100">
            Tap to unseal {count} ranked ideas
          </p>
          <p className="text-xs text-frost-200/55">
            The elves have opinions · Santa makes the final call
          </p>
        </div>
      </motion.button>
    </div>
  );
}

function CardActions({ gift, isSaved, onToggleSave }) {
  const [copied, setCopied] = useState(false);
  const query = encodeURIComponent(gift.searchQuery || gift.name);

  async function handleCopy() {
    const text = `#${gift.rank} ${gift.name} (${gift.estimatedPrice}, ${gift.overallScore}/10) — ${gift.whyItFits}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-frost-200/10 pt-3">
      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
        <span className="text-frost-200/40">Shop:</span>
        <a
          href={`https://www.google.com/search?tbm=shop&q=${query}`}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded border border-frost-200/15 px-2 py-0.5 text-frost-200/80 transition-colors hover:border-candle-500/60 hover:text-candle-400"
        >
          Google
        </a>
        <a
          href={`https://www.amazon.com/s?k=${query}`}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded border border-frost-200/15 px-2 py-0.5 text-frost-200/80 transition-colors hover:border-candle-500/60 hover:text-candle-400"
        >
          Amazon
        </a>
        <a
          href={`https://www.etsy.com/search?q=${query}`}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded border border-frost-200/15 px-2 py-0.5 text-frost-200/80 transition-colors hover:border-candle-500/60 hover:text-candle-400"
        >
          Etsy
        </a>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="text-[11px] text-frost-200/55 transition-colors hover:text-candle-400"
        >
          {copied ? "Copied!" : "Copy"}
        </button>

        <button
          type="button"
          onClick={() => onToggleSave(gift)}
          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
            isSaved
              ? "border-candle-400 bg-candle-500 text-midnight-900"
              : "border-frost-200/20 text-frost-200/80 hover:border-candle-500/60 hover:text-candle-400"
          }`}
        >
          <span>{isSaved ? "♥ Saved" : "♡ Save"}</span>
        </button>
      </div>
    </div>
  );
}

function HeroWinnerCard({ gift, santaReason, isSaved, onToggleSave }) {
  const champion = gift.championedBy ? ELF_META[gift.championedBy] : null;
  const ratings = gift.ratings || { thoughtfulness: 9.5, utility: 9.2, delight: 9.4 };

  return (
    <article
      data-rank-card
      className="overflow-hidden rounded-2xl border border-candle-500/50 bg-gradient-to-br from-[#14110e] via-[#0d1424] to-[#0b111e] shadow-[0_0_55px_rgba(232,182,90,0.16)]"
    >
      <div className="grid grid-cols-1 md:grid-cols-12">
        {/* Real Product Photo */}
        <div className="relative min-h-[260px] bg-[#111829] md:col-span-5">
          <span className="absolute left-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full bg-candle-500 px-3.5 py-1 text-xs font-bold tracking-wide text-midnight-900 shadow-lg">
            <span>RANK 01</span>
            <span>·</span>
            <span>SANTA&apos;S PICK</span>
          </span>

          <GiftProductImage gift={gift} className="h-full w-full object-cover" />
        </div>

        {/* Details & Ratings */}
        <div className="flex flex-col justify-between gap-5 p-6 sm:p-7 md:col-span-7">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {gift.verdictTag && (
                  <span className="rounded-full border border-candle-500/35 bg-candle-500/15 px-2.5 py-0.5 text-[11px] font-medium text-candle-400">
                    {gift.verdictTag}
                  </span>
                )}
                {champion && (
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${champion.badgeClass}`}
                  >
                    {champion.name}
                  </span>
                )}
              </div>

              <div className="flex items-baseline gap-2">
                <span className="font-display text-xl tabular-nums text-candle-400">
                  {gift.estimatedPrice}
                </span>
                <span className="rounded-lg border border-candle-500/40 bg-candle-500/15 px-2.5 py-1 font-display text-lg font-semibold tabular-nums text-candle-400">
                  {Number(gift.overallScore || 9.5).toFixed(1)}
                  <span className="text-xs font-normal text-candle-400/70"> / 10</span>
                </span>
              </div>
            </div>

            <h3 className="font-display text-2xl leading-tight text-frost-100 sm:text-3xl">
              {gift.name}
            </h3>

            <p className="text-sm leading-relaxed text-frost-200/80 sm:text-base">
              {gift.whyItFits}
            </p>

            {santaReason && (
              <div className="flex items-center gap-3 rounded-xl border border-candle-500/20 bg-midnight-900/55 px-4 py-3">
                <SantaSeal size={38} />
                <p className="text-xs italic leading-relaxed text-frost-100/90 sm:text-sm">
                  &ldquo;{santaReason}&rdquo;
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-3">
              <RatingMeter
                label="Thoughtfulness"
                score={ratings.thoughtfulness}
                barColor="bg-elf-sentimental"
              />
              <RatingMeter
                label="Utility"
                score={ratings.utility}
                barColor="bg-elf-practical"
              />
              <RatingMeter
                label="Delight"
                score={ratings.delight}
                barColor="bg-elf-chaotic"
              />
            </div>
          </div>

          <CardActions
            gift={gift}
            isSaved={isSaved}
            onToggleSave={onToggleSave}
          />
        </div>
      </div>
    </article>
  );
}

function RankedGiftRow({ gift, isSantaPick, isSaved, onToggleSave }) {
  const champion = gift.championedBy ? ELF_META[gift.championedBy] : null;
  const ratings = gift.ratings || { thoughtfulness: 8.5, utility: 8.5, delight: 8.5 };
  const rankLabel = String(gift.rank).padStart(2, "0");

  return (
    <article
      data-rank-card
      className={`group flex flex-col overflow-hidden rounded-2xl border bg-[#0b111e]/90 transition-colors sm:flex-row ${
        isSantaPick
          ? "border-candle-500/55 shadow-glow"
          : "border-frost-200/12 hover:border-candle-500/35"
      }`}
    >
      {/* Left Rank + Real Product Thumbnail */}
      <div className="relative flex w-full shrink-0 items-center justify-center bg-[#111829] sm:w-48">
        <span className="absolute left-3 top-3 z-10 rounded-md border border-frost-200/20 bg-midnight-900/85 px-2 py-0.5 font-display text-sm font-semibold tabular-nums text-candle-400 backdrop-blur-sm">
          #{rankLabel}
        </span>

        <div className="h-48 w-full sm:h-full">
          <GiftProductImage gift={gift} className="h-full w-full object-cover" />
        </div>
      </div>

      {/* Right Content */}
      <div className="flex flex-1 flex-col justify-between gap-4 p-5">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                {isSantaPick && (
                  <span className="rounded-full bg-candle-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-midnight-900">
                    ★ Santa&apos;s Pick
                  </span>
                )}
                {gift.verdictTag && (
                  <span className="rounded-full border border-frost-200/15 px-2 py-0.5 text-[11px] text-frost-200/75">
                    {gift.verdictTag}
                  </span>
                )}
                {champion && (
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[11px] ${champion.badgeClass}`}
                  >
                    {champion.name}
                  </span>
                )}
              </div>
              <h4 className="font-display text-xl text-frost-100">{gift.name}</h4>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="font-display text-lg tabular-nums text-candle-400">
                {gift.estimatedPrice}
              </span>
              <span className="rounded-lg border border-candle-500/30 bg-candle-500/10 px-2.5 py-1 font-display text-base font-semibold tabular-nums text-candle-400">
                {Number(gift.overallScore || 8.5).toFixed(1)}
                <span className="text-[11px] font-normal text-candle-400/65">
                  /10
                </span>
              </span>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-frost-200/75">
            {gift.whyItFits}
          </p>

          <div className="grid grid-cols-3 gap-3 pt-1">
            <RatingMeter
              label="Thoughtfulness"
              score={ratings.thoughtfulness}
              barColor="bg-elf-sentimental"
            />
            <RatingMeter
              label="Utility"
              score={ratings.utility}
              barColor="bg-elf-practical"
            />
            <RatingMeter
              label="Delight"
              score={ratings.delight}
              barColor="bg-elf-chaotic"
            />
          </div>
        </div>

        <CardActions gift={gift} isSaved={isSaved} onToggleSave={onToggleSave} />
      </div>
    </article>
  );
}

export default function GiftDelivery({
  giftIdeas,
  debate,
  santaPick,
  usedFallback,
  brief,
  savedNames,
  onToggleSave,
  onEditLetter,
  onRetry,
  onOpenGift,
}) {
  const [opened, setOpened] = useState(false);
  const [sortBy, setSortBy] = useState("rank");
  const [elfFilter, setElfFilter] = useState("all");
  const [customNudge, setCustomNudge] = useState("");
  // "debate": the elves argue first. "verdict": Santa's pick + the ranked list.
  const hasDebate = Array.isArray(debate) && debate.length > 0;
  const [stage, setStage] = useState(hasDebate ? "debate" : "verdict");
  const listRef = useRef(null);

  function handleOpen() {
    setOpened(true);
    onOpenGift?.();
  }

  useEffect(() => {
    if (!opened || stage !== "verdict" || !listRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-rank-card]",
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.09,
          ease: "power3.out",
        }
      );
      gsap.fromTo(
        "[data-score-bar]",
        { scaleX: 0, transformOrigin: "left center" },
        {
          scaleX: 1,
          duration: 0.75,
          stagger: 0.02,
          delay: 0.15,
          ease: "power3.out",
        }
      );
    }, listRef);
    return () => ctx.revert();
  }, [opened, stage, sortBy, elfFilter, giftIdeas]);

  const sortedAndFiltered = useMemo(() => {
    const filtered =
      elfFilter === "all"
        ? [...giftIdeas]
        : giftIdeas.filter((g) => g.championedBy === elfFilter);

    filtered.sort((a, b) => {
      if (sortBy === "thoughtfulness") {
        return (b.ratings?.thoughtfulness || 0) - (a.ratings?.thoughtfulness || 0);
      }
      if (sortBy === "utility") {
        return (b.ratings?.utility || 0) - (a.ratings?.utility || 0);
      }
      if (sortBy === "delight") {
        return (b.ratings?.delight || 0) - (a.ratings?.delight || 0);
      }
      if (sortBy === "price") {
        return (a.numericPrice ?? 999) - (b.numericPrice ?? 999);
      }
      return (a.rank ?? 99) - (b.rank ?? 99);
    });

    return filtered;
  }, [giftIdeas, sortBy, elfFilter]);

  const showHeroSplit =
    sortBy === "rank" && elfFilter === "all" && sortedAndFiltered.length > 0;
  const heroGift = showHeroSplit ? sortedAndFiltered[0] : null;
  const listGifts = showHeroSplit
    ? sortedAndFiltered.slice(1)
    : sortedAndFiltered;

  function handleNudgeSubmit(e) {
    e.preventDefault();
    if (!customNudge.trim()) return;
    onRetry(customNudge.trim());
    setCustomNudge("");
  }

  return (
    <section className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <AnimatePresence mode="wait">
        {!opened ? (
          <WrappedParcelGate
            count={giftIdeas.length}
            brief={brief}
            onEditLetter={onEditLetter}
            onOpen={handleOpen}
          />
        ) : (
          <motion.div
            key="ranked-dossier"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35 }}
            ref={listRef}
            className="flex scroll-mt-20 flex-col gap-5"
          >
            {/* Redesigned Curated Brief Header Card */}
            <BriefHeaderCard
              brief={brief}
              onEditLetter={onEditLetter}
              onRefresh={() => onRetry()}
            />

            {usedFallback && (
              <p className="text-center text-xs text-frost-200/50">
                North Pole lines were busy, so the elves pulled a curated backup ranking from the sleigh.
              </p>
            )}

            {stage === "debate" ? (
              <ElfDebate
                debate={debate}
                recipient={brief?.relationship || brief?.recipientName}
                onDone={() => {
                  setStage("verdict");
                  // Jump back up so Santa's pick is the first thing on screen.
                  requestAnimationFrame(() =>
                    listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
                  );
                }}
              />
            ) : (
              <>
            {/* Controls bar: Sort + Elf Filter */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-frost-200/10 bg-[#0b111e]/80 px-4 py-3 backdrop-blur-md">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-[11px] uppercase tracking-[0.18em] text-frost-200/45">
                  Rank by
                </span>
                {SORT_OPTIONS.map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setSortBy(opt.key)}
                    className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                      sortBy === opt.key
                        ? "border-candle-500 bg-candle-500/15 text-candle-400"
                        : "border-frost-200/10 text-frost-200/65 hover:border-frost-200/30 hover:text-frost-100"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {ELF_FILTERS.map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setElfFilter(f.key)}
                    className={`rounded-full border px-2.5 py-1 text-[11px] transition-colors ${
                      elfFilter === f.key
                        ? "border-frost-100/40 bg-frost-100/10 text-frost-100"
                        : "border-frost-200/10 text-frost-200/50 hover:border-frost-200/25 hover:text-frost-200/80"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* #1 Hero Winner */}
            {heroGift && (
              <HeroWinnerCard
                gift={heroGift}
                santaReason={santaPick?.reason}
                isSaved={savedNames.has(heroGift.name)}
                onToggleSave={onToggleSave}
              />
            )}

            {/* Remaining Ranked Contenders */}
            {listGifts.length > 0 ? (
              <div className="flex flex-col gap-4">
                {listGifts.map((gift) => (
                  <RankedGiftRow
                    key={gift.name}
                    gift={gift}
                    isSantaPick={gift.name === santaPick?.giftName}
                    isSaved={savedNames.has(gift.name)}
                    onToggleSave={onToggleSave}
                  />
                ))}
              </div>
            ) : (
              !heroGift && (
                <div className="rounded-xl border border-dashed border-frost-200/15 p-8 text-center text-sm text-frost-200/60">
                  No gifts matched that filter — select &ldquo;All Ranks&rdquo; to view all 5 ideas.
                </div>
              )
            )}

            {/* Refinement & Re-Rank Bar */}
            <div className="mt-2 flex flex-col items-center gap-3 rounded-2xl border border-frost-200/10 bg-[#0b111e]/75 p-5 backdrop-blur-md">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <span className="text-[11px] uppercase tracking-[0.18em] text-frost-200/45">
                  Refine ranking
                </span>
                {NUDGES.map((nudge) => (
                  <button
                    key={nudge}
                    type="button"
                    onClick={() => onRetry(nudge)}
                    className="rounded-full border border-frost-200/15 px-3 py-1 text-xs text-frost-200/80 transition-colors hover:border-candle-500/60 hover:text-candle-400"
                  >
                    {nudge}
                  </button>
                ))}
              </div>

              <form
                onSubmit={handleNudgeSubmit}
                className="flex w-full max-w-lg items-center gap-2"
              >
                <input
                  type="text"
                  maxLength={140}
                  value={customNudge}
                  onChange={(e) => setCustomNudge(e.target.value)}
                  placeholder="Steer Santa (e.g. 'nothing edible', 'more handmade')..."
                  className="flex-1 rounded-full border border-frost-200/15 bg-midnight-900/75 px-4 py-2 text-xs text-frost-100 outline-none placeholder:text-frost-200/35 focus:border-candle-500/60"
                />
                <button
                  type="submit"
                  className="rounded-full border border-candle-500/40 bg-candle-500/15 px-4 py-2 text-xs font-medium text-candle-400 transition-colors hover:bg-candle-500/25"
                >
                  Steer
                </button>
              </form>

              <button
                type="button"
                onClick={() => onRetry()}
                className="mt-1 rounded-full border border-frost-200/25 px-5 py-2 text-[11px] uppercase tracking-[0.2em] text-frost-200/80 transition-colors hover:border-candle-500 hover:text-candle-400"
              >
                Ask the elves again
              </button>

              {hasDebate && (
                <button
                  type="button"
                  onClick={() => setStage("debate")}
                  className="text-[11px] uppercase tracking-[0.2em] text-frost-200/45 transition-colors hover:text-candle-400"
                >
                  Replay the elf debate
                </button>
              )}
            </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
