# genZPT — Your AI Bestie 💀✨

**genZPT** is a personality-driven AI chatbot that talks like your funniest, chronically online Gen-Z best friend.  
Powered by **Zippy**, an original animated mascot with main character energy.

> "No cap, we're smarter than your group chat."

![Zippy](./public/zippy.svg)

---

## What it is

genZPT is not a generic chatbot clone. It's a full-stack web app with:

- A polished landing page and a real chat application
- **Zippy** — an original animated SVG mascot with multiple moods/reactions
- A Gen-Z personality engine (mood modes, roast mode, compliment mode)
- Streaming AI responses through a secure backend
- Demo mode that works without any API keys
- Local persistent chat history (and optional Supabase hooks for auth + sync)

---

## Features

- **Gen-Z personality engine** — natural slang, meme energy, and context-aware tone
- **Mood selector** — Default, Chaotic 💀, Cute 🎀, Savage 🔥, Chill 🌸, Intellectual 🧠, Unhinged 👹
- **Roast mode** — playful, harmless roasts (never mean)
- **Compliment mode** — over-the-top wholesome hype
- **Streaming responses** — real-time SSE streaming from the backend
- **Markdown + code highlighting** — formatted answers with syntax-highlighted code blocks
- **Chat history** — conversations saved in localStorage
- **Share/copy conversation** — copy or use native share
- **Random prompt generator** — for when your brain is buffering
- **Daily brainrot quote** — a fresh chaotic quote on the landing page
- **Responsive design** — works on desktop and mobile
- **Demo mode** — fully usable UI + on-brand sample replies without API keys
- **Provider abstraction** — works with OpenAI-compatible APIs (OpenAI, Groq, OpenRouter, Together, Ollama)

---

## Tech stack

| Layer | Tech |
|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide Icons |
| Markdown | react-markdown, remark-gfm, react-syntax-highlighter |
| Backend | Node.js, Express, SSE streaming |
| AI | OpenAI-compatible Chat Completions API (configurable provider) |
| Persistence | LocalStorage by default; Supabase client wired for optional auth/history |
| Auth (optional) | Supabase (Google OAuth + email/password) when configured |

---

## Project structure

```text
genzpt/
├── public/
│   └── zippy.svg              # Zippy favicon/mascot asset
├── server/
│   ├── index.ts               # Express API server (chat + health + static serving)
│   └── personality.ts         # Zippy system prompt + mood personalities
├── src/
│   ├── components/
│   │   └── Zippy.tsx          # Animated mascot component (expressions/reactions)
│   ├── lib/
│   │   ├── api.ts             # Frontend API client (SSE streaming)
│   │   ├── storage.ts         # LocalStorage persistence for chats/profile
│   │   └── supabase.ts        # Optional Supabase client (safe when unconfigured)
│   ├── pages/
│   │   ├── Landing.tsx        # Landing page
│   │   └── ChatPage.tsx       # Main chat application
│   ├── App.tsx                # Routes
│   ├── main.tsx               # Entry point
│   ├── index.css              # Tailwind + custom styles
│   ├── types.ts               # Shared types
│   └── vite-env.d.ts
├── .env.example
├── package.json
├── tailwind.config.js
├── vite.config.ts
└── README.md
```

---

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment (optional but recommended)

Copy the example env file:

```bash
cp .env.example .env
```

Then add your AI provider settings. **The app runs without this in demo mode.**

### 3. Run in development

```bash
npm run dev
```

This starts:
- Vite frontend on **http://localhost:5173**
- Express API server on **http://localhost:3001** (proxied via Vite)

Open http://localhost:5173

### 4. Build for production

```bash
npm run build
```

### 5. Run production build

```bash
npm start
```

This serves the built frontend + API from the Express server on `http://localhost:3001`.

---

## Environment variables

Create a `.env` file (see `.env.example`):

### AI (enables real AI responses)

```env
# Provider: openai | groq | openrouter | together | ollama
AI_PROVIDER=openai

# API key for the chosen provider
AI_API_KEY=your_key_here

# Model name
AI_MODEL=gpt-4o-mini

# Optional custom base URL (for OpenAI-compatible providers)
# Groq:       https://api.groq.com/openai/v1
# OpenRouter: https://openrouter.ai/api/v1
# Together:   https://api.together.xyz/v1
# Ollama:     http://localhost:11434/v1
AI_BASE_URL=

# Server port (default 3001)
PORT=3001
```

### Supabase (optional, for auth)

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

If Supabase is not configured:
- the app still works fully with local profile + localStorage chat history
- the sign-in modal shows a friendly "demo/local mode" message

If Supabase **is** configured:
- Google and email/password auth UI is enabled
- you can extend `src/lib/storage.ts` to sync conversations to Supabase tables

---

## Demo mode vs real AI mode

### Demo mode (no API key)
- The full UI works
- Zippy's personality, moods, roast/compliment modes, and animations work
- Chat endpoint returns on-brand **sample** streaming replies (clearly labeled as demo mode in the UI and `/api/health`)
- No fake "real AI" claims

### Real AI mode (API key configured)
- Requests go to your configured OpenAI-compatible provider
- Real streaming responses
- Zippy personality system prompt + mood modifiers are applied server-side
- API key stays on the server (never exposed to frontend)

Check status anytime:

```bash
curl http://localhost:3001/api/health
```

---

## How the personality engine works

Zippy's behavior is defined in `server/personality.ts`.

- A core system prompt sets tone, rules, and safety boundaries
- Mood modifiers (Chaotic/Cute/Savage/Chill/Intellectual/Unhinged) are appended based on the selected mood
- Roast/Compliment toggles add one-shot instructions per request
- The server keeps API keys secret and streams responses via SSE

Safety/quality rules baked into the prompt:
- no forced slang in every sentence
- technical questions get accurate answers first
- serious/sensitive topics get mature, empathetic responses
- no pretending to be human or to know unknown trends
- no mean/hateful/abusive output

---

## API

### `GET /api/health`
Returns server status and whether real AI is configured.

### `POST /api/chat`
Streams a chat response as Server-Sent Events (SSE).

Request body:

```json
{
  "messages": [{ "role": "user", "content": "hello" }],
  "mood": "chaotic",
  "roastMode": false,
  "complimentMode": false
}
```

SSE events:
- `data: {"delta":"..."}` — streamed text chunk
- `data: {"done":true}` — stream complete
- `data: {"error":"..."}` — error

---

## Notes

- Chat history is stored locally in your browser (`localStorage`).
- To clear it: use **Settings > Danger zone** in the chat app.
- The mascot is original SVG/CSS/Framer Motion (no stock mascot assets).
- The app is designed to be easy to extend with real Supabase-backed conversation sync.

---

## Scripts

```bash
npm run dev        # Run frontend + backend in development
npm run dev:client # Run Vite only
npm run dev:server # Run API server only
npm run build      # Typecheck + production build
npm start          # Run production server (serves dist + API)
```

---

Made with 💜 and chaotic energy.  
**genZPT** — because boring bots are mid.
