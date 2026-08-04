// Client-side settings management (localStorage)

export interface ProviderConfig {
  id: string;
  name: string; // "OpenAI", "Anthropic", "Google Gemini", "Custom", etc.
  apiKey: string;
  baseUrl: string; // e.g. "https://api.openai.com/v1"
  type: "openai" | "anthropic" | "google" | "custom";
  models?: string[]; // cached list of models
  selectedModel?: string;
}

export interface AppSettings {
  theme: "dark" | "light" | "amoled";
  language: string;
  profileName: string;
  profileAvatar: string; // emoji
  providers: ProviderConfig[];
  activeProviderId: string | null; // null = platform AI
  // Personalization
  nickname: string;
  occupation: string;
  customInstructions: string;
  // AI Behavior
  baseStyle: "balanced" | "concise" | "detailed" | "creative";
  characteristics: string[]; // ["friendly", "professional", "humorous", ...]
  contextWindow: "minimal" | "standard" | "extended";
  // Image Generation
  imageProvider: string;
  imageApiKey: string;
  imageModel: string;
  imageSize: string;
  // Appearance
  fontSize: "small" | "medium" | "large";
  showTimestamps: boolean;
  compactMode: boolean;
  // Stats (tracked automatically)
  totalChats: number;
  totalMessages: number;
  joinedDate: string;
}

const STORAGE_KEY = "nexachat_settings";

const DEFAULTS: AppSettings = {
  theme: "dark",
  language: "English",
  profileName: "You",
  profileAvatar: "🧑",
  providers: [],
  activeProviderId: null,
  nickname: "",
  occupation: "",
  customInstructions: "",
  baseStyle: "balanced",
  characteristics: ["friendly"],
  contextWindow: "standard",
  imageProvider: "none",
  imageApiKey: "",
  imageModel: "",
  imageSize: "1024x1024",
  fontSize: "medium",
  showTimestamps: false,
  compactMode: false,
  totalChats: 0,
  totalMessages: 0,
  joinedDate: new Date().toISOString().split("T")[0],
};

export function getSettings(): AppSettings {
  if (typeof window === "undefined") return DEFAULTS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULTS;
    return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {
    return DEFAULTS;
  }
}

export function saveSettings(settings: AppSettings): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

export const PROVIDER_PRESETS: Record<string, { baseUrl: string; type: ProviderConfig["type"]; modelsEndpoint?: string }> = {
  OpenAI: {
    baseUrl: "https://api.openai.com/v1",
    type: "openai",
    modelsEndpoint: "/models",
  },
  Anthropic: {
    baseUrl: "https://api.anthropic.com",
    type: "anthropic",
  },
  "Google Gemini": {
    baseUrl: "https://generativelanguage.googleapis.com/v1beta",
    type: "google",
  },
  Mistral: {
    baseUrl: "https://api.mistral.ai/v1",
    type: "openai",
    modelsEndpoint: "/models",
  },
  Groq: {
    baseUrl: "https://api.groq.com/openai/v1",
    type: "openai",
    modelsEndpoint: "/models",
  },
  "DeepSeek": {
    baseUrl: "https://api.deepseek.com/v1",
    type: "openai",
    modelsEndpoint: "/models",
  },
  "Together AI": {
    baseUrl: "https://api.together.xyz/v1",
    type: "openai",
    modelsEndpoint: "/models",
  },
  Custom: {
    baseUrl: "",
    type: "custom",
    modelsEndpoint: "/models",
  },
};

export const LANGUAGES = [
  "English", "Spanish", "French", "German", "Italian", "Portuguese",
  "Chinese (Simplified)", "Chinese (Traditional)", "Japanese", "Korean",
  "Arabic", "Hindi", "Russian", "Dutch", "Polish", "Turkish", "Vietnamese",
  "Thai", "Indonesian", "Swedish", "Norwegian", "Danish", "Finnish",
];

export const THEME_OPTIONS = [
  { value: "dark", label: "Dark", description: "Dark background" },
  { value: "light", label: "Light", description: "Light background" },
  { value: "amoled", label: "AMOLED", description: "Pure black" },
] as const;

export const AVATAR_OPTIONS = ["🧑", "👩", "👨", "🧔", "👱", "🧕", "🧑‍💻", "🧑‍🎨", "🧑‍🚀", "🤖", "🦊", "🐱", "🐶", "🦁"];
