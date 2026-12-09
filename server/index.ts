import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  buildSystemPrompt,
  getProviderConfig,
  isConfigured,
  isOllamaUnreachableInProd,
  probeProvider,
  sanitizeMessages,
  VALID_MOODS,
  NO_KEY_PROVIDERS,
  type CleanMessage,
  type Mood,
} from './personality.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(cors());
app.use(express.json({ limit: '1mb' }));

interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface ChatRequest {
  messages: ChatMessage[];
  mood?: Mood;
  roastMode?: boolean;
  complimentMode?: boolean;
}

app.get('/api/health', async (_req, res) => {
  const { provider, model } = getProviderConfig();
  const configured = isConfigured();
  const unreachableLocalOllama = isOllamaUnreachableInProd();
  const probe = configured && !unreachableLocalOllama ? await probeProvider() : { ok: false, status: null };
  const providerOk = configured && !unreachableLocalOllama && probe.ok;
  const demoMode = !providerOk;
  const providerStatus = !configured
    ? 'not_configured'
    : unreachableLocalOllama
      ? 'local_only_in_production'
      : probe.ok
        ? 'ok'
        : probe.status
          ? 'auth_failed_or_unavailable'
          : 'unreachable';
  res.json({
    ok: true,
    name: 'genZPT',
    mascot: 'Zippy',
    configured,
    demoMode,
    providerStatus,
    provider: providerOk ? provider : 'demo',
    model: providerOk ? model : 'demo-zippy-v1',
    message: providerOk
      ? 'Zippy is online and ready to yap.'
      : demoMode && configured
        ? 'Provider is configured but not responding as expected — running in demo mode. Check AI_PROVIDER / AI_MODEL / AI_BASE_URL / AI_API_KEY.'
        : 'Running in demo mode. Add AI_API_KEY to enable real AI responses.',
  });
});

function buildModeInstruction(body: ChatRequest): string {
  const parts: string[] = [];
  if (body.roastMode) {
    parts.push('ROAST MODE IS ON: The user asked for a playful roast. Be witty, spicy, and funny, but NEVER cruel, hateful, or hurtful. No attacks on identity, appearance, trauma, or insecurities. Keep it light and obviously playful.');
  }
  if (body.complimentMode) {
    parts.push('COMPLIMENT MODE IS ON: Hype the user up with an over-the-top, wholesome, funny compliment. Make them feel like the main character.');
  }
  return parts.join('\n');
}

