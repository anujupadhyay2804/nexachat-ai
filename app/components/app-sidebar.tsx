import { useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router";
import { useTheme } from "~/lib/theme";
import type { ChatSessionRow } from "../../workers/chat-sessions";

const NAV_ITEMS = [
  { id: "chat",          href: "/chat",          icon: "💬", label: "Conversations",   sub: "AI Chat" },
  { id: "battle-arena",  href: "/battle-arena",  icon: "⚔️", label: "Battle Arena",    sub: "AI vs AI Debate" },
  { id: "codeforge",     href: "/codeforge",     icon: "💻", label: "CodeForge",       sub: "IDE & Editor" },
  { id: "turbo-builder", href: "/turbo-builder", icon: "🏗️", label: "Turbo Builder",   sub: "Website Builder" },
];

interface SidebarProps {
  sessions?: ChatSessionRow[];
  activeSessionId?: string;
  onNewChat?: () => void;
  onSelectSession?: (id: string) => void;
  onDeleteSession?: (id: string) => void;
}

export function AppSidebar({
  sessions,
  activeSessionId,
  onNewChat,
  onSelectSession,
  onDeleteSession,
}: SidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { colors, settings } = useTheme();
  const [searchQuery, setSearchQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const activeRoute = NAV_ITEMS.find((n) => location.pathname.startsWith(n.href))?.id ?? "chat";
  const isChat = activeRoute === "chat";

  const filteredSessions = (sessions ?? [])
    .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
    .filter((s) => !searchQuery || s.title.toLowerCase().includes(searchQuery.toLowerCase()));

  if (!sidebarOpen) {
    return (
      <aside className="flex flex-col items-center py-4 gap-3 flex-shrink-0 transition-all" style={{ width: 60, background: colors.bgSidebar, borderRight: `1px solid ${colors.border}` }}>
        <button
          onClick={() => setSidebarOpen(true)}
          className="w-10 h-10 rounded-xl flex items-center justify-center transition-all"
          style={{ background: "rgba(255,107,53,0.12)", color: "#ff6b35" }}
          title="Open sidebar"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <line x1="2" y1="4" x2="14" y2="4"/><line x1="2" y1="8" x2="14" y2="8"/><line x1="2" y1="12" x2="14" y2="12"/>
          </svg>
        </button>
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            onClick={() => navigate(item.href)}
            title={item.label}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-base transition-all"
            style={{
              background: activeRoute === item.id ? "rgba(255,107,53,0.2)" : "transparent",
              border: activeRoute === item.id ? "1px solid rgba(255,107,53,0.35)" : "1px solid transparent",
            }}
          >
            {item.icon}
          </button>
        ))}
        <div className="flex-1" />
        <button onClick={() => navigate("/settings")} title="Settings" className="w-10 h-10 rounded-xl flex items-center justify-center text-base">⚙️</button>
      </aside>
    );
  }

  return (
    <aside className="flex flex-col flex-shrink-0 transition-all" style={{ width: 272, background: colors.bgSidebar, borderRight: `1px solid ${colors.border}` }}>
      {/* Brand */}
      <div className="px-4 pt-4 pb-3 flex-shrink-0 flex items-center gap-2.5" style={{ borderBottom: `1px solid ${colors.border}` }}>
        <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: colors.accentGrad, boxShadow: colors.accentShadow }}>
          <svg width="17" height="17" viewBox="0 0 17 17" fill="none">
            <path d="M8.5 1.5C4.91 1.5 2 4.41 2 8C2 9.34 2.41 10.58 3.1 11.61L2 15L5.39 13.9C6.42 14.59 7.66 15 9 15C12.59 15 15.5 12.09 15.5 8.5C15.5 4.91 12.59 1.5 8.5 1.5Z" fill="white" fillOpacity="0.95"/>
          </svg>
        </div>
        <div className="flex-1">
          <p className="text-sm font-bold leading-tight" style={{ color: colors.text }}>NexaChat AI</p>
          <p className="text-xs leading-tight" style={{ color: "rgba(255,107,53,0.6)" }}>by Anuj</p>
        </div>
        <button
          onClick={() => setSidebarOpen(false)}
          className="p-1 rounded-lg transition-all flex-shrink-0"
          style={{ color: colors.textMuted }}
          onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = "rgba(255,107,53,0.1)")}
          onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = "transparent")}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
            <polyline points="9,2 4,7 9,12"/>
          </svg>
        </button>
      </div>

      {/* Nav items */}
      <nav className="px-3 py-3 flex-shrink-0 space-y-0.5">
        {/* New Chat button */}
        {isChat && onNewChat && (
          <button
            onClick={onNewChat}
            className="w-full flex items-center gap-2 py-2.5 px-3 rounded-xl text-sm font-semibold mb-2 transition-all active:scale-95"
            style={{ background: colors.accentGrad, color: "white", boxShadow: colors.accentShadow }}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="white" strokeWidth="2.5">
              <line x1="7" y1="2" x2="7" y2="12"/><line x1="2" y1="7" x2="12" y2="7"/>
            </svg>
            New Chat
          </button>
        )}

        {NAV_ITEMS.map((item) => {
          const isActive = activeRoute === item.id;
          return (
            <button
              key={item.id}
              onClick={() => navigate(item.href)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all"
              style={{
                background: isActive ? "rgba(255,107,53,0.13)" : "transparent",
                border: isActive ? "1px solid rgba(255,107,53,0.25)" : "1px solid transparent",
              }}
              onMouseEnter={(e) => { if (!isActive) (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)"; }}
              onMouseLeave={(e) => { if (!isActive) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
            >
              <span className="text-base flex-shrink-0">{item.icon}</span>
              <div className="min-w-0">
                <p className="text-sm font-medium leading-tight" style={{ color: isActive ? "#ff8c60" : colors.text }}>{item.label}</p>
                <p className="text-xs leading-tight" style={{ color: colors.textMuted }}>{item.sub}</p>
              </div>
            </button>
          );
        })}
      </nav>

      {/* Chat history (only on chat page) */}
      {isChat && (
        <>
          <div className="px-4 pb-2 flex-shrink-0">
            <div className="relative">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke={colors.textMuted} strokeWidth="1.5">
                <circle cx="5" cy="5" r="3.5"/><line x1="8" y1="8" x2="11" y2="11"/>
              </svg>
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}

[80 more lines in file. Use offset=151 to continue.]