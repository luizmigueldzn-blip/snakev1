import React, { useState, useEffect } from 'react';
import { 
  BotAccount, 
  TelegramChannel, 
  PostButton, 
  SentHistoryItem, 
  ScheduledPost,
  CustomEmojiRef,
  TelegramEntity
} from '../../types/telegram';
import { DestinationCard } from './DestinationCard';
import { TelegramPreview } from './TelegramPreview';
import { MediaUploader } from './MediaUploader';
import { MessageEditor } from './MessageEditor';
import { ButtonBuilder } from './ButtonBuilder';
import { RecentHistory } from './RecentHistory';
import { buildMessageWithEmojis } from '../../services/emojiService';
import { parseButtonHashtags } from '../../services/telegramApi';
import { Send, Clock, UserCheck, Repeat } from 'lucide-react';
import confetti from 'canvas-confetti';

interface ComposerViewProps {
  bots: BotAccount[];
  activeBot: BotAccount | null;
  channels: TelegramChannel[];
  history: SentHistoryItem[];
  onSendMessage: (postData: {
    botId: string;
    channelId: string;
    content: string;
    mediaUrl?: string;
    mediaFile?: File | null;
    buttons: PostButton[];
    entities?: TelegramEntity[];
  }) => Promise<boolean>;
  onSchedulePost: (scheduledPost: ScheduledPost) => void;
  onClearHistory: () => void;
  onOpenBotModal: () => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const ComposerView: React.FC<ComposerViewProps> = ({
  bots,
  activeBot,
  channels,
  history,
  onSendMessage,
  onSchedulePost,
  onClearHistory,
  onOpenBotModal,
  showToast,
}) => {
  const [subTab, setSubTab] = useState<'now' | 'scheduled' | 'welcome' | 'repost'>('now');

  // Destination & Scheduling state — initialized empty, synced via useEffect once data loads
  const [selectedBotId, setSelectedBotId] = useState<string>('');
  const [selectedChannelId, setSelectedChannelId] = useState<string>('');

  /**
   * KEY FIX: channels and bots arrive as [] on first render because localStorage
   * hasn't loaded yet. These effects sync the selection once data arrives.
   * Only auto-select if the current selection is empty or no longer valid.
   */
  useEffect(() => {
    if (channels.length === 0) return;
    const stillValid = channels.some(c => c.id === selectedChannelId);
    if (!stillValid) {
      setSelectedChannelId(channels[0].id);
    }
  }, [channels]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (bots.length === 0) return;
    const preferred = activeBot?.id || bots[0]?.id || '';
    const stillValid = bots.some(b => b.id === selectedBotId);
    if (!stillValid) {
      setSelectedBotId(preferred);
    }
  }, [bots, activeBot]); // eslint-disable-line react-hooks/exhaustive-deps
  
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduleDate, setScheduleDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [scheduleTime, setScheduleTime] = useState('18:00');
  const [scheduleType, setScheduleType] = useState<'datetime' | 'interval'>('datetime');
  const [intervalMinutes, setIntervalMinutes] = useState(30);

  // Content state
  const [content, setContent] = useState<string>('');
  const [mediaUrl, setMediaUrl] = useState<string>('');
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [buttons, setButtons] = useState<PostButton[]>([]);
  const [customEmojis, setCustomEmojis] = useState<CustomEmojiRef[]>([]);
  const [isSending, setIsSending] = useState(false);

  const activeChannel = channels.find(c => c.id === selectedChannelId) || channels[0] || null;

  const handleAction = async () => {
    // Resolve channel — if state is still empty but channels exist, auto-use first
    const resolvedChannelId = selectedChannelId || channels[0]?.id || '';
    const resolvedBotId = selectedBotId || activeBot?.id || bots[0]?.id || '';

    if (!resolvedChannelId) {
      showToast('Nenhum canal conectado. Vá em Canais → Adicionar Canal/Bot.', 'error');
      onOpenBotModal();
      return;
    }
    if (!resolvedBotId) {
      showToast('Nenhum bot conectado. Vá em Configurações → Conectar Bot.', 'error');
      onOpenBotModal();
      return;
    }
    if (!content.trim() && !mediaUrl && !mediaFile) {
      showToast('Digite uma mensagem ou anexe uma mídia.', 'error');
      return;
    }

    // Processa hashtags no texto (#g, #r, #p) para gerar botões automaticamente
    const { cleanText, extractedButtons } = parseButtonHashtags(content);
    const finalContent = cleanText;
    const finalButtons = [...buttons, ...extractedButtons];

    // Se estiver no modo de agendamento
    if (isScheduled || subTab === 'scheduled') {
      const scheduledDateTime = `${scheduleDate}T${scheduleTime}:00`;
      const targetChannel = channels.find(c => c.id === resolvedChannelId);

      const newScheduled: ScheduledPost = {
        id: 'sched_' + Date.now(),
        botId: resolvedBotId,
        channelId: resolvedChannelId,
        channelTitle: targetChannel?.title || 'Canal Telegram',
        content: finalContent,
        parseMode: 'HTML',
        mediaUrl: mediaUrl || (mediaFile ? mediaFile.name : undefined),
        buttons: finalButtons,
        status: scheduleType === 'interval' ? 'recurring' : 'scheduled',
        scheduledAt: scheduledDateTime,
        intervalMinutes: scheduleType === 'interval' ? intervalMinutes : undefined,
        isRecurring: scheduleType === 'interval',
        createdAt: new Date().toISOString()
      };

      onSchedulePost(newScheduled);
      showToast(
        scheduleType === 'interval'
          ? `Postagem recorrente a cada ${intervalMinutes} minutos ativada!`
          : `Post agendado para ${scheduleDate} às ${scheduleTime}!`,
        'success'
      );
      return;
    }

    // Envio Imediato
    setIsSending(true);
    try {
      // Se há placeholders [emoji:ID], monta { text, entities } com custom_emoji
      const emojiPayload = buildMessageWithEmojis(finalContent, customEmojis);

      const success = await onSendMessage({
        botId: resolvedBotId,
        channelId: resolvedChannelId,
        content: emojiPayload ? emojiPayload.text : finalContent,
        mediaUrl,
        mediaFile,
        buttons: finalButtons,
        entities: emojiPayload?.entities,
      });

      if (success) {
        try {
          confetti({
            particleCount: 60,
            spread: 55,
            origin: { y: 0.6 }
          });
        } catch {}
      }
    } finally {
      setIsSending(false);
    }
  };

