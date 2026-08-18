import React, { useState, useRef } from 'react';
import { UserProfile } from '../../types/telegram';
import { storageService } from '../../services/storageService';
import { User, X, Camera, Check, Sun, Moon, Sparkles, Trash2 } from 'lucide-react';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  onProfileUpdated: (newProfile: UserProfile) => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  profile,
  onProfileUpdated,
  showToast,
}) => {
  const [name, setName] = useState(profile.name);
  const [avatar, setAvatar] = useState(profile.avatar);
  const [role, setRole] = useState(profile.role || 'Administrador VIP');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 3 * 1024 * 1024) {
      showToast('A imagem deve ter no máximo 3MB.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      setAvatar(base64);
      showToast('Foto carregada! Clique em Salvar.', 'info');
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAvatar = () => {
    setAvatar('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    showToast('Foto removida.', 'info');
  };

  const handleSave = () => {
    if (!name.trim()) {
      showToast('O nome não pode estar vazio.', 'error');
      return;
    }

    const updated = storageService.saveProfile({
      name: name.trim(),
      avatar: avatar,
      role: role.trim()
    });

    onProfileUpdated(updated);
    showToast('Perfil atualizado com sucesso!', 'success');
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box max-w-md">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="sc-icon">
              <User className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-[14px] font-bold text-[var(--text-primary)]">Configurações de Perfil</h2>
              <p className="text-[11px] text-[var(--text-secondary)]">Personalize seu nome e foto de exibição</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-inner)] transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 overflow-y-auto">
          {/* Avatar Section */}
          <div className="flex flex-col items-center justify-center gap-3">
            <div className="relative group">
              <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-[var(--green)] bg-[var(--bg-card-inner)] flex items-center justify-center shadow-lg">
                {avatar ? (
                  <img src={avatar} alt={name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-3xl font-black text-[var(--green)]">
                    {name.substring(0, 2).toUpperCase() || 'SC'}
                  </span>
                )}
              </div>

              {/* Upload Overlay Button */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white text-[10px] font-bold transition-opacity cursor-pointer backdrop-blur-xs"
              >
                <Camera className="w-5 h-5 mb-1" />
                Alterar
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarChange}
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="sc-btn-ghost px-3 py-1 text-[11px] flex items-center gap-1.5"
              >
                <Camera className="w-3.5 h-3.5" />
                Escolher Foto
              </button>
              {avatar && (
                <button
                  type="button"
                  onClick={handleRemoveAvatar}
                  className="p-1.5 rounded-xl text-[var(--text-secondary)] hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                  title="Remover foto"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Name Field */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-[0.08em]">
              Nome de Exibição
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Seu nome ou apelido"
              className="sc-input font-medium text-[13px]"
              maxLength={30}
            />
          </div>

          {/* Role / Bio */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-[0.08em]">
              Cargo / Identificação
            </label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Ex: Administrador VIP, Dono, Gestor"
              className="sc-input text-[12px]"
              maxLength={40}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[var(--border-subtle)] flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="sc-btn-dark px-4 py-2.5 text-[12px]"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="sc-btn-green px-5 py-2.5 text-[12px] flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            Salvar Alterações
          </button>
        </div>
      </div>
    </div>
  );
};
