import React from 'react';
import { X, HelpCircle, MessageCircle, ExternalLink, Zap, BookOpen } from 'lucide-react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const steps = [
    { n: '01', title: 'Conecte seu Bot', desc: 'Vá em @BotFather → /newbot → copie o token → cole no painel.' },
    { n: '02', title: 'Adicione seu Canal', desc: 'Adicione o bot como Admin no canal → cole @username ou ID.' },
    { n: '03', title: 'Crie a Mensagem', desc: 'Use formatação HTML (negrito, links, emojis) no editor.' },
    { n: '04', title: 'Adicione Botões', desc: 'Botões inline com link direto para checkout ou suporte.' },
    { n: '05', title: 'Envie Agora', desc: 'Clique em "Enviar Mensagem" — o post vai direto para o canal.' },
  ];

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#1A2535] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-xl bg-[rgba(34,197,94,0.1)] border border-[rgba(34,197,94,0.25)] text-[#22C55E] flex items-center justify-center">
              <HelpCircle className="w-3.5 h-3.5" />
            </div>
            <h2 className="text-[14px] font-bold text-white">Como usar o Snake Club</h2>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl text-[#637393] hover:text-white hover:bg-[#1A2535] transition-all cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto flex-1">
          {steps.map((step) => (
            <div key={step.n} className="flex gap-3.5">
              <div className="w-8 h-8 rounded-2xl bg-[rgba(34,197,94,0.1)] border border-[rgba(34,197,94,0.2)] text-[#22C55E] text-[11px] font-black flex items-center justify-center shrink-0">
                {step.n}
              </div>
              <div>
                <p className="text-[13px] font-bold text-white">{step.title}</p>
                <p className="text-[12px] text-[#637393] mt-0.5 leading-relaxed">{step.desc}</p>
              </div>
            </div>
          ))}

          <div className="pt-2 border-t border-[#1A2535] flex flex-col gap-2">
            <a
              href="https://t.me/"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2.5 sc-card-inner p-3.5 text-[12px] text-[#22C55E] font-semibold hover:border-[rgba(34,197,94,0.3)] transition-all group"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              Suporte via Telegram
              <ExternalLink className="w-3.5 h-3.5 ml-auto opacity-60 group-hover:opacity-100" />
            </a>
            <a
              href="https://t.me/BotFather"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2.5 sc-card-inner p-3.5 text-[12px] text-[#637393] font-semibold hover:text-white transition-all group"
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              Documentação @BotFather
              <ExternalLink className="w-3.5 h-3.5 ml-auto opacity-60 group-hover:opacity-100" />
            </a>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-[#1A2535] flex justify-end shrink-0">
          <button onClick={onClose} className="sc-btn-dark px-6 py-2.5 text-[12px]">Fechar</button>
        </div>
      </div>
    </div>
  );
};
