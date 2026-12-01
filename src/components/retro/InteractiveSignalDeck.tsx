"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX, Zap } from "lucide-react";

type SynthWave = "pulse" | "sine" | "square" | "chirp";

const WAVE_MODES: {
  id: SynthWave;
  label: string;
  traceColor: string;
  activeClass: string;
}[] = [
  {
    id: "pulse",
    label: "EC-HO PULSE",
    traceColor: "#E66A2C",
    activeClass: "bg-red text-warm-white shadow-[2px_2px_0_#E5A93C]",
  },
  {
    id: "sine",
    label: "SINE 1X",
    traceColor: "#33B8AC",
    activeClass: "bg-teal text-warm-white shadow-[2px_2px_0_#2A1B18]",
  },
  {
    id: "square",
    label: "CLK SQR",
    traceColor: "#6B95EB",
    activeClass: "bg-cobalt text-warm-white shadow-[2px_2px_0_#2A1B18]",
  },
  {
    id: "chirp",
    label: "FM CHIRP",
    traceColor: "#E5A93C",
    activeClass: "bg-mustard text-ink shadow-[2px_2px_0_#2A1B18]",
  },
];

export function InteractiveSignalDeck() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  const [mode, setMode] = useState<SynthWave>("pulse");
  const [freq, setFreq] = useState<number>(260);
  const [drive, setDrive] = useState<number>(35);
  const [audioOn, setAudioOn] = useState<boolean>(false);

  const stateRef = useRef({ mode, freq, drive });
  useEffect(() => {
    stateRef.current = { mode, freq, drive };
    if (audioCtxRef.current && oscRef.current && gainRef.current) {
      const ctx = audioCtxRef.current;
      oscRef.current.frequency.setTargetAtTime(freq, ctx.currentTime, 0.03);
      oscRef.current.type =
        mode === "square" ? "square" : mode === "pulse" ? "sawtooth" : "sine";
    }
  }, [mode, freq, drive]);

  useEffect(() => {
    return () => {
      try {
        oscRef.current?.stop();
        void audioCtxRef.current?.close();
      } catch {
        // ignore cleanup errors
      }
    };
  }, []);

  const toggleAudio = async () => {
    if (audioOn) {
      try {
        oscRef.current?.stop();
        oscRef.current?.disconnect();
        gainRef.current?.disconnect();
      } catch {
        // ignore
      }
      oscRef.current = null;
      gainRef.current = null;
      setAudioOn(false);
      return;
    }

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = audioCtxRef.current ?? new AudioCtx();
      audioCtxRef.current = ctx;
      if (ctx.state === "suspended") {
        await ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = mode === "square" ? "square" : mode === "pulse" ? "sawtooth" : "sine";
      osc.frequency.value = freq;
      gain.gain.value = 0.035;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      oscRef.current = osc;
      gainRef.current = gain;
      setAudioOn(true);
    } catch {
      setAudioOn(false);
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let phase = 0;

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      const { mode: m, freq: f, drive: d } = stateRef.current;
      const activeWave = WAVE_MODES.find((item) => item.id === m) ?? WAVE_MODES[0];

      ctx.fillStyle = "rgba(25, 16, 14, 0.32)";
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = "rgba(217, 191, 174, 0.14)";
      ctx.lineWidth = 1;
      for (let gx = 0; gx <= w; gx += w / 8) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 0; gy <= h; gy += h / 4) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      const cycles = 1.5 + (f - 110) / 140;
      const amp = h * 0.34 * (0.65 + (d / 100) * 0.35);

      ctx.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const u = x / w;
        const theta = u * Math.PI * 2 * cycles - phase;
        let sample = 0;

        if (m === "sine") {
          sample = Math.sin(theta) + (d / 280) * Math.sin(theta * 3);
        } else if (m === "square") {
          sample = Math.sin(theta) >= 0 ? 0.85 : -0.85;
          sample += Math.sin(theta * 7) * (d / 450);
        } else if (m === "chirp") {
          const chirpPhase = u * u * Math.PI * 10 - phase * 1.4;
          sample = Math.sin(chirpPhase) * (0.7 + 0.3 * Math.sin(u * Math.PI));
        } else {
          const spikePos = (((phase * 0.14) % 1) + 1) % 1;
          const env = Math.exp(-Math.pow((u - spikePos) * 7, 2));
          sample =
            Math.sin(theta * 1.4) * (0.28 + 0.78 * env) +
            (d / 320) * Math.cos(theta * 3);
        }

        const y = h / 2 - sample * amp;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      ctx.strokeStyle = activeWave.traceColor;
      ctx.lineWidth = 3;
      ctx.shadowColor = activeWave.traceColor;
      ctx.shadowBlur = 10;
      ctx.stroke();

      ctx.strokeStyle = "#FFF4E6";
      ctx.lineWidth = 1.2;
      ctx.shadowBlur = 0;
      ctx.stroke();

      if (!reduced) {
        phase += 0.065 + f / 4500;
        raf = requestAnimationFrame(render);
      }
    };

    ctx.fillStyle = "#19100E";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    render();

    return () => cancelAnimationFrame(raf);
  }, []);

  const barLevels = Array.from({ length: 12 }, (_, idx) => {
    const dist = Math.abs(idx - (freq - 110) / 70);
    const base = Math.max(15, 95 - dist * 18 + (drive * ((idx % 3) + 1)) / 9);
    return Math.min(100, Math.round(base));
  });

  const getBarColor = (idx: number) => {
    if (idx < 3) return "bg-teal";
    if (idx < 6) return "bg-cobalt";
    if (idx < 9) return "bg-mustard";
    return idx < 11 ? "bg-orange" : "bg-red";
  };

  return (
    <div className="border-2 border-ink bg-[#F2E2CF] shadow-[6px_6px_0_#2A1B18]">
      <div className="retro-spectrum-bar h-1.5 w-full border-b border-ink" aria-hidden="true" />
      <div className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink pb-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-6 w-6 items-center justify-center border border-ink bg-teal text-warm-white">
              <Zap className="h-3.5 w-3.5" />
            </span>
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-ink">
                ECE-RNC // LAB SYNTH OSCILLOSCOPE
              </p>
              <p className="font-mono text-[10px] text-muted">
                LIVE SIGNAL BENCH · CH-1 {freq} Hz · DRIVE {drive}%
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void toggleAudio()}
            className={`inline-flex items-center gap-1.5 border-2 border-ink px-3 py-1 font-mono text-[11px] font-bold uppercase transition ${
              audioOn
                ? "bg-red text-warm-white shadow-[2px_2px_0_#2A1B18]"
                : "bg-mustard text-ink hover:bg-orange"
            }`}
            title="Play or mute live oscillator audio"
          >
            {audioOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            {audioOn ? "Audio Live" : "Audition Tone"}
          </button>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-12">
          <div className="relative overflow-hidden border-2 border-ink bg-[#19100E] sm:col-span-9">
            <canvas
              ref={canvasRef}
              width={540}
              height={180}
              className="h-[155px] w-full sm:h-[175px]"
            />
            <div className="pointer-events-none absolute top-2 left-2.5 font-mono text-[10px] font-bold uppercase tracking-widest text-mustard">
              TRIGGER: AUTO · {mode.toUpperCase()}
            </div>
            <div className="pointer-events-none absolute right-2.5 bottom-2 font-mono text-[10px] text-paper-deep/75">
              VPP 3.30V · 2ms/DIV
            </div>
          </div>

          <div className="flex items-end justify-between gap-1 border-2 border-ink bg-[#19100E] p-2.5 sm:col-span-3">
            {barLevels.map((lvl, i) => (
              <div key={i} className="flex h-full flex-1 flex-col justify-end bg-ink/60">
                <div
                  className={`w-full transition-all duration-150 ${getBarColor(i)}`}
                  style={{ height: `${lvl}%` }}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-3 grid gap-3 border-t border-ink/30 pt-3 sm:grid-cols-12">
          <div className="flex flex-wrap gap-1.5 sm:col-span-6">
            {WAVE_MODES.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => setMode(w.id)}
                className={`border border-ink px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase transition ${
                  mode === w.id ? w.activeClass : "bg-warm-white text-ink hover:bg-paper"
                }`}
              >
                {w.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 sm:col-span-6">
            <label className="block font-mono text-[10px] font-bold uppercase text-ink">
              Freq: {freq} Hz
              <input
                type="range"
                min={110}
                max={880}
                value={freq}
                onChange={(e) => setFreq(Number(e.target.value))}
                className="mt-1 w-full accent-teal"
              />
            </label>
            <label className="block font-mono text-[10px] font-bold uppercase text-ink">
              Harmonics: {drive}%
              <input
                type="range"
                min={0}
                max={100}
                value={drive}
                onChange={(e) => setDrive(Number(e.target.value))}
                className="mt-1 w-full accent-cobalt"
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
