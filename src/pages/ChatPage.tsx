import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { PrismLight as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import javascript from 'react-syntax-highlighter/dist/esm/languages/prism/javascript';
import typescript from 'react-syntax-highlighter/dist/esm/languages/prism/typescript';
import jsxLang from 'react-syntax-highlighter/dist/esm/languages/prism/jsx';
import tsxLang from 'react-syntax-highlighter/dist/esm/languages/prism/tsx';
import python from 'react-syntax-highlighter/dist/esm/languages/prism/python';
import jsonLang from 'react-syntax-highlighter/dist/esm/languages/prism/json';
import bash from 'react-syntax-highlighter/dist/esm/languages/prism/bash';
import cssLang from 'react-syntax-highlighter/dist/esm/languages/prism/css';
import markup from 'react-syntax-highlighter/dist/esm/languages/prism/markup';
import yaml from 'react-syntax-highlighter/dist/esm/languages/prism/yaml';
import sql from 'react-syntax-highlighter/dist/esm/languages/prism/sql';
import java from 'react-syntax-highlighter/dist/esm/languages/prism/java';
import cpp from 'react-syntax-highlighter/dist/esm/languages/prism/cpp';
import go from 'react-syntax-highlighter/dist/esm/languages/prism/go';
import rust from 'react-syntax-highlighter/dist/esm/languages/prism/rust';

SyntaxHighlighter.registerLanguage('javascript', javascript);
SyntaxHighlighter.registerLanguage('js', javascript);
SyntaxHighlighter.registerLanguage('typescript', typescript);
SyntaxHighlighter.registerLanguage('ts', typescript);
SyntaxHighlighter.registerLanguage('jsx', jsxLang);
SyntaxHighlighter.registerLanguage('tsx', tsxLang);
SyntaxHighlighter.registerLanguage('python', python);
SyntaxHighlighter.registerLanguage('py', python);
SyntaxHighlighter.registerLanguage('json', jsonLang);
SyntaxHighlighter.registerLanguage('bash', bash);
SyntaxHighlighter.registerLanguage('shell', bash);
SyntaxHighlighter.registerLanguage('sh', bash);
SyntaxHighlighter.registerLanguage('css', cssLang);
SyntaxHighlighter.registerLanguage('html', markup);
SyntaxHighlighter.registerLanguage('xml', markup);
SyntaxHighlighter.registerLanguage('markdown', markup);
SyntaxHighlighter.registerLanguage('yaml', yaml);
SyntaxHighlighter.registerLanguage('yml', yaml);
SyntaxHighlighter.registerLanguage('sql', sql);
SyntaxHighlighter.registerLanguage('java', java);
SyntaxHighlighter.registerLanguage('c', cpp);
SyntaxHighlighter.registerLanguage('cpp', cpp);
SyntaxHighlighter.registerLanguage('go', go);
SyntaxHighlighter.registerLanguage('rust', rust);

const REGISTERED_LANGUAGES = new Set([
  'javascript', 'js', 'typescript', 'ts', 'jsx', 'tsx', 'python', 'py', 'json', 'bash', 'shell', 'sh',
  'css', 'html', 'xml', 'markdown', 'yaml', 'yml', 'sql', 'java', 'c', 'cpp', 'go', 'rust',
]);
import {
  Plus,
  Send,
  Menu,
  X,
  Settings,
  Trash2,
  Copy,
  RotateCcw,
  MessageSquare,
  ChevronDown,
  LogOut,
  Share2,
  Flame,
  Heart,
  Shuffle,
  Check,
  PanelLeftClose,
  PanelLeftOpen,
  Home,
  Wand2,
} from 'lucide-react';
import Zippy, { type ZippyMood } from '../components/Zippy';
import type { Conversation, Message, Mood, HealthStatus } from '../types';
import { streamChat, fetchHealth } from '../lib/api';
import {
  loadConversations,
  saveConversations,
  saveConversationsDebounced,
  createConversation,
  makeMessage,
  titleFromText,
  upsertConversation,
  deleteConversation,
  loadProfile,
  saveProfile,
} from '../lib/storage';
import { getSupabase, supabaseConfigured } from '../lib/supabase';

const MOODS: { id: Mood; label: string; emoji: string; desc: string }[] = [
  { id: 'default', label: 'Default', emoji: '✨', desc: 'Balanced bestie' },
  { id: 'chaotic', label: 'Chaotic', emoji: '💀', desc: 'Maximum meme energy' },
  { id: 'cute', label: 'Cute', emoji: '🎀', desc: 'Wholesome hype' },
  { id: 'savage', label: 'Savage', emoji: '🔥', desc: 'Playfully spicy' },
  { id: 'chill', label: 'Chill', emoji: '🌸', desc: 'Low-key vibes' },
  { id: 'intellectual', label: 'Intellectual', emoji: '🧠', desc: 'Smart but fun' },
  { id: 'unhinged', label: 'Unhinged', emoji: '👹', desc: 'Absurd comedy' },
];

const SUGGESTED_PROMPTS = [
  { text: "Roast my personality 💀", roast: true },
  { text: "Explain quantum physics like I'm chronically online.", roast: false },
  { text: "Give me a random life hack.", roast: false },
  { text: "Tell me some unhinged facts.", roast: false },
  { text: "I'm bored. Entertain me.", roast: false },
  { text: "Help me cook up a business idea.", roast: false },
];

const RANDOM_PROMPTS = [
  "Give me a hot take on pineapple on pizza",
  "Explain the internet to a medieval knight",
  "Write a motivational speech but make it unhinged",
  "What would a cat's LinkedIn bio look like?",
  "Help me sound smart in a meeting about nothing",
  "Give me 3 chaotic but legal ways to romanticize my life",
  "Explain black holes like it's gossip",
  "Roast my procrastination habits (gently) 💀",
  "What's a random fun fact that will live rent free in my head?",
  "Help me plan a main character morning routine",
  "Pitch me a ridiculous app idea that might actually work",
  "Give me a pep talk, I have the Sunday scaries",
];

function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

function formatTime(iso: string) {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  } catch {
    return '';
  }
}

