import { buildSystemPrompt, getProviderConfig, isConfigured, sanitizeMessages, VALID_MOODS, NO_KEY_PROVIDERS } from './_personality.js';

export const config = {
  maxDuration: 60,
};

function buildModeInstruction(body) {
  const parts = [];
  if (body.roastMode) {
    parts.push('ROAST MODE IS ON: The user asked for a playful roast. Be witty, spicy, and funny, but NEVER cruel, hateful, or hurtful. No attacks on identity, appearance, trauma, or insecurities. Keep it light and obviously playful.');
  }
  if (body.complimentMode) {
    parts.push('COMPLIMENT MODE IS ON: Hype the user up with an over-the-top, wholesome, funny compliment. Make them feel like the main character.');
  }
  return parts.join('\n');
}

function getDemoReply(messages, mood, roastMode, complimentMode) {
  const lastUser = [...messages].reverse().find((m) => m.role === 'user')?.content.toLowerCase() || '';
  const name = 'bestie';
  if (roastMode) return `Okay ${name}, gentle roast incoming 💀\n\nYou give "I have 47 tabs open and 0 of them are the one I need" energy. Your brain is basically a browser with too many extensions installed.\n\nBut fr? That chaotic multitasking aura also means you're curious about everything. Lowkey iconic. Now close 3 tabs. You know which ones. 😌`;
  if (complimentMode) return `STOP. Everyone be quiet. ${name} just entered the chat. 🎀✨\n\nYou have the kind of energy that makes Wi-Fi connect faster and group chats actually respond. Your vibe? Immaculate. Your potential? Actually scary (in a good way).\n\nNo cap, you're giving main character with a deluxe soundtrack. Keep being you, periodt. 💖`;
  if (lastUser.includes('quantum')) return `Ooh okay, let me cook 🧠✨\n\n**Quantum physics, but make it chronically online:**\n\n- **Superposition:** Imagine your crush hasn't texted back. Until you check your phone, they are BOTH "into you" and "ghosting you" at the same time. That messy in-between? Superposition energy.\n- **Entanglement:** Two particles become besties on a cosmic level. Change one, the other reacts instantly — even if it's on the other side of the universe. Long-distance friendship, but make it physics.\n- **Observer effect:** The moment you look at the situation, it changes. Basically like when you open Instagram to "just check one thing" and suddenly your whole mood shifts.\n\n**The real tea:** quantum stuff is tiny-particle behavior where normal rules get weird. It's not magic — it's just nature being extra at the smallest scale.\n\n*Demo mode note: connect an AI API key and I'll go even deeper, no cap.*`;
  if (lastUser.includes('business') || lastUser.includes('idea')) return `Bet, let's cook up a business idea 💅🚀\n\n**Idea: "VibeCheck" — a mood-based productivity app**\n\n- **The problem:** productivity apps treat you like a robot. Some days you're in goblin mode, some days you're CEO-core.\n- **The fix:** an app that asks for your vibe first (chaotic, chill, locked in, cooked) and gives you tasks that match your energy.\n- **Features:**\n  - tiny "doable right now" tasks when your brain is fried\n  - focus mode when you're locked in\n  - a cute mascot that hypes you up (mascots are undefeated)\n  - weekly recap with funny but useful insights\n- **Why it could slap:** it's practical *and* relatable. People don't need another boring to-do list; they need one that understands their lore.\n\nWant me to turn this into a full pitch? (Also, I'm in demo mode rn — add an API key for real-time brainstorming.)`;
  if (lastUser.includes('life hack')) return `Lowkey life hack drop incoming 🌸\n\n**The "ugly first draft" rule:**\nWhen you can't start something, make the worst possible version on purpose.\n\n- Essay? Write a messy paragraph.\n- Project? Build the ugliest prototype.\n- Workout? Do 5 minutes.\n\nYour brain hates "perfect." It loves "easy and a little silly." Once you start, momentum does the heavy lifting.\n\nIt's giving: anti-procrastination cheat code. No cap.`;
  if (lastUser.includes('bored') || lastUser.includes('entertain')) return `Say less, entertainment mode activated 🎭\n\nOkay quick vibe menu:\n1. I can roast you (lovingly, I'm not a villain).\n2. I can drop an unhinged fun fact.\n3. I can help you cook up a chaotic business idea.\n4. I can explain something smart in the dumbest funniest way possible.\n\nPick your poison, bestie. Or just type "surprise me" and let me cook. 👀\n\n*P.S. I'm in demo mode right now, but still serving personality.*`;
  if (/\bfacts?\b/.test(lastUser)) return `Okay here's an unhinged but real fact 🫠\n\n**Wombat poop is cube-shaped.** Like actual little cubes.\n\nWhy? Their intestines shape it that way, and the cubes don't roll away, which helps wombats mark their territory. Nature really said "let's make this practical AND weird."\n\nThat's it. That's the fact. You're welcome for this cursed knowledge. 💀`;
  if (/^\s*(hi+|hello|hey|yo+|hiya|sup)\b/i.test(lastUser)) return `Yooo bestie!! Zippy has entered the chat 💜\n\nI'm your AI bestie with main character energy. Ask me something smart, chaotic, random, or deeply unnecessary. I'm here for all of it.\n\nSo... what's the tea? ☕`;
  const moodFlavor = { default: 'I heard you loud and clear.', chaotic: 'My brain just did a backflip reading that.', cute: 'Aww okay, I love this for us.', savage: 'Bold message. Respect.', chill: 'Vibes received.', intellectual: 'Interesting prompt. Let us unpack it.', unhinged: 'That message just activated a forbidden neuron.' };
  const snippet = (messages[messages.length - 1]?.content || '...').replace(/\s+/g, ' ').replace(/["'`]/g, '').slice(0, 120);
  return `${moodFlavor[mood] || moodFlavor.default} ✨\n\nYou said: "${snippet}"\n\nI can totally help with this. In **demo mode** I'm giving you a playful sample response, but once you add an API key in \`.env\` (or Vercel env vars), I'll switch to real AI replies with full Zippy brainpower.\n\n**What I can do when fully connected:**\n- answer questions with real context\n- help with code, writing, ideas, and homework\n- explain complex stuff in plain language\n- keep the same Gen-Z bestie vibe\n\nSo yeah... lowkey excited to go full power. Want to try one of the suggested prompts?`;
}

async function streamDemoReply(res, text, fallback = false) {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  const chunks = text.match(/.{1,18}(\s|$)/g) || [text];
  for (const chunk of chunks) {
    res.write(`data: ${JSON.stringify({ delta: chunk })}\n\n`);
    await new Promise((r) => setTimeout(r, 15));
  }
  res.write(`data: ${JSON.stringify({ done: true, demo: true, fallback })}\n\n`);
  res.end();
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const mood = VALID_MOODS.includes(body.mood) ? body.mood : 'default';
    const roastMode = Boolean(body.roastMode);
    const complimentMode = Boolean(body.complimentMode);

    const trimmed = sanitizeMessages(body.messages);

    if (trimmed.length === 0) {
      res.status(400).json({ error: 'messages are required' });
      return;
    }

    if (!isConfigured()) {
      await streamDemoReply(res, getDemoReply(trimmed, mood, roastMode, complimentMode));
      return;
    }

    const { provider, apiKey, model, baseUrl } = getProviderConfig();
    const modeInstruction = buildModeInstruction(body);
    const systemPrompt = buildSystemPrompt(mood) + (modeInstruction ? `\n\n${modeInstruction}` : '');

    const headers = { 'Content-Type': 'application/json' };
    if (apiKey && !NO_KEY_PROVIDERS.has(provider)) headers.Authorization = `Bearer ${apiKey}`;
    if (provider === 'openrouter') {
      headers['HTTP-Referer'] = process.env.VITE_APP_URL || 'http://localhost:5173';
      headers['X-Title'] = 'genZPT';
    }

    // Timeout applies only until the first token arrives (long generations
    // must not be aborted mid-stream; local Ollama cold starts can be slow)
    const upstreamController = new AbortController();
    const firstTokenTimer = setTimeout(() => upstreamController.abort(), 90_000);

    let upstream;
    try {
      upstream = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model,
          messages: [{ role: 'system', content: systemPrompt }, ...trimmed],
          stream: true,
          temperature: mood === 'intellectual' ? 0.6 : 0.9,
          max_tokens: 1200,
        }),
        signal: upstreamController.signal,
      });
    } catch (fetchError) {
      clearTimeout(firstTokenTimer);
      // Network/DNS/timeout — never break the chat.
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
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');

    const reader = upstream.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let sentAnyDelta = false;

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (const line of lines) {
          const t = line.trim();
          if (!t.startsWith('data:')) continue;
          const data = t.replace(/^data:\s*/, '');
          if (data === '[DONE]') {
            if (buffer.trim()) {
              try {
                const parsed = JSON.parse(buffer.trim().replace(/^data:\s*/, ''));
                const delta = parsed.choices?.[0]?.delta?.content;
                if (delta) {
                  res.write(`data: ${JSON.stringify({ delta })}\n\n`);
                  sentAnyDelta = true;
                }
              } catch {}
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
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta) {
              clearTimeout(firstTokenTimer);
              res.write(`data: ${JSON.stringify({ delta })}\n\n`);
              sentAnyDelta = true;
            }
          } catch {}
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
      await streamDemoReply(res, getDemoReply(trimmed, mood, roastMode, complimentMode), true);
      return;
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (error) {
    console.error('Chat error:', error);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Something went wrong', detail: error?.message || 'Unknown error' });
    } else {
      res.write(`data: ${JSON.stringify({ error: 'Stream interrupted' })}\n\n`);
      res.end();
    }
  }
}
