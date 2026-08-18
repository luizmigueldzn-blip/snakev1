import React, { useState } from 'react';
import { PostButton } from '../../types/telegram';
import { formatTelegramUrl } from '../../services/telegramApi';
import { Link2, Plus, Trash2, ExternalLink, ChevronDown, Pencil, Check } from 'lucide-react';

interface ButtonBuilderProps {
  buttons: PostButton[];
  setButtons: React.Dispatch<React.SetStateAction<PostButton[]>>;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const ButtonBuilder: React.FC<ButtonBuilderProps> = ({
  buttons,
  setButtons,
  showToast,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleAddButton = () => {
    const id = 'btn_' + Date.now();
    const newBtn: PostButton = {
      id,
      text: 'Acessar Canal VIP',
      url: '',
      color: 'green',
      row: buttons.length >= 2 ? 1 : 0,
    };
    setButtons((prev) => [...prev, newBtn]);
    setEditingId(id);
    showToast('Botão adicionado! Digite o texto e o link.', 'info');
  };

  const updateButton = (id: string, field: keyof PostButton, value: any) => {
    setButtons((prev) =>
      prev.map((b) => {
        if (b.id !== id) return b;
        return { ...b, [field]: value };
      })
    );
  };

  const removeButton = (id: string) => {
    setButtons((prev) => prev.filter((b) => b.id !== id));
    if (editingId === id) setEditingId(null);
  };

  return (
    <div className="sc-card p-5 flex flex-col justify-between h-full space-y-3.5 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="sc-icon">
            <Link2 className="w-3.5 h-3.5" />
          </div>
          <h3 className="text-[13px] font-bold text-[var(--text-primary)]">
            Botões Interativos <span className="text-[var(--text-muted)] font-normal">(Opcional)</span>
          </h3>
        </div>
        {buttons.length > 0 && (
          <span className="sc-badge">{buttons.length} {buttons.length === 1 ? 'botão' : 'botões'}</span>
        )}
      </div>

      {/* Buttons List */}
      <div className="flex-1 flex flex-col gap-2 overflow-y-auto max-h-[190px] pr-0.5">
        {buttons.length === 0 ? (
          <div className="sc-card-inner flex-1 flex flex-col items-center justify-center text-center p-6 gap-2 min-h-[100px]">
            <Link2 className="w-7 h-7 text-[var(--border-strong)]" />
            <p className="text-[12px] text-[var(--text-secondary)] italic">Nenhum botão adicionado</p>
          </div>
        ) : (
          <div className="space-y-2">
            {buttons.map((btn) => {
              const isEditing = editingId === btn.id;
              const hasUrl = Boolean(btn.url && btn.url.trim().length > 3);
              const href = hasUrl ? formatTelegramUrl(btn.url) : '#';

              return (
                <div key={btn.id} className="sc-card-inner p-3 space-y-2">
                  {/* Summary Header */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-2 h-2 rounded-full bg-[var(--green)] shrink-0" />
                      <span className="text-[12px] font-bold text-[var(--text-primary)] truncate">
                        {btn.text || 'Botão sem texto'}
                      </span>
                      {!hasUrl && (
                        <span className="text-[9px] font-bold text-amber-400 bg-amber-400/10 border border-amber-400/30 px-1.5 py-0.5 rounded-md shrink-0">
                          SEM LINK
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {/* Test Link */}
                      {hasUrl && (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-[10px] font-bold text-[var(--green)] hover:text-white bg-[var(--green-dim)] border border-[var(--green-border)] px-2.5 py-1 rounded-xl transition-all"
                        >
                          <ExternalLink className="w-3 h-3" />
                          Testar
                        </a>
                      )}

                      {/* Edit */}
                      <button
                        type="button"
                        onClick={() => setEditingId(isEditing ? null : btn.id)}
                        className="p-1.5 rounded-xl bg-[var(--input-bg)] hover:bg-[var(--bg-card-hover)] text-[var(--text-secondary)] hover:text-white transition-all cursor-pointer"
                        title={isEditing ? 'Concluir edição' : 'Editar botão'}
                      >
                        {isEditing ? <Check className="w-3.5 h-3.5 text-[var(--green)]" /> : <Pencil className="w-3.5 h-3.5" />}
                      </button>

                      {/* Remove */}
                      <button
                        type="button"
                        onClick={() => removeButton(btn.id)}
                        className="p-1.5 rounded-xl hover:bg-red-500/10 text-[var(--text-secondary)] hover:text-red-400 transition-all cursor-pointer"
                        title="Excluir botão"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Inline Editor */}
                  {isEditing && (
                    <div className="pt-2.5 border-t border-[var(--border-subtle)] space-y-2 animate-fade-in">
                      <div>
                        <label className="text-[10px] font-bold text-[var(--text-secondary)] block mb-1">
                          Texto do Botão
                        </label>
                        <input
                          type="text"
                          value={btn.text}
                          onChange={(e) => updateButton(btn.id, 'text', e.target.value)}
                          placeholder="Ex: Acessar Grupo VIP"
                          className="sc-input font-medium"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-[var(--text-secondary)] block mb-1">
                          Link de Destino <span className="text-red-400">*obrigatório</span>
                        </label>
                        <input
                          type="url"
                          value={btn.url}
                          onChange={(e) => updateButton(btn.id, 'url', e.target.value)}
                          placeholder="https://t.me/canal ou https://pay.kiwify.com.br/..."
                          className={`sc-input font-mono text-[11px] ${!hasUrl ? 'border-amber-400/50' : ''}`}
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-[var(--text-secondary)] block mb-1">
                          Cor / Estilo do Botão
                        </label>
                        <div className="grid grid-cols-4 gap-1.5">
                          <button
                            type="button"
                            onClick={() => updateButton(btn.id, 'color', 'green')}
                            className={`py-1 px-2 rounded-lg text-[10px] font-bold border transition-all ${
                              btn.color === 'green'
                                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                                : 'bg-[var(--input-bg)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-white'
                            }`}
                          >
                            #g Verde
                          </button>
                          <button
                            type="button"
                            onClick={() => updateButton(btn.id, 'color', 'red')}
                            className={`py-1 px-2 rounded-lg text-[10px] font-bold border transition-all ${
                              btn.color === 'red'
                                ? 'bg-red-500/20 border-red-500 text-red-400'
                                : 'bg-[var(--input-bg)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-white'
                            }`}
                          >
                            #r Vermelho
                          </button>
                          <button
                            type="button"
                            onClick={() => updateButton(btn.id, 'color', 'blue')}
                            className={`py-1 px-2 rounded-lg text-[10px] font-bold border transition-all ${
                              btn.color === 'blue'
                                ? 'bg-blue-500/20 border-blue-500 text-blue-400'
                                : 'bg-[var(--input-bg)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-white'
                            }`}
                          >
                            #p Principal (Azul)
                          </button>
                          <button
                            type="button"
                            onClick={() => updateButton(btn.id, 'color', 'default')}
                            className={`py-1 px-2 rounded-lg text-[10px] font-bold border transition-all ${
                              btn.color === 'default' || !btn.color
                                ? 'bg-gray-500/20 border-gray-400 text-gray-200'
                                : 'bg-[var(--input-bg)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-white'
                            }`}
                          >
                            Padrão
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-[var(--text-secondary)] block mb-1">
                          Posição / Linha
                        </label>
                        <div className="relative">
                          <select
                            value={btn.row ?? 0}
                            onChange={(e) => updateButton(btn.id, 'row', Number(e.target.value))}
                            className="sc-select text-[11px] py-1.5"
                          >
                            <option value={0}>Linha 1 (Superior)</option>
                            <option value={1}>Linha 2 (Inferior)</option>
                            <option value={2}>Linha 3</option>
                          </select>
                          <ChevronDown className="w-3.5 h-3.5 text-[var(--text-secondary)] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Clean Single Add Button */}
      <button
        type="button"
        onClick={handleAddButton}
        className="sc-btn-ghost py-2.5 px-4 text-xs font-bold flex items-center justify-center gap-2 w-full"
      >
        <Plus className="w-4 h-4" />
        <span>+ Adicionar Botão</span>
      </button>
    </div>
  );
};
