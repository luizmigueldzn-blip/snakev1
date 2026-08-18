import React, { useMemo } from 'react';
import DOMPurify from 'dompurify';
import { CustomEmojiRef, PostButton, TelegramChannel } from '../../types/telegram';
import { formatTelegramUrl } from '../../services/telegramApi';
import { replaceEmojiPlaceholders } from '../../services/emojiService';
import { Eye, CheckCheck, ArrowUpRight } from 'lucide-react';

interface TelegramPreviewProps {
  channel: TelegramChannel | null;
  content: string;
  mediaUrl?: string;
  mediaFile?: File | null;
  buttons: PostButton[];
  customEmojis?: CustomEmojiRef[];
}

// Render HTML formatting cleanly
function parseFormatting(text: string): string {
  if (!text) return '';
  return text
    .replace(/\n/g, '<br/>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/<b>(.*?)<\/b>/gi, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/<i>(.*?)<\/i>/gi, '<em>$1</em>')
    .replace(/<u>(.*?)<\/u>/gi, '<span style="text-decoration:underline">$1</span>')
    .replace(/~~(.*?)~~/g, '<span style="text-decoration:line-through">$1</span>')
    .replace(/<s>(.*?)<\/s>/gi, '<span style="text-decoration:line-through">$1</span>')
    .replace(/`([^`]+)`/g, '<code style="background:#1E1E22;color:#4ADE80;padding:1px 5px;border-radius:4px;font-size:11px;font-family:monospace">$1</code>')
    .replace(/<code>(.*?)<\/code>/gi, '<code style="background:#1E1E22;color:#4ADE80;padding:1px 5px;border-radius:4px;font-size:11px;font-family:monospace">$1</code>')
    .replace(/<a href="([^"]*)">(.*?)<\/a>/gi, '<a href="$1" target="_blank" style="color:#4ADE80;text-decoration:underline">$2</a>')
    .replace(/<blockquote>(.*?)<\/blockquote>/gi, '<span style="border-left:3px solid #22C55E;padding-left:8px;color:#D1D5DB;display:block;margin:2px 0">$1</span>');
}

// Native Telegram Inline Button
function getButtonClass(): string {
  return 'tg-btn-native';
}

export const TelegramPreview: React.FC<TelegramPreviewProps> = ({
  channel,
  content,
  mediaUrl,
  mediaFile,
  buttons,
  customEmojis,
}) => {
  const localSrc = useMemo(() => {
    if (!mediaFile) return '';
    try { return URL.createObjectURL(mediaFile); } catch { return ''; }
  }, [mediaFile]);

  const mediaSrc = localSrc || mediaUrl || '';
  const isVideo = mediaFile?.type?.startsWith('video') ||
    /\.(mp4|mov|webm|mkv)($|\?)/i.test(mediaSrc);

  const formattedHtml = useMemo(() => {
    // 1) Substitui [emoji:ID] pelo emoji base (fallback visual do preview)
    // 2) Parseia a formatação HTML
    // 3) Sanitiza contra XSS — o texto vem do usuário e vai para dangerouslySetInnerHTML
    const withEmojis = replaceEmojiPlaceholders(content, customEmojis || []);
    return DOMPurify.sanitize(parseFormatting(withEmojis));
  }, [content, customEmojis]);

  // Group buttons by row
  const rowGroups = useMemo(() => {
    const map: Record<number, PostButton[]> = {};
    buttons.forEach((b) => {
      const r = b.row ?? 0;
      if (!map[r]) map[r] = [];
      map[r].push(b);
    });
    return Object.keys(map)
      .map(Number)
      .sort((a, b) => a - b)
      .map((k) => map[k]);
  }, [buttons]);

  const now = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const isEmpty = !content.trim() && !mediaSrc && buttons.length === 0;

  return (
    <div className="sc-card p-5 flex flex-col gap-4 h-full">
      {/* Header */}
      <div className="flex items-center gap-2.5">
        <div className="sc-icon">
          <Eye className="w-3.5 h-3.5" />
        </div>
        <h3 className="text-[13px] font-bold text-[var(--text-primary)]">Preview em Tempo Real</h3>
      </div>

      {/* Preview Container - Pure Dark without blue */}
      <div className="sc-card-inner p-4 flex-1 flex flex-col justify-center min-h-[220px] overflow-hidden">
        {isEmpty ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-8">
            <Eye className="w-8 h-8 text-[var(--border-strong)] mb-3" />
            <p className="text-[12px] text-[var(--text-secondary)] italic">
              Digite uma mensagem para ver o preview...
            </p>
          </div>
        ) : (
          <div className="w-full max-w-[340px] mx-auto space-y-2.5">
            {/* Telegram Real Bubble (Dark Charcoal / Black) */}
            <div className="bg-[#121214] rounded-2xl overflow-hidden shadow-xl border border-[#242429]">
              {/* Channel name strip */}
              <div className="flex items-center gap-2 px-3.5 pt-3 pb-2 border-b border-[#1E1E22]">
                <div className="w-6 h-6 rounded-full bg-[var(--green-dim)] text-[var(--green)] border border-[var(--green-border)] flex items-center justify-center text-[11px] font-black shrink-0">
                  {channel ? channel.title[0].toUpperCase() : 'S'}
                </div>
                <span className="text-[11px] font-bold text-white truncate">
                  {channel ? channel.title : 'Snake Club VIP'}
                </span>
              </div>

              <div className="px-3.5 py-2.5 space-y-2.5">
                {/* Media */}
                {mediaSrc && (
                  <div className="rounded-xl overflow-hidden bg-black/60 max-h-48 flex items-center justify-center border border-[#1E1E22]">
                    {isVideo ? (
                      <video src={mediaSrc} controls className="w-full max-h-48 object-cover" />
                    ) : (
                      <img
                        src={mediaSrc}
                        alt="Preview"
                        className="w-full max-h-48 object-cover"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                      />
                    )}
                  </div>
                )}

                {/* Text */}
                {content.trim() && (
                  <div
                    className="text-[12px] text-[#F3F4F6] leading-relaxed break-words whitespace-pre-wrap"
                    dangerouslySetInnerHTML={{ __html: formattedHtml }}
                  />
                )}

                {/* Timestamp */}
                <div className="flex items-center justify-end gap-1 pt-1 text-[10px] text-[var(--text-muted)]">
                  <span>{now}</span>
                  <CheckCheck className="w-3.5 h-3.5 text-[var(--green)]" />
                </div>
              </div>
            </div>

            {/* Inline Buttons exactly matching user reference */}
            {rowGroups.length > 0 && (
              <div className="space-y-2 pt-1">
                {rowGroups.map((row, ri) => (
                  <div
                    key={ri}
                    className="grid gap-2"
                    style={{ gridTemplateColumns: `repeat(${row.length}, minmax(0,1fr))` }}
                  >
                    {row.map((btn) => {
                      const href = formatTelegramUrl(btn.url);
                      let colorStyle = 'tg-btn-native';
                      if (btn.color === 'green') colorStyle = 'bg-emerald-600/20 border-emerald-500/50 text-emerald-300 hover:bg-emerald-600/30';
                      else if (btn.color === 'red') colorStyle = 'bg-red-600/20 border-red-500/50 text-red-300 hover:bg-red-600/30';
                      else if (btn.color === 'blue') colorStyle = 'bg-blue-600/20 border-blue-500/50 text-blue-300 hover:bg-blue-600/30';

                      const btnLabel = btn.text || 'Botão';

                      return (
                        <a
                          key={btn.id}
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`tg-btn ${colorStyle}`}
                          title={`Testar link: ${href}`}
                        >
                          <span className="truncate">{btnLabel}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 shrink-0 opacity-70" />
                        </a>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