  const handleReusePost = (item: SentHistoryItem) => {
    setContent(item.content || '');
    setMediaUrl(item.mediaUrl || '');
    setMediaFile(null);
    if (item.buttons) setButtons(item.buttons);
    if (item.channelId) setSelectedChannelId(item.channelId);
    showToast('Post carregado no editor!', 'info');
  };

  return (
    <div className="space-y-4 select-none">
      {/* Sub Navigation Bar */}
      <div className="flex items-center justify-between px-1">
        {/* Title */}
        <div className="flex items-center space-x-2">
          <div className="sc-icon">
            <Send className="w-3.5 h-3.5" />
          </div>
          <h2 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
            POSTAGENS
          </h2>
        </div>

        {/* Action Tabs */}
        <div className="flex items-center bg-[var(--bg-card)] border border-[var(--border-subtle)] p-1 rounded-2xl space-x-1">
          <button
            type="button"
            onClick={() => { setSubTab('now'); setIsScheduled(false); }}
            className={`sc-tab ${subTab === 'now' ? 'active' : ''}`}
          >
            <Send className="w-3 h-3" />
            <span>Enviar Agora</span>
          </button>

          <button
            type="button"
            onClick={() => { setSubTab('scheduled'); setIsScheduled(true); }}
            className={`sc-tab ${subTab === 'scheduled' ? 'active' : ''}`}
          >
            <Clock className="w-3 h-3" />
            <span>Agendadas</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('welcome')}
            className={`sc-tab ${subTab === 'welcome' ? 'active' : ''}`}
          >
            <UserCheck className="w-3 h-3" />
            <span>Boas-vindas</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('repost')}
            className={`sc-tab ${subTab === 'repost' ? 'active' : ''}`}
          >
            <Repeat className="w-3 h-3" />
            <span>Repost</span>
          </button>
        </div>
      </div>

      {/* Main 6-Card Grid (2 Rows x 3 Columns) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* ROW 1 */}
        {/* Card 1: Destino & Agendamento */}
        <DestinationCard
          bots={bots}
          selectedBotId={selectedBotId}
          onSelectBotId={setSelectedBotId}
          channels={channels}
          selectedChannelId={selectedChannelId}
          onSelectChannelId={setSelectedChannelId}
          isScheduled={isScheduled}
          setIsScheduled={setIsScheduled}
          scheduleDate={scheduleDate}
          setScheduleDate={setScheduleDate}
          scheduleTime={scheduleTime}
          setScheduleTime={setScheduleTime}
          scheduleType={scheduleType}
          setScheduleType={setScheduleType}
          intervalMinutes={intervalMinutes}
          setIntervalMinutes={setIntervalMinutes}
          onOpenBotModal={onOpenBotModal}
        />

        {/* Card 2: Preview */}
        <TelegramPreview
          channel={activeChannel}
          content={content}
          mediaUrl={mediaUrl}
          mediaFile={mediaFile}
          buttons={buttons}
          customEmojis={customEmojis}
        />

        {/* Card 3: Mídia */}
        <MediaUploader
          mediaUrl={mediaUrl}
          setMediaUrl={setMediaUrl}
          mediaFile={mediaFile}
          setMediaFile={setMediaFile}
        />

        {/* ROW 2 */}
        {/* Card 4: Mensagem */}
        <MessageEditor
          content={content}
          setContent={setContent}
          onSendMessage={handleAction}
          isSending={isSending}
        />

        {/* Card 5: Botões */}
        <ButtonBuilder
          buttons={buttons}
          setButtons={setButtons}
          showToast={showToast}
        />

        {/* Card 6: Histórico Recente */}
        <RecentHistory
          history={history}
          onReusePost={handleReusePost}
          onClearHistory={onClearHistory}
        />
      </div>
    </div>
  );
};
