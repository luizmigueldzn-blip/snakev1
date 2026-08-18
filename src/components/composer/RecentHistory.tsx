import React from 'react';
import { SentHistoryItem } from '../../types/telegram';
import { History, Send, CheckCircle2, RotateCcw, Trash2 } from 'lucide-react';

interface RecentHistoryProps {
  history: SentHistoryItem[];
  onReusePost: (item: SentHistoryItem) => void;
  onClearHistory: () => void;
}

export const RecentHistory: React.FC<RecentHistoryProps> = ({
  history,
  onReusePost,
  onClearHistory,
}) => {
  return (
    <div className="sc-card p-5 flex flex-col justify-between h-full space-y-3.5 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="sc-icon">
            <History className="w-3.5 h-3.5" />
          </div>
          <h3 className="text-[13px] font-bold text-[var(--text-primary)]">Histórico de Disparos</h3>
        </div>
        {history.length > 0 && (
          <button
            onClick={onClearHistory}
            className="flex items-center gap-1 text-[11px] text-[var(--text-secondary)] hover:text-red-400 font-semibold cursor-pointer transition-colors"
          >
            <Trash2 className="w-3 h-3" />
            Limpar
          </button>
        )}
      </div>

      {/* List */}
      <div className="flex-1 flex flex-col gap-2 overflow-y-auto max-h-[220px] pr-0.5">
        {history.length === 0 ? (
          <div className="sc-card-inner flex-1 flex flex-col items-center justify-center text-center p-6 gap-2 min-h-[100px]">
            <Send className="w-7 h-7 text-[var(--border-strong)]" />
            <p className="text-[12px] text-[var(--text-secondary)] italic">Nenhum envio realizado ainda</p>
          </div>
        ) : (
          history.map((item) => (
            <div key={item.id} className="sc-card-inner p-3 space-y-1.5 animate-fade-up">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-bold text-[var(--text-primary)] truncate max-w-[160px]">
                  {item.channelTitle}
                </span>
                <div className="flex items-center gap-1 text-[10px] text-[var(--green)] font-semibold">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>{item.sentAt}</span>
                </div>
              </div>

              <p className="text-[11px] text-[var(--text-secondary)] line-clamp-2 leading-tight">
                {item.content
                  ? item.content.replace(/<[^>]*>?/gm, '').substring(0, 80)
                  : '(Post com mídia anexada)'}
              </p>

              <div className="flex items-center justify-between pt-1 border-t border-[var(--border-subtle)]">
                <span className="text-[10px] text-[var(--text-muted)]">
                  {item.membersReached.toLocaleString('pt-BR')} membros alcançados
                </span>
                <button
                  onClick={() => onReusePost(item)}
                  className="flex items-center gap-1 text-[11px] text-[var(--green)] hover:underline font-bold cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reutilizar
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
