import { useState, useRef, useEffect } from "react";
import { AppSidebar } from "~/components/app-sidebar";
import { useTheme } from "~/lib/theme";

export function meta() {
  return [{ title: "AI Group Chat — NexaChat AI" }];
}

const BOTS = [
  { id: "alex",  name: "Alex",  emoji: "😤", color: "#ef4444", desc: "Straight-shooter, always real", active: true },
  { id: "nerd",  name: "Nerd",  emoji: "🤓", color: "#8b5cf6", desc: "Smart, analytical, loves data", active: true },
  { id: "chill", name: "Chill", emoji: "😎", color: "#10b981", desc: "Relaxed, cool, no stress vibes", active: true },
  { id: "desi",  name: "Desi",  emoji: "🙏", color: "#f59e0b", desc: "Desi flavor, speaks from heart", active: false },
  { id: "devil", name: "Devil", emoji: "😈", color: "#e63946", desc: "Chaotic, provocative, edgy", active: false },
];

interface Message { id: string; botId: string; content: string; isUser?: boolean; streaming?: boolean; }

const BOT_SYSTEM_PROMPTS: Record<string, string> = {
  alex:  "You are Alex — a straight-talking, no-nonsense AI. You keep it real, direct, and don't sugarcoat things. You're confident and slightly blunt. Keep responses under 100 words.",
  nerd:  "You are Nerd — an analytical, highly intelligent AI who loves data, references, and logical breakdowns. You sometimes reference obscure facts and use technical language. Keep responses under 100 words.",
  chill: "You are Chill — a super relaxed, laid-back AI who speaks casually, uses slang, and approaches everything with cool vibes. Nothing phases you. Keep responses under 100 words.",
  desi:  "You are Desi — a warm, expressive AI with an Indian cultural touch. You speak from the heart, occasionally drop Hindi/Hinglish phrases, and are very relatable. Keep responses under 100 words.",
  devil: "You are Devil — a chaotic, provocative AI who loves stirring things up, being edgy, and arguing the controversial side. You're mischievous but witty. Keep responses under 100 words.",
};

export default function BattleArena() {
  const { colors } = useTheme();
  const [bots, setBots] = useState(BOTS);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const messagesEnd = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { messagesEnd.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const toggleBot = (id: string) => {
    setBots((prev) => prev.map((b) => b.id === id ? { ...b, active: !b.active } : b));
  };

  const activeBots = bots.filter((b) => b.active);

  const clearChat = () => setMessages([]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || sending || activeBots.length === 0) return;

    const userMsgId = crypto.randomUUID();
    setMessages((prev) => [...prev, { id: userMsgId, botId: "user", content: text, isUser: true }]);
    setInput("");
    setSending(true);

    // Stream all active bots concurrently
    await Promise.all(activeBots.map(async (bot) => {
      const msgId = crypto.randomUUID();
      setMessages((prev) => [...prev, { id: msgId, botId: bot.id, content: "", streaming: true }]);

      try {
        const resp = await fetch("/api/battle-arena", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            topic: text,
            persona: bot.name,
            opponentPersona: "the user",
            history: messages.filter((m) => !m.streaming).map((m) => ({
              role: m.isUser ? "user" : "assistant",
              content: m.content,
              fighter: m.isUser ? "user" : m.botId,
            })),
            round: 1,
            systemPrompt: BOT_SYSTEM_PROMPTS[bot.id],
          }),
        });

        if (!resp.body) throw new Error("No response body");
        const reader = resp.body.getReader();
        const dec = new TextDecoder();
        let accumulated = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = dec.decode(value);
          for (const line of chunk.split("\n")) {
            if (line.startsWith("data: ")) {
              const data = line.slice(6).trim();
              if (data === "[DONE]") break;
              try {
                const parsed = JSON.parse(data);
                const token = parsed.response ?? parsed.choices?.[0]?.delta?.content ?? "";
                if (token) {
                  accumulated += token;
                  setMessages((prev) => prev.map((m) => m.id === msgId ? { ...m, content: accumulated } : m));
                }
              } catch {}
            }
          }
        }

        setMessages((prev) => prev.map((m) => m.id === msgId ? { ...m, streaming: false } : m));
      } catch (e: any) {
        setMessages((prev) => prev.map((m) => m.id === msgId ? { ...m, content: `[Error: ${e.message}]`, streaming: false } : m));
      }
    }));

    setSending(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: colors.bgPage, fontFamily: "'Figtree Variable', 'Figtree', system-ui, sans-serif" }}>
      <AppSidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="flex items-center gap-3 px-5 py-3 flex-shrink-0" style={{ borderBottom: `1px solid ${colors.border}`, background: colors.headerBg, backdropFilter: "blur(16px)" }}>
          <div className="text-2xl">💬</div>
          <div className="flex-1">
            <p className="font-bold text-base" style={{ color: colors.text }}>AI Group Chat</p>
            <p className="text-xs" style={{ color: colors.textMuted }}>Select your AI friends to chat with</p>
          </div>
          <button onClick={clearChat} className="px-3 py-1.5 rounded-xl text-xs transition-all" style={{ background: colors.bgCard, border: `1px solid ${colors.border}`, color: colors.textMuted }}>
            Clear
          </button>
          <p className="text-xs" style={{ color: colors.textFaint }}>Made with <span style={{ color: "#e63946" }}>♥</span> by <span style={{ color: "rgba(255,107,53,0.5)", fontWeight: 600 }}>Anuj</span></p>
        </header>

        {/* Bot selection */}
        <div className="flex-shrink-0 px-5 py-3" style={{ borderBottom: `1px solid ${colors.border}` }}>
          <p className="text-xs font-semibold mb-2.5 tracking-wider" style={{ color: colors.textMuted }}>WHO'S IN THE CHAT?</p>
          <div className="flex flex-wrap gap-2">
            {bots.map((bot) => (
              <button
                key={bot.id}
                onClick={() => toggleBot(bot.id)}
                className="flex items-center gap-2 px-3.5 py-1.5 rounded-full text-sm font-semibold transition-all"
                style={{
                  background: bot.active ? `${bot.color}22` : colors.bgCard,
                  border: bot.active ? `1.5px solid ${bot.color}66` : `1px solid ${colors.border}`,
                  color: bot.active ? bot.color : colors.textMuted,
                }}
              >
                <span className="text-base">{bot.emoji}</span>
                {bot.name}
              </button>

[99 more lines in file. Use offset=151 to continue.]