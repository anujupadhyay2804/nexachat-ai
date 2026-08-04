import { useState, useRef, type FormEvent, useEffect, useCallback } from "react";
import { useLoaderData, redirect, useNavigate, useFetcher } from "react-router";
import { useAgent } from "agents/react";
import { useAgentChat } from "@cloudflare/ai-chat/react";
import type { UIMessage } from "@ai-sdk/react";
import { MarkdownRenderer } from "~/components/markdown-renderer";
import { AppSidebar } from "~/components/app-sidebar";
import { useTheme } from "~/lib/theme";
import { getSettings } from "~/lib/settings";
import type { Route } from "./+types/chat";
import type { ChatSessionRow } from "../../workers/chat-sessions";

function getSessionsStub(context: Route.LoaderArgs["context"]) {
  const { env, ownerId } = context.cloudflare;
  const binding = (env as any).CHAT_SESSIONS as DurableObjectNamespace;
  return binding.get(binding.idFromName(ownerId));
}

export async function loader({ request, context }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const sessionId = url.searchParams.get("session");
  const stub = getSessionsStub(context);
  if (!sessionId) {
    const newId = crypto.randomUUID();
    await stub.ensureSession(newId);
    url.searchParams.set("session", newId);
    throw redirect(url.pathname + url.search);
  }
  const sessions = await stub.listSessions();
  if (!sessions.some((s) => s.id === sessionId)) {
    url.searchParams.delete("session");
    throw redirect(url.pathname);
  }
  return { sessionId, sessions };
}

export async function action({ request, context }: Route.ActionArgs) {
  const formData = await request.formData();
  const intent = formData.get("intent");
  const stub = getSessionsStub(context);
  if (intent === "delete") {
    const id = formData.get("id") as string;
    if (id) {
      const deleted = await stub.deleteSession(id);
      if (deleted) {
        const chatBinding = (context.cloudflare.env as any).Chat as DurableObjectNamespace | undefined;
        if (chatBinding) {
          try { await (chatBinding.get(chatBinding.idFromName(id)) as any).deleteAllMessages(); } catch {}
        }
      }
    }
    return { ok: true };
  }
  if (intent === "update-title") {
    const id = formData.get("id") as string;
    const title = formData.get("title") as string;
    if (id && title) await stub.updateTitle(id, title);
    return { ok: true };
  }
  return { ok: false };
}

export function meta() {
  return [{ title: "NexaChat AI — Chat" }];
}

export default function ChatPage() {
  const { sessionId, sessions } = useLoaderData<typeof loader>();
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  if (!mounted) return <LoadingScreen />;
  return <ChatLayout sessionId={sessionId} initialSessions={sessions} />;
}

function LoadingScreen() {
  return (
    <div className="flex h-screen items-center justify-center" style={{ background: "#0d0808" }}>
      <div className="flex flex-col items-center gap-3">
        <div className="w-14 h-14 rounded-2xl animate-pulse flex items-center justify-center" style={{ background: "linear-gradient(135deg,#ff6b35,#e63946)" }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M12 2C6.48 2 2 6.48 2 12C2 14 2.57 15.87 3.53 17.47L2 22L6.53 20.47C8.13 21.43 10 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2Z" fill="white" fillOpacity="0.95"/></svg>
        </div>
        <p className="text-sm" style={{ color: "rgba(255,255,255,0.3)" }}>Loading NexaChat AI...</p>
      </div>
    </div>
  );
}

function ChatLayout({ sessionId, initialSessions }: { sessionId: string; initialSessions: ChatSessionRow[] }) {
  const navigate = useNavigate();
  const fetcher = useFetcher();
  const loaderData = useLoaderData<typeof loader>();
  const sessions = loaderData.sessions ?? initialSessions;

  const handleNewChat = () => navigate("/chat");
  const handleSelect = (id: string) => navigate(`/chat?session=${id}`);
  const handleDelete = (id: string) => {
    fetcher.submit({ intent: "delete", id }, { method: "post" });
    if (id === sessionId) handleNewChat();
  };
  const handleTitleUpdate = useCallback(
    (title: string) => fetcher.submit({ intent: "update-title", id: sessionId, title }, { method: "post" }),
    [sessionId, fetcher]
  );

  const { colors } = useTheme();

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: colors.bgPage, fontFamily: "'Figtree Variable', 'Figtree', system-ui, sans-serif" }}>
      <AppSidebar
        sessions={sessions}
        activeSessionId={sessionId}
        onNewChat={handleNewChat}
        onSelectSession={handleSelect}
        onDeleteSession={handleDelete}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <ChatClient sessionId={sessionId} onTitleUpdate={handleTitleUpdate} />
      </div>
    </div>
  );
}

const SUGGESTIONS = [
  { icon: "💡", text: "Give me 5 creative startup ideas for 2025" },
  { icon: "🐍", text: "Write a Python web scraper with BeautifulSoup" },
  { icon: "🌌", text: "Explain quantum computing in simple terms" },
  { icon: "✍️", text: "Draft a professional cold outreach email" },
];

function ChatClient({ sessionId, onTitleUpdate }: { sessionId: string; onTitleUpdate: (t: string) => void }) {
  const [input, setInput] = useState("");
  const [titleSet, setTitleSet] = useState(false);
  const [imageAttachment, setImageAttachment] = useState<{ name: string; dataUrl: string } | null>(null);
  const [customMessages, setCustomMessages] = useState<Array<{ role: string; content: string; id: string }>>([]);
  const [customLoading, setCustomLoading] = useState(false);
  const [showModelPicker, setShowModelPicker] = useState(false);
  const [selectedProviderId, setSelectedProviderId] = useState<string | null>(null);
  const initialMsgCount = useRef<number | null>(null);
  const messagesEnd = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const { colors } = useTheme();

  useEffect(() => { setTitleSet(false); initialMsgCount.current = null; }, [sessionId]);
  useEffect(() => { const s = getSettings(); setSelectedProviderId(s.activeProviderId ?? null); }, [sessionId]);

  const agent = useAgent({ agent: "Chat", name: sessionId });
  const { messages, sendMessage, status } = useAgentChat({ agent });
  const isLoading = status === "streaming" || status === "submitted";
  const isStreaming = status === "streaming";

[303 more lines in file. Use offset=151 to continue.]