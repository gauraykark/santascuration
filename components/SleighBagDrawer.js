"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";

export default function SleighBagDrawer({
  open,
  items,
  onClose,
  onRemove,
  onClear,
}) {
  const [copiedAll, setCopiedAll] = useState(false);

  async function handleCopyList() {
    if (!items.length) return;
    const text = items
      .map(
        (item) =>
          `- ${item.name} (${item.estimatedPrice})${
            item.forWho ? ` [for ${item.forWho}]` : ""
          } — ${item.whyItFits}`
      )
      .join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 1800);
    } catch {
      // Clipboard blocked
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          />

          <motion.aside
            key="drawer"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-sm flex-col border-l border-candle-500/20 bg-midnight-800 p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-frost-200/10 pb-4">
              <div>
                <h2 className="font-display text-xl text-frost-100">
                  Sleigh Bag
                </h2>
                <p className="text-xs text-frost-200/55">
                  {items.length === 0
                    ? "Save favorite gift ideas as you browse"
                    : `${items.length} saved ${items.length === 1 ? "gift" : "gifts"}`}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Sleigh Bag"
                className="rounded-full border border-frost-200/15 px-3 py-1 text-xs text-frost-200/75 hover:border-candle-500/60 hover:text-candle-400"
              >
                Close
              </button>
            </div>

            <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1">
              {items.length === 0 ? (
                <div className="flex h-48 flex-col items-center justify-center rounded-xl border border-dashed border-frost-200/15 px-6 text-center">
                  <p className="font-hand text-xl text-frost-200/65">
                    Your sleigh bag is empty
                  </p>
                  <p className="mt-1 text-xs text-frost-200/45">
                    Tap the heart on any unwrapped gift card to save it here.
                  </p>
                </div>
              ) : (
                items.map((item) => {
                  const query = encodeURIComponent(item.searchQuery || item.name);
                  return (
                    <div
                      key={`${item.name}::${item.forWho || ""}`}
                      className="rounded-xl border border-frost-200/10 bg-midnight-900/70 p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          {item.forWho && (
                            <span className="mb-1 inline-block rounded bg-candle-500/15 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-candle-400">
                              For {item.forWho}
                            </span>
                          )}
                          <h3 className="font-display text-base text-frost-100">
                            {item.name}
                          </h3>
                        </div>
                        <span className="text-xs font-semibold text-candle-400">
                          {item.estimatedPrice}
                        </span>
                      </div>

                      <p className="mt-1.5 text-xs leading-relaxed text-frost-200/65">
                        {item.whyItFits}
                      </p>

                      <div className="mt-3 flex items-center justify-between text-[11px]">
                        <a
                          href={`https://www.google.com/search?tbm=shop&q=${query}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-candle-400/90 hover:underline"
                        >
                          Shop online →
                        </a>
                        <button
                          type="button"
                          onClick={() => onRemove(item)}
                          className="text-frost-200/45 hover:text-elf-sentimental"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {items.length > 0 && (
              <div className="mt-4 flex gap-2 border-t border-frost-200/10 pt-4">
                <button
                  type="button"
                  onClick={handleCopyList}
                  className="flex-1 rounded-md bg-candle-500 py-2.5 text-xs font-semibold text-midnight-900 transition-colors hover:bg-candle-400"
                >
                  {copiedAll ? "Copied list!" : "Copy shopping list"}
                </button>
                <button
                  type="button"
                  onClick={onClear}
                  className="rounded-md border border-frost-200/15 px-3 py-2.5 text-xs text-frost-200/65 hover:border-elf-sentimental/60 hover:text-elf-sentimental"
                >
                  Clear
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
