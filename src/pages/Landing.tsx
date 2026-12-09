import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Sparkles,
  MessageCircle,
  Brain,
  TrendingUp,
  Heart,
  Smile,
  Menu,
  X,
  Zap,
  Star,
  Shield,
} from 'lucide-react';
import Zippy from '../components/Zippy';
import { loadProfile, saveProfile } from '../lib/storage';
import { getSupabase, supabaseConfigured } from '../lib/supabase';

const BRAINROT_QUOTES = [
  "my attention span is on airplane mode but my vibes are on 5G",
  "touch grass? bestie i AM the grass. photosynthesizing rn.",
  "i don't have imposter syndrome, i'm just delulu in 4k",
  "today's forecast: 90% chance of slay with scattered brainrot",
  "POV: you're about to ask an AI something unhinged and it's ready",
  "not me being a chatbot with more personality than your ex",
  "brain cells? we share one. but it's a powerful one.",
  "this is your sign to romanticize your to-do list",
  "main character energy is free. take some. go on.",
  "i'm not procrastinating, i'm doing side quests",
];

const FLOATING_BUBBLES = [
  { text: "bro that's actually wild 💀", className: 'top-6 -left-2 md:-left-10 rotate-[-6deg]', delay: 0 },
  { text: "lowkey, you've got this.", className: 'top-24 -right-2 md:-right-8 rotate-[5deg]', delay: 0.4 },
  { text: "WAIT. I HAVE AN IDEA.", className: 'bottom-28 -left-4 md:-left-14 rotate-[4deg]', delay: 0.8 },
  { text: "it's giving main character energy ✨", className: 'bottom-6 -right-2 md:-right-6 rotate-[-4deg]', delay: 1.2 },
];

const FEATURES = [
  {
    icon: MessageCircle,
    title: 'Gen-Z Language',
    desc: 'From slay to delulu, Zippy speaks fluent internet. Naturally. Not like a millennial trying too hard.',
    color: 'bg-purple-100 text-purple-600',
  },
  {
    icon: Sparkles,
    title: 'Meme Energy',
    desc: 'Every conversation comes with a little chaos. Because boring answers are a skill issue.',
    color: 'bg-pink-100 text-pink-600',
  },
  {
    icon: Brain,
    title: 'Actually Smart',
    desc: 'Funny personality. Serious intelligence. Zippy can explain quantum physics and still keep it real.',
    color: 'bg-violet-100 text-violet-600',
  },
  {
    icon: TrendingUp,
    title: 'Trend Aware',
    desc: 'Knows internet culture and evolving trends. Chronically online so you don\'t have to be. (You still are though.)',
    color: 'bg-fuchsia-100 text-fuchsia-600',
  },
  {
    icon: Heart,
    title: 'Your AI Bestie',
    desc: 'Talk about literally anything. Homework, life hacks, business ideas, or 2 AM existential crises. Zero judgment.',
    color: 'bg-rose-100 text-rose-600',
  },
  {
    icon: Smile,
    title: 'Mood Reactions',
    desc: 'A mascot that actually reacts to your conversations. Zippy laughs, gasps, thinks, and celebrates with you.',
    color: 'bg-amber-100 text-amber-600',
  },
];

function pickQuote() {
  return BRAINROT_QUOTES[Math.floor(Math.random() * BRAINROT_QUOTES.length)];
}

