import React from 'react';
import { Send, Radio, Calendar, Bot, User, HelpCircle, Sparkles } from 'lucide-react';
import { UserProfile } from '../../types/telegram';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenBotModal: () => void;
  onOpenProfileModal: () => void;
  profile: UserProfile;
  channelCount: number;
  scheduledCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  onOpenBotModal,
  onOpenProfileModal,
  profile,
  channelCount,
  scheduledCount,
}) => {
  return (
    <aside className="w-[86px] bg-[var(--bg-sidebar)] border-r border-[var(--border-subtle)] flex flex-col items-center justify-between py-6 h-screen sticky top-0 z-30 shrink-0 select-none">
      {/* Top: Snake Club Logo & Navigation */}
      <div className="flex flex-col items-center w-full gap-4">
        {/* Full Size Logo — natural format without square limitation */}
        <div 
          onClick={() => setActiveTab('postagens')}
          className="w-full flex items-center justify-center p-1.5 cursor-pointer hover:scale-105 transition-transform"
          title="Snake Club"
        >
          <img
            src="/logo.png"
            alt="Snake Club"
            className="w-13 h-13 object-contain filter drop-shadow-[0_0_14px_rgba(34,197,94,0.35)]"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
              const parent = target.parentElement;
              if (parent) {
                parent.innerHTML = '<span style="color:#22C55E;font-size:32px;font-weight:900;">🐍</span>';
              }
            }}
          />
        </div>

        {/* Divider */}
        <div className="w-8 h-px bg-[var(--border-subtle)] my-0.5" />

        {/* Navigation Tabs */}
        <nav className="flex flex-col items-center gap-2.5 w-full">
          {/* Postagens */}
          <button
            onClick={() => setActiveTab('postagens')}
            title="Criar Postagens"
            className={`relative w-full flex items-center justify-center py-2 cursor-pointer transition-colors group border-0 bg-transparent ${
              activeTab === 'postagens' ? 'text-[var(--green)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {activeTab === 'postagens' && (
              <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-7 bg-[var(--green)] rounded-r-md shadow-[0_0_12px_#22C55E]" />
            )}
            <div className={`p-3 rounded-2xl transition-all nav-glow ${
              activeTab === 'postagens'
                ? 'bg-[var(--green-dim)] text-[var(--green)] border border-[var(--green-border)] shadow-xs'
                : 'group-hover:bg-[var(--bg-card-hover)]'
            }`}>
              <Send className="w-5 h-5" />
            </div>
          </button>

          {/* Canais */}
          <button
            onClick={() => setActiveTab('canais')}
            title="Canais & Grupos Conectados"
            className={`relative w-full flex items-center justify-center py-2 cursor-pointer transition-colors group border-0 bg-transparent ${
              activeTab === 'canais' ? 'text-[var(--green)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {activeTab === 'canais' && (
              <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-7 bg-[var(--green)] rounded-r-md shadow-[0_0_12px_#22C55E]" />
            )}
            <div className={`p-3 rounded-2xl transition-all relative nav-glow ${
              activeTab === 'canais'
                ? 'bg-[var(--green-dim)] text-[var(--green)] border border-[var(--green-border)] shadow-xs'
                : 'group-hover:bg-[var(--bg-card-hover)]'
            }`}>
              <Radio className="w-5 h-5" />
              {channelCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[var(--green)] text-black text-[9px] font-black min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center shadow-xs">
                  {channelCount}
                </span>
              )}
            </div>
          </button>

          {/* Agendamentos */}
          <button
            onClick={() => setActiveTab('agendadas')}
            title="Calendário & Agendamentos"
            className={`relative w-full flex items-center justify-center py-2 cursor-pointer transition-colors group border-0 bg-transparent ${
              activeTab === 'agendadas' ? 'text-[var(--green)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {activeTab === 'agendadas' && (
              <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-7 bg-[var(--green)] rounded-r-md shadow-[0_0_12px_#22C55E]" />
            )}
            <div className={`p-3 rounded-2xl transition-all relative nav-glow ${
              activeTab === 'agendadas'
                ? 'bg-[var(--green-dim)] text-[var(--green)] border border-[var(--green-border)] shadow-xs'
                : 'group-hover:bg-[var(--bg-card-hover)]'
            }`}>
              <Calendar className="w-5 h-5" />
              {scheduledCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[var(--green)] text-black text-[9px] font-black min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center shadow-xs">
                  {scheduledCount}
                </span>
              )}
            </div>
          </button>

          {/* Converse com IA */}
          <button
            onClick={() => setActiveTab('ia')}
            title="Converse com IA"
            className={`relative w-full flex items-center justify-center py-2 cursor-pointer transition-colors group border-0 bg-transparent ${
              activeTab === 'ia' ? 'text-[var(--green)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {activeTab === 'ia' && (
              <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-7 bg-[var(--green)] rounded-r-md shadow-[0_0_12px_#22C55E]" />
            )}
            <div className={`p-3 rounded-2xl transition-all relative nav-glow ${
              activeTab === 'ia'
                ? 'bg-[var(--green-dim)] text-[var(--green)] border border-[var(--green-border)] shadow-xs'
                : 'group-hover:bg-[var(--bg-card-hover)]'
            }`}>
              <Sparkles className="w-5 h-5" />
            </div>
          </button>
        </nav>
      </div>

      {/* Bottom: Profile & Bot Connect */}
      <div className="flex flex-col items-center gap-3 w-full">
        {/* BotFather connect shortcut */}
        <button
          onClick={onOpenBotModal}
          title="Conectar Bot Telegram (@BotFather)"
          className="p-2.5 rounded-2xl bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-subtle)] hover:border-[var(--green)]/50 text-[var(--green)] transition-all cursor-pointer shadow-xs"
        >
          <Bot className="w-4 h-4" />
        </button>

        {/* Profile / Settings Shortcut */}
        <button
          onClick={onOpenProfileModal}
          title="Configurações de Perfil"
          className="p-1 rounded-full overflow-hidden bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] border-2 border-[var(--border-subtle)] hover:border-[var(--green)] transition-all cursor-pointer shadow-xs"
        >
          <div className="w-9 h-9 rounded-full overflow-hidden flex items-center justify-center text-[var(--green)] font-bold text-xs bg-[var(--bg-card-inner)]">
            {profile.avatar ? (
              <img src={profile.avatar} alt={profile.name} className="w-full h-full object-cover" />
            ) : (
              profile.name.substring(0, 2).toUpperCase() || <User className="w-4 h-4" />
            )}
          </div>
        </button>
      </div>
    </aside>
  );
};
