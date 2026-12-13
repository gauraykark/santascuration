"use client";

// Lightweight Web Audio API sound effects — zero external files, safe no-op if muted or unsupported.
let audioCtx = null;

function getContext() {
  if (typeof window === "undefined") return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!audioCtx) audioCtx = new AudioCtx();
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq, delay, duration, type = "sine", peak = 0.06) {
  try {
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Ignore audio errors on restricted devices
  }
}

export function playSleighChime(enabled) {
  if (!enabled) return;
  playTone(659.25, 0, 0.28, "triangle", 0.05);
  playTone(880, 0.08, 0.35, "triangle", 0.045);
  playTone(1174.66, 0.16, 0.45, "sine", 0.04);
}

export function playUnwrapChord(enabled) {
  if (!enabled) return;
  playTone(523.25, 0, 0.4, "triangle", 0.06);
  playTone(659.25, 0.07, 0.45, "triangle", 0.055);
  playTone(783.99, 0.14, 0.5, "triangle", 0.05);
  playTone(1046.5, 0.22, 0.65, "sine", 0.05);
}

export function playTick(enabled) {
  if (!enabled) return;
  playTone(740, 0, 0.12, "sine", 0.03);
}
