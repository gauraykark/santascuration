"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";

const BUDGET_STOPS = [20, 35, 50, 75, 100, 150];

// Instant topic clusters for zero-latency recommendations while debounced AI fills custom topics.
const INTEREST_CLUSTERS = [
  {
    keys: ["coffee", "espresso", "latte", "caffeine"],
    adds: ["pour-over gear", "single-origin beans", "milk frother", "ceramic travel mug", "coffee scale"],
  },
  {
    keys: ["tea", "matcha", "chai"],
    adds: ["loose-leaf sampler", "cast iron teapot", "bamboo whisk", "artisanal honey"],
  },
  {
    keys: ["vinyl", "record", "turntable", "music", "guitar"],
    adds: ["record cleaning kit", "acrylic sleeve display", "audiophile headphones", "band lyric art"],
  },
  {
    keys: ["read", "book", "novel", "fiction", "sci-fi", "mystery"],
    adds: ["rechargeable book light", "brass bookmark", "annotated classic", "cozy reading throw"],
  },
  {
    keys: ["grill", "bbq", "smoke", "barbecue"],
    adds: ["instant-read thermometer", "smoked sea salts", "cast iron skillet", "cedar grilling planks"],
  },
  {
    keys: ["cook", "bake", "kitchen", "chef", "food"],
    adds: ["chili crisp jar", "japanese chef knife", "microplane zester", "olive oil cruet"],
  },
  {
    keys: ["woodwork", "diy", "tool", "craft", "build"],
    adds: ["pocket hole jig", "waxed canvas apron", "japanese pull saw", "digital calipers"],
  },
  {
    keys: ["game", "board game", "gaming", "pc", "console"],
    adds: ["mechanical keycaps", "2-player strategy game", "neoprene desk mat", "custom dice tray"],
  },
  {
    keys: ["hike", "camp", "trail", "outdoor", "mountain"],
    adds: ["insulated camp mug", "merino wool socks", "compact headlamp", "national parks pass"],
  },
  {
    keys: ["gym", "fit", "run", "workout", "lift"],
    adds: ["insulated shaker bottle", "massage roller ball", "running belt", "electrolyte sampler"],
  },
  {
    keys: ["plant", "garden", "botanical"],
    adds: ["brass plant mister", "self-watering planter", "pruning shears", "heirloom seed kit"],
  },
  {
    keys: ["art", "draw", "paint", "sketch", "design"],
    adds: ["fountain pen set", "cold-press sketchbook", "travel watercolor tin", "desk organizer"],
  },
  {
    keys: ["photo", "camera", "film"],
    adds: ["35mm film rolls", "leather camera strap", "portable mini tripod", "lens cleaning kit"],
  },
  {
    keys: ["cat", "dog", "pet", "puppy", "kitten"],
    adds: ["custom pet portrait", "interactive puzzle toy", "artisan treat tin", "lint-free throw"],
  },
];

function getInstantSuggestions(text, existingSet) {
  const lower = text.toLowerCase();
  const matches = [];
  for (const cluster of INTEREST_CLUSTERS) {
    if (cluster.keys.some((k) => lower.includes(k))) {
      for (const add of cluster.adds) {
        if (!existingSet.has(add.toLowerCase()) && !lower.includes(add.toLowerCase())) {
          matches.push(add);
        }
      }
    }
  }
  return matches.slice(0, 6);
}

function extractNumericBudget(budgetStr) {
  const m = String(budgetStr || "").match(/\d+/);
  if (!m) return 40;
  return Math.min(250, Math.max(15, parseInt(m[0], 10)));
}

