import { nanoid } from 'nanoid';
import type { Conversation, Message, Mood, UserProfile } from '../types';

const CONVOS_KEY = 'genzpt_conversations_v1';
const PROFILE_KEY = 'genzpt_profile_v1';

export function loadProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { name: 'bestie', isGuest: true };
}

export function saveProfile(profile: UserProfile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

export function loadConversations(): Conversation[] {
  try {
    const raw = localStorage.getItem(CONVOS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Conversation[];
    return Array.isArray(parsed) ? parsed.sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt)) : [];
  } catch {
    return [];
  }
}

export function saveConversations(convos: Conversation[]) {
  localStorage.setItem(CONVOS_KEY, JSON.stringify(convos));
}

let saveDebounce: ReturnType<typeof setTimeout> | null = null;

/**
 * Debounced save — used during streaming so we don't write localStorage
 * on every tiny delta chunk (avoids jank on long conversations).
 */
export function saveConversationsDebounced(convos: Conversation[], delay = 350) {
  if (saveDebounce) clearTimeout(saveDebounce);
  saveDebounce = setTimeout(() => {
    saveDebounce = null;
    saveConversations(convos);
  }, delay);
}

export function createConversation(mood: Mood = 'default'): Conversation {
  const now = new Date().toISOString();
  return {
    id: nanoid(),
    title: 'New chat',
    messages: [],
    createdAt: now,
    updatedAt: now,
    mood,
  };
}

export function makeMessage(role: 'user' | 'assistant', content: string, mood?: Mood): Message {
  return {
    id: nanoid(),
    role,
    content,
    createdAt: new Date().toISOString(),
    mood,
  };
}

export function titleFromText(text: string): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return 'New chat';
  return clean.length > 42 ? clean.slice(0, 42) + '…' : clean;
}

export function upsertConversation(convos: Conversation[], convo: Conversation): Conversation[] {
  const idx = convos.findIndex((c) => c.id === convo.id);
  const next = [...convos];
  if (idx >= 0) next[idx] = convo;
  else next.unshift(convo);
  next.sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt));
  saveConversations(next);
  return next;
}

export function deleteConversation(convos: Conversation[], id: string): Conversation[] {
  const next = convos.filter((c) => c.id !== id);
  saveConversations(next);
  return next;
}
