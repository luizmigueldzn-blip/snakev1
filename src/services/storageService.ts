import { BotAccount, TelegramChannel, ScheduledPost, SentHistoryItem, UserProfile } from '../types/telegram';

const STORAGE_KEYS = {
  BOTS: 'snake_club_clean_bots',
  ACTIVE_BOT_ID: 'snake_club_clean_active_bot_id',
  CHANNELS: 'snake_club_clean_channels',
  CDN_CHANNELS: 'snake_club_clean_cdn_channels',
  SCHEDULED_POSTS: 'snake_club_clean_scheduled_posts',
  SENT_HISTORY: 'snake_club_clean_sent_history',
  USER_PROFILE: 'snake_club_clean_user_profile',
  THEME: 'snake_club_clean_theme',
};

const DEFAULT_PROFILE: UserProfile = {
  name: 'luizM',
  avatar: '',
  role: 'Administrador VIP',
  theme: 'dark'
};

const INITIAL_BOTS: BotAccount[] = [];
const INITIAL_CHANNELS: TelegramChannel[] = [];
const INITIAL_CDN_CHANNELS = [
  { id: 'cdn_01', title: '@Snake_Storage_CDN_01' }
];

export const storageService = {
  getBots(): BotAccount[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.BOTS);
      if (!data) return INITIAL_BOTS;
      return JSON.parse(data);
    } catch {
      return INITIAL_BOTS;
    }
  },

  saveBots(bots: BotAccount[]) {
    localStorage.setItem(STORAGE_KEYS.BOTS, JSON.stringify(bots));
  },

  addBot(newBot: BotAccount) {
    const bots = this.getBots();
    const existingIndex = bots.findIndex(b => b.id === newBot.id || b.username.toLowerCase() === newBot.username.toLowerCase());
    if (existingIndex >= 0) {
      bots[existingIndex] = { ...bots[existingIndex], ...newBot };
    } else {
      bots.unshift(newBot);
    }
    this.saveBots(bots);
    this.setActiveBotId(newBot.id);
  },

  deleteBot(botId: string) {
    const bots = this.getBots().filter(b => b.id !== botId);
    this.saveBots(bots);
  },

  getActiveBotId(): string {
    const activeId = localStorage.getItem(STORAGE_KEYS.ACTIVE_BOT_ID);
    if (activeId) return activeId;
    const bots = this.getBots();
    return bots.length > 0 ? bots[0].id : '';
  },

  setActiveBotId(botId: string) {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_BOT_ID, botId);
  },

  getChannels(): TelegramChannel[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CHANNELS);
      if (!data) return INITIAL_CHANNELS;
      return JSON.parse(data);
    } catch {
      return INITIAL_CHANNELS;
    }
  },

  saveChannels(channels: TelegramChannel[]) {
    localStorage.setItem(STORAGE_KEYS.CHANNELS, JSON.stringify(channels));
  },

  addChannel(newChannel: TelegramChannel) {
    const channels = this.getChannels();
    const existingIdx = channels.findIndex(c => c.id === newChannel.id || c.numericId === newChannel.numericId);
    if (existingIdx >= 0) {
      channels[existingIdx] = { ...channels[existingIdx], ...newChannel };
    } else {
      channels.unshift(newChannel);
    }
    this.saveChannels(channels);
  },

  deleteChannel(channelId: string) {
    const channels = this.getChannels().filter(c => c.id !== channelId && c.numericId !== channelId);
    this.saveChannels(channels);
  },

  // Alias used by scan flows
  addOrUpdateChannel(channel: TelegramChannel) {
    this.addChannel(channel);
  },

  getCdnChannels(): { id: string; title: string }[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CDN_CHANNELS);
      if (!data) {
        localStorage.setItem(STORAGE_KEYS.CDN_CHANNELS, JSON.stringify(INITIAL_CDN_CHANNELS));
        return INITIAL_CDN_CHANNELS;
      }
      return JSON.parse(data);
    } catch {
      return INITIAL_CDN_CHANNELS;
    }
  },

  addCdnChannel(cdn: { id: string; title: string }) {
    const cdns = this.getCdnChannels();
    cdns.unshift(cdn);
    localStorage.setItem(STORAGE_KEYS.CDN_CHANNELS, JSON.stringify(cdns));
  },

  deleteCdnChannel(id: string) {
    const cdns = this.getCdnChannels().filter((c: { id: string; title: string }) => c.id !== id);
    localStorage.setItem(STORAGE_KEYS.CDN_CHANNELS, JSON.stringify(cdns));
  },

  getScheduledPosts(): ScheduledPost[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SCHEDULED_POSTS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  saveScheduledPosts(posts: ScheduledPost[]) {
    localStorage.setItem(STORAGE_KEYS.SCHEDULED_POSTS, JSON.stringify(posts));
  },

  addScheduledPost(post: ScheduledPost) {
    const posts = this.getScheduledPosts();
    posts.unshift(post);
    this.saveScheduledPosts(posts);
  },

  deleteScheduledPost(id: string) {
    const posts = this.getScheduledPosts().filter(p => p.id !== id);
    this.saveScheduledPosts(posts);
  },

  getSentHistory(): SentHistoryItem[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SENT_HISTORY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  saveSentHistory(history: SentHistoryItem[]) {
    localStorage.setItem(STORAGE_KEYS.SENT_HISTORY, JSON.stringify(history));
  },

  addSentHistoryItem(item: SentHistoryItem) {
    const history = this.getSentHistory();
    history.unshift(item);
    if (history.length > 50) history.pop();
    this.saveSentHistory(history);
  },

  clearHistory() {
    this.saveSentHistory([]);
  },

  getProfile(): UserProfile {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.USER_PROFILE);
      if (!data) return DEFAULT_PROFILE;
      return { ...DEFAULT_PROFILE, ...JSON.parse(data) };
    } catch {
      return DEFAULT_PROFILE;
    }
  },

  saveProfile(profile: Partial<UserProfile>) {
    const current = this.getProfile();
    const updated = { ...current, ...profile };
    localStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(updated));
    return updated;
  },

  getTheme(): 'dark' | 'light' {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME);
    if (saved === 'light' || saved === 'dark') return saved;
    return 'dark';
  },

  setTheme(theme: 'dark' | 'light') {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  }
};
