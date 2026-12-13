"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

// Deterministic particles so SSR and client hydration always match cleanly.
const STARS = Array.from({ length: 34 }, (_, i) => ({
  left: ((i * 41 + 9) % 96) + 2,
  top: ((i * 23 + 5) % 52) + 3,
  size: i % 5 === 0 ? 2.5 : i % 2 === 0 ? 1.8 : 1.2,
  delay: (i % 6) * 0.35,
}));

const STREAKS = Array.from({ length: 18 }, (_, i) => ({
  left: ((i * 53 + 17) % 100),
  top: ((i * 29 + 7) % 88),
  width: 24 + (i % 4) * 18,
  delay: (i % 5) * 0.25,
  duration: 0.75 + (i % 4) * 0.2,
}));

const REINDEER_OFFSETS = [
  { x: 0, y: 8, isRudolph: true },
  { x: 96, y: -12, isRudolph: false },
  { x: 188, y: 6, isRudolph: false },
];

export default function IntroScene({ onComplete }) {
  const containerRef = useRef(null);
  const sleighStageRef = useRef(null);
  const moonRef = useRef(null);
  const ridgeFarRef = useRef(null);
  const ridgeNearRef = useRef(null);
  const captionRef = useRef(null);
  const scarfRef = useRef(null);
  const breathRefs = useRef([]);
  const frontLegRefs = useRef([]);
  const backLegRefs = useRef([]);
  const finishedRef = useRef(false);

  function finishIntro() {
    if (finishedRef.current) return;
    finishedRef.current = true;
    gsap.to(containerRef.current, {
      opacity: 0,
      duration: 0.65,
      ease: "power2.inOut",
      onComplete,
    });
  }

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Continuous reindeer gallop cycle & scarf flutter during the flight
      frontLegRefs.current.forEach((el, i) => {
        if (!el) return;
        gsap.to(el, {
          rotate: 28,
          transformOrigin: "8px 4px",
          duration: 0.28,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
          delay: i * 0.08,
        });
      });

      backLegRefs.current.forEach((el, i) => {
        if (!el) return;
        gsap.to(el, {
          rotate: -26,
          transformOrigin: "6px 4px",
          duration: 0.28,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
          delay: i * 0.08 + 0.12,
        });
      });

      if (scarfRef.current) {
        gsap.to(scarfRef.current, {
          skewY: 7,
          scaleX: 1.06,
          transformOrigin: "left center",
          duration: 0.34,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        });
      }

      breathRefs.current.forEach((el, i) => {
        if (!el) return;
        gsap.fromTo(
          el,
          { opacity: 0.65, scale: 0.5, x: 0, y: 0 },
          {
            opacity: 0,
            scale: 1.6,
            x: 26,
            y: -8,
            duration: 0.75,
            repeat: -1,
            delay: i * 0.22,
            ease: "power1.out",
          }
        );
      });

      // Master 3-act cinematic camera & sleigh choreography
      const tl = gsap.timeline({ onComplete: finishIntro });

      // Act I: Emerge tiny from far back on the moonlit horizon, arcing forward
      tl.set(sleighStageRef.current, {
        x: "-24vw",
        y: "-10vh",
        scale: 0.13,
        rotate: 4,
        opacity: 0.25,
      })
        .set(captionRef.current, { opacity: 0, y: 12 })
        .to(sleighStageRef.current, {
          x: "-6vw",
          y: "-3vh",
          scale: 0.34,
          rotate: -3,
          opacity: 0.85,
          duration: 1.55,
          ease: "power2.inOut",
        })
        // Act II: Sweep into heroic close-up shot of reindeer, sleigh & Santa
        .to(sleighStageRef.current, {
          x: "0vw",
          y: "1vh",
          scale: 1.0,
          rotate: -2,
          opacity: 1,
          duration: 1.15,
          ease: "expo.out",
        })
        .to(
          moonRef.current,
          { scale: 1.16, y: -14, duration: 2.6, ease: "power1.out" },
          0.4
        )
        .to(
          ridgeFarRef.current,
          { x: -34, duration: 4.8, ease: "none" },
          0
        )
        .to(
          ridgeNearRef.current,
          { x: -72, duration: 4.8, ease: "none" },
          0
        )
        // Subtle float & hover during the close-up hero hold
        .to(
          captionRef.current,
          { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" },
          2.1
        )
        .to(sleighStageRef.current, {
          x: "3vw",
          y: "-2vh",
          scale: 1.12,
          rotate: -4,
          duration: 1.55,
          ease: "sine.inOut",
        })
        // Act III: Accelerate past camera out right, revealing the Atelier
        .to(
          captionRef.current,
          { opacity: 0, y: -8, duration: 0.35, ease: "power2.in" },
          4.1
        )
        .to(sleighStageRef.current, {
          x: "118vw",
          y: "-16vh",
          scale: 1.32,
          rotate: -8,
          opacity: 0.9,
          duration: 0.95,
          ease: "power3.in",
        });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-gradient-to-b from-[#04070e] via-[#091020] to-[#0f1a2f]"
    >
      {/* Subtle northern aurora ribbon */}
      <div
        className="pointer-events-none absolute -top-20 left-1/4 h-72 w-[70vw] -rotate-6 rounded-full opacity-25 blur-3xl"
        style={{
          background:
            "linear-gradient(90deg, rgba(95,174,115,0.28), rgba(232,182,90,0.16), rgba(176,132,224,0.25))",
        }}
      />

      {/* Starfield */}
      {STARS.map((star, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-frost-100"
          style={{
            left: `${star.left}%`,
            top: `${star.top}%`,
            width: star.size,
            height: star.size,
            animation: `intro-twinkle 2.2s ease-in-out ${star.delay}s infinite alternate`,
          }}
        />
      ))}

      {/* Moon */}
      <div
        ref={moonRef}
        className="absolute left-1/2 top-10 h-36 w-36 -translate-x-1/2 rounded-full bg-gradient-to-br from-[#fffdf7] to-[#e8e2d0] sm:h-52 sm:w-52"
        style={{ boxShadow: "0 0 120px 36px rgba(247,245,239,0.22)" }}
      />

      {/* Far alpine ridge */}
      <svg
        ref={ridgeFarRef}
        className="absolute bottom-0 left-0 h-44 w-[112%] sm:h-60"
        viewBox="0 0 800 180"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <polygon
          points="0,180 0,115 110,42 220,102 330,28 455,95 580,34 690,92 800,48 800,180"
          fill="#0b1324"
        />
        <polygon
          points="110,42 135,72 115,78 96,65"
          fill="#f7f5ef"
          opacity="0.14"
        />
        <polygon
          points="330,28 362,65 335,74 312,56"
          fill="#f7f5ef"
          opacity="0.16"
        />
        <polygon
          points="580,34 610,68 585,75 562,58"
          fill="#f7f5ef"
          opacity="0.14"
        />
      </svg>

      {/* Near forested ridge */}
      <svg
        ref={ridgeNearRef}
        className="absolute bottom-0 left-0 h-28 w-[116%] sm:h-40"
        viewBox="0 0 800 140"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <polygon
          points="0,140 0,96 140,56 280,104 420,46 570,98 700,52 800,88 800,140"
          fill="#060b14"
        />
        {[55, 88, 128, 250, 275, 405, 434, 550, 682, 714].map((x) => (
          <polygon
            key={x}
            points={`${x},140 ${x + 10},86 ${x + 20},140`}
            fill="#04070e"
          />
        ))}
      </svg>

      {/* Motion snow streaks for speed sensation */}
      {STREAKS.map((s, i) => (
        <span
          key={i}
          className="pointer-events-none absolute h-px rounded-full bg-gradient-to-r from-transparent via-frost-100/45 to-transparent"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.width,
            animation: `streak-fly ${s.duration}s linear ${s.delay}s infinite`,
          }}
        />
      ))}

      {/* Hero Sleigh, Reindeer & Santa Close-Up Composition */}
      <div
        ref={sleighStageRef}
        className="relative z-10 w-[92vw] max-w-[740px] select-none"
      >
        <svg
          viewBox="0 0 740 245"
          className="h-auto w-full overflow-visible drop-shadow-[0_24px_45px_rgba(0,0,0,0.65)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="sleighLacquer" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#9d292f" />
              <stop offset="55%" stopColor="#69161b" />
              <stop offset="100%" stopColor="#3c0b10" />
            </linearGradient>
            <linearGradient id="goldTrim" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#c9933a" />
              <stop offset="50%" stopColor="#f8df9d" />
              <stop offset="100%" stopColor="#d8a247" />
            </linearGradient>
            <linearGradient id="deerCoat" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#9c6a43" />
              <stop offset="100%" stopColor="#5e3a21" />
            </linearGradient>
            <radialGradient id="rudolphGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ff5e5e" stopOpacity="1" />
              <stop offset="45%" stopColor="#e83b3b" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#e83b3b" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="stardustTrail" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#e8b65a" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#e8b65a" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Golden stardust wake behind the sleigh */}
          <path
            d="M590 176 Q675 184 760 168"
            fill="none"
            stroke="url(#stardustTrail)"
            strokeWidth="4"
            strokeDasharray="6 8"
          />
          <path
            d="M605 154 Q680 160 748 144"
            fill="none"
            stroke="url(#stardustTrail)"
            strokeWidth="2"
            strokeDasharray="3 9"
          />

          {/* Reins connecting reindeer collars to Santa */}
          <path
            d="M64 114 Q230 128 455 112"
            fill="none"
            stroke="#e8b65a"
            strokeWidth="1.6"
            opacity="0.82"
          />
          <path
            d="M162 96 Q295 112 455 112"
            fill="none"
            stroke="#e8b65a"
            strokeWidth="1.4"
            opacity="0.72"
          />
          <path
            d="M254 112 Q350 124 455 112"
            fill="none"
            stroke="#e8b65a"
            strokeWidth="1.4"
            opacity="0.72"
          />

          {/* Three Close-Up Reindeer */}
          {REINDEER_OFFSETS.map((deer, idx) => (
            <g key={idx} transform={`translate(${deer.x}, ${deer.y})`}>
              {/* Cold breath mist */}
              <circle
                ref={(el) => {
                  breathRefs.current[idx] = el;
                }}
                cx="14"
                cy="92"
                r="5"
                fill="#f7f5ef"
                opacity="0.45"
              />

              {/* Back animated legs */}
              <g
                ref={(el) => {
                  backLegRefs.current[idx] = el;
                }}
                transform="translate(92, 128)"
              >
                <path
                  d="M4 0 L18 22 L28 32"
                  fill="none"
                  stroke="#5e3a21"
                  strokeWidth="6.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="29" cy="33" r="3" fill="#2c1c12" />
              </g>

              {/* Front animated legs */}
              <g
                ref={(el) => {
                  frontLegRefs.current[idx] = el;
                }}
                transform="translate(46, 128)"
              >
                <path
                  d="M8 0 L-6 20 L-16 28"
                  fill="none"
                  stroke="#7b4f2f"
                  strokeWidth="6.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="-17" cy="29" r="3" fill="#2c1c12" />
              </g>

              {/* Body & chest */}
              <ellipse cx="72" cy="118" rx="34" ry="15" fill="url(#deerCoat)" />
              <path d="M98 110 Q112 104 110 116 Q104 120 98 116 Z" fill="#d9c6b0" />

              {/* Neck & Head */}
              <path
                d="M46 114 Q36 92 26 84 L12 87 Q10 95 22 98 L40 122 Z"
                fill="url(#deerCoat)"
              />
              {/* Ear */}
              <ellipse cx="34" cy="80" rx="6" ry="3" transform="rotate(24 34 80)" fill="#7b4f2f" />
              {/* Eye */}
              <circle cx="24" cy="85" r="2.1" fill="#0d1321" />
              <circle cx="23.4" cy="84.3" r="0.7" fill="#ffffff" />

              {/* Branching antlers */}
              <path
                d="M32 78 Q34 56 44 44 M35 66 L26 56 M39 56 L49 52"
                fill="none"
                stroke="#d6be9c"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d="M36 77 Q44 58 55 50 M44 64 L54 62"
                fill="none"
                stroke="#b79a74"
                strokeWidth="2"
                strokeLinecap="round"
              />

              {/* Red leather harness & gold bell */}
              <path
                d="M52 104 L62 128"
                stroke="#9d292f"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <circle cx="54" cy="119" r="3.4" fill="#f3cd84" />

              {/* Rudolph's glowing nose */}
              {deer.isRudolph ? (
                <>
                  <circle cx="11" cy="89" r="14" fill="url(#rudolphGlow)" />
                  <circle cx="11" cy="89" r="3.8" fill="#ff4d4d" />
                </>
              ) : (
                <circle cx="12" cy="89" r="2.6" fill="#2c1c12" />
              )}
            </g>
          ))}

          {/* Ornate Sleigh & Santa Close-Up */}
          <g transform="translate(360, 20)">
            {/* Piled wrapped gifts inside rear of sleigh */}
            <rect x="155" y="72" width="38" height="34" rx="4" fill="#245c44" stroke="#e8b65a" strokeWidth="1.4" />
            <rect x="171" y="72" width="6" height="34" fill="#e8b65a" />
            <rect x="186" y="60" width="34" height="44" rx="4" fill="#3a295e" stroke="#f3cd84" strokeWidth="1.4" />
            <rect x="200" y="60" width="6" height="44" fill="#f3cd84" />
            <rect x="134" y="84" width="28" height="24" rx="3" fill="#c9933a" />

            {/* Santa Claus Close-Up */}
            <g>
              {/* Trailing scarf */}
              <path
                ref={scarfRef}
                d="M126 78 Q160 72 192 84 Q172 92 140 90 Z"
                fill="#c2363c"
              />
              {/* Coat torso */}
              <path
                d="M94 82 Q122 68 148 92 L152 126 L88 126 Z"
                fill="#a6262c"
              />
              {/* Fur collar & cuffs */}
              <rect x="92" y="78" width="44" height="10" rx="5" fill="#f7f5ef" />
              {/* Arm holding reins */}
              <path
                d="M114 90 L92 94"
                stroke="#a6262c"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <circle cx="91" cy="94" r="6" fill="#261812" />
              {/* Face */}
              <circle cx="114" cy="62" r="15" fill="#f5d0b5" />
              {/* Rosy cheek & nose */}
              <circle cx="103" cy="64" r="2.8" fill="#e58686" />
              <circle cx="112" cy="66" r="3.2" fill="#e58686" opacity="0.45" />
              {/* Spectacles */}
              <circle cx="108" cy="59" r="3.5" fill="none" stroke="#e8b65a" strokeWidth="1.3" />
              <circle cx="107.5" cy="59" r="1.2" fill="#182540" />
              {/* Beard & mustache */}
              <path
                d="M98 66 Q114 94 134 74 Q128 60 112 66 Q104 68 98 66 Z"
                fill="#f7f5ef"
              />
              {/* Santa hat & pom-pom */}
              <path
                d="M98 52 Q116 24 146 40 Q132 54 128 54 Z"
                fill="#a6262c"
              />
              <rect x="97" y="48" width="34" height="8" rx="4" fill="#f7f5ef" />
              <circle cx="147" cy="41" r="5" fill="#f7f5ef" />
            </g>

            {/* Curved gold sleigh runners */}
            <path
              d="M36 164 Q155 174 264 160 Q288 156 292 138 Q293 128 282 128"
              fill="none"
              stroke="url(#goldTrim)"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M36 164 Q20 162 18 148 Q16 136 28 134"
              fill="none"
              stroke="url(#goldTrim)"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <line x1="78" y1="142" x2="72" y2="166" stroke="#d8a247" strokeWidth="3.5" />
            <line x1="158" y1="146" x2="158" y2="167" stroke="#d8a247" strokeWidth="3.5" />
            <line x1="232" y1="142" x2="238" y2="163" stroke="#d8a247" strokeWidth="3.5" />

            {/* Lacquered sleigh body */}
            <path
              d="M32 102 Q58 96 76 116 Q118 124 166 106 Q208 88 256 96 Q272 114 252 142 Q178 156 64 146 Q34 136 32 102 Z"
              fill="url(#sleighLacquer)"
              stroke="url(#goldTrim)"
              strokeWidth="2.8"
            />
            {/* Filigree gold scroll accent */}
            <path
              d="M66 126 Q135 138 232 118"
              fill="none"
              stroke="url(#goldTrim)"
              strokeWidth="2"
              opacity="0.85"
            />
          </g>
        </svg>
      </div>

      {/* Editorial close-up title */}
      <div
        ref={captionRef}
        className="pointer-events-none absolute bottom-12 left-0 right-0 flex flex-col items-center gap-1 text-center"
      >
        <p className="text-[11px] uppercase tracking-[0.34em] text-candle-400/85">
          North Pole Atelier
        </p>
        <p className="font-display text-xl italic text-frost-100/95 sm:text-2xl">
          Curating tonight&apos;s bespoke gift dispatch
        </p>
      </div>

      <button
        type="button"
        onClick={finishIntro}
        className="absolute bottom-6 right-6 rounded-full border border-frost-200/20 bg-midnight-900/65 px-4 py-1.5 text-[11px] uppercase tracking-[0.18em] text-frost-200/75 backdrop-blur-md transition-colors hover:border-candle-500/60 hover:text-candle-400"
      >
        Skip →
      </button>

      <style jsx>{`
        @keyframes intro-twinkle {
          from {
            opacity: 0.25;
            transform: scale(0.9);
          }
          to {
            opacity: 0.95;
            transform: scale(1.2);
          }
        }
        @keyframes streak-fly {
          from {
            transform: translateX(-80px);
            opacity: 0;
          }
          30% {
            opacity: 0.55;
          }
          to {
            transform: translateX(180px);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
