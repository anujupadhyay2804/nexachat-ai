import { useState, useRef, useEffect, useCallback } from "react";
import { AppSidebar } from "~/components/app-sidebar";
import { useTheme } from "~/lib/theme";

export function meta() {
  return [{ title: "CodeForge IDE — NexaChat AI" }];
}

const DEFAULT_FILES: Record<string, { content: string; lang: string }> = {
  "index.html": {
    lang: "html",
    content: `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>My App</title>\n  <link rel="stylesheet" href="style.css">\n</head>\n<body>\n  <div class="card">\n    <h1>Hello World 🚀</h1>\n    <p>Edit and press Run!</p>\n    <button onclick="greet()">Click Me</button>\n  </div>\n  <script src="script.js"><\/script>\n</body>\n</html>`,
  },
  "style.css": {
    lang: "css",
    content: `body {\n  font-family: 'Segoe UI', sans-serif;\n  display: flex;\n  justify-content: center;\n  align-items: center;\n  min-height: 100vh;\n  margin: 0;\n  background: #0d1117;\n  color: #e6edf3;\n}\n\n.card {\n  background: #161b22;\n  border: 1px solid #30363d;\n  border-radius: 12px;\n  padding: 2rem;\n  text-align: center;\n  box-shadow: 0 8px 32px rgba(0,0,0,0.4);\n}\n\nh1 { color: #ff6b35; }\n\nbutton {\n  background: linear-gradient(135deg, #ff6b35, #e63946);\n  color: white;\n  border: none;\n  padding: 10px 24px;\n  border-radius: 8px;\n  cursor: pointer;\n  font-size: 14px;\n  margin-top: 1rem;\n  transition: opacity 0.2s;\n}\n\nbutton:hover { opacity: 0.85; }`,
  },
  "script.js": {
    lang: "javascript",
    content: `function greet() {\n  const messages = [\n    "Hello from CodeForge! 🔥",\n    "You're crushing it! 💪",\n    "Code is poetry ✨",\n    "Keep building! 🚀"\n  ];\n  const msg = messages[Math.floor(Math.random() * messages.length)];\n  alert(msg);\n}\n\nconsole.log("CodeForge IDE ready!");\nconsole.log("Edit files and press Run to preview");`,
  },
  "README.md": {
    lang: "markdown",
    content: `# My Project\n\nBuilt with **CodeForge IDE** — NexaChat AI's built-in code editor.\n\n## Files\n- \`index.html\` — Main HTML structure\n- \`style.css\` — Styles and layout\n- \`script.js\` — JavaScript logic\n\n## Features\n- Live preview\n- AI-powered code assistance\n- Multiple file support`,
  },
};

const AI_ACTIONS = [
  { id: "explain",    label: "Explain Code",          emoji: "💡" },
  { id: "fix",        label: "Fix Bugs",               emoji: "🔧" },
  { id: "optimize",   label: "Optimize",               emoji: "⚡" },
  { id: "comments",   label: "Add Comments",           emoji: "📝" },
  { id: "tests",      label: "Write Tests",            emoji: "🧪" },
  { id: "typescript", label: "Convert to TypeScript",  emoji: "🔷" },
];

const FILE_ICONS: Record<string, string> = {
  html: "🌐", css: "🎨", js: "💛", ts: "🔷", md: "📄", json: "📋",
  jsx: "⚛️", tsx: "⚛️", py: "🐍", txt: "📝",
};

function getFileIcon(filename: string) {
  const ext = filename.split(".").pop()?.toLowerCase() ?? "";
  return FILE_ICONS[ext] ?? "📄";
}

function getLanguage(filename: string) {
  const ext = filename.split(".").pop()?.toLowerCase() ?? "";
  const map: Record<string, string> = {
    html: "HTML", css: "CSS", js: "JavaScript", ts: "TypeScript",
    jsx: "JSX", tsx: "TSX", py: "Python", md: "Markdown", json: "JSON", txt: "Text",
  };
  return map[ext] ?? ext.toUpperCase();
}

const BG_EDITOR = "#0d1117";
const BG_SIDEBAR_IDE = "#161b22";
const BG_ACTBAR = "#0d1117";
const BORDER_IDE = "#30363d";
const TEXT_IDE = "#e6edf3";
const TEXT_MUTED_IDE = "#8b949e";
const ACCENT_BLUE = "#569cd6";

export default function CodeForge() {
  const { colors } = useTheme();
  const [files, setFiles] = useState<Record<string, { content: string; lang: string }>>(DEFAULT_FILES);
  const [openTabs, setOpenTabs] = useState(["index.html", "style.css", "script.js", "README.md"]);
  const [activeTab, setActiveTab] = useState("index.html");
  const [activePanel, setActivePanel] = useState<"explorer" | "search" | "snippets">("explorer");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [terminalOpen, setTerminalOpen] = useState(true);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([
    `${new Date().toLocaleTimeString()}  CodeForge IDE v6 ready`,
    "F5 = Run  .  Ctrl+B = Sidebar  .  Ctrl+, = Settings",
  ]);
  const [aiOutput, setAiOutput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [previewSrc, setPreviewSrc] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [newFileName, setNewFileName] = useState("");
  const [showNewFileDialog, setShowNewFileDialog] = useState(false);
  const [selectedFile, setSelectedFile] = useState("index.html");
  const [rightPanel, setRightPanel] = useState<"none" | "ai">("none");
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [cursorPos, setCursorPos] = useState({ line: 1, col: 1 });
  const [terminalInput, setTerminalInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const terminalEndRef = useRef<HTMLDivElement>(null);

  const currentFile = files[activeTab];

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [terminalLogs]);

  const openTab = (filename: string) => {
    if (!openTabs.includes(filename)) setOpenTabs((t) => [...t, filename]);
    setActiveTab(filename);
    setSelectedFile(filename);
  };

  const closeTab = (filename: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newTabs = openTabs.filter((t) => t !== filename);
    setOpenTabs(newTabs);
    if (activeTab === filename) setActiveTab(newTabs[newTabs.length - 1] ?? "");
  };

  const updateContent = (content: string) => {
    setFiles((prev) => ({ ...prev, [activeTab]: { ...prev[activeTab], content } }));
  };

  const runPreview = useCallback(() => {
    const html = files["index.html"]?.content ?? "";
    const css = files["style.css"]?.content ?? "";
    const js = files["script.js"]?.content ?? "";
    const full = html
      .replace("</head>", `<style>${css}</style></head>`)
      .replace("</body>", `<script>${js}<\/script></body>`);
    setPreviewSrc(full);
    setPreviewOpen(true);
    setTerminalLogs((l) => [...l, `${new Date().toLocaleTimeString()}  Running preview...`]);
  }, [files]);

  const downloadFile = () => {
    if (!currentFile) return;
    const blob = new Blob([currentFile.content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = activeTab; a.click();
    URL.revokeObjectURL(url);
  };

  const downloadAll = () => {
    Object.entries(files).forEach(([name, { content }]) => {
      const blob = new Blob([content], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = name; a.click();
      URL.revokeObjectURL(url);
    });
    setTerminalLogs((l) => [...l, `${new Date().toLocaleTimeString()}  Downloaded ${Object.keys(files).length} files`]);
  };

  const createNewFile = () => {
    if (!newFileName.trim()) return;
    const name = newFileName.trim();
    const lang = getLanguage(name).toLowerCase();
    setFiles((prev) => ({ ...prev, [name]: { content: "", lang } }));

[436 more lines in file. Use offset=151 to continue.]