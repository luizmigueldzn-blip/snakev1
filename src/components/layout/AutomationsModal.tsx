import React from 'react';
import { X, Sparkles, Clock, Repeat, Zap, Bell } from 'lucide-react';

interface AutomationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const AutomationsModal: React.FC<AutomationsModalProps> = ({ isOpen, onClose, showToast }) => {
  if (!isOpen) return null;

  const features = [
    {
      icon: <Clock className="w-4 h-4" />,
      title: 'Agendamento Automático',
      desc: 'Configure horários de envio e o bot publica automaticamente.',
      available: true,
    },
    {
      icon: <Repeat className="w-4 h-4" />,
      title: 'Repost Periódico',
      desc: 'Reposte mensagens populares automaticamente em intervalos.',
      available: false,
    },
    {
      icon: <Zap className="w-4 h-4" />,
      title: 'Funil Automatizado',
      desc: 'Sequência de mensagens para novos membros do canal.',
      available: false,
    },
    {
      icon: <Bell className="w-4 h-4" />,
      title: 'Alertas de Venda',
      desc: 'Notificação instantânea quando uma venda é confirmada.',
      available: false,
    },
  ];

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#1A2535] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-xl bg-amber-400/10 border border-amber-400/25 text-amber-400 flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <h2 className="text-[14px] font-bold text-white">Automações</h2>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl text-[#637393] hover:text-white hover:bg-[#1A2535] transition-all cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-3 overflow-y-auto flex-1">
          <p className="text-[12px] text-[#637393]">
            Automatize suas postagens e aumente o alcance do funil.
          </p>
          {features.map((f, i) => (
            <div
              key={i}
              className={`flex items-start gap-3.5 p-4 rounded-2xl border transition-all cursor-pointer ${
                f.available
                  ? 'sc-card-inner hover:border-[rgba(34,197,94,0.3)]'
                  : 'bg-[rgba(255,255,255,0.02)] border-[#1A2535] opacity-60'
              }`}
              onClick={() => {
                if (f.available) {
                  onClose();
                } else {
                  showToast('Em breve disponível!', 'info');
                }
              }}
            >
              <div className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ${
                f.available
                  ? 'bg-[rgba(34,197,94,0.1)] border border-[rgba(34,197,94,0.2)] text-[#22C55E]'
                  : 'bg-[#111820] border border-[#1A2535] text-[#637393]'
              }`}>
                {f.icon}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-[13px] font-bold text-white">{f.title}</p>
                  {!f.available && (
                    <span className="text-[9px] font-bold text-[#637393] bg-[#1A2535] px-2 py-0.5 rounded-full uppercase tracking-wider">
                      Em breve
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[#637393] mt-0.5 leading-relaxed">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="px-6 py-4 border-t border-[#1A2535] flex justify-end shrink-0">
          <button onClick={onClose} className="sc-btn-dark px-6 py-2.5 text-[12px]">Fechar</button>
        </div>
      </div>
    </div>
  );
};
