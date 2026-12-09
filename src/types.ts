export type Role = 'user' | 'assistant';

export type Mood = 'default' | 'chaotic' | 'cute' | 'savage' | 'chill' | 'intellectual' | 'unhinged';

export interface Message {
  id: string;
  role: Role;
  content: string;
  createdAt: string;
  mood?: Mood;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: string;
  updatedAt: string;
  mood: Mood;
}

export interface UserProfile {
  name: string;
  email?: string;
  avatarUrl?: string;
  isGuest: boolean;
}

export interface HealthStatus {
  ok: boolean;
  configured: boolean;
  demoMode: boolean;
  providerStatus?: 'ok' | 'not_configured' | 'auth_failed_or_unavailable' | 'unreachable' | 'local_only_in_production' | string;
  provider: string;
  model: string;
  message: string;
}
