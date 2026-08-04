import { useState, useEffect } from "react";
import { getSettings, saveSettings, type AppSettings } from "~/lib/settings";

const DEFAULTS = { theme: "dark", profileName: "You", profileAvatar: "🧑", language: "English" };

export function useTheme() {
  const [settings, setSettings] = useState<AppSettings | null>(null);

  useEffect(() => {
    const s = getSettings();
    setSettings(s);
  }, []);

  const updateSettings = (patch: Partial<AppSettings>) => {
    const current = settings ?? (getSettings() as AppSettings);
    const next = { ...current, ...patch } as AppSettings;
    saveSettings(next);
    setSettings(next);
  };

  const s = settings ?? (DEFAULTS as any as AppSettings);

  const isDark = s.theme !== "light";
  const colors = {
    bgPage:    s.theme === "amoled" ? "#000000" : s.theme === "light" ? "#f5f0ee" : "#0d0808",
    bgSidebar: s.theme === "amoled" ? "#050000" : s.theme === "light" ? "#fff0ee" : "#160a0a",
    bgCard:    s.theme === "amoled" ? "#0a0000" : s.theme === "light" ? "#fff7f4" : "rgba(255,255,255,0.04)",
    bgInput:   s.theme === "amoled" ? "#0d0000" : s.theme === "light" ? "#fff" : "rgba(255,255,255,0.05)",
    border:    s.theme === "light" ? "rgba(255,107,53,0.2)" : "rgba(255,107,53,0.12)",
    borderHover: "rgba(255,107,53,0.4)",
    text:      s.theme === "light" ? "#1a0805" : "#ffffff",
    textMuted: s.theme === "light" ? "rgba(0,0,0,0.45)" : "rgba(255,255,255,0.4)",
    textFaint: s.theme === "light" ? "rgba(0,0,0,0.25)" : "rgba(255,255,255,0.18)",
    accent:    "#ff6b35",
    accentGrad: "linear-gradient(135deg, #ff6b35, #e63946)",
    accentShadow: "0 4px 16px rgba(255,107,53,0.35)",
    headerBg:  s.theme === "amoled" ? "rgba(0,0,0,0.95)" : s.theme === "light" ? "rgba(255,248,245,0.95)" : "rgba(13,8,8,0.9)",
  };

  return { settings: s, colors, isDark, updateSettings };
}
