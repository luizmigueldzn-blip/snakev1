import React from 'react';
import { BotAccount, UserProfile } from '../../types/telegram';
import { Headphones, Sun, Moon, Sparkles, HelpCircle, User } from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  activeBot: BotAccount | null;
  profile: UserProfile;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onOpenBotModal: () => void;
  onOpenHelpModal: () => void;
  onOpenAutomationsModal: () => void;
  onOpenProfileModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  activeBot,
  profile,
  theme,
  onToggleTheme,
  onOpenBotModal,
  onOpenHelpModal,
  onOpenAutomationsModal,
  onOpenProfileModal,
}) => {
  const getTabTitle = () => {
    switch (activeTab) {
      case 'postagens': return 'Postagens & Funis';
      case 'canais': return 'Canais & Armazenamento';
      case 'agendadas': return 'Calendário & Automações';
      case 'ia': return 'Converse com IA';
      default: return 'Snake Club';
    }
  };

  return (
    <header className="sticky-glass px-8 py-5 border-b border-[var(--border-subtle)] select-none sticky top-0 z-20 shadow-xs transition-all">
      <div className="flex items-center justify-between max-w-[1600px] mx-auto w-full">
        {/* Left: Clean Minimal Title */}
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-[18px] font-black text-[var(--text-primary)] tracking-tight">
              {getTabTitle()}
            </h1>
            <p className="text-[11px] text-[var(--text-secondary)] font-medium mt-0.5">
              Painel de Gestão Telegram • Snake Club
            </p>
          </div>
        </div>

        {/* Right: Controls & Profile */}
        <div className="flex items-center gap-2.5">
          {/* Bot Status Pill */}
          <button
            onClick={onOpenBotModal}
            className="flex items-center gap-2 bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-subtle)] hover:border-[var(--green)]/40 px-3.5 py-2 rounded-2xl text-[11px] transition-all cursor-pointer shadow-xs"
            title="Conectar ou trocar Bot do Telegram"
          >
            <span className={`w-2 h-2 rounded-full ${activeBot ? 'bg-[var(--green)] animate-pulse' : 'bg-amber-400'} shrink-0`} />
            <span className="text-[var(--text-secondary)] font-medium">Bot:</span>
            <span className="text-[var(--text-primary)] font-bold truncate max-w-[120px]">
              {activeBot ? activeBot.name : 'Desconectado'}
            </span>
          </button>

          {/* Suporte */}
          <a
            href="https://t.me/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 bg-[var(--green-dim)] border border-[var(--green-border)] text-[var(--green)] hover:bg-[var(--green)] hover:text-black px-3.5 py-2 rounded-2xl text-[11px] font-bold transition-all shadow-xs"
          >
            <Headphones className="w-3.5 h-3.5" />
            <span>Suporte</span>
          </a>

          {/* Automações */}
          <button
            onClick={onOpenAutomationsModal}
            className="p-2 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-[var(--green)]/50 text-[var(--text-secondary)] hover:text-[var(--green)] transition-all cursor-pointer shadow-xs"
            title="Automações & Inteligência"
          >
            <Sparkles className="w-4 h-4" />
          </button>

          {/* Help */}
          <button
            onClick={onOpenHelpModal}
            className="p-2 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-white transition-all cursor-pointer shadow-xs"
            title="Guia de Uso"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          {/* Theme Toggle Button */}
          <button
            onClick={onToggleTheme}
            className="p-2 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-amber-400 transition-all cursor-pointer shadow-xs"
            title={theme === 'dark' ? 'Modo Claro' : 'Modo Escuro'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <div className="w-px h-6 bg-[var(--border-subtle)] mx-0.5" />

          {/* User Profile Pill */}
          <button
            onClick={onOpenProfileModal}
            className="flex items-center gap-2.5 bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-subtle)] hover:border-[var(--green)]/40 p-1.5 pr-3 rounded-2xl transition-all cursor-pointer group shadow-xs"
            title="Editar Meu Perfil"
          >
            <div className="w-7 h-7 rounded-full overflow-hidden bg-[var(--bg-card-inner)] border border-[var(--green)] flex items-center justify-center text-[var(--green)] font-bold text-xs shrink-0 shadow-xs">
              {profile.avatar ? (
                <img src={profile.avatar} alt={profile.name} className="w-full h-full object-cover" />
              ) : (
                profile.name.substring(0, 2).toUpperCase() || <User className="w-3.5 h-3.5" />
              )}
            </div>
            <div className="text-left">
              <p className="text-[12px] font-bold text-[var(--text-primary)] leading-none group-hover:text-[var(--green)] transition-colors">
                {profile.name}
              </p>
              <p className="text-[9px] text-[var(--text-secondary)] leading-tight mt-0.5">
                {profile.role || 'Admin'}
              </p>
            </div>
          </button>
        </div>
      </div>
    </header>
  );
};
