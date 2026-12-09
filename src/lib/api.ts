import type { Message, Mood, HealthStatus } from '../types';

export async function fetchHealth(): Promise<HealthStatus> {
  const res = await fetch('/api/health', { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error('Failed to reach server');
  return res.json();
}

export interface ChatPayload {
  messages: Pick<Message, 'role' | 'content'>[];
  mood: Mood;
  roastMode?: boolean;
  complimentMode?: boolean;
}

export interface ChatMeta {
  demo?: boolean;
  fallback?: boolean;
}

export async function streamChat(
  payload: ChatPayload,
  onDelta: (text: string) => void,
  signal?: AbortSignal,
  onMeta?: (meta: ChatMeta) => void,
): Promise<void> {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal,
  });

  if (!res.ok) {
    let detail = `Server returned ${res.status}`;
    try {
      const text = await res.text();
      try {
        const data = JSON.parse(text);
        detail = data.detail || data.error || detail;
      } catch {
        // Non-JSON error body (e.g. HTML error page) — keep the status message
      }
    } catch {
      // ignore
    }
    throw new Error(detail);
  }

  if (!res.body) throw new Error('No response body');

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith('data:')) continue;
      const data = trimmed.slice(5).trim();
      if (!data) continue;
      if (data === '[DONE]') {
        onMeta?.({});
        await reader.cancel().catch(() => {});
        return;
      }
      let parsed: any;
      try {
        parsed = JSON.parse(data);
      } catch {
        continue; // partial chunk
      }
      if (parsed.error) throw new Error(parsed.error);
      if (parsed.delta) onDelta(parsed.delta);
      if (parsed.done) {
        onMeta?.({ demo: Boolean(parsed.demo), fallback: Boolean(parsed.fallback) });
        await reader.cancel().catch(() => {});
        return;
      }
    }
  }
}
