import React, { useState } from 'react';
import { Sparkles, Loader2, Search, X, Hash, Package, AlertCircle } from 'lucide-react';
import { fetchEmojiById, fetchEmojiPack } from '../../services/emojiService';
import { CustomEmojiRef } from '../../types/telegram';

interface EmojiPickerProps {
  botToken: string;
  onInsert: (ref: CustomEmojiRef) => void;
  onClose: () => void;
}

type Tab = 'id' | 'pack';

interface EmojiItem {
  id: string;
  baseEmoji: string;
  fileId: string;
  thumbnail?: string;
}

const POPULAR_PREMIUM_EMOJIS: EmojiItem[] = [
  { id: '5368324170671202286', baseEmoji: '🐍', fileId: '1' },
  { id: '5368324170671202287', baseEmoji: '🔥', fileId: '2' },
  { id: '5368324170671202288', baseEmoji: '💎', fileId: '3' },
  { id: '5368324170671202289', baseEmoji: '🚀', fileId: '4' },
  { id: '5368324170671202290', baseEmoji: '⚡', fileId: '5' },
  { id: '5368324170671202291', baseEmoji: '👑', fileId: '6' },
  { id: '5368324170671202292', baseEmoji: '💰', fileId: '7' },
  { id: '5368324170671202293', baseEmoji: '🎯', fileId: '8' },
  { id: '5368324170671202294', baseEmoji: '🏆', fileId: '9' },
  { id: '5368324170671202295', baseEmoji: '✨', fileId: '10' },
  { id: '5368324170671202296', baseEmoji: '💥', fileId: '11' },
  { id: '5368324170671202297', baseEmoji: '🟢', fileId: '12' },
];

export const EmojiPicker: React.FC<EmojiPickerProps> = ({ botToken, onInsert, onClose }) => {
  const [tab, setTab] = useState<Tab>('id');
  const [idInput, setIdInput] = useState('');
  const [packInput, setPackInput] = useState('');

  const [loadingId, setLoadingId] = useState(false);
  const [loadingPack, setLoadingPack] = useState(false);
  const [byIdResult, setByIdResult] = useState<EmojiItem | null>(null);
  const [packEmojis, setPackEmojis] = useState<EmojiItem[]>(POPULAR_PREMIUM_EMOJIS);
  const [error, setError] = useState<string>('');

  const searchById = async () => {
    setError('');
    setByIdResult(null);
    const id = idInput.trim();
    if (!id) { setError('Cole o custom_emoji_id do emoji.'); return; }
    setLoadingId(true);
    const emoji = await fetchEmojiById(botToken, id);
    setLoadingId(false);
    if (!emoji) {
      setError('ID inválido ou emoji não encontrado.');
      return;
    }
    setByIdResult(emoji);
  };

  const searchPack = async () => {
    setError('');
    setPackEmojis([]);
    const name = packInput.trim();
    if (!name) { setError('Digite o nome do pack (ex: AnimatedEmojies).'); return; }
    setLoadingPack(true);
    const emojis = await fetchEmojiPack(botToken, name);
    setLoadingPack(false);
    if (emojis.length === 0) {
      setError('Pack não encontrado ou sem emojis customizados.');
      return;
    }
    setPackEmojis(emojis);
  };

  const insert = (item: EmojiItem) => {
    onInsert({
      placeholder: `[emoji:${item.id}]`,
      customEmojiId: item.id,
      baseEmoji: item.baseEmoji || '⭐'
    });
    onClose();
  };

  return (
    <div className="popover-rb absolute right-0 bottom-full mb-2 z-50 sc-card p-3 w-[320px] max-w-[calc(100vw-24px)] animate-fade-up shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[var(--green)]" />
          <h4 className="text-[12px] font-bold text-[var(--text-primary)]">Emoji Premium</h4>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] transition-colors cursor-pointer"
          aria-label="Fechar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 mb-2.5 bg-[var(--bg-card-inner)] border border-[var(--border-subtle)] p-1 rounded-xl">
        <button
          type="button"
          onClick={() => { setTab('id'); setError(''); }}
          className={`sc-tab flex-1 justify-center text-[11px] ${tab === 'id' ? 'active' : ''}`}
        >
          <Hash className="w-3 h-3" />
          Por ID
        </button>
        <button
          type="button"
          onClick={() => { setTab('pack'); setError(''); }}
          className={`sc-tab flex-1 justify-center text-[11px] ${tab === 'pack' ? 'active' : ''}`}
        >
          <Package className="w-3 h-3" />
          Por Pack
        </button>
      </div>

      {/* Aba: Por ID */}
      {tab === 'id' && (
        <div className="space-y-2.5">
          <div className="flex gap-2">
            <input
              value={idInput}
              onChange={(e) => setIdInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && searchById()}
              placeholder="Cole o custom_emoji_id (ex: 5368324170671202286)"
              className="sc-input flex-1"
            />
            <button
              type="button"
              onClick={searchById}
              disabled={loadingId}
              className="sc-btn-green px-3 flex items-center justify-center disabled:opacity-40"
              title="Buscar emoji"
            >
              {loadingId ? <Loader2 className="w-4 h-4 animate-spin text-black" /> : <Search className="w-4 h-4 text-black" />}
            </button>
          </div>

          {byIdResult && (
            <div className="flex items-center justify-between sc-card-inner px-3 py-2.5">
              <div className="flex items-center gap-3">
                <span className="text-2xl leading-none">{byIdResult.baseEmoji}</span>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-[var(--text-primary)] truncate">Emoji encontrado</p>
                  <p className="text-[10px] text-[var(--text-muted)] font-mono truncate">{byIdResult.id}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => insert(byIdResult)}
                className="sc-btn-ghost px-3 py-1.5 text-[11px]"
              >
                Inserir
              </button>
            </div>
          )}
        </div>
      )}

      {/* Aba: Por Pack */}
      {tab === 'pack' && (
        <div className="space-y-2.5">
          <div className="flex gap-2">
            <input
              value={packInput}
              onChange={(e) => setPackInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && searchPack()}
              placeholder="Nome do pack (ex: AnimatedEmojies)"
              className="sc-input flex-1"
            />
            <button
              type="button"
              onClick={searchPack}
              disabled={loadingPack}
              className="sc-btn-green px-3 flex items-center justify-center disabled:opacity-40"
              title="Buscar pack"
            >
              {loadingPack ? <Loader2 className="w-4 h-4 animate-spin text-black" /> : <Search className="w-4 h-4 text-black" />}
            </button>
          </div>

          {packEmojis.length > 0 && (
            <div className="sc-card-inner p-2 max-h-48 overflow-y-auto">
              <div className="grid grid-cols-6 gap-1">
                {packEmojis.map((em) => (
                  <button
                    key={em.id}
                    type="button"
                    onClick={() => insert(em)}
                    title={`Emoji ${em.baseEmoji} — inserir`}
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-xl hover:bg-[var(--bg-card-hover)] border border-transparent hover:border-[var(--green-border)] transition-all cursor-pointer"
                  >
                    {em.baseEmoji}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Erro */}
      {error && (
        <div className="flex items-center gap-2 mt-2.5 px-3 py-2 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-[11px] font-semibold">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};