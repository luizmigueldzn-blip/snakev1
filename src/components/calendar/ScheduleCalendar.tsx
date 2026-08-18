import React, { useState, useMemo } from 'react';
import { ScheduledPost, TelegramChannel } from '../../types/telegram';
import {
  Calendar as CalendarIcon,
  Clock,
  Trash2,
  Send,
  Plus,
  ChevronLeft,
  ChevronRight,
  Repeat,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

// ─── Persistence helpers (no database, localStorage only) ────────────────────

const CALENDAR_FILTER_KEY = 'sc_cal_filter';

function saveCalFilter(day: number | null) {
  try {
    localStorage.setItem(CALENDAR_FILTER_KEY, JSON.stringify({ day }));
  } catch { /* noop */ }
}

function loadCalFilter(): number | null {
  try {
    const raw = localStorage.getItem(CALENDAR_FILTER_KEY);
    if (raw) {
      const { day } = JSON.parse(raw);
      return typeof day === 'number' ? day : null;
    }
  } catch { /* noop */ }
  return new Date().getDate();
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface ScheduleCalendarProps {
  scheduledPosts: ScheduledPost[];
  channels: TelegramChannel[];
  onDispatchPostNow: (post: ScheduledPost) => Promise<void>;
  onDeleteScheduledPost?: (id: string) => void;
  onRefresh: () => void;
  onGoToComposer: () => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export const ScheduleCalendar: React.FC<ScheduleCalendarProps> = ({
  scheduledPosts,
  onDispatchPostNow,
  onDeleteScheduledPost,
  onGoToComposer,
  showToast,
}) => {
  const today = new Date();

  const [viewDate, setViewDate] = useState<Date>(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDay, setSelectedDay] = useState<number | null>(loadCalFilter);
  const [dispatching, setDispatching] = useState<Set<string>>(new Set());

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const MONTH_NAMES = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
  ];

  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // ── Days that have scheduled posts (for this month) ──
  const scheduledDaysSet = useMemo(() => {
    const set = new Set<number>();
    scheduledPosts.forEach(p => {
      if (p.scheduledAt) {
        const d = new Date(p.scheduledAt);
        if (d.getFullYear() === year && d.getMonth() === month) {
          set.add(d.getDate());
        }
      }
      if (p.isRecurring) {
        // Recurring posts appear on ALL days
        set.add(-1); // sentinel value handled below
      }
    });
    return set;
  }, [scheduledPosts, year, month]);

  const hasRecurring = scheduledPosts.some(p => p.isRecurring);

  // ── Filtered Posts ──
  const filteredPosts = useMemo(() => {
    if (selectedDay === null) return scheduledPosts;
    return scheduledPosts.filter(p => {
      if (p.isRecurring) return true; // recurring always shows
      if (!p.scheduledAt) return false;
      const d = new Date(p.scheduledAt);
      return d.getFullYear() === year && d.getMonth() === month && d.getDate() === selectedDay;
    });
  }, [scheduledPosts, selectedDay, year, month]);

  // ── Handlers ──
  const selectDay = (day: number) => {
    const next = selectedDay === day ? null : day;
    setSelectedDay(next);
    saveCalFilter(next);
  };

  const clearFilter = () => {
    setSelectedDay(null);
    saveCalFilter(null);
  };

  const prevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const nextMonth = () => setViewDate(new Date(year, month + 1, 1));
  const goToToday = () => {
    setViewDate(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedDay(today.getDate());
    saveCalFilter(today.getDate());
  };

  const handleDispatch = async (post: ScheduledPost) => {
    if (dispatching.has(post.id)) return;
    setDispatching(prev => new Set(prev).add(post.id));
    try {
      await onDispatchPostNow(post);
      showToast(`Post publicado com sucesso em "${post.channelTitle || 'canal'}"!`, 'success');
    } catch {
      showToast('Falha ao publicar o post.', 'error');
    } finally {
      setDispatching(prev => {
        const next = new Set(prev);
        next.delete(post.id);
        return next;
      });
    }
  };

  const handleDelete = (postId: string) => {
    if (onDeleteScheduledPost) {
      onDeleteScheduledPost(postId);
      showToast('Agendamento removido.', 'info');
    }
  };

  // ── Status label ──
  const getStatusStyle = (post: ScheduledPost) => {
    if (post.status === 'published') return { color: '#22c55e', icon: <CheckCircle2 className="w-3 h-3" /> };
    if (post.status === 'failed') return { color: '#ef4444', icon: <AlertCircle className="w-3 h-3" /> };
    return { color: '#22c55e', icon: <Clock className="w-3 h-3" /> };
  };

  // ── Render ──

  return (
    <div className="space-y-5 select-none">
      {/* ── Page Header ── */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="sc-icon">
            <CalendarIcon className="w-3.5 h-3.5" />
          </div>
          <div>
            <h2 className="text-[14px] font-bold" style={{ color: 'var(--text-primary)' }}>
              Gestão de Agendamentos
            </h2>
            <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
              {scheduledPosts.length} {scheduledPosts.length === 1 ? 'post agendado' : 'posts agendados'} ·{' '}
              {hasRecurring ? 'com recorrências ativas' : 'sem recorrências'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onGoToComposer}
          className="sc-btn-green px-4 py-2 text-xs flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Novo Agendamento</span>
        </button>
      </div>

      {/* ── Main 2-col grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">

        {/* ── LEFT: Calendar ── */}
        <div className="sc-card p-5 space-y-4">
          {/* Month header */}
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-[13px] font-bold" style={{ color: 'var(--text-primary)' }}>
                {MONTH_NAMES[month]} {year}
              </h3>
              <p className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                {selectedDay ? `${filteredPosts.length} posts no dia ${selectedDay}` : 'Clique em um dia para filtrar'}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={goToToday}
                className="px-2.5 py-1 text-[10px] font-bold rounded-lg transition-all cursor-pointer"
                style={{
                  background: 'var(--green-dim)',
                  border: '1px solid var(--green-border)',
                  color: 'var(--green)',
                }}
              >
                Hoje
              </button>
              <button
                type="button"
                onClick={prevMonth}
                className="p-1.5 rounded-lg transition-all cursor-pointer"
                style={{
                  background: 'var(--bg-card-inner)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={nextMonth}
                className="p-1.5 rounded-lg transition-all cursor-pointer"
                style={{
                  background: 'var(--bg-card-inner)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Day labels */}
          <div className="grid grid-cols-7 gap-1 text-center" style={{ color: 'var(--text-secondary)' }}>
            {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d, i) => (
              <span key={i} className="text-[10px] font-bold">{d}</span>
            ))}
          </div>

          {/* Day cells */}
          <div className="grid grid-cols-7 gap-1">
            {/* Empty leading cells */}
            {Array.from({ length: firstDayIndex }).map((_, i) => (
              <div key={`empty-${i}`} className="h-9" />
            ))}

            {/* Days */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const hasScheduled = scheduledDaysSet.has(day) || (hasRecurring && true);
              const isSelected = selectedDay === day;
              const isToday =
                today.getDate() === day &&
                today.getMonth() === month &&
                today.getFullYear() === year;

              // Only show dot if the day actually has a non-recurring post
              const hasDayPost = scheduledPosts.some(p => {
                if (p.isRecurring) return false;
                if (!p.scheduledAt) return false;
                const d = new Date(p.scheduledAt);
                return d.getFullYear() === year && d.getMonth() === month && d.getDate() === day;
              });

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => selectDay(day)}
                  className="h-9 rounded-xl flex flex-col items-center justify-center relative transition-all cursor-pointer text-[12px] font-semibold"
                  style={
                    isSelected
                      ? { background: '#22c55e', color: '#000', boxShadow: '0 0 14px rgba(34,197,94,0.35)' }
                      : hasDayPost
                      ? {
                          background: 'rgba(34,197,94,0.08)',
                          border: '1px solid rgba(34,197,94,0.25)',
                          color: '#22c55e',
                        }
                      : isToday
                      ? {
                          background: 'var(--bg-card-inner)',
                          border: '1px solid var(--border-strong)',
                          color: 'var(--text-primary)',
                        }
                      : {
                          background: 'transparent',
                          color: 'var(--text-secondary)',
                        }
                  }
                >
                  <span>{day}</span>
                  {hasDayPost && !isSelected && (
                    <span
                      className="w-1 h-1 rounded-full mt-0.5"
                      style={{ background: '#22c55e' }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div
            className="flex items-center justify-between pt-3 text-[10px]"
            style={{ borderTop: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}
          >
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ background: '#22c55e' }} />
                <span>Com post</span>
              </div>
              {hasRecurring && (
                <div className="flex items-center gap-1.5">
                  <Repeat className="w-3 h-3" style={{ color: '#22c55e' }} />
                  <span>Recorrência ativa</span>
                </div>
              )}
            </div>
            {selectedDay && (
              <button
                type="button"
                onClick={clearFilter}
                className="font-semibold cursor-pointer"
                style={{ color: 'var(--green)' }}
              >
                Ver todos
              </button>
            )}
          </div>
        </div>

        {/* ── RIGHT: Posts List ── */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-[12px] font-bold" style={{ color: 'var(--text-primary)' }}>
              {selectedDay !== null
                ? `Dia ${selectedDay} de ${MONTH_NAMES[month]}`
                : 'Todos os agendamentos'}
            </span>
            <span className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
              {filteredPosts.length} {filteredPosts.length === 1 ? 'post' : 'posts'}
            </span>
          </div>

          {filteredPosts.length === 0 ? (
            <div className="sc-card p-10 flex flex-col items-center text-center gap-3">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center"
                style={{ background: 'var(--bg-card-inner)', border: '1px solid var(--border-subtle)' }}
              >
                <Clock className="w-6 h-6" style={{ color: 'var(--text-secondary)' }} />
              </div>
              <div>
                <p className="text-[12px] font-bold" style={{ color: 'var(--text-primary)' }}>
                  Nenhum post agendado
                </p>
                <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  {selectedDay ? `Nenhum post para o dia ${selectedDay}.` : 'Você ainda não criou agendamentos.'}
                </p>
              </div>
              <button
                type="button"
                onClick={onGoToComposer}
                className="sc-btn-ghost px-4 py-2 text-xs mt-1"
              >
                Criar Agendamento
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredPosts.map(post => {
                const statusStyle = getStatusStyle(post);
                const isDispatching = dispatching.has(post.id);

                return (
                  <div
                    key={post.id}
                    className="sc-card p-4 space-y-2.5"
                    style={{ borderLeft: `3px solid rgba(34,197,94,0.5)` }}
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[12px] font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                            {post.channelTitle || 'Canal Telegram'}
                          </span>
                          <span
                            className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0"
                            style={{
                              background: 'var(--green-dim)',
                              border: '1px solid var(--green-border)',
                              color: statusStyle.color,
                            }}
                          >
                            {statusStyle.icon}
                            {post.isRecurring
                              ? `A cada ${post.intervalMinutes || 30}min`
                              : post.scheduledAt
                              ? new Date(post.scheduledAt).toLocaleString('pt-BR', {
                                  day: '2-digit',
                                  month: '2-digit',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })
                              : 'Agendado'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleDispatch(post)}
                          disabled={isDispatching}
                          className="sc-btn-dark p-1.5 px-3 text-[11px] flex items-center gap-1.5 disabled:opacity-50"
                          title="Publicar agora"
                        >
                          <Send className="w-3 h-3" />
                          <span>{isDispatching ? 'Enviando...' : 'Publicar'}</span>
                        </button>
                        {onDeleteScheduledPost && (
                          <button
                            type="button"
                            onClick={() => handleDelete(post.id)}
                            className="p-1.5 rounded-xl transition-colors cursor-pointer"
                            style={{ color: 'var(--text-secondary)' }}
                            title="Remover agendamento"
                            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = '#ef4444'; }}
                            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = 'var(--text-secondary)'; }}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Content preview */}
                    {post.content && (
                      <div
                        className="p-2.5 rounded-xl text-[11px] leading-relaxed line-clamp-2 whitespace-pre-wrap"
                        style={{
                          background: 'var(--bg-card-inner)',
                          border: '1px solid var(--border-subtle)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {post.content}
                      </div>
                    )}

                    {/* Footer */}
                    <div
                      className="flex items-center justify-between text-[10px] pt-1"
                      style={{ borderTop: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}
                    >
                      <span>
                        {post.buttons?.length
                          ? `${post.buttons.length} botão${post.buttons.length > 1 ? 'ões' : ''}`
                          : 'Sem botões'}
                        {post.mediaUrl ? ' · Com mídia' : ''}
                      </span>
                      <span className="font-mono opacity-60">#{post.id.slice(-5).toUpperCase()}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
