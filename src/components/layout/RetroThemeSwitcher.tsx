"use client";

import { useEffect, useState } from "react";
import { Palette } from "lucide-react";

type RetroThemeId = "teal-mustard" | "cobalt-amber" | "olive-berry" | "crimson-retro";

const THEMES: {
  id: RetroThemeId;
  label: string;
  swatchA: string;
  swatchB: string;
}[] = [
  { id: "teal-mustard", label: "Teal & Mustard", swatchA: "#1E6F68", swatchB: "#E5A93C" },
  { id: "cobalt-amber", label: "Cobalt & Amber", swatchA: "#2B4C8C", swatchB: "#E66A2C" },
  { id: "olive-berry", label: "Olive & Berry", swatchA: "#5C7338", swatchB: "#7A3558" },
  { id: "crimson-retro", label: "Classic Crimson", swatchA: "#B8322A", swatchB: "#E66A2C" },
];

const STORAGE_KEY = "ece-rnc-retro-theme";

export function RetroThemeSwitcher() {
  const [theme, setTheme] = useState<RetroThemeId>("teal-mustard");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) as RetroThemeId | null;
      if (saved && THEMES.some((t) => t.id === saved)) {
        const id = window.setTimeout(() => setTheme(saved), 0);
        return () => window.clearTimeout(id);
      }
    } catch {
      // ignore storage access issues
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-retro-theme", theme);
  }, [theme]);

  const selectTheme = (next: RetroThemeId) => {
    setTheme(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore
    }
  };

  return (
    <div className="flex items-center gap-1.5" role="group" aria-label="Website color theme switcher">
      <Palette className="hidden h-3.5 w-3.5 text-mustard sm:inline" />
      <span className="hidden font-mono text-[10px] uppercase text-paper-deep md:inline">
        Theme:
      </span>
      <div className="flex items-center gap-1">
        {THEMES.map((t) => {
          const active = theme === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => selectTheme(t.id)}
              title={`Switch theme: ${t.label}`}
              aria-label={`Switch theme to ${t.label}`}
              aria-pressed={active}
              className={`flex h-4 w-6 overflow-hidden border transition ${
                active
                  ? "scale-110 border-warm-white ring-1 ring-mustard"
                  : "border-paper/40 opacity-80 hover:opacity-100"
              }`}
            >
              <span className="h-full w-1/2" style={{ backgroundColor: t.swatchA }} />
              <span className="h-full w-1/2" style={{ backgroundColor: t.swatchB }} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
