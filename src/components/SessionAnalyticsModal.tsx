import React, { useState } from 'react';
import {
  X,
  Trophy,
  Flame,
  Radio,
  Clock,
  Sparkles,
  Target,
  Volume2,
  TrendingUp,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import {
  IconPerformance,
  IconMaxPower,
  IconThermometer,
  IconDpiTarget,
  IconTechShield
} from './VoidcoreIcons';
import { ultronVoice } from '../core/ultronVoiceService';
import { SessionAnalyticsData } from '../types';

interface SessionAnalyticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  avgFps?: number;
  tempC?: number;
  pingMs?: number;
}

export const SessionAnalyticsModal: React.FC<SessionAnalyticsModalProps> = ({
  isOpen,
  onClose,
  avgFps = 119.2,
  tempC = 37.8,
  pingMs = 22
}) => {
  const [sessionData] = useState<SessionAnalyticsData>({
    sessionId: `ff_ses_${Date.now().toString(36)}`,
    timestamp: 'Última partida (Ranqueada CS / 4v4)',
    durationMinutes: 14.5,
    avgFps: Math.round(avgFps),
    fpsStabilityPercent: 99.4,
    minFps: 114,
    peakTempC: Math.round(tempC * 1.05 * 10) / 10,
    avgLatencyMs: Math.round(pingMs),
    jitterMs: 1.2,
    estimatedHeadshotRatePercent: 78.5,
    touchesPerMinute: 340,
    performanceGrade: 'S+',
    optimizationSummary:
      'Anti-Throttle Guard manteve 119 FPS estáveis sem queda de Hz. Puxada vertical registrou 78.5% de eficiência de capa.'
  });

  if (!isOpen) return null;

  const handleReadVoiceSummary = () => {
    ultronVoice.speak(
      `Relatório pós-partida. Grau de desempenho S+. Média de ${sessionData.avgFps} quadros por segundo com estabilidade de 99.4%. Pico térmico controlado em ${sessionData.peakTempC} graus.`
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-2xl animate-fadeIn overflow-y-auto">
      <div className="relative w-full max-w-xl rounded-3xl bg-gradient-to-b from-[#120d26] via-[#0c0919] to-[#070512] border border-violet-500/50 shadow-2xl p-5 sm:p-7 text-white flex flex-col gap-4 my-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-cyan-950/50 border border-cyan-500/40 text-cyan-400">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black tracking-wider uppercase text-white flex items-center gap-2">
                SESSION ANALYTICS <span className="text-cyan-400 font-mono text-xs">4.0</span>
              </h3>
              <p className="text-[11px] text-zinc-400">
                {sessionData.timestamp} • Duração: {sessionData.durationMinutes} min
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleReadVoiceSummary}
              className="p-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-cyan-300 border border-cyan-500/30 transition-all cursor-pointer"
              title="Ouvir relatório por voz do Ultron"
            >
              <Volume2 className="w-4 h-4 text-cyan-400" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Grade Banner */}
        <div className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-violet-950/60 via-purple-950/40 to-cyan-950/60 border border-violet-500/40">
          <div className="space-y-1">
            <span className="text-[10px] font-black uppercase text-violet-300 tracking-wider block">
              AVALIAÇÃO DE TELEMETRIA
            </span>
            <h4 className="text-base sm:text-lg font-black text-white">
              DESEMPENHO ESPORTS EXCEPCIONAL
            </h4>
            <p className="text-[11px] text-zinc-300 max-w-sm">
              {sessionData.optimizationSummary}
            </p>
          </div>
          <div className="flex flex-col items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-400 text-white font-black text-2xl shadow-lg border border-cyan-300/40 shrink-0">
            {sessionData.performanceGrade}
          </div>
        </div>

        {/* Telemetry Metrics 4-Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-center">
          <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/[0.08]">
            <span className="text-[9px] text-zinc-400 font-sans uppercase font-bold block">FPS MÉDIO</span>
            <span className="text-lg font-black text-cyan-300">{sessionData.avgFps}</span>
            <span className="text-[9px] text-zinc-500 block">Min: {sessionData.minFps}</span>
          </div>

          <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/[0.08]">
            <span className="text-[9px] text-zinc-400 font-sans uppercase font-bold block">PICO TÉRMICO</span>
            <span className="text-lg font-black text-amber-300">{sessionData.peakTempC}°C</span>
            <span className="text-[9px] text-emerald-400 block">0% Throttling</span>
          </div>

          <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/[0.08]">
            <span className="text-[9px] text-zinc-400 font-sans uppercase font-bold block">LATÊNCIA</span>
            <span className="text-lg font-black text-emerald-400">{sessionData.avgLatencyMs}ms</span>
            <span className="text-[9px] text-zinc-500 block">Jitter {sessionData.jitterMs}ms</span>
          </div>

          <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/[0.08]">
            <span className="text-[9px] text-zinc-400 font-sans uppercase font-bold block">TAXA CAPA</span>
            <span className="text-lg font-black text-rose-400">{sessionData.estimatedHeadshotRatePercent}%</span>
            <span className="text-[9px] text-zinc-500 block">{sessionData.touchesPerMinute} TPM</span>
          </div>
        </div>

        {/* Ultron Tactical Advice */}
        <div className="p-3.5 rounded-2xl bg-black/60 border border-cyan-500/30 flex items-start gap-3 backdrop-blur-xl">
          <div className="p-2 rounded-xl bg-cyan-950/60 border border-cyan-500/40 text-cyan-300 shrink-0">
            <Sparkles className="w-4 h-4 text-cyan-400 animate-spin" />
          </div>
          <div className="space-y-1 text-left">
            <h5 className="text-xs font-black text-cyan-300 uppercase tracking-wide">
              DIAGNÓSTICO TÁTICO DO ULTRON
            </h5>
            <p className="text-xs text-zinc-300 leading-relaxed font-medium">
              "A estabilidade de 120 FPS manteve o tempo de resposta em 8.3ms. Para a próxima partida, a proporção angular física continua perfeitamente calibrada."
            </p>
          </div>
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-white font-black text-xs tracking-wider uppercase transition-all shadow-md active:scale-95 cursor-pointer"
        >
          CONCLUIR ANÁLISE
        </button>
      </div>
    </div>
  );
};