// Rebalances the other two sliders proportionally so Utility + Thoughtfulness + Delight = 100%.
function rebalanceWeights(prev, changedKey, nextVal) {
  const clamped = Math.max(0, Math.min(100, Math.round(nextVal)));
  const others = ["utility", "thoughtfulness", "delight"].filter(
    (k) => k !== changedKey
  );
  const remaining = 100 - clamped;
  const otherSum = prev[others[0]] + prev[others[1]];

  let firstVal;
  if (otherSum <= 0) {
    firstVal = Math.round(remaining / 2);
  } else {
    firstVal = Math.round((prev[others[0]] / otherSum) * remaining);
  }
  const secondVal = Math.max(0, remaining - firstVal);

  return {
    ...prev,
    [changedKey]: clamped,
    [others[0]]: firstVal,
    [others[1]]: secondVal,
  };
}

const PRIORITY_AXES = [
  {
    key: "utility",
    label: "Utility",
    hint: "Practical & built to last",
    dotClass: "bg-elf-practical",
    textClass: "text-elf-practical",
    fillHex: "#5fae73",
  },
  {
    key: "thoughtfulness",
    label: "Thoughtfulness",
    hint: "Personal & meaningful",
    dotClass: "bg-elf-sentimental",
    textClass: "text-elf-sentimental",
    fillHex: "#d98a8a",
  },
  {
    key: "delight",
    label: "Delight",
    hint: "Playful & surprising",
    dotClass: "bg-elf-chaotic",
    textClass: "text-elf-chaotic",
    fillHex: "#b084e0",
  },
];