export default function Landing() {
  const nav = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [quote, setQuote] = useState(() => pickQuote());
  const [profileName, setProfileName] = useState(() => loadProfile().name || 'bestie');
  const [zippyMood, setZippyMood] = useState<'happy' | 'wave' | 'laughing' | 'thinking' | 'shocked' | 'celebrating'>('wave');

  useEffect(() => {
    const t = setTimeout(() => setZippyMood('happy'), 2200);
    return () => clearTimeout(t);
  }, []);

  const handleStart = () => {
    nav('/chat');
  };

  const scrollTo = (id: string) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-surface text-ink overflow-x-hidden">
      {/* NAV */}
      <header className="sticky top-0 z-50 border-b border-purple-100/70 bg-[#FAF8FF]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-8">
          <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center gap-3 group">
            <div className="relative">
              <div className="absolute inset-0 rounded-2xl bg-purple-300/40 blur-md transition group-hover:blur-lg" />
              <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-200 to-pink-200 border border-white shadow-sm">
                <Zippy mood="happy" size={34} float={false} />
              </div>
            </div>
            <div className="leading-none text-left">
              <div className="font-extrabold text-xl tracking-tight text-ink">gen<span className="text-primary">Z</span>PT</div>
              <div className="text-[10px] font-semibold tracking-[0.18em] text-purple-400 uppercase mt-0.5">by zippy</div>
            </div>
          </button>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-ink/70">
            <button onClick={() => scrollTo('features')} className="hover:text-primary transition">Features</button>
            <button onClick={() => scrollTo('about')} className="hover:text-primary transition">About Zippy</button>
            <button onClick={() => scrollTo('vibes')} className="hover:text-primary transition">The Vibe</button>
            <button onClick={() => setShowAuth(true)} className="hover:text-primary transition">Sign in</button>
            <button onClick={handleStart} className="btn-primary !py-2.5 !px-5 !text-sm">
              Start Chatting <ArrowRight size={16} />
            </button>
          </nav>

          <button className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-purple-100 bg-white text-ink" onClick={() => setMobileOpen(v => !v)} aria-label="Toggle menu">
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-purple-100 bg-[#FAF8FF]/95 backdrop-blur-xl px-5 py-4 space-y-3">
            <button onClick={() => scrollTo('features')} className="block w-full text-left py-2 font-medium text-ink/80">Features</button>
            <button onClick={() => scrollTo('about')} className="block w-full text-left py-2 font-medium text-ink/80">About Zippy</button>
            <button onClick={() => scrollTo('vibes')} className="block w-full text-left py-2 font-medium text-ink/80">The Vibe</button>
            <button onClick={() => { setShowAuth(true); setMobileOpen(false); }} className="block w-full text-left py-2 font-medium text-ink/80">Sign in</button>
            <button onClick={handleStart} className="btn-primary w-full !mt-2">Start Chatting <ArrowRight size={16} /></button>
          </div>
        )}
      </header>

      {/* HERO */}
      <section className="relative hero-grid">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[-10%] left-[-5%] h-[420px] w-[420px] rounded-full bg-purple-200/40 blur-3xl" />
          <div className="absolute top-[20%] right-[-5%] h-[380px] w-[380px] rounded-full bg-pink-200/40 blur-3xl" />
          <div className="absolute bottom-0 left-[30%] h-[260px] w-[260px] rounded-full bg-fuchsia-100/60 blur-3xl" />
        </div>

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-5 py-16 md:px-8 md:py-24 lg:grid-cols-2 lg:gap-6">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-purple-200 bg-white/80 px-4 py-2 text-sm font-semibold text-purple-700 shadow-sm mb-6">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-pink-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-pink-500" />
              </span>
              Zippy is online and ready to yap
            </div>

            <h1 className="font-extrabold tracking-tight text-ink text-[2.6rem] leading-[1.05] sm:text-6xl lg:text-[4.2rem]">
              Your AI bestie is here.{' '}
              <span className="gradient-text">No cap.</span>{' '}
              <span className="inline-block">💅</span>
            </h1>

            <p className="mt-6 text-lg md:text-xl leading-relaxed text-ink/70 max-w-xl">
              Got questions? Random thoughts? Existential crises at 2 AM? Zippy's got you.
              Talk to an AI that actually speaks your language.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button onClick={handleStart} className="btn-primary text-base">
                Start Chatting <ArrowRight size={18} />
              </button>
              <button onClick={() => scrollTo('about')} className="btn-secondary text-base">
                Meet Zippy <Sparkles size={18} className="text-purple-500" />
              </button>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-ink/60">
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {['#D8CCFF', '#F5C6E7', '#FDE68A', '#BFE3D0'].map((c, i) => (
                    <div key={i} className="h-7 w-7 rounded-full border-2 border-white flex items-center justify-center text-[10px]" style={{ background: c }}>
                      {['✨','💀','🧠','🌸'][i]}
                    </div>
                  ))}
                </div>
                <span className="font-medium">vibes for every mood</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Shield size={15} className="text-purple-500" />
                <span>Demo mode works without API keys</span>
              </div>
            </div>

            {/* Daily brainrot */}
            <div className="mt-10 max-w-lg rounded-2xl border border-purple-100 bg-white/70 backdrop-blur p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.16em] uppercase text-purple-500 mb-1">Daily brainrot</p>
                  <p className="text-sm text-ink/80 leading-relaxed">"{quote}"</p>
                </div>
                <button
                  onClick={() => setQuote(pickQuote())}
                  className="shrink-0 rounded-xl border border-purple-100 bg-purple-50 px-3 py-2 text-xs font-semibold text-purple-700 hover:bg-purple-100 transition"
                  aria-label="New quote"
                >
                  reroll
                </button>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="relative mx-auto flex w-full max-w-[560px] items-center justify-center min-h-[420px] md:min-h-[520px]"
          >
            {/* glow behind mascot */}
            <div className="absolute top-1/2 left-1/2 h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-purple-200/70 via-pink-100/50 to-fuchsia-100/40 blur-2xl" />
            <div className="absolute top-1/2 left-1/2 h-[260px] w-[260px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-purple-200/40" />
            <div className="absolute top-1/2 left-1/2 h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-pink-200/30" />

            <div className="relative z-10">
              <Zippy
                mood={zippyMood}
                size={300}
                speech={zippyMood === 'wave' ? "hey bestie!! 👋" : "what's the tea? ☕"}
              />
            </div>

            {FLOATING_BUBBLES.map((b, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + b.delay, duration: 0.5 }}
                className={`absolute ${b.className} z-20 hidden sm:block`}
              >
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 4 + i * 0.5, repeat: Infinity, ease: 'easeInOut', delay: i * 0.3 }}
                  className="rounded-2xl border border-purple-100 bg-white/90 backdrop-blur px-4 py-2.5 text-sm font-medium text-ink/80 shadow-soft whitespace-nowrap"
                >
                  {b.text}
                </motion.div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* SOCIAL PROOF / VIBE STRIP */}
      <section className="border-y border-purple-100/70 bg-white/60">
        <div className="mx-auto max-w-7xl px-5 md:px-8 py-5 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-ink/60">
          <span className="font-semibold text-ink/80">Built for:</span>
          {['late-night overthinkers', 'homework warriors', 'idea generators', 'serial yappers', 'curious minds'].map((t) => (
            <span key={t} className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-purple-300" />
              {t}
            </span>
          ))}
        </div>
      </section>

      {/* ABOUT ZIPPY */}
      <section id="about" className="py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
            <div className="relative mx-auto w-full max-w-md">
              <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-purple-100 via-pink-50 to-white" />
              <div className="relative rounded-[2rem] border border-purple-100 bg-white/80 backdrop-blur p-8 md:p-10 shadow-soft">
                <div className="flex justify-center">
                  <Zippy mood="thinking" size={240} />
                </div>
                <div className="mt-6 grid grid-cols-4 gap-3">
                  {([
                    { m: 'happy', label: 'happy' },
                    { m: 'laughing', label: 'lol' },
                    { m: 'shocked', label: 'shook' },
                    { m: 'celebrating', label: 'slay' },
                  ] as const).map((item) => (
                    <button
                      key={item.m}
                      onClick={() => setZippyMood(item.m)}
                      className={`rounded-2xl border p-2 transition hover:-translate-y-1 ${zippyMood === item.m ? 'border-purple-300 bg-purple-50 shadow-sm' : 'border-purple-100 bg-white'}`}
                    >
                      <Zippy mood={item.m} size={52} float={false} />
                      <div className="mt-1 text-[10px] font-semibold text-ink/60 uppercase tracking-wide">{item.label}</div>
                    </button>
                  ))}
                </div>
                <p className="mt-4 text-center text-xs text-ink/45">tap a mood — Zippy's got range</p>
              </div>
            </div>

            <div>
              <span className="section-label"><Sparkles size={14} /> Meet Zippy</span>
              <h2 className="mt-5 text-3xl md:text-5xl font-extrabold tracking-tight text-ink leading-tight">
                Not a boring bot.{' '}
                <span className="gradient-text">A whole personality.</span>
              </h2>
              <p className="mt-5 text-lg text-ink/70 leading-relaxed max-w-xl">
                Zippy is the tiny chaotic-good blob living inside genZPT. It reacts to your messages,
                hypes you up, roasts you (lovingly), and actually helps you get stuff done.
              </p>
              <div className="mt-8 space-y-4">
                {[
                  { title: 'Reads the room', desc: 'Funny when you want fun. Serious when you need real help.' },
                  { title: 'Speaks internet', desc: 'Gen-Z slang, meme energy, and actual useful answers in one package.' },
                  { title: 'Main character support', desc: 'From homework to life advice to random 2 AM thoughts — Zippy shows up.' },
                ].map((item) => (
                  <div key={item.title} className="flex gap-4">
                    <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-purple-600">
                      <Star size={15} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-ink">{item.title}</h3>
                      <p className="text-sm text-ink/65 mt-0.5 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="py-20 md:py-28 bg-gradient-to-b from-white/40 to-purple-50/40 border-y border-purple-100/60">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="max-w-2xl mx-auto text-center">
            <span className="section-label"><Zap size={14} /> Features</span>
            <h2 className="mt-5 text-3xl md:text-5xl font-extrabold tracking-tight text-ink">
              Everything your group chat wishes it had
            </h2>
            <p className="mt-5 text-lg text-ink/65">
              Smart, funny, and actually useful. Zippy brings the vibes <em>and</em> the brain cells.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => {
              const Icon = f.icon;
              return (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.45, delay: i * 0.05 }}
                  className="group rounded-3xl border border-purple-100/80 bg-white/80 backdrop-blur p-7 shadow-sm hover:shadow-soft hover:-translate-y-1 transition-all duration-300"
                >
                  <div className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${f.color} transition-transform group-hover:scale-110 group-hover:rotate-[-3deg]`}>
                    <Icon size={22} />
                  </div>
                  <h3 className="mt-5 text-xl font-bold text-ink">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink/65">{f.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* VIBE / MOOD SHOWCASE */}
      <section id="vibes" className="py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="section-label"><Smile size={14} /> Mood modes</span>
              <h2 className="mt-5 text-3xl md:text-5xl font-extrabold tracking-tight text-ink leading-tight">
                Match your energy.{' '}
                <span className="gradient-text">Zippy adapts.</span>
              </h2>
              <p className="mt-5 text-lg text-ink/70 leading-relaxed max-w-xl">
                Feeling chaotic? Need a wholesome hype-up? Want a playful roast? Pick a mood and Zippy switches vibes instantly.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                {[
                  { emoji: '💀', label: 'Chaotic' },
                  { emoji: '🎀', label: 'Cute' },
                  { emoji: '🔥', label: 'Savage' },
                  { emoji: '🌸', label: 'Chill' },
                  { emoji: '🧠', label: 'Intellectual' },
                  { emoji: '👹', label: 'Unhinged' },
                ].map((m) => (
                  <div key={m.label} className="inline-flex items-center gap-2 rounded-full border border-purple-100 bg-white px-4 py-2.5 text-sm font-semibold text-ink shadow-sm">
                    <span>{m.emoji}</span> {m.label}
                  </div>
                ))}
              </div>
              <button onClick={handleStart} className="btn-primary mt-10">
                Try a mood <ArrowRight size={18} />
              </button>
            </div>

            <div className="relative">
              <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-purple-100/70 to-pink-100/50 blur-xl" />
              <div className="relative rounded-[2rem] border border-purple-100 bg-white/85 backdrop-blur p-6 md:p-8 shadow-soft space-y-4">
                <div className="flex items-center justify-between pb-4 border-b border-purple-100">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-purple-200 to-pink-200 flex items-center justify-center">
                      <Zippy mood="happy" size={30} float={false} />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-ink">Zippy</p>
                      <p className="text-xs text-purple-500 font-medium">chronically online • just now</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-700">💀 Chaotic</span>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-end">
                    <div className="max-w-[80%] rounded-2xl rounded-br-md bg-purple-100 px-4 py-3 text-sm text-ink">
                      explain quantum physics like I'm chronically online
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="h-8 w-8 shrink-0 rounded-xl bg-gradient-to-br from-purple-200 to-pink-200 flex items-center justify-center mt-1">
                      <Zippy mood="thinking" size={24} float={false} />
                    </div>
                    <div className="max-w-[85%] rounded-2xl rounded-bl-md bg-white border border-purple-100 px-4 py-3 text-sm text-ink/85 shadow-sm leading-relaxed">
                      <p className="font-semibold text-purple-700 mb-1">Ooh let me cook 🧠</p>
                      <p><strong>Superposition:</strong> your crush hasn't texted back, so they are BOTH into you and ghosting you until you check your phone. That's quantum energy.</p>
                      <p className="mt-2"><strong>Entanglement:</strong> two particles become cosmic besties. Change one, the other reacts instantly. Long-distance friendship but make it physics.</p>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <div className="max-w-[80%] rounded-2xl rounded-br-md bg-purple-100 px-4 py-3 text-sm text-ink">
                      wait that actually makes sense 💀
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="h-8 w-8 shrink-0 rounded-xl bg-gradient-to-br from-purple-200 to-pink-200 flex items-center justify-center mt-1">
                      <Zippy mood="celebrating" size={24} float={false} />
                    </div>
                    <div className="max-w-[85%] rounded-2xl rounded-bl-md bg-white border border-purple-100 px-4 py-3 text-sm text-ink/85 shadow-sm">
                      No cap, you just understood quantum mechanics through delulu. That's actually genius behavior. ✨
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-20 md:py-28 px-5 md:px-8">
        <div className="mx-auto max-w-6xl relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-[#8B6AE8] via-[#B07AE8] to-[#E8A0C8] p-10 md:p-16 text-white shadow-glow">
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '24px 24px' }} />
          <div className="absolute -top-20 -right-20 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-16 -left-10 h-56 w-56 rounded-full bg-pink-300/20 blur-2xl" />

          <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-sm font-semibold backdrop-blur border border-white/20">
                <Sparkles size={14} /> your new favorite tab
              </p>
              <h2 className="mt-6 text-4xl md:text-6xl font-extrabold tracking-tight leading-[1.05]">
                Stop talking to boring bots.
              </h2>
              <p className="mt-5 text-xl text-white/85 max-w-lg">
                Come vibe with Zippy. Get real answers, real personality, and zero "as an AI language model" energy.
              </p>
              <div className="mt-9 flex flex-wrap gap-4">
                <button onClick={handleStart} className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 font-bold text-purple-700 shadow-lg hover:-translate-y-0.5 transition-all">
                  Let's Go 🚀
                </button>
                <button onClick={() => scrollTo('about')} className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/10 px-7 py-3.5 font-semibold text-white backdrop-blur hover:bg-white/15 transition-all">
                  Meet Zippy
                </button>
              </div>
            </div>
            <div className="flex justify-center lg:justify-end">
              <div className="relative">
                <div className="absolute inset-0 scale-125 rounded-full bg-white/10 blur-2xl" />
                <Zippy mood="celebrating" size={280} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-purple-100 bg-white/50 py-10">
        <div className="mx-auto max-w-7xl px-5 md:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-purple-200 to-pink-200">
              <Zippy mood="happy" size={28} float={false} />
            </div>
            <div>
              <div className="font-extrabold text-ink">gen<span className="text-primary">Z</span>PT</div>
              <p className="text-xs text-ink/50">Your AI bestie is chronically online.</p>
            </div>
          </div>
          <div className="flex items-center gap-6 text-sm text-ink/60">
            <button onClick={() => scrollTo('features')} className="hover:text-primary transition">Features</button>
            <button onClick={() => scrollTo('about')} className="hover:text-primary transition">About</button>
            <Link to="/chat" className="hover:text-primary transition">Chat</Link>
          </div>
          <p className="text-xs text-ink/45">
            Built with 💜 and chaotic energy. Not affiliated with OpenAI/ChatGPT.
          </p>
        </div>
      </footer>

      {/* AUTH MODAL */}
      {showAuth && (
        <AuthModal
          onClose={() => setShowAuth(false)}
          profileName={profileName}
          onSaveName={(name) => {
            const p = { ...loadProfile(), name: name.trim() || 'bestie', isGuest: true };
            saveProfile(p);
            setProfileName(p.name);
            setShowAuth(false);
          }}
        />
      )}
    </div>
  );
}

function AuthModal({
  onClose,
  profileName,
  onSaveName,
}: {
  onClose: () => void;
  profileName: string;
  onSaveName: (name: string) => void;
}) {
  const [name, setName] = useState(profileName);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const supa = getSupabase();

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supa) return;
    setLoading(true);
    setMsg(null);
    try {
      if (mode === 'signup') {
        const { error } = await supa.auth.signUp({ email, password, options: { data: { name } } });
        if (error) throw error;
        setMsg('Account created! Check your email to confirm, then sign in. ✨');
      } else {
        const { error } = await supa.auth.signInWithPassword({ email, password });
        if (error) throw error;
        saveProfile({ name: name || email.split('@')[0], email, isGuest: false });
        onClose();
      }
    } catch (err: any) {
      setMsg(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    if (!supa) return;
    setLoading(true);
    setMsg(null);
    try {
      const { error } = await supa.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin + '/chat' },
      });
      if (error) throw error;
    } catch (err: any) {
      setMsg(err.message || 'Google sign-in failed.');
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#25213A]/30 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="relative w-full max-w-md rounded-3xl border border-purple-100 bg-white p-6 md:p-7 shadow-glow"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-ink">Sign in to genZPT</h2>
            <p className="text-sm text-ink/60 mt-1">
              {supabaseConfigured ? 'Sync your vibe across devices.' : 'Set your name for a personalized vibe.'}
            </p>
          </div>
          <button onClick={onClose} className="rounded-xl p-2 text-ink/50 hover:bg-purple-50 hover:text-ink">
            <X size={18} />
          </button>
        </div>

        <div className="mt-6 space-y-4">
          <label className="block">
            <span className="text-sm font-medium text-ink/80">What should Zippy call you?</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="bestie"
              className="mt-1.5 w-full rounded-2xl border border-purple-100 bg-lilac-50 px-4 py-3 text-sm outline-none focus:border-purple-300 focus:ring-2 focus:ring-purple-100"
            />
          </label>

          {!supabaseConfigured ? (
            <>
              <div className="rounded-2xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                <span className="font-semibold">Demo mode:</span> Supabase isn't configured, so full auth is disabled. You can still use Zippy with a local profile. Add <code className="bg-amber-100 px-1 rounded">VITE_SUPABASE_URL</code> and <code className="bg-amber-100 px-1 rounded">VITE_SUPABASE_ANON_KEY</code> to enable Google/email sign-in.
              </div>
              <button onClick={() => onSaveName(name)} className="btn-primary w-full">Save & continue</button>
            </>
          ) : (
            <>
              <button
                onClick={handleGoogle}
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-3 rounded-2xl border border-purple-100 bg-white px-4 py-3 font-semibold text-ink hover:bg-purple-50 transition disabled:opacity-60"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC5E" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                Continue with Google
              </button>

              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-purple-100" />
                <span className="text-xs text-ink/40 font-medium">or</span>
                <div className="h-px flex-1 bg-purple-100" />
              </div>

              <form onSubmit={handleEmailAuth} className="space-y-3">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  required
                  className="w-full rounded-2xl border border-purple-100 bg-lilac-50 px-4 py-3 text-sm outline-none focus:border-purple-300 focus:ring-2 focus:ring-purple-100"
                />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  required
                  minLength={6}
                  className="w-full rounded-2xl border border-purple-100 bg-lilac-50 px-4 py-3 text-sm outline-none focus:border-purple-300 focus:ring-2 focus:ring-purple-100"
                />
                {msg && <p className="text-sm text-purple-700 bg-purple-50 border border-purple-100 rounded-xl px-3 py-2">{msg}</p>}
                <button type="submit" disabled={loading} className="btn-primary w-full">
                  {loading ? 'One sec...' : mode === 'signup' ? 'Create account' : 'Sign in'}
                </button>
              </form>

              <p className="text-sm text-center text-ink/60">
                {mode === 'signin' ? "No account? " : "Already have one? "}
                <button onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setMsg(null); }} className="text-purple-700 font-semibold hover:underline">
                  {mode === 'signin' ? 'Sign up' : 'Sign in'}
                </button>
              </p>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
