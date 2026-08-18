import React, { useState, useEffect, useCallback } from 'react';
import { 
  BotAccount, 
  TelegramChannel, 
  ScheduledPost, 
  SentHistoryItem, 
  PostButton,
  TelegramEntity,
  UserProfile
} from './types/telegram';
import { storageService } from './services/storageService';
import { telegramApi } from './services/telegramApi';
import { buildMessageWithEmojis } from './services/emojiService';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { ComposerView } from './components/composer/ComposerView';
import { ChannelsList } from './components/channels/ChannelsList';
import { ScheduleCalendar } from './components/calendar/ScheduleCalendar';
import { BotConnectorModal } from './components/layout/BotConnectorModal';
import { HelpModal } from './components/layout/HelpModal';
import { AutomationsModal } from './components/layout/AutomationsModal';
import { ProfileModal } from './components/layout/ProfileModal';
import { AiChatView } from './components/ai/AiChatView';
import { Toast, ToastMessage } from './components/ui/Toast';

export function App() {
  const [activeTab, setActiveTab] = useState<string>('postagens');

  const [bots, setBots] = useState<BotAccount[]>([]);
  const [activeBot, setActiveBot] = useState<BotAccount | null>(null);
  const [channels, setChannels] = useState<TelegramChannel[]>([]);
  const [scheduledPosts, setScheduledPosts] = useState<ScheduledPost[]>([]);
  const [history, setHistory] = useState<SentHistoryItem[]>([]);
  const [profile, setProfile] = useState<UserProfile>(storageService.getProfile());
  const [theme, setTheme] = useState<'dark' | 'light'>(storageService.getTheme());

  const [isBotModalOpen, setIsBotModalOpen] = useState(false);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const [isAutomationsModalOpen, setIsAutomationsModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = 'toast_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // Theme management with data-theme attribute on root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    storageService.setTheme(theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  const loadState = useCallback(() => {
    const loadedBots = storageService.getBots();
    const activeId = storageService.getActiveBotId();
    const currentActiveBot = loadedBots.find(b => b.id === activeId) || loadedBots[0] || null;
    
    setBots(loadedBots);
    setActiveBot(currentActiveBot);
    setChannels(storageService.getChannels());
    setScheduledPosts(storageService.getScheduledPosts());
    setHistory(storageService.getSentHistory());
    setProfile(storageService.getProfile());
  }, []);

  useEffect(() => {
    loadState();
  }, [loadState]);

  /**
   * RECURRENCE & SCHEDULER ENGINE:
   * Processa os posts agendados automaticamente a cada 10 segundos,
   * enviando no horário exato ou no intervalo de minutos definido,
   * garantindo que posts agendados funcionem perfeitamente.
   */
  useEffect(() => {
    const interval = setInterval(async () => {
      const currentPosts = storageService.getScheduledPosts();
      const currentBots = storageService.getBots();
      const now = new Date();

      for (const post of currentPosts) {
        if (post.status === 'published' || post.status === 'failed') continue;

        let shouldDispatch = false;

        if (post.isRecurring && post.intervalMinutes) {
          const lastSent = post.sentAt ? new Date(post.sentAt).getTime() : new Date(post.createdAt).getTime();
          const diffMinutes = (now.getTime() - lastSent) / (1000 * 60);
          if (diffMinutes >= post.intervalMinutes) {
            shouldDispatch = true;
          }
        } else if (post.scheduledAt) {
          const scheduledTime = new Date(post.scheduledAt).getTime();
          if (now.getTime() >= scheduledTime) {
            shouldDispatch = true;
          }
        }

        if (shouldDispatch) {
          const bot = currentBots.find(b => b.id === post.botId) || currentBots[0];
          if (bot && bot.token) {
            try {
              const res = await telegramApi.sendPost({
                token: bot.token,
                chatId: post.channelId,
                content: post.content,
                mediaUrl: post.mediaUrl,
                buttons: post.buttons,
              });

              if (res.ok) {
                if (post.isRecurring) {
                  post.sentAt = now.toISOString();
                } else {
                  post.status = 'published';
                  post.sentAt = now.toISOString();
                }
                storageService.saveScheduledPosts(currentPosts);
                setScheduledPosts([...currentPosts]);
                showToast(`[Agendamento] Post "${post.channelTitle || 'Telegram'}" publicado automaticamente!`, 'success');
              }
            } catch (err: any) {
              console.error('Erro no agendamento automático:', err);
            }
          }
        }
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [showToast]);

  // Handle immediate send
  const handleSendPost = async (params: {
    botId: string;
    channelId: string;
    content: string;
    mediaUrl?: string;
    mediaFile?: File | null;
    buttons: PostButton[];
    entities?: TelegramEntity[];
  }): Promise<boolean> => {
    const targetBot = bots.find(b => b.id === params.botId) || activeBot;
    const targetChannel = channels.find(c => c.id === params.channelId);
    const targetChannelTitle = targetChannel?.title || 'Canal Telegram';
    const memberCount = targetChannel?.memberCount || 1000;

    if (targetBot && targetBot.token) {
      try {
        // Emojis premium: detecta placeholders [emoji:ID] automaticamente
        // (cobre posts agendados e recorrentes disparados pelo scheduler)
        const emojiPayload = params.entities?.length
          ? { text: params.content, entities: params.entities }
          : buildMessageWithEmojis(params.content);

        const result = await telegramApi.sendPost({
          token: targetBot.token,
          chatId: params.channelId,
          content: emojiPayload ? emojiPayload.text : params.content,
          mediaUrl: params.mediaUrl,
          mediaFile: params.mediaFile,
          buttons: params.buttons,
          entities: emojiPayload?.entities
        });

        if (result.ok) {
          const historyItem: SentHistoryItem = {
            id: 'hist_' + Date.now(),
            botId: targetBot.id,
            botName: targetBot.name,
            channelId: params.channelId,
            channelTitle: targetChannelTitle,
            content: params.content,
            mediaUrl: params.mediaUrl || (params.mediaFile ? 'Arquivo Anexado' : undefined),
            buttons: params.buttons,
            sentAt: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
            status: 'success',
            membersReached: memberCount,
            messageId: result.messageId
          };

          storageService.addSentHistoryItem(historyItem);
          setHistory(storageService.getSentHistory());
          showToast(`Post publicado com sucesso em "${targetChannelTitle}"!`, 'success');
          return true;
        } else {
          showToast(`Telegram API: ${result.error || 'Erro no envio'}`, 'error');
          return false;
        }
      } catch (err: any) {
        showToast(`Falha: ${err.message || 'Erro de conexão'}`, 'error');
        return false;
      }
    } else {
      showToast('Por favor, conecte seu token do @BotFather para enviar.', 'error');
      setIsBotModalOpen(true);
      return false;
    }
  };

  const handleSchedulePost = (newPost: ScheduledPost) => {
    storageService.addScheduledPost(newPost);
    setScheduledPosts(storageService.getScheduledPosts());
  };

  const handleDeleteScheduledPost = (id: string) => {
    storageService.deleteScheduledPost(id);
    setScheduledPosts(storageService.getScheduledPosts());
  };

  const handleDispatchPostNow = async (post: ScheduledPost) => {
    await handleSendPost({
      botId: post.botId,
      channelId: post.channelId,
      content: post.content,
      mediaUrl: post.mediaUrl,
      buttons: post.buttons
    });
  };

  const handleClearHistory = () => {
    storageService.clearHistory();
    setHistory([]);
    showToast('Histórico limpo.', 'info');
  };

  return (
    <div className="flex min-h-screen bg-[var(--bg-app)] text-[var(--text-primary)] font-sans antialiased">
      {/* Slim Sidebar with Full Logo & Profile Button */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenBotModal={() => setIsBotModalOpen(true)}
        onOpenProfileModal={() => setIsProfileModalOpen(true)}
        profile={profile}
        channelCount={channels.length}
        scheduledCount={scheduledPosts.length}
      />

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <Header
          activeTab={activeTab}
          activeBot={activeBot}
          profile={profile}
          theme={theme}
          onToggleTheme={toggleTheme}
          onOpenBotModal={() => setIsBotModalOpen(true)}
          onOpenHelpModal={() => setIsHelpModalOpen(true)}
          onOpenAutomationsModal={() => setIsAutomationsModalOpen(true)}
          onOpenProfileModal={() => setIsProfileModalOpen(true)}
        />

        <main className="p-6 pt-4 flex-1 max-w-[1600px] w-full mx-auto">
          <div key={activeTab} className="sc-section-transition">
            {activeTab === 'postagens' && (
              <ComposerView
                bots={bots}
                activeBot={activeBot}
                channels={channels}
                history={history}
                onSendMessage={handleSendPost}
                onSchedulePost={handleSchedulePost}
                onClearHistory={handleClearHistory}
                onOpenBotModal={() => setIsBotModalOpen(true)}
                showToast={showToast}
              />
            )}

            {activeTab === 'canais' && (
              <ChannelsList
                channels={channels}
                bots={bots}
                activeBot={activeBot}
                onOpenBotModal={() => setIsBotModalOpen(true)}
                onSelectChannelForPost={() => setActiveTab('postagens')}
                onRefresh={loadState}
                showToast={showToast}
              />
            )}

            {activeTab === 'agendadas' && (
              <ScheduleCalendar
                scheduledPosts={scheduledPosts}
                channels={channels}
                onDispatchPostNow={handleDispatchPostNow}
                onDeleteScheduledPost={handleDeleteScheduledPost}
                onRefresh={loadState}
                onGoToComposer={() => setActiveTab('postagens')}
                showToast={showToast}
              />
            )}

            {activeTab === 'ia' && (
              <AiChatView showToast={showToast} />
            )}
          </div>
        </main>
      </div>

      {/* Modals */}
      <BotConnectorModal
        isOpen={isBotModalOpen}
        onClose={() => setIsBotModalOpen(false)}
        bots={bots}
        activeBot={activeBot}
        channels={channels}
        onBotUpdated={loadState}
        showToast={showToast}
      />

      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        profile={profile}
        onProfileUpdated={(updated) => setProfile(updated)}
        showToast={showToast}
      />

      <HelpModal
        isOpen={isHelpModalOpen}
        onClose={() => setIsHelpModalOpen(false)}
      />

      <AutomationsModal
        isOpen={isAutomationsModalOpen}
        onClose={() => setIsAutomationsModalOpen(false)}
        showToast={showToast}
      />

      {/* Global Notifications */}
      <Toast toasts={toasts} onRemove={removeToast} />
    </div>
  );
}
