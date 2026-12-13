"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

const COLORS = ["#e8b65a", "#d98a8a", "#5fae73", "#b084e0"];

export default function FairyLights({ count = 15 }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const bulbs = containerRef.current.querySelectorAll("[data-bulb]");
    const tweens = Array.from(bulbs).map((bulb, i) =>
      gsap.to(bulb, {
        opacity: 0.35,
        scale: 0.9,
        duration: 1.1 + ((i * 7) % 10) / 10,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        delay: i * 0.14,
      })
    );
    return () => tweens.forEach((t) => t.kill());
  }, []);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute left-0 right-0 top-0 z-20 overflow-hidden"
      aria-hidden="true"
    >
      {/* Draped wire */}
      <svg
        viewBox="0 0 1200 44"
        preserveAspectRatio="none"
        className="h-9 w-full opacity-55"
      >
        <path
          d="M0,4 Q150,30 300,6 Q450,30 600,6 Q750,30 900,6 Q1050,30 1200,4"
          fill="none"
          stroke="#2c3c5c"
          strokeWidth="1.5"
        />
      </svg>

      {/* Hanging bulbs */}
      <div className="mx-auto -mt-7 flex max-w-5xl justify-between px-6 sm:px-12">
        {Array.from({ length: count }).map((_, i) => {
          const color = COLORS[i % COLORS.length];
          const sagOffset = i % 2 === 1 ? "translate-y-2.5" : "translate-y-0.5";
          return (
            <div key={i} className={`flex flex-col items-center ${sagOffset}`}>
              <span className="h-1.5 w-1.5 rounded-t-sm bg-frost-200/30" />
              <span
                data-bulb
                className="h-2.5 w-2 rounded-full"
                style={{
                  background: color,
                  boxShadow: `0 0 10px 2px ${color}aa`,
                }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