function pickReaction(content: string, isUser: boolean, mode: { roast?: boolean; compliment?: boolean }): ZippyMood {
  if (isUser) {
    const t = content.toLowerCase();
    if (t.includes('roast')) return 'laughing';
    if (t.includes('sad') || t.includes('cry') || t.includes('depressed')) return 'crying';
    if (t.includes('love you') || t.includes('cute')) return 'celebrating';
    if (t.includes('??') || t.includes('what the') || t.includes('wtf')) return 'shocked';
    return 'thinking';
  }
  if (mode.roast) return 'laughing';
  if (mode.compliment) return 'celebrating';
  const t = content.toLowerCase();
  if (t.includes('sorry') || t.includes('tough') || t.includes('here for you')) return 'happy';
  return 'happy';
}

export default function ChatPage() {
  const { id: routeId } = useParams();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState<Conversation[]>(() => loadConversations());
  const [activeId, setActiveId] = useState<string | null>(routeId || null);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [mood, setMood] = useState<Mood>('default');
  const [roastMode, setRoastMode] = useState(false);
  const [complimentMode, setComplimentMode] = useState(false);
  const [zippyMood, setZippyMood] = useState<ZippyMood>('happy');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [profileName, setProfileName] = useState(() => loadProfile().name || 'bestie');

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Load or create active conversation
  const activeConvo = useMemo(() => conversations.find((c) => c.id === activeId) || null, [conversations, activeId]);

  useEffect(() => {
    fetchHealth().then(setHealth).catch(() => setHealth(null));
  }, []);

  // sync route -> active
  useEffect(() => {
    if (routeId && routeId !== activeId) {
      const exists = conversations.find((c) => c.id === routeId);
      if (exists) {
        setActiveId(routeId);
        setMood(exists.mood || 'default');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeId, conversations]);

  // when no active convo, show welcome state (no auto-create until user sends)
  useEffect(() => {
    if (activeConvo) setMood(activeConvo.mood || 'default');
  }, [activeConvo?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: isStreaming ? 'auto' : 'smooth' });
  }, [activeConvo?.messages.length, isStreaming, activeConvo?.messages[activeConvo?.messages.length - 1]?.content]);

  useEffect(() => {
    // idle mascot when not streaming
    if (!isStreaming && !error) {
      const last = activeConvo?.messages[activeConvo.messages.length - 1];
      if (!last) setZippyMood('happy');
      else if (last.role === 'assistant') setZippyMood(pickReaction(last.content, false, { roast: roastMode, compliment: complimentMode }));
    }
  }, [isStreaming, activeConvo?.messages.length]);

  const persistConvos = (next: Conversation[]) => {
    setConversations(next);
    saveConversations(next);
  };

  const handleNewChat = () => {
    if (isStreaming) stopStreaming();
    setActiveId(null);
    setInput('');
    setError(null);
    setRoastMode(false);
    setComplimentMode(false);
    setZippyMood('wave');
    setSidebarOpen(false);
    navigate('/chat');
    setTimeout(() => textareaRef.current?.focus(), 50);
  };

  const openConversation = (c: Conversation) => {
    if (isStreaming) stopStreaming();
    setActiveId(c.id);
    setMood(c.mood || 'default');
    setError(null);
    setSidebarOpen(false);
    navigate(`/chat/${c.id}`);
  };

  const handleDeleteConversation = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (id === activeId && isStreaming) stopStreaming();
    const next = deleteConversation(conversations, id);
    setConversations(next);
    if (activeId === id) {
      setActiveId(null);
      navigate('/chat', { replace: true });
    }
  };

  const clearConversation = () => {
    if (!activeConvo) return;
    if (isStreaming) stopStreaming();
    const updated: Conversation = { ...activeConvo, messages: [], title: 'New chat', updatedAt: new Date().toISOString() };
    const next = upsertConversation(conversations, updated);
    persistConvos(next);
    setError(null);
  };

  const stopStreaming = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsStreaming(false);
  };

  const updateConvoMessages = (convoId: string, updater: (c: Conversation) => Conversation) => {
    setConversations((prev) => {
      const idx = prev.findIndex((c) => c.id === convoId);
      if (idx < 0) return prev;
      const updated = updater(prev[idx]);
      const next = [...prev];
      next[idx] = updated;
      next.sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt));
      saveConversationsDebounced(next);
      return next;
    });
  };

  const sendMessage = async (text?: string, opts?: { roast?: boolean; compliment?: boolean }) => {
    const content = (text ?? input).trim();
    if (!content || isStreaming) return;

    const useRoast = opts?.roast ?? roastMode;
    const useCompliment = opts?.compliment ?? complimentMode;

    setError(null);
    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';

    let convo = activeConvo;
    if (!convo) {
      convo = createConversation(mood);
      setActiveId(convo.id);
      navigate(`/chat/${convo.id}`, { replace: true });
    }

    const userMsg = makeMessage('user', content, mood);
    const assistantMsg: Message = { id: uid(), role: 'assistant', content: '', createdAt: new Date().toISOString(), mood };
    const isFirst = convo.messages.length === 0;
    const base: Conversation = {
      ...convo,
      mood,
      title: isFirst ? titleFromText(content) : convo.title,
      messages: [...convo.messages, userMsg, assistantMsg],
      updatedAt: new Date().toISOString(),
    };

    const merged = upsertConversation(conversations, base);
    setConversations(merged);
    setZippyMood(useRoast ? 'laughing' : useCompliment ? 'celebrating' : 'typing');
    setIsStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const history = base.messages
        .filter((m) => !(m.role === 'assistant' && m.id === assistantMsg.id))
        .map((m) => ({ role: m.role, content: m.content }));

      let acc = '';
      await streamChat(
        { messages: history, mood, roastMode: useRoast, complimentMode: useCompliment },
        (delta) => {
          acc += delta;
          const snap = acc;
          updateConvoMessages(base.id, (c) => ({
            ...c,
            messages: c.messages.map((m) => (m.id === assistantMsg.id ? { ...m, content: snap } : m)),
            updatedAt: new Date().toISOString(),
          }));
        },
        controller.signal,
        (meta) => {
          // Provider unreachable/rejected: reply came from demo fallback.
          // Surface that in the status banner, not inside the chat bubble.
          if (meta.demo) {
            setHealth((prev) => (prev ? { ...prev, demoMode: true, provider: 'demo', model: 'demo-zippy-v1' } : prev));
          }
        },
      );

      // final mood reaction
      if (useRoast) setZippyMood('laughing');
      else if (useCompliment) setZippyMood('celebrating');
      else setZippyMood(pickReaction(acc, false, { roast: useRoast, compliment: useCompliment }));

      // reset one-shot modes
      if (useRoast) setRoastMode(false);
      if (useCompliment) setComplimentMode(false);
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        // user stopped
      } else {
        console.error(err);
        setError(err?.message || 'Something went wrong. Zippy tripped over a wire.');
        setZippyMood('crying');
        updateConvoMessages(base.id, (c) => ({
          ...c,
          messages: c.messages.map((m) =>
            m.id === assistantMsg.id && !m.content
              ? { ...m, content: "Oof, my brain glitched for a sec 💀. That didn't go through. Try again in a moment?" }
              : m
          ),
        }));
      }
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
      // flush pending debounced save so nothing is lost if the tab closes
      setConversations((prev) => {
        saveConversations(prev);
        return prev;
      });
    }
  };

  const handleRegenerate = async () => {
    if (!activeConvo || isStreaming) return;
    const msgs = activeConvo.messages;
    // find last user message
    let lastUserIdx = -1;
    for (let i = msgs.length - 1; i >= 0; i--) {
      if (msgs[i].role === 'user') { lastUserIdx = i; break; }
    }
    if (lastUserIdx < 0) return;
    const lastUser = msgs[lastUserIdx];
    // remove messages after last user
    const trimmed: Conversation = {
      ...activeConvo,
      messages: msgs.slice(0, lastUserIdx + 1),
      updatedAt: new Date().toISOString(),
    };
    const merged = upsertConversation(conversations, trimmed);
    setConversations(merged);
    // send again
    setTimeout(() => {
      // We need to use the trimmed convo state; easiest to call stream directly
      regenerateFrom(trimmed, lastUser);
    }, 0);
  };

  const regenerateFrom = async (convo: Conversation, lastUser: Message) => {
    setError(null);
    const assistantMsg: Message = { id: uid(), role: 'assistant', content: '', createdAt: new Date().toISOString(), mood };
    const base: Conversation = { ...convo, messages: [...convo.messages, assistantMsg], updatedAt: new Date().toISOString() };
    setConversations(upsertConversation(conversations, base));
    setIsStreaming(true);
    setZippyMood('typing');
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const history = base.messages.filter(m => m.id !== assistantMsg.id).map(m => ({ role: m.role, content: m.content }));
      let acc = '';
      await streamChat({ messages: history, mood, roastMode: false, complimentMode: false }, (delta) => {
        acc += delta;
        const snap = acc;
        updateConvoMessages(base.id, (c) => ({
          ...c,
          messages: c.messages.map((m) => (m.id === assistantMsg.id ? { ...m, content: snap } : m)),
          updatedAt: new Date().toISOString(),
        }));
      }, controller.signal, (meta) => {
        if (meta.demo) {
          setHealth((prev) => (prev ? { ...prev, demoMode: true, provider: 'demo', model: 'demo-zippy-v1' } : prev));
        }
      });
      setZippyMood('happy');
    } catch (err: any) {
      if (err?.name !== 'AbortError') {
        setError(err?.message || 'Regenerate failed.');
        setZippyMood('crying');
      }
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
      setConversations((prev) => {
        saveConversations(prev);
        return prev;
      });
    }
  };

  const copyMessage = async (msg: Message) => {
    try {
      await navigator.clipboard.writeText(msg.content);
      setCopiedId(msg.id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {}
  };

  const shareConversation = async () => {
    if (!activeConvo || activeConvo.messages.length === 0) return;
    const text = activeConvo.messages
      .map((m) => `${m.role === 'user' ? 'You' : 'Zippy'}: ${m.content}`)
      .join('\n\n');
    const shareText = `genZPT convo with Zippy ✨\n\n${text}\n\n— made with genZPT`;
    if (navigator.share) {
      try { await navigator.share({ title: activeConvo.title, text: shareText }); return; } catch {}
    }
    try {
      await navigator.clipboard.writeText(shareText);
      setError(null);
      alert('Conversation copied to clipboard! ✨');
    } catch {
      alert('Could not copy. Try selecting the text manually.');
    }
  };

  const handlePromptClick = (p: { text: string; roast?: boolean }) => {
    if (p.roast) setRoastMode(true);
    sendMessage(p.text, { roast: p.roast });
  };

  const handleRandom = () => {
    const pick = RANDOM_PROMPTS[Math.floor(Math.random() * RANDOM_PROMPTS.length)];
    setInput(pick);
    textareaRef.current?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Don't send while an IME (e.g. Japanese/Chinese input) is composing
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      sendMessage();
    }
  };

  const autoResize = (el: HTMLTextAreaElement) => {
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 180) + 'px';
  };

  // Keep textarea height in sync when input is set programmatically (Random button)
  useEffect(() => {
    if (textareaRef.current) autoResize(textareaRef.current);
  }, [input]);

  // Close settings with Escape
  useEffect(() => {
    if (!showSettings) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowSettings(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [showSettings]);

  const handleMoodChange = (m: Mood) => {
    setMood(m);
    if (activeConvo) {
      const updated = { ...activeConvo, mood: m, updatedAt: new Date().toISOString() };
      persistConvos(upsertConversation(conversations, updated));
    }
  };

  const handleSignOut = async () => {
    const supa = getSupabase();
    if (supa) await supa.auth.signOut().catch(() => {});
    saveProfile({ name: 'bestie', isGuest: true });
    setProfileName('bestie');
    setShowSettings(false);
  };

  const saveName = () => {
    const p = { ...loadProfile(), name: profileName.trim() || 'bestie' };
    saveProfile(p);
    setProfileName(p.name);
  };

  const activeMessages = activeConvo?.messages || [];
  const showWelcome = activeMessages.length === 0;

  return (
    <div className="h-dvh bg-[#FAF8FF] text-ink flex overflow-hidden">
      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-ink/20 backdrop-blur-[2px] md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={`
          fixed md:static inset-y-0 left-0 z-50 flex flex-col border-r border-purple-100 bg-white/90 backdrop-blur-xl
          transition-all duration-300
          ${sidebarOpen ? 'translate-x-0 visible' : '-translate-x-full invisible md:translate-x-0 md:visible'}
          ${sidebarCollapsed ? 'md:w-[84px]' : 'md:w-[300px]'}
          w-[300px]
        `}
      >
        <div className="flex items-center justify-between gap-3 px-4 py-4 border-b border-purple-100/80">
          <Link to="/" className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 shrink-0 rounded-2xl bg-gradient-to-br from-purple-200 to-pink-200 flex items-center justify-center border border-white shadow-sm">
              <Zippy mood="happy" size={32} float={false} />
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <div className="font-extrabold text-lg tracking-tight leading-none">gen<span className="text-primary">Z</span>PT</div>
                <div className="text-[10px] font-semibold tracking-[0.16em] text-purple-400 uppercase mt-1">zippy is here</div>
              </div>
            )}
          </Link>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setSidebarCollapsed(v => !v)}
              className="hidden md:inline-flex h-9 w-9 items-center justify-center rounded-xl text-ink/50 hover:bg-purple-50 hover:text-ink"
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {sidebarCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
            </button>
            <button onClick={() => setSidebarOpen(false)} className="md:hidden h-9 w-9 inline-flex items-center justify-center rounded-xl text-ink/50 hover:bg-purple-50">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="p-3">
          <button
            onClick={handleNewChat}
            className={`w-full inline-flex items-center gap-2 rounded-2xl bg-primary text-white font-semibold shadow-soft hover:shadow-glow hover:-translate-y-0.5 transition-all ${sidebarCollapsed ? 'justify-center px-0 py-3' : 'px-4 py-3'}`}
            title="New chat"
          >
            <Plus size={18} />
            {!sidebarCollapsed && <span>New chat</span>}
          </button>
        </div>

        {!sidebarCollapsed && (
          <div className="px-4 pb-2">
            <p className="text-[11px] font-bold tracking-[0.16em] uppercase text-ink/40">Chat history</p>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-1">
          {conversations.length === 0 && !sidebarCollapsed && (
            <div className="px-3 py-8 text-center">
              <p className="text-sm text-ink/45">No chats yet.</p>
              <p className="text-xs text-ink/35 mt-1">Start yapping with Zippy ✨</p>
            </div>
          )}
          {conversations.map((c) => (
            <div
              key={c.id}
              role="button"
              tabIndex={0}
              onClick={() => openConversation(c)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openConversation(c);
                }
              }}
              className={`group w-full flex cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition ${
                c.id === activeId ? 'bg-purple-100/80 text-ink' : 'hover:bg-purple-50 text-ink/75'
              } ${sidebarCollapsed ? 'justify-center' : ''}`}
              title={c.title}
              aria-label={`Open chat: ${c.title}`}
            >
              <MessageSquare size={16} className={`shrink-0 ${c.id === activeId ? 'text-purple-600' : 'text-ink/35'}`} />
              {!sidebarCollapsed && (
                <>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{c.title}</p>
                    <p className="text-[11px] text-ink/40 truncate">{c.messages.length} message{c.messages.length === 1 ? '' : 's'}</p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleDeleteConversation(c.id, e)}
                    className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-pink-100 hover:text-pink-600 text-ink/35 transition"
                    aria-label={`Delete chat: ${c.title}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </>
              )}
            </div>
          ))}
        </div>

        <div className="border-t border-purple-100 p-3 space-y-1">
          <Link
            to="/"
            className={`w-full flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm text-ink/70 hover:bg-purple-50 transition ${sidebarCollapsed ? 'justify-center' : ''}`}
            title="Home"
          >
            <Home size={17} />
            {!sidebarCollapsed && <span>Home</span>}
          </Link>
          <button
            onClick={() => setShowSettings(true)}
            className={`w-full flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm text-ink/70 hover:bg-purple-50 transition ${sidebarCollapsed ? 'justify-center' : ''}`}
            title="Settings"
          >
            <Settings size={17} />
            {!sidebarCollapsed && <span>Settings</span>}
          </button>
          {!sidebarCollapsed && (
            <div className="mt-2 flex items-center gap-3 rounded-2xl bg-purple-50/80 px-3 py-3">
              <div className="h-9 w-9 rounded-full bg-gradient-to-br from-purple-300 to-pink-300 flex items-center justify-center text-white font-bold text-sm">
                {profileName.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold truncate">{profileName}</p>
                <p className="text-[11px] text-ink/45 truncate">{health?.demoMode ? 'Demo mode' : (health?.model || 'Ready')}</p>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 min-w-0 flex flex-col h-full">
        {/* Top bar */}
        <header className="shrink-0 border-b border-purple-100/80 bg-[#FAF8FF]/85 backdrop-blur-xl px-4 md:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={() => setSidebarOpen(true)} className="md:hidden h-10 w-10 inline-flex items-center justify-center rounded-xl border border-purple-100 bg-white text-ink/70">
              <Menu size={18} />
            </button>
            <div className="hidden sm:flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-200 to-pink-200">
              <Zippy mood={isStreaming ? 'typing' : zippyMood} size={30} float={false} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-sm md:text-base truncate">{activeConvo?.title || 'New chat with Zippy'}</h1>
                {health?.demoMode && (
                  <span className="hidden sm:inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-700 uppercase tracking-wide">Demo mode</span>
                )}
              </div>
              <p className="text-xs text-ink/45 truncate">
                {isStreaming ? 'Zippy is cooking...' : 'your chronically online AI bestie'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Mood selector */}
            <div className="relative">
              <MoodPicker mood={mood} onChange={handleMoodChange} />
            </div>

            <button
              onClick={shareConversation}
              className="h-9 w-9 inline-flex items-center justify-center rounded-xl border border-purple-100 bg-white text-ink/60 hover:text-purple-700 hover:border-purple-200 transition disabled:opacity-40"
              title="Share / copy conversation"
              aria-label="Share or copy conversation"
              disabled={!activeConvo || activeConvo.messages.length === 0}
            >
              <Share2 size={16} />
            </button>
            <button
              onClick={clearConversation}
              className="h-9 w-9 inline-flex items-center justify-center rounded-xl border border-purple-100 bg-white text-ink/60 hover:text-pink-600 hover:border-pink-200 transition disabled:opacity-40"
              title="Clear conversation"
              aria-label="Clear conversation"
              disabled={!activeConvo || activeConvo.messages.length === 0}
            >
              <Trash2 size={16} />
            </button>
          </div>
        </header>

        {/* Demo mode banner */}
        {health?.demoMode && (
          <div className="shrink-0 bg-gradient-to-r from-amber-50 via-purple-50 to-pink-50 border-b border-purple-100 px-4 py-2.5 text-center text-xs sm:text-sm text-ink/70">
            <span className="font-semibold text-purple-700">Demo mode:</span> Zippy's personality is on, but real AI replies need an API key. 
            <span className="hidden sm:inline"> Add <code className="bg-white/80 px-1.5 py-0.5 rounded text-[11px]">AI_API_KEY</code> in <code className="bg-white/80 px-1.5 py-0.5 rounded text-[11px]">.env</code> to go full brainpower.</span>
          </div>
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 md:px-6 py-6">
          <div className="mx-auto max-w-4xl">
            {showWelcome ? (
              <div className="min-h-[60vh] flex flex-col items-center justify-center text-center py-8">
                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                  <Zippy mood="wave" size={180} speech={"what's the tea? ☕"} />
                </motion.div>
                <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }} className="mt-8">
                  <p className="text-sm font-semibold text-purple-500 mb-2">hey {profileName} 👋</p>
                  <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-ink">
                    Hey bestieee! What's the tea? ☕
                  </h2>
                  <p className="mt-4 text-base md:text-lg text-ink/65 max-w-xl mx-auto">
                    I'm Zippy. Your certified yap partner. Ask me literally anything.
                  </p>
                </motion.div>

                <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl">
                  {SUGGESTED_PROMPTS.map((p, i) => (
                    <motion.button
                      key={p.text}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.15 + i * 0.04 }}
                      onClick={() => handlePromptClick(p)}
                      className="group text-left rounded-2xl border border-purple-100 bg-white/80 backdrop-blur px-4 py-4 text-sm text-ink/80 hover:border-purple-300 hover:bg-white hover:-translate-y-0.5 hover:shadow-soft transition-all"
                    >
                      <span className="flex items-start gap-3">
                        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-purple-50 text-purple-500 group-hover:bg-purple-100 transition">
                          <Wand2 size={14} />
                        </span>
                        <span className="leading-relaxed font-medium">{p.text}</span>
                      </span>
                    </motion.button>
                  ))}
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                  <button onClick={handleRandom} className="chip">
                    <Shuffle size={14} className="text-purple-500" /> Random prompt
                  </button>
                  <button onClick={() => { setRoastMode(true); textareaRef.current?.focus(); }} className={`chip ${roastMode ? '!border-pink-300 !bg-pink-50 !text-pink-700' : ''}`}>
                    <Flame size={14} className="text-pink-500" /> Roast mode
                  </button>
                  <button onClick={() => { setComplimentMode(true); textareaRef.current?.focus(); }} className={`chip ${complimentMode ? '!border-purple-300 !bg-purple-50 !text-purple-700' : ''}`}>
                    <Heart size={14} className="text-purple-500" /> Compliment mode
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6 pb-4">
                {activeMessages.map((msg, idx) => {
                  const isUser = msg.role === 'user';
                  const isLast = idx === activeMessages.length - 1;
                  const showTyping = isStreaming && isLast && !isUser && !msg.content;
                  return (
                    <div key={msg.id} className={`flex gap-3 md:gap-4 ${isUser ? 'justify-end' : 'justify-start'}`}>
                      {!isUser && (
                        <div className="mt-1 flex h-9 w-9 md:h-10 md:w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-200 to-pink-200 border border-white shadow-sm">
                          <Zippy mood={isStreaming && isLast ? 'typing' : 'happy'} size={30} float={false} />
                        </div>
                      )}

                      <div className={`max-w-[88%] md:max-w-[75%] min-w-0 ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
                        <div
                          className={`rounded-2xl px-4 py-3 shadow-bubble ${
                            isUser
                              ? 'bg-purple-100/90 text-ink rounded-br-md'
                              : 'bg-white border border-purple-100/80 text-ink rounded-bl-md'
                          }`}
                        >
                          {showTyping ? (
                            <div className="flex items-center gap-1.5 py-1 px-1">
                              <span className="typing-dot" />
                              <span className="typing-dot" />
                              <span className="typing-dot" />
                            </div>
                          ) : isUser ? (
                            <p className="whitespace-pre-wrap text-[0.95rem] leading-relaxed">{msg.content}</p>
                          ) : (
                            <div className="prose-zippy">
                              <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                components={{
                                  // `node` must not be spread onto the DOM element (React warning)
                                  code({ className, children, node: _node, ...props }) {
                                    void _node;
                                    const match = /language-([\w#+-]+)/.exec(className || '');
                                    const lang = match?.[1]?.toLowerCase();
                                    const codeStr = String(children).replace(/\n$/, '');
                                    const isInline = !match && !codeStr.includes('\n');
                                    if (isInline) {
                                      return (
                                        <code className={className} {...props}>
                                          {children}
                                        </code>
                                      );
                                    }
                                    return (
                                      <div className="relative group/code">
                                        <div className="absolute right-2 top-2 z-10">
                                          <CopyCodeButton code={codeStr} />
                                        </div>
                                        {lang && REGISTERED_LANGUAGES.has(lang) ? (
                                          <SyntaxHighlighter
                                            style={oneDark}
                                            language={lang}
                                            PreTag="div"
                                            customStyle={{ margin: 0, borderRadius: '1rem', padding: '1rem', fontSize: '0.83rem' }}
                                          >
                                            {codeStr}
                                          </SyntaxHighlighter>
                                        ) : (
                                          <pre className="m-0 overflow-x-auto rounded-2xl bg-[#1F1B2E] p-4 text-[0.83rem] leading-relaxed text-[#F5F3FF] border border-[#3B3455]">
                                            <code>{codeStr}</code>
                                          </pre>
                                        )}
                                      </div>
                                    );
                                  },
                                }}
                              >
                                {msg.content || ' '}
                              </ReactMarkdown>
                            </div>
                          )}
                        </div>

                        <div className={`mt-1.5 flex items-center gap-2 px-1 text-[11px] text-ink/35 ${isUser ? 'justify-end' : 'justify-start'}`}>
                          <span>{formatTime(msg.createdAt)}</span>
                          {!isUser && msg.content && !isStreaming && (
                            <>
                              <button
                                onClick={() => copyMessage(msg)}
                                className="inline-flex items-center gap-1 hover:text-purple-600 transition"
                                title="Copy"
                              >
                                {copiedId === msg.id ? <Check size={12} /> : <Copy size={12} />}
                                {copiedId === msg.id ? 'Copied' : 'Copy'}
                              </button>
                              {isLast && (
                                <button
                                  onClick={handleRegenerate}
                                  className="inline-flex items-center gap-1 hover:text-purple-600 transition"
                                  title="Regenerate"
                                >
                                  <RotateCcw size={12} /> Regenerate
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </div>

                      {isUser && (
                        <div className="mt-1 flex h-9 w-9 md:h-10 md:w-10 shrink-0 items-center justify-center rounded-2xl bg-purple-100 text-purple-700 font-bold text-sm border border-purple-200/60">
                          {profileName.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mx-auto w-full max-w-4xl px-4 md:px-6 pb-2">
            <div className="rounded-2xl border border-pink-200 bg-pink-50 px-4 py-3 text-sm text-pink-800 flex items-start justify-between gap-3">
              <p><span className="font-semibold">Oof:</span> {error}</p>
              <button onClick={() => setError(null)} className="text-pink-500 hover:text-pink-700"><X size={16} /></button>
            </div>
          </div>
        )}

        {/* Composer */}
        <div className="shrink-0 border-t border-purple-100/80 bg-[#FAF8FF]/90 backdrop-blur-xl px-4 md:px-6 py-4">
          <div className="mx-auto max-w-4xl">
            {/* quick actions */}
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <button onClick={handleRandom} className="inline-flex items-center gap-1.5 rounded-full border border-purple-100 bg-white px-3 py-1.5 text-xs font-medium text-ink/70 hover:border-purple-200 hover:text-purple-700 transition">
                <Shuffle size={13} /> Random
              </button>
              <button
                onClick={() => { setRoastMode(v => !v); setComplimentMode(false); }}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${roastMode ? 'border-pink-300 bg-pink-50 text-pink-700' : 'border-purple-100 bg-white text-ink/70 hover:border-pink-200 hover:text-pink-600'}`}
              >
                <Flame size={13} /> Roast mode {roastMode && 'ON'}
              </button>
              <button
                onClick={() => { setComplimentMode(v => !v); setRoastMode(false); }}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${complimentMode ? 'border-purple-300 bg-purple-50 text-purple-700' : 'border-purple-100 bg-white text-ink/70 hover:border-purple-200 hover:text-purple-600'}`}
              >
                <Heart size={13} /> Compliment mode {complimentMode && 'ON'}
              </button>
              {isStreaming && (
                <button onClick={stopStreaming} className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-100 transition">
                  Stop generating
                </button>
              )}
            </div>

            <div className="flex items-end gap-3 rounded-[1.75rem] border border-purple-200/80 bg-white shadow-soft p-2 pl-4 focus-within:border-purple-300 focus-within:ring-4 focus-within:ring-purple-100 transition">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => { setInput(e.target.value); autoResize(e.target); }}
                onKeyDown={onKeyDown}
                onPaste={(e) => {
                  const clipboard = e.clipboardData;
                  const text = clipboard?.getData('text/plain') || '';
                  const files = clipboard?.files ? Array.from(clipboard.files) : [];
                  const hasImage = files.some((f) => f.type.startsWith('image/'));
                  if (hasImage && !text.trim()) {
                    // Images aren't supported — don't let an image paste break the composer
                    e.preventDefault();
                    setError("I can't read images yet 🥺 Paste the error text or describe what you see instead.");
                  }
                }}
                placeholder={roastMode ? "Tell Zippy what to roast (playfully)..." : complimentMode ? "Tell Zippy what to hype up..." : "Ask Zippy anything... no thoughts are too random"}
                rows={1}
                className="flex-1 resize-none bg-transparent py-3 text-[0.95rem] text-ink placeholder:text-ink/35 outline-none max-h-[180px]"
                disabled={isStreaming}
              />
              <button
                onClick={() => sendMessage()}
                disabled={!input.trim() || isStreaming}
                className="h-11 w-11 shrink-0 inline-flex items-center justify-center rounded-full bg-primary text-white shadow-soft hover:shadow-glow hover:-translate-y-0.5 transition-all disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:shadow-soft"
                aria-label="Send message"
              >
                <Send size={18} />
              </button>
            </div>
            <p className="mt-2 text-center text-[11px] text-ink/40">
              Zippy can make mistakes. Double-check important stuff. Also, slang is intentional 💅
            </p>
          </div>
        </div>
      </div>

      {/* Settings modal */}
      <AnimatePresence>
        {showSettings && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-ink/25 backdrop-blur-sm" onClick={() => setShowSettings(false)} />
            <motion.div initial={{ opacity: 0, y: 16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.98 }} className="relative w-full max-w-lg rounded-3xl border border-purple-100 bg-white p-6 md:p-7 shadow-glow max-h-[90vh] overflow-y-auto">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-extrabold text-ink">Settings</h2>
                  <p className="text-sm text-ink/60 mt-1">Make Zippy feel like <em>your</em> bestie.</p>
                </div>
                <button onClick={() => setShowSettings(false)} className="rounded-xl p-2 text-ink/50 hover:bg-purple-50"><X size={18} /></button>
              </div>

              <div className="mt-6 space-y-5">
                <div>
                  <label className="block text-sm font-medium text-ink/80 mb-1.5">Your name</label>
                  <div className="flex gap-2">
                    <input
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="flex-1 rounded-2xl border border-purple-100 bg-lilac-50 px-4 py-3 text-sm outline-none focus:border-purple-300 focus:ring-2 focus:ring-purple-100"
                      placeholder="bestie"
                    />
                    <button onClick={saveName} className="btn-primary !py-2.5 !px-5 !text-sm">Save</button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-ink/80 mb-2">Default mood</label>
                  <div className="flex flex-wrap gap-2">
                    {MOODS.map((m) => (
                      <button
                        key={m.id}
                        onClick={() => handleMoodChange(m.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-sm font-medium transition ${mood === m.id ? 'border-purple-300 bg-purple-100 text-purple-800' : 'border-purple-100 bg-white text-ink/70 hover:bg-purple-50'}`}
                      >
                        <span>{m.emoji}</span>{m.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-purple-100 bg-lilac-50 p-4">
                  <p className="text-sm font-semibold text-ink">Connection status</p>
                  <div className="mt-2 text-sm text-ink/70 space-y-1">
                    <p><span className="text-ink/50">Mode:</span> {health?.demoMode ? <span className="text-amber-700 font-medium">Demo (no API key)</span> : <span className="text-green-700 font-medium">AI connected</span>}</p>
                    <p><span className="text-ink/50">Provider:</span> {health?.provider || 'unknown'}</p>
                    <p><span className="text-ink/50">Model:</span> {health?.model || 'unknown'}</p>
                  </div>
                  {health?.demoMode && (
                    <p className="mt-3 text-xs text-ink/55 leading-relaxed">
                      To enable real AI: copy <code className="bg-white px-1 rounded">.env.example</code> to <code className="bg-white px-1 rounded">.env</code>, set <code className="bg-white px-1 rounded">AI_API_KEY</code>, then restart the dev server.
                    </p>
                  )}
                </div>

                <div className="rounded-2xl border border-purple-100 bg-lilac-50 p-4">
                  <p className="text-sm font-semibold text-ink">Authentication</p>
                  <p className="mt-1 text-sm text-ink/65">
                    {supabaseConfigured
                      ? 'Supabase is configured. Google/email sign-in is available on the landing page.'
                      : 'Supabase is not configured. The app uses a local profile on this device.'}
                  </p>
                  {supabaseConfigured && (
                    <button onClick={handleSignOut} className="mt-3 inline-flex items-center gap-2 rounded-xl border border-purple-200 bg-white px-4 py-2 text-sm font-medium text-ink hover:bg-purple-50">
                      <LogOut size={15} /> Sign out
                    </button>
                  )}
                </div>

                <div className="rounded-2xl border border-pink-100 bg-pink-50/50 p-4">
                  <p className="text-sm font-semibold text-ink">Danger zone (but cute)</p>
                  <p className="mt-1 text-sm text-ink/65">Clear all local chat history from this browser.</p>
                  <button
                    onClick={() => {
                      if (confirm('Delete all local chats? This cannot be undone.')) {
                        saveConversations([]);
                        setConversations([]);
                        setActiveId(null);
                        navigate('/chat');
                        setShowSettings(false);
                      }
                    }}
                    className="mt-3 inline-flex items-center gap-2 rounded-xl border border-pink-200 bg-white px-4 py-2 text-sm font-medium text-pink-700 hover:bg-pink-50"
                  >
                    <Trash2 size={15} /> Clear all chats
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MoodPicker({ mood, onChange }: { mood: Mood; onChange: (m: Mood) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);
  const current = MOODS.find((m) => m.id === mood) || MOODS[0];

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 rounded-xl border border-purple-100 bg-white px-3 py-2 text-sm font-medium text-ink/80 hover:border-purple-200 hover:text-purple-700 transition"
        aria-label="Select mood"
      >
        <span>{current.emoji}</span>
        <span className="hidden sm:inline">{current.label}</span>
        <ChevronDown size={14} className={`text-ink/40 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            className="absolute right-0 top-full mt-2 w-64 rounded-2xl border border-purple-100 bg-white p-2 shadow-glow z-30"
          >
            <p className="px-3 py-2 text-[11px] font-bold tracking-[0.14em] uppercase text-ink/40">Zippy's mood</p>
            {MOODS.map((m) => (
              <button
                key={m.id}
                onClick={() => { onChange(m.id); setOpen(false); }}
                className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-purple-50 transition ${mood === m.id ? 'bg-purple-50' : ''}`}
              >
                <span className="text-base">{m.emoji}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-ink">{m.label}</p>
                  <p className="text-[11px] text-ink/45">{m.desc}</p>
                </div>
                {mood === m.id && <Check size={14} className="text-purple-600" />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CopyCodeButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(code);
          setCopied(true);
          setTimeout(() => setCopied(false), 1400);
        } catch {}
      }}
      className="rounded-lg bg-white/10 hover:bg-white/20 border border-white/10 px-2.5 py-1.5 text-[11px] font-medium text-white/80 backdrop-blur transition"
    >
      {copied ? 'Copied!' : 'Copy'}
    </button>
  );
}
