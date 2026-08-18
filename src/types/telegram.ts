export type ButtonColorCategory = 'green' | 'red' | 'blue' | 'gold' | 'default';

export interface PostButton {
  id: string;
  text: string;
  url: string;
  color: ButtonColorCategory;
  row: number;
  iconEmoji?: string;
}

export interface BotAccount {
  id: string;
  name: string;
  username: string;
  token: string;
  status: 'online' | 'offline' | 'error';
  isLive?: boolean;
  avatarUrl?: string;
  discoveredAt: string;
}

export interface TelegramChannel {
  id: string; // e.g. "-1001930420006" or "1930420006"
  numericId: string; // "1930420006"
  title: string;
  username?: string;
  type: 'channel' | 'supergroup' | 'group';
  memberCount: number;
  isAdmin: boolean;
  canPostMessages: boolean;
  category: 'vip' | 'preview' | 'funnel' | 'storage';
  status: 'active' | 'paused';
  botId: string;
  avatarUrl?: string;
  lastActive?: string;
  isStorageCDN?: boolean;
}

export interface ScheduledPost {
  id: string;
  botId: string;
  channelId: string;
  channelTitle?: string;
  content: string;
  parseMode: 'HTML' | 'MarkdownV2';
  mediaUrl?: string;
  mediaType?: 'image' | 'video' | 'audio' | 'none';
  mediaName?: string;
  buttons: PostButton[];
  status: 'draft' | 'scheduled' | 'published' | 'failed' | 'recurring';
  scheduledAt: string; // YYYY-MM-DDTHH:mm or ISO
  intervalMinutes?: number; // e.g. 30, 40, 60, 120
  isRecurring?: boolean;
  createdAt: string;
  sentAt?: string;
  errorMessage?: string;
}

export interface SentHistoryItem {
  id: string;
  botId: string;
  botName: string;
  channelId: string;
  channelTitle: string;
  content: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'video' | 'audio' | 'none';
  buttons: PostButton[];
  sentAt: string;
  status: 'success' | 'failed';
  membersReached: number;
  messageId?: number;
  error?: string;
}

export interface UserProfile {
  name: string;
  avatar: string;
  role: string;
  theme: 'dark' | 'light';
}

/** Entidade de formatação do Telegram (offsets em UTF-16 code units) */
export interface TelegramEntity {
  type: string;
  offset: number;
  length: number;
  custom_emoji_id?: string;
  url?: string;
}

/** Emoji premium customizado inserido via placeholder [emoji:ID] */
export interface CustomEmojiRef {
  placeholder: string;
  customEmojiId: string;
  baseEmoji: string;
}

export interface FunnelStats {
  views: number;
  clicks: number;
  conversions: number;
  revenue: number;
  percentage: number;
  totalRevenue: number;
  conversionRate: number;
}

