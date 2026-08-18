import React, { useState } from 'react';
import { TelegramChannel, BotAccount } from '../../types/telegram';
import { storageService } from '../../services/storageService';
import { telegramApi } from '../../services/telegramApi';
import { 
  Radio, 
  Plus, 
  Trash2, 
  Send, 
  Bot,
  Zap,
  Users,
  Activity,
  ChevronRight,
  Copy
} from 'lucide-react';

interface ChannelsListProps {
  channels: TelegramChannel[];
  bots: BotAccount[];
  activeBot: BotAccount | null;
  onOpenBotModal: () => void;
  onSelectChannelForPost: (channelId: string) => void;
  onRefresh: () => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const ChannelsList: React.FC<ChannelsListProps> = ({
  channels,
  bots,
  activeBot,
  onOpenBotModal,
  onSelectChannelForPost,
  onRefresh,
  showToast,
}) => {
  // Quick Bot Connect state (inline — without opening modal)
  const [showQuickBot, setShowQuickBot] = useState(false);
  const [quickToken, setQuickToken] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  const handleQuickConnect = async () => {
    const token = quickToken.trim();
    if (!token || !token.includes(':')) {
      showToast('Cole o token completo do @BotFather (ex: 123456789:AAB...)', 'error');
      return;
    }
    setIsVerifying(true);
    try {
      const botData = await telegramApi.getMe(token);
      const exists = storageService.getBots().some(b => b.token === token);
      if (exists) {
        showToast('Este bot já está conectado!', 'info');
        setIsVerifying(false);
        return;
      }
      storageService.addBot(botData);
      // Auto-scan channels for this new bot
      const discovered = await telegramApi.scanDiscoveredChannels(token, botData.id);
      if (discovered.length > 0) {
        discovered.forEach(ch => storageService.addOrUpdateChannel(ch));
        showToast(`✅ Bot ${botData.username} conectado! ${discovered.length} canal(is) detectado(s).`, 'success');
      } else {
        showToast(`✅ Bot ${botData.username} conectado! Adicione o bot como admin no seu canal para detectar automaticamente.`, 'success');
      }
      setQuickToken('');
      setShowQuickBot(false);
      onRefresh();
    } catch (err: any) {
      showToast(`Erro: ${err.message || 'Token inválido'}`, 'error');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleDeleteChannel = (channelId: string) => {
    storageService.deleteChannel(channelId);
    onRefresh();
    showToast('Canal removido.', 'info');
  };

  const handleDeleteBot = (botId: string) => {
    storageService.deleteBot(botId);
    onRefresh();
    showToast('Bot desconectado.', 'info');
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => {
      showToast(`${label} copiado!`, 'info');
    });
  };

  return (
    <div className="space-y-8 select-none">

      {/* ── SECTION 1: BOTS CONECTADOS ── */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="sc-icon">
              <Bot className="w-3.5 h-3.5" />
            </div>
            <div>
              <h2 className="text-[14px] font-bold text-[var(--text-primary)]">
                Bots Conectados ({bots.length})
              </h2>
              <p className="text-[11px] text-[var(--text-secondary)]">
                Bots do @BotFather usados para disparar postagens
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowQuickBot(s => !s)}
              className="sc-btn-ghost px-4 py-2 text-xs flex items-center gap-1.5"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{showQuickBot ? 'Fechar' : 'Conectar Bot'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenBotModal}
              className="sc-btn-green px-4 py-2 text-xs flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Avançado</span>
            </button>
          </div>
        </div>

        {/* Quick Bot Connect Form */}
        {showQuickBot && (
          <div className="sc-card p-4 space-y-3 border border-[var(--green-border)] animate-fade-in">
            <div>
              <label className="text-[11px] font-bold text-[var(--text-primary)] block mb-1.5">
                Token do Bot <span className="text-[var(--text-muted)] font-normal">— obtido no @BotFather no Telegram</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={quickToken}
                  onChange={(e) => setQuickToken(e.target.value)}
                  placeholder="123456789:AABbbCCdd..."
                  className="sc-input font-mono text-xs flex-1"
                  onKeyDown={(e) => e.key === 'Enter' && handleQuickConnect()}
                  disabled={isVerifying}
                />
                <button
                  type="button"
                  onClick={handleQuickConnect}
                  disabled={isVerifying || !quickToken.trim()}
                  className="sc-btn-green px-4 py-2 text-xs whitespace-nowrap disabled:opacity-50"
                >
                  {isVerifying ? 'Verificando...' : 'Conectar'}
                </button>
              </div>
              <p className="text-[10px] text-[var(--text-secondary)] mt-1.5">
                💡 Após conectar, adicione o bot como <strong>Administrador</strong> no seu canal para ele poder postar.
              </p>
            </div>
          </div>
        )}

        {/* Bots Grid */}
        {bots.length === 0 ? (
          <div className="sc-card p-8 flex flex-col items-center justify-center text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[var(--bg-card-inner)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-secondary)]">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-[var(--text-primary)]">Nenhum bot conectado ainda</p>
              <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                Crie um bot no @BotFather e cole o token acima
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowQuickBot(true)}
              className="sc-btn-green px-4 py-2 text-xs mt-2"
            >
              Conectar Meu Primeiro Bot
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {bots.map((bot) => {
              const isActive = activeBot?.id === bot.id;
              return (
                <div
                  key={bot.id}
                  className={`sc-card p-4 space-y-3 flex flex-col justify-between transition-all ${
                    isActive ? 'border-[var(--green)]/40 shadow-[0_0_20px_rgba(34,197,94,0.08)]' : 'hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-2xl bg-[var(--green-dim)] border border-[var(--green-border)] flex items-center justify-center text-[var(--green)] shrink-0">
                        <Bot className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-[var(--text-primary)] truncate">{bot.name}</h4>
                        <p className="text-[10px] text-[var(--text-secondary)] font-mono truncate">{bot.username}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {isActive && (
                        <span className="flex items-center gap-1 text-[10px] font-bold text-[var(--green)] bg-[var(--green-dim)] border border-[var(--green-border)] px-2 py-0.5 rounded-lg">
                          <Activity className="w-2.5 h-2.5" />
                          Ativo
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => copyToClipboard(bot.username, 'Username')}
                      className="sc-btn-ghost px-3 py-1.5 text-[11px] flex items-center gap-1.5"
                      title="Copiar username"
                    >
                      <Copy className="w-3 h-3" />
                      <span>Copiar</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteBot(bot.id)}
                      className="p-1.5 text-[var(--text-secondary)] hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"
                      title="Desconectar bot"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── SECTION 2: CANAIS E GRUPOS CONECTADOS ── */}
      <div className="space-y-4 pt-4 border-t border-[var(--border-subtle)]">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="sc-icon">
              <Radio className="w-3.5 h-3.5" />
            </div>
            <div>
              <h2 className="text-[14px] font-bold text-[var(--text-primary)]">
                Canais e Grupos ({channels.length})
              </h2>
              <p className="text-[11px] text-[var(--text-secondary)]">
                Canais onde seus bots são administradores
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenBotModal}
            className="sc-btn-green px-4 py-2 text-xs flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Adicionar Canal</span>
          </button>
        </div>

        {channels.length === 0 ? (
          <div className="sc-card p-8 flex flex-col items-center justify-center text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[var(--bg-card-inner)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-secondary)]">
              <Radio className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-[var(--text-primary)]">
                Nenhum canal ou grupo vinculado
              </p>
              <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                1. Conecte seu bot acima<br />
                2. Adicione o bot como admin no seu canal<br />
                3. Clique em "Adicionar Canal" para vincular
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenBotModal}
              className="sc-btn-ghost px-4 py-2 text-xs font-semibold mt-2"
            >
              Conectar Canal Agora
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {channels.map((channel) => (
              <div
                key={channel.id}
                className="sc-card p-4 space-y-3 flex flex-col justify-between hover:border-[var(--green)]/50 transition-all"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-2xl bg-[var(--green-dim)] text-[var(--green)] border border-[var(--green-border)] flex items-center justify-center font-bold text-xs shrink-0">
                        {channel.title.substring(0, 1).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-[var(--text-primary)] truncate">
                          {channel.title}
                        </h4>
                        <p className="text-[10px] text-[var(--text-secondary)] font-mono truncate">
                          {channel.username || `ID: ${channel.numericId || channel.id}`}
                        </p>
                      </div>
                    </div>

                    <span className="sc-badge">Ativo</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[var(--border-subtle)] text-[11px]">
                    <div className="sc-card-inner p-2 rounded-xl">
                      <span className="text-[10px] text-[var(--text-secondary)] block">Tipo</span>
                      <span className="font-bold text-[var(--text-primary)] capitalize">
                        {channel.type === 'supergroup' ? 'Supergrupo' : 'Canal'}
                      </span>
                    </div>

                    <div className="sc-card-inner p-2 rounded-xl">
                      <span className="text-[10px] text-[var(--text-secondary)] block">Membros</span>
                      <span className="font-bold text-[var(--green)]">
                        {channel.memberCount?.toLocaleString('pt-BR') ?? '—'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)]">
                  <button
                    type="button"
                    onClick={() => onSelectChannelForPost(channel.id)}
                    className="sc-btn-ghost px-3 py-1.5 text-[11px] flex items-center gap-1.5 font-bold"
                  >
                    <Send className="w-3 h-3" />
                    <span>Criar Post</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteChannel(channel.id)}
                    className="p-1.5 text-[var(--text-secondary)] hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"
                    title="Remover canal"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick tip for users with bots but no channels */}
      {bots.length > 0 && channels.length === 0 && (
        <div className="sc-card p-4 border border-amber-500/20 bg-amber-500/5">
          <div className="flex items-start gap-3">
            <span className="text-amber-400 text-lg">💡</span>
            <div className="space-y-1">
              <p className="text-[12px] font-bold text-[var(--text-primary)]">Como conectar seu canal:</p>
              <ol className="text-[11px] text-[var(--text-secondary)] space-y-0.5 list-decimal list-inside">
                <li>Abra seu canal no Telegram</li>
                <li>Vá em Administradores → Adicionar Administrador</li>
                <li>Pesquise pelo username do bot ({activeBot?.username || bots[0]?.username})</li>
                <li>Dê permissão de "Enviar Mensagens"</li>
                <li>Clique em "Adicionar Canal" acima e insira o @username ou ID do canal</li>
              </ol>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