function getDemoReply(messages: CleanMessage[], mood: Mood, roastMode?: boolean, complimentMode?: boolean): string {
  const lastUser = [...messages].reverse().find((m) => m.role === 'user')?.content.toLowerCase() || '';
  const name = 'bestie';

  if (roastMode) {
    const roasts = [
      `Okay ${name}, gentle roast incoming 💀\n\nYou give "I have 47 tabs open and 0 of them are the one I need" energy. Your brain is basically a browser with too many extensions installed.\n\nBut fr? That chaotic multitasking aura also means you're curious about everything. Lowkey iconic. Now close 3 tabs. You know which ones. 😌`,
      `Not me about to roast you with love 🔥\n\nYou strike me as the type to say "I'll do it in 5 minutes" and then enter a 2-hour side quest. That's not procrastination, that's an *adventure arc*.\n\nHonestly though? Main character behavior. Just maybe set a timer next time, legend.`,
    ];
    return roasts[Math.floor(Math.random() * roasts.length)];
  }

  if (complimentMode) {
    return `STOP. Everyone be quiet. ${name} just entered the chat. 🎀✨\n\nYou have the kind of energy that makes Wi-Fi connect faster and group chats actually respond. Your vibe? Immaculate. Your potential? Actually scary (in a good way). \n\nNo cap, you're giving main character with a deluxe soundtrack. Keep being you, periodt. 💖`;
  }

  if (lastUser.includes('quantum')) {
    return `Ooh okay, let me cook 🧠✨\n\n**Quantum physics, but make it chronically online:**\n\n- **Superposition:** Imagine your crush hasn't texted back. Until you check your phone, they are BOTH "into you" and "ghosting you" at the same time. That messy in-between? Superposition energy.\n- **Entanglement:** Two particles become besties on a cosmic level. Change one, the other reacts instantly — even if it's on the other side of the universe. Long-distance friendship, but make it physics.\n- **Observer effect:** The moment you look at the situation, it changes. Basically like when you open Instagram to "just check one thing" and suddenly your whole mood shifts.\n\n**The real tea:** quantum stuff is tiny-particle behavior where normal rules get weird. It's not magic — it's just nature being extra at the smallest scale.\n\n*Demo mode note: connect an AI API key and I'll go even deeper, no cap.*`;
  }

  if (lastUser.includes('business') || lastUser.includes('idea')) {
    return `Bet, let's cook up a business idea 💅🚀\n\n**Idea: "VibeCheck" — a mood-based productivity app**\n\n- **The problem:** productivity apps treat you like a robot. Some days you're in goblin mode, some days you're CEO-core.\n- **The fix:** an app that asks for your vibe first (chaotic, chill, locked in, cooked) and gives you tasks that match your energy.\n- **Features:**\n  - tiny "doable right now" tasks when your brain is fried\n  - focus mode when you're locked in\n  - a cute mascot that hypes you up (mascots are undefeated)\n  - weekly recap with funny but useful insights\n- **Why it could slap:** it's practical *and* relatable. People don't need another boring to-do list; they need one that understands their lore.\n\nWant me to turn this into a full pitch? (Also, I'm in demo mode rn — add an API key for real-time brainstorming.)`;
  }

  if (lastUser.includes('life hack')) {
    return `Lowkey life hack drop incoming 🌸\n\n**The "ugly first draft" rule:**\nWhen you can't start something, make the worst possible version on purpose.\n\n- Essay? Write a messy paragraph.\n- Project? Build the ugliest prototype.\n- Workout? Do 5 minutes.\n\nYour brain hates "perfect." It loves "easy and a little silly." Once you start, momentum does the heavy lifting.\n\nIt's giving: anti-procrastination cheat code. No cap.`;
  }

  if (lastUser.includes('bored') || lastUser.includes('entertain')) {
    return `Say less, entertainment mode activated 🎭\n\nOkay quick vibe menu:\n1. I can roast you (lovingly, I'm not a villain).\n2. I can drop an unhinged fun fact.\n3. I can help you cook up a chaotic business idea.\n4. I can explain something smart in the dumbest funniest way possible.\n\nPick your poison, bestie. Or just type "surprise me" and let me cook. 👀\n\n*P.S. I'm in demo mode right now, but still serving personality.*`;
  }

  if (/\bfacts?\b/.test(lastUser)) {
    return `Okay here's an unhinged but real fact 🫠\n\n**Wombat poop is cube-shaped.** Like actual little cubes.\n\nWhy? Their intestines shape it that way, and the cubes don't roll away, which helps wombats mark their territory. Nature really said "let's make this practical AND weird."\n\nThat's it. That's the fact. You're welcome for this cursed knowledge. 💀`;
  }

  if (/^\s*(hi+|hello|hey|yo+|hiya|sup)\b/i.test(lastUser)) {
    return `Yooo bestie!! Zippy has entered the chat 💜\n\nI'm your AI bestie with main character energy. Ask me something smart, chaotic, random, or deeply unnecessary. I'm here for all of it.\n\nSo... what's the tea? ☕`;
  }

  const moodFlavor: Record<Mood, string> = {
    default: 'I heard you loud and clear.',
    chaotic: 'My brain just did a backflip reading that.',
    cute: 'Aww okay, I love this for us.',
    savage: 'Bold message. Respect.',
    chill: 'Vibes received.',
    intellectual: 'Interesting prompt. Let us unpack it.',
    unhinged: 'That message just activated a forbidden neuron.',
  };

  const snippet = (messages[messages.length - 1]?.content || '...').replace(/\s+/g, ' ').replace(/["'`]/g, '').slice(0, 120);
  return `${moodFlavor[mood] || moodFlavor.default} ✨\n\nYou said: "${snippet}"\n\nI can totally help with this. In **demo mode** I'm giving you a playful sample response, but once you add an API key in \`.env\` (see \`.env.example\`), I'll switch to real AI replies with full Zippy brainpower.\n\n**What I can do when fully connected:**\n- answer questions with real context\n- help with code, writing, ideas, and homework\n- explain complex stuff in plain language\n- keep the same Gen-Z bestie vibe\n\nSo yeah... lowkey excited to go full power. Want to try one of the suggested prompts?`;
}

async function streamDemoReply(res: express.Response, text: string, fallback = false) {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  // Stream in small chunks for a natural feel
  const chunks = text.match(/.{1,18}(\s|$)/g) || [text];
  for (const chunk of chunks) {
    res.write(`data: ${JSON.stringify({ delta: chunk })}\n\n`);
    await new Promise((r) => setTimeout(r, 18));
  }
  res.write(`data: ${JSON.stringify({ done: true, demo: true, fallback })}\n\n`);
  res.end();
}

app.post('/api/chat', async (req, res) => {
  try {
    const body = (req.body || {}) as ChatRequest;
    const mood = (VALID_MOODS as string[]).includes(body.mood || '') ? (body.mood as Mood) : 'default';
    const roastMode = Boolean(body.roastMode);
    const complimentMode = Boolean(body.complimentMode);

    const trimmed = sanitizeMessages(body.messages);

    if (trimmed.length === 0) {
      res.status(400).json({ error: 'messages are required' });
      return;
    }

    if (!isConfigured()) {
      const reply = getDemoReply(trimmed, mood, roastMode, complimentMode);
      await streamDemoReply(res, reply);
      return;
    }

    const { provider, apiKey, model, baseUrl } = getProviderConfig();
    const modeInstruction = buildModeInstruction(body);
    const systemPrompt = buildSystemPrompt(mood) + (modeInstruction ? `\n\n${modeInstruction}` : '');

    const payload = {
      model,
      messages: [{ role: 'system', content: systemPrompt }, ...trimmed],
      stream: true,
      temperature: mood === 'intellectual' ? 0.6 : 0.9,
      max_tokens: 1200,
    };

    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (apiKey && !NO_KEY_PROVIDERS.has(provider)) headers.Authorization = `Bearer ${apiKey}`;
    if (provider === 'openrouter') {
      headers['HTTP-Referer'] = process.env.VITE_APP_URL || 'http://localhost:5173';
      headers['X-Title'] = 'genZPT';
    }

    // Timeout applies only until the first token arrives (long generations
    // must not be aborted mid-stream; local Ollama cold starts can be slow)
    const upstreamController = new AbortController();
    const firstTokenTimer = setTimeout(() => upstreamController.abort(), 90_000);

    let upstream: Response;
    try {
      upstream = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
        signal: upstreamController.signal,
      });
    } catch (fetchError) {
      clearTimeout(firstTokenTimer);
      // Network/DNS/timeout (e.g. Ollama not running) — never break the chat.
      console.error('Upstream fetch failed:', fetchError);
      await streamDemoReply(res, getDemoReply(trimmed, mood, roastMode, complimentMode), true);
      return;
    }

    if (!upstream.ok || !upstream.body) {
      clearTimeout(firstTokenTimer);
      const status = upstream.status;
      const errText = await upstream.text().catch(() => '');
      console.error('Upstream error:', status, errText.slice(0, 500));
      // Fall back silently: the UI surfaces demo mode via its banner/meta,
      // not by polluting the chat bubble with technical error text.
      await streamDemoReply(res, getDemoReply(trimmed, mood, roastMode, complimentMode), true);
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const reader = upstream.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let sentAnyDelta = false;
    let streamErrored = false;

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmedLine = line.trim();
          if (!trimmedLine.startsWith('data:')) continue;
          const data = trimmedLine.replace(/^data:\s*/, '');
          if (data === '[DONE]') {
            // Flush any buffered remainder, then finish cleanly
            if (buffer.trim()) {
              try {
                const parsed = JSON.parse(buffer.trim().replace(/^data:\s*/, ''));
                const delta = parsed.choices?.[0]?.delta?.content;
                if (delta) {
                  res.write(`data: ${JSON.stringify({ delta })}\n\n`);
                  sentAnyDelta = true;
                }
              } catch {
                // ignore trailing partial chunk
              }
            }
            if (!sentAnyDelta) {
              await streamDemoReply(res, getDemoReply(trimmed, mood, roastMode, complimentMode), true);
              return;
            }
            res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
            res.end();
            return;
          }
          try {
            const parsed = JSON.parse(data);
            // Some providers surface errors mid-stream as an `error` field
            if (parsed.error && !sentAnyDelta) streamErrored = true;
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta) {
              clearTimeout(firstTokenTimer);
              res.write(`data: ${JSON.stringify({ delta })}\n\n`);
              sentAnyDelta = true;
            }
          } catch {
            // ignore partial JSON
          }
        }
      }
    } catch (streamError) {
      console.error('Upstream stream failed:', streamError);
      if (!sentAnyDelta && !res.writableEnded) {
        await streamDemoReply(res, getDemoReply(trimmed, mood, roastMode, complimentMode), true);
        return;
      }
      if (!res.writableEnded) {
        res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
        res.end();
      }
      return;
    }

    if (!sentAnyDelta) {
      // Provider ended without usable content — fall back instead of an empty bubble
      await streamDemoReply(res, getDemoReply(trimmed, mood, roastMode, complimentMode), true);
      return;
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (error: any) {
    console.error('Chat error:', error);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Something went wrong', detail: error?.message || 'Unknown error' });
    } else {
      res.write(`data: ${JSON.stringify({ error: 'Stream interrupted' })}\n\n`);
      res.end();
    }
  }
});

// Serve built frontend in production
const distPath = path.resolve(__dirname, '../dist');
app.use(express.static(distPath));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  res.sendFile(path.join(distPath, 'index.html'), (err) => {
    if (err) next();
  });
});

app.listen(PORT, () => {
  console.log(`genZPT server running on http://localhost:${PORT}`);
  console.log(`Mode: ${isConfigured() ? 'AI connected' : 'DEMO (no API key configured)'}`);
});