export default function LetterForm({ onSubmit, isLoading, initialValues }) {
  const containerRef = useRef(null);
  const sealRef = useRef(null);
  const relationInputRef = useRef(null);
  const interestsInputRef = useRef(null);

  const [values, setValues] = useState({
    relationship: initialValues?.relationship || initialValues?.recipientName || "",
    interests: initialValues?.interests || "",
    budget: initialValues?.budget || "$40",
    weights: initialValues?.weights || {
      utility: 34,
      thoughtfulness: 33,
      delight: 33,
    },
  });
  const [sliderValue, setSliderValue] = useState(() =>
    extractNumericBudget(initialValues?.budget || "$40")
  );
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [validationError, setValidationError] = useState("");
  const [dispatching, setDispatching] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-atelier-reveal]",
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.09,
          ease: "power3.out",
        }
      );
    }, containerRef);
    return () => ctx.revert();
  }, []);

  const parsedInterests = useMemo(
    () =>
      values.interests
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    [values.interests]
  );

  const existingSet = useMemo(
    () => new Set(parsedInterests.map((s) => s.toLowerCase())),
    [parsedInterests]
  );

  // Instant suggestions as the user types
  const instantSuggestions = useMemo(() => {
    if (values.interests.trim().length < 2) return [];
    return getInstantSuggestions(values.interests, existingSet);
  }, [values.interests, existingSet]);

  // Debounced AI suggestions for any arbitrary interest typed by the user
  useEffect(() => {
    const query = values.interests.trim();
    if (query.length < 3) {
      setAiSuggestions([]);
      setLoadingSuggestions(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoadingSuggestions(true);
      try {
        const res = await fetch("/api/suggest-interests", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query,
            recipient: values.relationship.trim(),
          }),
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = await res.json();
        if (Array.isArray(data?.suggestions)) {
          setAiSuggestions(data.suggestions);
        }
      } catch {
        // Ignore aborted or offline requests
      } finally {
        setLoadingSuggestions(false);
      }
    }, 420);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [values.interests, values.relationship]);

  const combinedSuggestions = useMemo(() => {
    const lowerInput = values.interests.toLowerCase();
    const merged = [...instantSuggestions, ...aiSuggestions];
    const seen = new Set();
    const out = [];
    for (const item of merged) {
      const clean = item.trim();
      const low = clean.toLowerCase();
      if (
        clean &&
        !seen.has(low) &&
        !existingSet.has(low) &&
        !lowerInput.includes(low)
      ) {
        seen.add(low);
        out.push(clean);
        if (out.length >= 6) break;
      }
    }
    return out;
  }, [instantSuggestions, aiSuggestions, existingSet, values.interests]);

  function update(key, val) {
    setValues((prev) => ({ ...prev, [key]: val }));
    if (validationError) setValidationError("");
  }

  function handleSliderChange(num) {
    setSliderValue(num);
    update("budget", num >= 250 ? "$250+" : `$${num}`);
  }

  function fillSampleLetter() {
    setValues((prev) => ({
      ...prev,
      relationship: "my dad",
      interests: "coffee, hiking, vinyl records",
      budget: "$40",
    }));
    setSliderValue(40);
    setValidationError("");
  }

  function addInterestSuggestion(chip) {
    const next = [...parsedInterests, chip].join(", ");
    update("interests", next);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!values.relationship.trim()) {
      setValidationError("Tell Santa who this is for (e.g. Dad, Best Friend, Maya).");
      relationInputRef.current?.focus();
      return;
    }
    if (values.interests.trim().length < 2) {
      setValidationError("Type at least one interest so we can match real gifts.");
      interestsInputRef.current?.focus();
      return;
    }
    if (!values.budget.trim()) {
      setValidationError("Set a budget ceiling.");
      return;
    }

    setDispatching(true);
    if (sealRef.current) {
      gsap.fromTo(
        sealRef.current,
        { scale: 1 },
        {
          scale: 0.9,
          duration: 0.14,
          yoyo: true,
          repeat: 1,
          ease: "power2.inOut",
        }
      );
    }

    setTimeout(() => {
      onSubmit({
        recipientName: values.relationship.trim(),
        relationship: values.relationship.trim(),
        interests: values.interests.trim(),
        budget: values.budget.trim(),
        weights: values.weights,
      });
    }, 220);
  }

  const budgetPct = Math.min(
    100,
    Math.max(0, ((sliderValue - 15) / (250 - 15)) * 100)
  );

  return (
    <div ref={containerRef} className="mx-auto w-full max-w-5xl">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch"
      >
        {/* Left Column: Who, Interests + Dynamic Suggestions, Budget */}
        <div
          data-atelier-reveal
          className="flex flex-col justify-between space-y-6 rounded-2xl border border-frost-200/12 bg-[#0b111e]/85 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.45)] backdrop-blur-md sm:p-7 lg:col-span-7"
        >
          {/* 01: Clean Free-form Relation Input */}
          <div className="space-y-2.5 border-b border-frost-200/10 pb-5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="relationshipInput"
                className="text-[11px] font-medium uppercase tracking-[0.22em] text-candle-400/85"
              >
                01 · Who are you shopping for? *
              </label>
              <button
                type="button"
                onClick={fillSampleLetter}
                className="text-[11px] text-frost-200/50 underline decoration-frost-200/20 underline-offset-4 transition-colors hover:text-candle-400 hover:decoration-candle-500/60"
              >
                Try a sample letter
              </button>
            </div>

            <input
              ref={relationInputRef}
              id="relationshipInput"
              type="text"
              maxLength={80}
              value={values.relationship}
              onChange={(e) => update("relationship", e.target.value)}
              placeholder="e.g. Dad, my older sister, Broski, new boss, girlfriend..."
              className="w-full border-b border-frost-200/15 bg-transparent pb-2.5 font-display text-xl text-frost-100 outline-none transition-colors placeholder:text-frost-200/25 focus:border-candle-500/70"
            />
          </div>

          {/* 02: Interests + Dynamic Live Recommendations Below */}
          <div className="space-y-3 border-b border-frost-200/10 pb-5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="interests"
                className="text-[11px] font-medium uppercase tracking-[0.22em] text-candle-400/85"
              >
                02 · Interests &amp; Clues *
              </label>
              <span className="text-[11px] text-frost-200/40">
                {loadingSuggestions
                  ? "Finding related angles..."
                  : "Type to see tailored add-ons"}
              </span>
            </div>

            <input
              ref={interestsInputRef}
              id="interests"
              type="text"
              maxLength={300}
              value={values.interests}
              onChange={(e) => update("interests", e.target.value)}
              placeholder="Start typing an interest (e.g. coffee, vinyl, woodworking, gaming)..."
              className="w-full border-b border-frost-200/15 bg-transparent pb-2.5 text-base text-frost-100 outline-none transition-colors placeholder:text-frost-200/25 focus:border-candle-500/70 sm:text-lg"
            />

            {/* Contextual recommendations shown dynamically based on what they type */}
            <div className="min-h-[34px] pt-1">
              {values.interests.trim().length < 2 ? (
                <p className="text-xs text-frost-200/35">
                  As you type, related suggestions will appear here to add in one tap.
                </p>
              ) : combinedSuggestions.length > 0 ? (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-[11px] text-frost-200/45">
                    Add related:
                  </span>
                  {combinedSuggestions.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => addInterestSuggestion(chip)}
                      className="rounded-full border border-candle-500/30 bg-candle-500/10 px-2.5 py-1 text-[11px] text-candle-400/95 transition-all hover:border-candle-400 hover:bg-candle-500/20"
                    >
                      + {chip}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-frost-200/35">
                  {loadingSuggestions
                    ? "Thinking of related gift angles..."
                    : "Keep typing or add a comma for more suggestions."}
                </p>
              )}
            </div>
          </div>

          {/* 03: Interactive Budget Slider */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label
                htmlFor="budget"
                className="text-[11px] font-medium uppercase tracking-[0.22em] text-candle-400/85"
              >
                03 · Budget Ceiling *
              </label>
              <input
                id="budget"
                type="text"
                maxLength={60}
                value={values.budget}
                onChange={(e) => {
                  update("budget", e.target.value);
                  setSliderValue(extractNumericBudget(e.target.value));
                }}
                aria-label="Budget ceiling"
                className="w-28 rounded-md border border-candle-500/35 bg-midnight-900/75 px-2.5 py-1 text-right font-display text-base tabular-nums text-candle-400 outline-none focus:border-candle-400"
              />
            </div>

            <div className="relative pt-1">
              <input
                type="range"
                min={15}
                max={250}
                step={5}
                value={sliderValue}
                onChange={(e) => handleSliderChange(Number(e.target.value))}
                aria-label="Budget slider"
                className="atelier-slider w-full cursor-pointer appearance-none bg-transparent"
                style={{
                  background: `linear-gradient(to right, #e8b65a 0%, #e8b65a ${budgetPct}%, rgba(247,245,239,0.12) ${budgetPct}%, rgba(247,245,239,0.12) 100%)`,
                  height: "4px",
                  borderRadius: "999px",
                }}
              />
              <div className="mt-2.5 flex justify-between">
                {BUDGET_STOPS.map((stop) => (
                  <button
                    key={stop}
                    type="button"
                    onClick={() => handleSliderChange(stop)}
                    className={`text-[11px] tabular-nums transition-colors ${
                      sliderValue === stop
                        ? "font-semibold text-candle-400"
                        : "text-frost-200/40 hover:text-frost-200/75"
                    }`}
                  >
                    ${stop}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Slider-Based Priority Balancing & Dispatch */}
        <aside
          data-atelier-reveal
          className="paper-texture relative flex flex-col justify-between overflow-hidden rounded-2xl border border-candle-500/25 bg-[#120d0a]/95 p-6 shadow-[0_24px_65px_rgba(0,0,0,0.55)] lg:col-span-5"
          style={{
            backgroundImage:
              "linear-gradient(175deg, rgba(232,182,90,0.08), transparent 45%)",
          }}
        >
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-candle-500/70 to-transparent" />

          <div className="space-y-5">
            <div className="flex items-baseline justify-between border-b border-candle-500/15 pb-3.5">
              <div>
                <p className="text-[10px] uppercase tracking-[0.24em] text-candle-400/75">
                  Live Brief
                </p>
                <h2 className="mt-0.5 font-display text-xl italic text-frost-100">
                  {values.relationship.trim()
                    ? `For ${values.relationship.trim()}`
                    : "Your Recipient"}
                </h2>
              </div>
              <span className="font-display text-xl tabular-nums text-candle-400">
                {values.budget || "$40"}
              </span>
            </div>

            {/* Balance Priorities using Budget-style sliders */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-candle-400/85">
                  Balance Priorities
                </span>
                <button
                  type="button"
                  onClick={() =>
                    update("weights", {
                      utility: 34,
                      thoughtfulness: 33,
                      delight: 33,
                    })
                  }
                  className="text-[11px] text-frost-200/45 transition-colors hover:text-candle-400"
                >
                  Reset
                </button>
              </div>

              <div className="space-y-5 rounded-xl border border-candle-500/15 bg-midnight-900/55 p-4">
                {PRIORITY_AXES.map((axis) => {
                  const pct = values.weights[axis.key];
                  return (
                    <div key={axis.key} className="space-y-2">
                      <div className="flex items-baseline justify-between">
                        <div className="flex items-center gap-2">
                          <span className={`h-2 w-2 rounded-full ${axis.dotClass}`} />
                          <span className="text-xs font-medium text-frost-100">
                            {axis.label}
                          </span>
                          <span className="text-[11px] text-frost-200/40">
                            · {axis.hint}
                          </span>
                        </div>
                        <span
                          className={`font-display text-sm font-semibold tabular-nums ${axis.textClass}`}
                        >
                          {pct}%
                        </span>
                      </div>

                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={1}
                        value={pct}
                        onChange={(e) =>
                          update(
                            "weights",
                            rebalanceWeights(
                              values.weights,
                              axis.key,
                              Number(e.target.value)
                            )
                          )
                        }
                        aria-label={`${axis.label} priority percentage`}
                        className="atelier-slider w-full cursor-pointer appearance-none bg-transparent"
                        style={{
                          background: `linear-gradient(to right, ${axis.fillHex} 0%, ${axis.fillHex} ${pct}%, rgba(247,245,239,0.12) ${pct}%, rgba(247,245,239,0.12) 100%)`,
                          height: "4px",
                          borderRadius: "999px",
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {validationError && (
              <p role="alert" className="text-center text-xs text-elf-sentimental">
                {validationError}
              </p>
            )}

            <button
              ref={sealRef}
              type="submit"
              disabled={isLoading || dispatching}
              className="group relative flex w-full items-center justify-between rounded-xl border border-candle-400/50 bg-gradient-to-r from-candle-600 via-candle-500 to-candle-400 px-5 py-3.5 text-midnight-900 shadow-[0_10px_30px_rgba(232,182,90,0.28)] transition-all hover:brightness-105 active:scale-[0.99] disabled:opacity-60"
            >
              <div className="text-left">
                <span className="block text-sm font-bold tracking-tight">
                  {dispatching || isLoading
                    ? "Curating & Ranking..."
                    : "Curate & Rank 5 Gifts"}
                </span>
                <span className="block text-[11px] font-medium text-midnight-900/75">
                  Weighted by your priority sliders
                </span>
              </div>

              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-midnight-900/25 bg-[#7a2323] text-[10px] font-bold tracking-wider text-candle-400 shadow-inner transition-transform group-hover:rotate-12">
                N.P.
              </span>
            </button>
          </div>
        </aside>
      </form>

      <style jsx>{`
        .atelier-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 18px;
          height: 18px;
          border-radius: 9999px;
          background: #f3cd84;
          border: 2px solid #070b14;
          box-shadow: 0 0 12px rgba(232, 182, 90, 0.7);
          cursor: pointer;
          transition: transform 0.15s ease;
        }
        .atelier-slider::-webkit-slider-thumb:hover {
          transform: scale(1.18);
        }
        .atelier-slider::-moz-range-thumb {
          width: 18px;
          height: 18px;
          border-radius: 9999px;
          background: #f3cd84;
          border: 2px solid #070b14;
          box-shadow: 0 0 12px rgba(232, 182, 90, 0.7);
          cursor: pointer;
        }
      `}</style>
    </div>
  );
}
