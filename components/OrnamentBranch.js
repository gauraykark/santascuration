"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

const ORNAMENTS = [
  { color: "#d98a8a", size: 26, stringLen: 26, delay: 0, stripe: "#f7f5ef" },
  { color: "#e8b65a", size: 32, stringLen: 34, delay: 0.3, stripe: "#fff3d1" },
  { color: "#5fae73", size: 25, stringLen: 24, delay: 0.6, stripe: "#d6f2dd" },
];

export default function OrnamentBranch() {
  const containerRef = useRef(null);

  useEffect(() => {
    const ornaments = containerRef.current.querySelectorAll("[data-ornament]");
    const tweens = Array.from(ornaments).map((el, i) =>
      gsap.to(el, {
        rotate: i % 2 === 0 ? 5.5 : -5.5,
        transformOrigin: "top center",
        duration: 2.5 + i * 0.3,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        delay: ORNAMENTS[i].delay,
      })
    );
    return () => tweens.forEach((t) => t.kill());
  }, []);

  return (
    <div ref={containerRef} className="mx-auto flex max-w-xs flex-col items-center pb-1">
      {/* Pine branch silhouette */}
      <svg
        width="260"
        height="26"
        viewBox="0 0 260 26"
        className="overflow-visible opacity-85"
        aria-hidden="true"
      >
        <path
          d="M14 14 Q130 6 246 14"
          fill="none"
          stroke="#463325"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {[24, 46, 68, 92, 118, 144, 168, 194, 218, 238].map((x, idx) => (
          <g key={x} stroke="#2e6145" strokeWidth="1.6" strokeLinecap="round">
            <line x1={x} y1={11} x2={x - 6} y2={idx % 2 === 0 ? 3 : 19} />
            <line x1={x} y1={11} x2={x + 6} y2={idx % 2 === 0 ? 19 : 3} />
          </g>
        ))}
      </svg>

      {/* Hanging ornaments */}
      <div className="-mt-3 flex justify-center gap-12 sm:gap-16">
        {ORNAMENTS.map((o, i) => (
          <div key={i} data-ornament className="flex flex-col items-center">
            <div
              className="w-px bg-candle-400/35"
              style={{ height: o.stringLen }}
            />
            {/* Gold cap */}
            <div className="h-1.5 w-2.5 rounded-t-sm bg-candle-500/80" />
            {/* Ornament globe */}
            <div
              className="relative overflow-hidden rounded-full shadow-lg"
              style={{
                width: o.size,
                height: o.size,
                background: `radial-gradient(circle at 32% 28%, #ffffffaa 0%, ${o.color}ee 32%, ${o.color}88 100%)`,
                boxShadow: `0 6px 16px -4px ${o.color}55`,
              }}
            >
              <span
                className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 opacity-40"
                style={{ backgroundColor: o.stripe }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
