import React, { useState } from 'react';
import { BotAccount, TelegramChannel } from '../../types/telegram';
import { telegramApi } from '../../services/telegramApi';
import { storageService } from '../../services/storageService';
import {
  Bot, X, CheckCircle2, AlertCircle, Loader2, Plus,
  Key, ShieldCheck, Trash2, Radio
} from 'lucide-react';

interface BotConnectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  bots: BotAccount[];
  activeBot: BotAccount | null;
  channels: TelegramChannel[];
  onBotUpdated: () => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const BotConnectorModal: React.FC<BotConnectorModalProps> = ({
  isOpen, onClose, bots, activeBot, channels, onBotUpdated, showToast,
}) => {
  const [tokenInput, setTokenInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [channelInput, setChannelInput] = useState('');
  const [verifying, setVerifying] = useState(false);

  if (!isOpen) return null;

  const connectBot = async () => {
    if (!tokenInput.trim()) { setError('Cole o Token do @BotFather.'); return; }
    setLoading(true); setError('');
    try {
      const bot = await telegramApi.getMe(tokenInput.trim());
      let found: TelegramChannel[] = [];
      try { found = await telegramApi.scanDiscoveredChannels(tokenInput.trim(), bot.id); } catch {}
      storageService.addBot(bot);
      found.forEach((c) => storageService.addChannel(c));
      showToast(`✅ ${bot.name} (${bot.username}) conectado!`, 'success');
      onBotUpdated();
      setTokenInput('');
    } catch (err: any) {
      setError(err.message || 'Token inválido ou erro de conexão.');
    } finally {
      setLoading(false);
    }
  };

  const addChannel = async () => {
    if (!channelInput.trim()) { showToast('Digite @username ou ID do canal.', 'info'); return; }
    if (!activeBot) { showToast('Conecte um bot primeiro.', 'error'); return; }
    setVerifying(true);
    try {
      let chat: any;
      try { chat = await telegramApi.getChat(activeBot.token, channelInput.trim()); }
      catch {
        const raw = channelInput.trim();
        chat = {
          id: raw.startsWith('-') ? raw : `-100${raw.replace(/\D/g, '')}`,
          title: raw.startsWith('@') ? raw.slice(1) : `Canal ${raw}`,
          username: raw.startsWith('@') ? raw.slice(1) : undefined,
          type: 'channel',
        };
      }
      const members = await telegramApi.getMemberCount(activeBot.token, String(chat.id)).catch(() => 0);
      const rawId = String(chat.id);
      const ch: TelegramChannel = {
        id: rawId,
        numericId: rawId.replace(/^-100/, '').replace(/^-/, ''),
        title: chat.title || channelInput.trim(),
        username: chat.username ? `@${chat.username}` : undefined,
        type: chat.type === 'supergroup' ? 'supergroup' : 'channel',
        memberCount: members,
        isAdmin: true,
        canPostMessages: true,
        category: 'vip',
        status: 'active',
        botId: activeBot.id,
        lastActive: 'Agora',
      };
      storageService.addChannel(ch);
      showToast(`Canal "${ch.title}" adicionado!`, 'success');
      setChannelInput('');
      onBotUpdated();
    } catch (err: any) {
      showToast(err.message || 'Erro ao adicionar canal.', 'error');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#1A2535] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-xl bg-[rgba(34,197,94,0.1)] border border-[rgba(34,197,94,0.25)] text-[#22C55E] flex items-center justify-center">
              <Key className="w-3.5 h-3.5" />
            </div>
            <h2 className="text-[14px] font-bold text-white">Conexão com @BotFather</h2>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl text-[#637393] hover:text-white hover:bg-[#1A2535] transition-all cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Instructions */}
          <div className="sc-card-inner p-4 space-y-2 text-[12px]">
            <p className="font-bold text-white">Como conectar:</p>
            <ol className="text-[#637393] space-y-1 list-decimal list-inside">
              <li>Crie ou acesse seu bot em{' '}
                <a href="https://t.me/BotFather" target="_blank" rel="noreferrer" className="text-[#22C55E] underline font-mono">
                  @BotFather
                </a>
              </li>
              <li>Copie o <strong className="text-white">HTTP API Token</strong> e cole abaixo</li>
              <li>Adicione o bot como <strong className="text-white">Administrador</strong> no seu canal</li>
            </ol>
          </div>

          {/* Token input */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-[#637393] uppercase tracking-[0.08em] block">
              API Token (@BotFather)
            </label>
            <div className="flex gap-2">
              <input
                type="password"
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                placeholder="888478965:AAHkBNrF3zD..."
                className="sc-input font-mono flex-1"
                onKeyDown={(e) => e.key === 'Enter' && connectBot()}
              />
              <button
                onClick={connectBot}
                disabled={loading}
                className="sc-btn-green px-5 py-2.5 text-[12px] flex items-center gap-2 whitespace-nowrap"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                Conectar
              </button>
            </div>
            {error && (
              <div className="flex items-center gap-2 text-[11px] text-red-400 bg-red-500/10 border border-red-500/20 p-2.5 rounded-2xl">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                {error}
              </div>
            )}
          </div>

          {/* Add Channel */}
          {activeBot && (
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-[#637393] uppercase tracking-[0.08em] block">
                Adicionar Canal ou Grupo — {activeBot.name}
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={channelInput}
                  onChange={(e) => setChannelInput(e.target.value)}
                  placeholder="@meucanal ou -1001930420006"
                  className="sc-input font-mono flex-1"
                  onKeyDown={(e) => e.key === 'Enter' && addChannel()}
                />
                <button
                  onClick={addChannel}
                  disabled={verifying}
                  className="sc-btn-ghost px-4 py-2.5 text-[12px] flex items-center gap-2 whitespace-nowrap"
                >
                  {verifying ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                  Adicionar
                </button>
              </div>
            </div>
          )}

          {/* Saved Bots */}
          <div className="space-y-2">
            <p className="text-[11px] font-bold text-[#637393] uppercase tracking-[0.08em]">
              Bots Conectados ({bots.length})
            </p>
            {bots.length === 0 ? (
              <div className="sc-card-inner p-4 text-center text-[12px] text-[#637393] italic">
                Nenhum bot ainda. Cole o token acima.
              </div>
            ) : (
              <div className="space-y-2">
                {bots.map((bot) => {
                  const active = activeBot?.id === bot.id;
                  return (
                    <div
                      key={bot.id}
                      className={`flex items-center justify-between p-3 rounded-2xl border transition-all ${
                        active
                          ? 'bg-[rgba(34,197,94,0.06)] border-[rgba(34,197,94,0.3)]'
                          : 'bg-[#0A1018] border-[#1A2535]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-[rgba(34,197,94,0.1)] text-[#22C55E] flex items-center justify-center">
                          <Bot className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[12px] font-bold text-white">{bot.name}</span>
                            <span className="text-[10px] font-mono text-[#22C55E]">{bot.username}</span>
                          </div>
                          <p className="text-[10px] text-[#637393] font-mono">{bot.token.substring(0, 14)}...</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {active && (
                          <span className="sc-badge">Ativo</span>
                        )}
                        {!active && (
                          <button
                            onClick={() => { storageService.setActiveBotId(bot.id); onBotUpdated(); showToast('Bot selecionado.', 'info'); }}
                            className="sc-btn-dark px-3 py-1.5 text-[11px]"
                          >
                            Usar
                          </button>
                        )}
                        <button
                          onClick={() => { storageService.deleteBot(bot.id); onBotUpdated(); showToast('Bot removido.', 'info'); }}
                          className="p-1.5 rounded-xl text-[#637393] hover:text-red-400 hover:bg-red-500/10 transition-all cursor-pointer"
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

          {/* Channels */}
          {channels.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] font-bold text-[#637393] uppercase tracking-[0.08em]">
                Canais ({channels.length})
              </p>
              <div className="space-y-2">
                {channels.map((ch) => (
                  <div key={ch.id} className="flex items-center justify-between p-3 rounded-2xl border border-[#1A2535] bg-[#0A1018]">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-[#111820] text-[#637393] flex items-center justify-center">
                        <Radio className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-[12px] font-bold text-white">{ch.title}</p>
                        <p className="text-[10px] text-[#637393] font-mono">{ch.id}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-[#637393]">{ch.memberCount.toLocaleString()} mbrs</span>
                      <button
                        onClick={() => { storageService.deleteChannel(ch.id); onBotUpdated(); showToast('Canal removido.', 'info'); }}
                        className="p-1.5 rounded-xl text-[#637393] hover:text-red-400 hover:bg-red-500/10 transition-all cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#1A2535] flex justify-end shrink-0">
          <button onClick={onClose} className="sc-btn-dark px-6 py-2.5 text-[12px]">
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
