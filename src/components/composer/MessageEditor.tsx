import React, { useRef, useState } from 'react';
import { MessageSquare, Bold, Italic, Underline, Strikethrough, Code, Link, Quote, Smile, Send, Loader2 } from 'lucide-react';

const EMOJIS = ['🐍','🔥','💎','🚀','💰','⚡','👑','🎯','📈','⭐','✨','💯','🏆','💥','👇','👉','✅','🔗','📢','🎁'];

interface MessageEditorProps {
  content: string;
  setContent: (v: string) => void;
  onSendMessage: () => void;
  isSending: boolean;
}

export const MessageEditor: React.FC<MessageEditorProps> = ({
  content,
  setContent,
  onSendMessage,
  isSending,
}) => {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [showEmoji, setShowEmoji] = useState(false);

  const wrap = (open: string, close: string) => {
    const ta = ref.current;
    if (!ta) return;
    const s = ta.selectionStart, e = ta.selectionEnd;
    const sel = content.slice(s, e) || 'texto';
    const next = content.slice(0, s) + open + sel + close + content.slice(e);
    setContent(next);
    setTimeout(() => {
      ta.focus();
      ta.setSelectionRange(s + open.length, s + open.length + sel.length);
    }, 30);
  };

  const insertEmoji = (emoji: string) => {
    const ta = ref.current;
    if (!ta) { setContent(content + emoji); return; }
    const s = ta.selectionStart;
    const next = content.slice(0, s) + emoji + content.slice(s);
    setContent(next);
    setTimeout(() => { ta.focus(); ta.setSelectionRange(s + emoji.length, s + emoji.length); }, 30);
  };

  const ToolBtn: React.FC<{ icon: React.ReactNode; title: string; onClick: () => void; disabled?: boolean }> =
    ({ icon, title, onClick, disabled }) => (
      <button
        type="button"
        onClick={onClick}
        title={title}
        disabled={disabled}
        className="p-1.5 rounded-xl transition-all cursor-pointer text-[var(--text-secondary)] hover:text-white hover:bg-[var(--bg-card-hover)] disabled:cursor-not-allowed disabled:opacity-35"
      >
        {icon}
      </button>
    );

  return (
    <div className="sc-card sc-card-float p-5 flex flex-col justify-between h-full space-y-3.5 shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-2.5">
        <div className="sc-icon">
          <MessageSquare className="w-3.5 h-3.5" />
        </div>
        <h3 className="text-[13px] font-bold text-[var(--text-primary)]">Mensagem</h3>
      </div>

      <div className="flex flex-col gap-2.5 flex-1">
        {/* Toolbar */}
        <div className="flex items-center justify-between sc-card-inner px-2.5 py-1.5">
          <div className="flex items-center gap-0.5">
            <ToolBtn icon={<Bold className="w-3.5 h-3.5" />}          title="Negrito (<b>)"    onClick={() => wrap('<b>', '</b>')} />
            <ToolBtn icon={<Italic className="w-3.5 h-3.5" />}        title="Itálico (<i>)"    onClick={() => wrap('<i>', '</i>')} />
            <ToolBtn icon={<Underline className="w-3.5 h-3.5" />}     title="Sublinhado (<u>)" onClick={() => wrap('<u>', '</u>')} />
            <ToolBtn icon={<Strikethrough className="w-3.5 h-3.5" />} title="Tachado (<s>)"   onClick={() => wrap('<s>', '</s>')} />
            <ToolBtn icon={<Code className="w-3.5 h-3.5" />}          title="Código (<code>)"  onClick={() => wrap('<code>', '</code>')} />
            <ToolBtn icon={<Link className="w-3.5 h-3.5" />}          title="Link (<a>)"       onClick={() => wrap('<a href="https://">', '</a>')} />
            <ToolBtn icon={<Quote className="w-3.5 h-3.5" />}         title="Citação"          onClick={() => wrap('<blockquote>', '</blockquote>')} />
          </div>

          {/* Clean Emoji picker */}
          <div className="relative">
            <ToolBtn icon={<Smile className="w-4 h-4" />} title="Inserir Emoji" onClick={() => setShowEmoji(!showEmoji)} />
            
            {showEmoji && (
              <div className="absolute right-0 bottom-full mb-2 z-40 sc-card p-2.5 shadow-2xl grid grid-cols-5 gap-1 w-52 animate-fade-up">
                {EMOJIS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => { insertEmoji(em); setShowEmoji(false); }}
                    className="w-8 h-8 rounded-xl flex items-center justify-center text-base hover:bg-[var(--bg-card-hover)] transition-colors cursor-pointer"
                  >
                    {em}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Textarea */}
        <textarea
          ref={ref}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Digite sua mensagem aqui... Use os botões acima para formatar"
          rows={6}
          className="sc-input resize-none flex-1 min-h-[110px] leading-relaxed"
        />

        {/* Send Button */}
        <button
          type="button"
          onClick={onSendMessage}
          disabled={isSending || (!content.trim())}
          className="sc-btn-green w-full py-3 text-[13px] flex items-center justify-center gap-2"
        >
          {isSending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-black" />
              <span>Processando...</span>
            </>
          ) : (
            <>
              <span>Enviar Mensagem</span>
              <Send className="w-4 h-4 text-black" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};
