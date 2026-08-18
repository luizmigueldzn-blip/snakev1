import React from 'react';
import { FunnelStats, TelegramChannel } from '../../types/telegram';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  DollarSign, 
  ArrowUpRight, 
  MousePointerClick, 
  ShieldCheck,
  Zap
} from 'lucide-react';

interface FunnelAnalyticsProps {
  stats: FunnelStats;
  channels: TelegramChannel[];
  onOpenBotModal: () => void;
}

export const FunnelAnalytics: React.FC<FunnelAnalyticsProps> = ({
  stats,
  channels,
  onOpenBotModal,
}) => {
  const totalMembers = channels.reduce((acc, c) => acc + c.memberCount, 0);

  return (
    <div className="space-y-5 select-none">
      {/* Top Banner */}
      <div className="bg-[#0B1120] border border-[#162238] p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-card-subtle">
        <div className="flex items-center space-x-3.5">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center font-bold text-xl">
            $
          </div>
          <div>
            <h2 className="text-base font-bold text-white tracking-tight">Faturamento & Funis de Conversão</h2>
            <p className="text-xs text-slate-400">
              Acompanhe os resultados dos links nos botões, cliques e conversões de canais gratuitos para grupos VIP
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3 bg-[#070B14] border border-[#1E293B] p-3 rounded-xl">
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">Meta de Faturamento</span>
            <span className="text-sm font-extrabold text-white">R$ 18.000,00</span>
          </div>
          <span className="text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-1 rounded-lg">
            {stats.percentage}% Concluído
          </span>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Faturamento Atual */}
        <div className="snake-card p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Faturamento Atual</span>
            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-white">
            R$ {stats.totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
          <div className="flex items-center space-x-1 text-[11px] text-emerald-400 font-semibold">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>+12.4% este mês</span>
          </div>
        </div>

        {/* Card 2: Audiência Total */}
        <div className="snake-card p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Audiência Total</span>
            <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-white">
            {totalMembers.toLocaleString('pt-BR')}
          </p>
          <span className="text-[11px] text-slate-400">em {channels.length} canais ativos</span>
        </div>

        {/* Card 3: Cliques nos Botões */}
        <div className="snake-card p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Cliques em Botões</span>
            <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
              <MousePointerClick className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-white">14.820</p>
          <div className="flex items-center space-x-1 text-[11px] text-amber-400 font-semibold">
            <span>Taxa CTR: 18.2%</span>
          </div>
        </div>

        {/* Card 4: Taxa de Conversão */}
        <div className="snake-card p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Conversão Funil</span>
            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-emerald-400">
            {stats.conversionRate}%
          </p>
          <span className="text-[11px] text-slate-400">Grátis ➔ VIP</span>
        </div>
      </div>

      {/* Visual Funnel Breakdown */}
      <div className="snake-card p-5 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Zap className="w-4 h-4 text-emerald-400" />
          <span>Estrutura do Funil Telegram • Snake Club</span>
        </h3>

        <div className="space-y-3">
          {/* Step 1 */}
          <div className="bg-[#070B14] p-3 rounded-xl border border-[#162238] flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs">
                1
              </div>
              <div>
                <p className="text-xs font-bold text-white">Canal de Prévia Gratuita</p>
                <p className="text-[10px] text-slate-400">Publicação de conteúdo de amostra e chamada para o VIP</p>
              </div>
            </div>
            <span className="text-xs font-bold text-slate-200">68.120 inscritos</span>
          </div>

          {/* Step 2 */}
          <div className="bg-[#070B14] p-3 rounded-xl border border-[#162238] flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-xs">
                2
              </div>
              <div>
                <p className="text-xs font-bold text-white">Botões de Ação (Inline Keyboards)</p>
                <p className="text-[10px] text-slate-400">Botões com links diretos para checkout da Kiwify / PerfectPay / Hotmart</p>
              </div>
            </div>
            <span className="text-xs font-bold text-amber-400">14.820 cliques</span>
          </div>

          {/* Step 3 */}
          <div className="bg-[#070B14] p-3 rounded-xl border border-[#162238] flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-7 h-7 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-xs">
                3
              </div>
              <div>
                <p className="text-xs font-bold text-white">Grupo VIP Pago</p>
                <p className="text-[10px] text-slate-400">Entrega de infoprodutos, sinais, materiais e suporte exclusivo</p>
              </div>
            </div>
            <span className="text-xs font-bold text-emerald-400">34.200 membros VIP</span>
          </div>
        </div>
      </div>
    </div>
  );
};
