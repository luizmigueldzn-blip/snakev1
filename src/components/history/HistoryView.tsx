import React from 'react';
import { SentHistoryItem } from '../../types/telegram';
import { History, CheckCircle2, RotateCcw, Trash2, Image as ImageIcon } from 'lucide-react';

interface HistoryViewProps {
  history: SentHistoryItem[];
  onReusePost: (item: SentHistoryItem) => void;
  onClearHistory: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  history,
  onReusePost,
  onClearHistory,
}) => {
  return (
    <div className="space-y-4 select-none">
      <div className="flex items-center justify-between card-clean p-4">
        <div>
          <h2 className="text-sm font-bold text-white">Histórico de Publicações</h2>
          <p className="text-xs text-slate-400">Registro de todas as postagens enviadas para o Telegram</p>
        </div>
        {history.length > 0 && (
          <button
            onClick={onClearHistory}
            className="text-xs text-slate-400 hover:text-red-400 transition-colors"
          >
            Limpar Histórico
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="card-clean p-12 text-center text-slate-500 space-y-2">
          <History className="w-8 h-8 mx-auto opacity-30" />
          <p className="text-xs">Nenhum post enviado recentemente.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {history.map((item) => (
            <div key={item.id} className="card-clean p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white truncate max-w-[200px]">
                  {item.channelTitle}
                </span>
                <div className="flex items-center space-x-1 text-[10px] text-emerald-400 font-medium">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>{item.sentAt}</span>
                </div>
              </div>

              <p className="text-xs text-slate-300 bg-[#07090E] p-2.5 rounded-xl border border-[#1D263B] line-clamp-3 leading-relaxed">
                {item.content ? item.content.replace(/<[^>]*>?/gm, '') : '(Sem texto)'}
              </p>

              <div className="flex items-center justify-between pt-2 border-t border-[#1D263B] text-[11px] text-slate-400">
                <span>{item.membersReached.toLocaleString('pt-BR')} membros alcançados</span>
                <button
                  type="button"
                  onClick={() => onReusePost(item)}
                  className="text-emerald-400 hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reutilizar</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
