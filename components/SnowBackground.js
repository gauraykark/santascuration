"use client";

import { useEffect, useRef } from "react";

// Three depth layers: far (small, slow, dim), mid, near (large, fast, bright).
// No per-frame blur filter here — that was the expensive part. Depth is faked
// with size + opacity only, which is nearly free to draw.
const LAYERS = [
  { count: 22, speed: 0.4, size: [1, 1.8], opacity: 0.35 },
  { count: 16, speed: 0.8, size: [1.8, 2.8], opacity: 0.55 },
  { count: 10, speed: 1.3, size: [2.8, 4], opacity: 0.8 },
];

export default function SnowBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let frameId;

    const flakes = LAYERS.flatMap((layer) =>
      Array.from({ length: layer.count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: layer.size[0] + Math.random() * (layer.size[1] - layer.size[0]),
        speed: layer.speed * (0.7 + Math.random() * 0.6),
        drift: Math.random() * 0.6 - 0.3,
        opacity: layer.opacity,
      }))
    );

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }
    window.addEventListener("resize", resize);

    function draw() {
      ctx.clearRect(0, 0, width, height);
      for (const flake of flakes) {
        ctx.beginPath();
        ctx.fillStyle = `rgba(247, 245, 239, ${flake.opacity})`;
        ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
        ctx.fill();

        flake.y += flake.speed;
        flake.x += flake.drift;
        if (flake.y > height + 10) {
          flake.y = -10;
          flake.x = Math.random() * width;
        }
      }
      frameId = requestAnimationFrame(draw);
    }
    draw();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-10"
      aria-hidden="true"
    />
  );
}
