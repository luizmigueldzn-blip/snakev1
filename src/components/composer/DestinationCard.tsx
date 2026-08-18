import React, { useState } from 'react';
import { BotAccount, TelegramChannel } from '../../types/telegram';
import { Store, ChevronDown, Clock, Calendar, Repeat, CheckCircle2 } from 'lucide-react';

interface DestinationCardProps {
  bots: BotAccount[];
  selectedBotId: string;
  onSelectBotId: (id: string) => void;
  channels: TelegramChannel[];
  selectedChannelId: string;
  onSelectChannelId: (id: string) => void;
  // Agendamento fields
  isScheduled: boolean;
  setIsScheduled: (val: boolean) => void;
  scheduleDate: string;
  setScheduleDate: (val: string) => void;
  scheduleTime: string;
  setScheduleTime: (val: string) => void;
  scheduleType: 'datetime' | 'interval';
  setScheduleType: (val: 'datetime' | 'interval') => void;
  intervalMinutes: number;
  setIntervalMinutes: (val: number) => void;
  onOpenBotModal: () => void;
}

export const DestinationCard: React.FC<DestinationCardProps> = ({
  bots,
  selectedBotId,
  onSelectBotId,
  channels,
  selectedChannelId,
  onSelectChannelId,
  isScheduled,
  setIsScheduled,
  scheduleDate,
  setScheduleDate,
  scheduleTime,
  setScheduleTime,
  scheduleType,
  setScheduleType,
  intervalMinutes,
  setIntervalMinutes,
  onOpenBotModal,
}) => {
  const filteredChannels = channels.filter(
    (c) => !selectedBotId || c.botId === selectedBotId || bots.length === 0
  );

  return (
    <div className="sc-card p-5 flex flex-col justify-between h-full space-y-3.5 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="sc-icon">
            <Store className="w-3.5 h-3.5" />
          </div>
          <h3 className="text-[13px] font-bold text-[var(--text-primary)]">Destino & Agendamento</h3>
        </div>

        {isScheduled && (
          <span className="sc-badge flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {scheduleType === 'interval' ? `A cada ${intervalMinutes}m` : 'Agendado'}
          </span>
        )}
      </div>

      {/* Fields */}
      <div className="flex flex-col gap-3 flex-1">
        {/* 1. Bot Selector */}
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-[0.08em] block">
            Bot do Telegram
          </label>
          <div className="relative">
            <select
              value={selectedBotId}
              onChange={(e) => onSelectBotId(e.target.value)}
              className="sc-select"
            >
              {bots.length === 0 ? (
                <option value="">Nenhum bot conectado (@BotFather)</option>
              ) : (
                bots.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.username})
                  </option>
                ))
              )}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-[var(--text-secondary)] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* 2. Channel Selector */}
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-[0.08em] block">
            Canal ou Grupo (Destino)
          </label>
          <div className="relative">
            <select
              value={selectedChannelId}
              onChange={(e) => onSelectChannelId(e.target.value)}
              disabled={bots.length === 0}
              className="sc-select disabled:opacity-50"
            >
              {filteredChannels.length === 0 ? (
                <option value="">Nenhum canal/grupo conectado</option>
              ) : (
                filteredChannels.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} ({c.numericId || c.id})
                  </option>
                ))
              )}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-[var(--text-secondary)] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* 3. Agendamento Toggle & Configuration */}
        <div className="sc-card-inner p-3 space-y-2.5 mt-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-[var(--green)]" />
              <span className="text-[11px] font-bold text-[var(--text-primary)]">
                Agendar Postagem
              </span>
            </div>

            {/* iOS Style Switch */}
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={isScheduled}
                onChange={(e) => setIsScheduled(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-[var(--border-subtle)] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[var(--green)]"></div>
            </label>
          </div>

          {isScheduled && (
            <div className="space-y-2.5 pt-2 border-t border-[var(--border-subtle)] animate-fade-in">
              {/* Type Switch: Data Fixa ou Intervalo de Tempo */}
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-[var(--input-bg)] rounded-xl border border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setScheduleType('datetime')}
                  className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                    scheduleType === 'datetime'
                      ? 'bg-[var(--green)] text-white shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Calendar className="w-3 h-3" />
                  <span>Data e Hora</span>
                </button>

                <button
                  type="button"
                  onClick={() => setScheduleType('interval')}
                  className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                    scheduleType === 'interval'
                      ? 'bg-[var(--green)] text-white shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Repeat className="w-3 h-3" />
                  <span>Intervalo</span>
                </button>
              </div>

              {scheduleType === 'datetime' ? (
                /* Date + Time Pickers */
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[9px] font-semibold text-[var(--text-secondary)] block mb-1">
                      Data
                    </label>
                    <input
                      type="date"
                      value={scheduleDate}
                      onChange={(e) => setScheduleDate(e.target.value)}
                      className="sc-input text-[11px] py-1.5 px-2"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-semibold text-[var(--text-secondary)] block mb-1">
                      Horário
                    </label>
                    <input
                      type="time"
                      value={scheduleTime}
                      onChange={(e) => setScheduleTime(e.target.value)}
                      className="sc-input text-[11px] py-1.5 px-2"
                    />
                  </div>
                </div>
              ) : (
                /* Frequency / Interval Selector */
                <div className="space-y-1">
                  <label className="text-[9px] font-semibold text-[var(--text-secondary)] block">
                    Frequência de Postagem Automática
                  </label>
                  <div className="relative">
                    <select
                      value={intervalMinutes}
                      onChange={(e) => setIntervalMinutes(Number(e.target.value))}
                      className="sc-select text-[11px] py-1.5"
                    >
                      <option value={15}>A cada 15 minutos</option>
                      <option value={30}>A cada 30 minutos (Recomendado)</option>
                      <option value={40}>A cada 40 minutos</option>
                      <option value={60}>A cada 1 hora</option>
                      <option value={120}>A cada 2 horas</option>
                      <option value={240}>A cada 4 horas</option>
                      <option value={360}>A cada 6 horas</option>
                      <option value={720}>A cada 12 horas</option>
                      <option value={1440}>A cada 24 horas (Diário)</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-[var(--text-secondary)] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {bots.length === 0 && (
          <button
            type="button"
            onClick={onOpenBotModal}
            className="sc-btn-green w-full py-2 text-xs font-bold mt-auto"
          >
            Conectar Bot (@BotFather)
          </button>
        )}
      </div>
    </div>
  );
};
