import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router";
import {
  getSettings,
  saveSettings,
  PROVIDER_PRESETS,
  LANGUAGES,
  THEME_OPTIONS,
  AVATAR_OPTIONS,
  type AppSettings,
  type ProviderConfig,
} from "~/lib/settings";
import { useTheme } from "~/lib/theme";
import { nanoid } from "nanoid";

export function meta() {
  return [{ title: "Settings — NexaChat AI" }];
}

type Section = "profile" | "personalization" | "ai-behavior" | "providers" | "image-gen" | "appearance" | "stats" | "account";

const SECTIONS: { id: Section; label: string; icon: string }[] = [
  { id: "profile", label: "Profile", icon: "👤" },
  { id: "personalization", label: "Personalization", icon: "✨" },
  { id: "ai-behavior", label: "AI Behavior & Style", icon: "🧠" },
  { id: "providers", label: "AI Provider & Model", icon: "🔌" },
  { id: "image-gen", label: "Image Generation", icon: "🎨" },
  { id: "appearance", label: "Appearance", icon: "🎭" },
  { id: "stats", label: "Stats", icon: "📊" },
  { id: "account", label: "Account", icon: "⚙️" },
];

const AI_STYLES = [
  { value: "balanced", label: "Balanced", desc: "Clear & helpful" },
  { value: "concise", label: "Concise", desc: "Short & direct" },
  { value: "detailed", label: "Detailed", desc: "Thorough & complete" },
  { value: "creative", label: "Creative", desc: "Original & imaginative" },
] as const;

const AI_CHARACTERISTICS = ["Friendly", "Professional", "Humorous", "Empathetic", "Analytical", "Motivational", "Straightforward", "Curious"];

const IMAGE_PROVIDERS = ["none", "OpenAI DALL·E", "Stability AI", "Midjourney", "Replicate"];

const IMAGE_SIZES = ["256x256", "512x512", "1024x1024", "1024x1792", "1792x1024"];

export default function SettingsPage() {
  const navigate = useNavigate();
  const { colors } = useTheme();
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [activeSection, setActiveSection] = useState<Section>("profile");
  const [addingProvider, setAddingProvider] = useState(false);
  const [newProvider, setNewProvider] = useState({ name: "OpenAI", apiKey: "", baseUrl: "", selectedModel: "" });
  const [fetchingModels, setFetchingModels] = useState<string | null>(null);
  const [modelFetchError, setModelFetchError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [clearConfirm, setClearConfirm] = useState(false);

  useEffect(() => {
    setSettings(getSettings());
  }, []);

  const update = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  }, []);

  const addProvider = () => {
    if (!newProvider.apiKey.trim()) return;
    const preset = PROVIDER_PRESETS[newProvider.name];
    const provider: ProviderConfig = {
      id: nanoid(),
      name: newProvider.name,
      apiKey: newProvider.apiKey.trim(),
      baseUrl: newProvider.baseUrl || preset?.baseUrl || "",
      type: preset?.type || "custom",
      selectedModel: newProvider.selectedModel || undefined,
    };
    const providers = [...(settings?.providers ?? []), provider];
    update({ providers });
    setNewProvider({ name: "OpenAI", apiKey: "", baseUrl: "", selectedModel: "" });
    setAddingProvider(false);
  };

  const removeProvider = (id: string) => {
    const providers = settings?.providers.filter((p) => p.id !== id) ?? [];
    const activeProviderId = settings?.activeProviderId === id ? null : settings?.activeProviderId ?? null;
    update({ providers, activeProviderId });
  };

  const fetchModels = async (provider: ProviderConfig) => {
    setFetchingModels(provider.id);
    setModelFetchError(null);
    try {
      const resp = await fetch("/api/fetch-models", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey: provider.apiKey, baseUrl: provider.baseUrl, type: provider.type }),
      });
      const data = await resp.json() as { models?: string[]; error?: string };
      if (data.models) {
        const providers = (settings?.providers ?? []).map((p) =>
          p.id === provider.id ? { ...p, models: data.models! } : p
        );
        update({ providers });
      } else {
        setModelFetchError(data.error ?? "Failed to fetch models");
      }
    } catch (e: any) {
      setModelFetchError(e.message ?? "Network error");
    } finally {
      setFetchingModels(null);
    }
  };

  const clearAllChats = () => {
    if (clearConfirm) {
      // Clear localStorage chat keys
      if (typeof window !== "undefined") {
        Object.keys(localStorage).filter(k => k.startsWith("chat_") || k.startsWith("session_")).forEach(k => localStorage.removeItem(k));
      }
      setClearConfirm(false);
      update({ totalChats: 0, totalMessages: 0 });
    } else {
      setClearConfirm(true);
      setTimeout(() => setClearConfirm(false), 4000);
    }
  };

  if (!settings) return null;

  const inputStyle = {
    background: colors.bgInput,
    border: `1px solid ${colors.border}`,
    color: colors.text,
    borderRadius: 12,
    padding: "10px 14px",
    fontSize: 14,
    outline: "none",
    width: "100%",
  };

  const cardStyle = {
    background: colors.bgCard,
    border: `1px solid ${colors.border}`,

[610 more lines in file. Use offset=151 to continue.]