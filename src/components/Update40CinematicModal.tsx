import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  ChevronRight,
  ShieldCheck,
  Volume2,
  VolumeX,
  X,
  CheckCircle2,
  Flame,
  Radio,
  Sliders,
  Crosshair,
  Gauge
} from 'lucide-react';
import {
  IconAiAssistant,
  IconMaxPower,
  IconGaming,
  IconDpiTarget,
  IconTechShield,
  IconPerformance,
  IconChipMemory
} from './VoidcoreIcons';
import { ultronVoice } from '../core/ultronVoiceService';
import { CURRENT_APP_VERSION, versionManager } from '../core/versionManager';

interface Update40CinematicModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExperienceNow: () => void;
  onViewAllFeatures?: () => void;
}

export const Update40CinematicModal: React.FC<Update40CinematicModalProps> = ({
  isOpen,
  onClose,
  onExperienceNow,
  onViewAllFeatures
}) => {
  const [showFullChangelog, setShowFullChangelog] = useState(false);
  const [voiceActive, setVoiceActive] = useState(true);
  const [hasTriggeredVoice, setHasTriggeredVoice] = useState(false);

  useEffect(() => {
    if (isOpen && !hasTriggeredVoice) {
      setHasTriggeredVoice(true);
      // Small timeout to allow UI transition before speech trigger
      const timer = setTimeout(() => {
        ultronVoice.announceUpdate40();
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [isOpen, hasTriggeredVoice]);

  if (!isOpen) return null;

  const handlePlayVoiceAgain = () => {
    ultronVoice.announceUpdate40();
  };

  const handleConfirm = () => {
    versionManager.markUpdate40Seen();
    onExperienceNow();
    onClose();
  };

  const KEY_HIGHLIGHTS = [
    {
      icon: IconAiAssistant,
      title: 'ULTRON VOICE ENGINE',
      badge: 'IA CIBERNÉTICA',
      desc: 'Síntese vocal grave e robótica com telemetria tática, alerta térmico e respostas de voz em tempo real.',
      color: 'text-cyan-400 bg-cyan-950/40 border-cyan-500/30'
    },
    {
      icon: IconGaming,
      title: 'PAINEL FLUTUANTE REAL (OVERLAY)',
      badge: 'HUD IN-GAME',
      desc: 'Funciona por cima do Free Fire em tela cheia com Modo Compacto, Expandido, Ghost (transparente) e Focus.',
      color: 'text-violet-400 bg-violet-950/40 border-violet-500/30'
    },
    {
      icon: IconMaxPower,
      title: 'FORÇAR CPU & ANTI-THROTTLE GUARD',
      badge: 'SHIZUKU CORE',
      desc: '5 perfis: Balanced, Performance, Ultra, Extreme e Custom. Prioridade absoluta para o processador.',
      color: 'text-amber-400 bg-amber-950/40 border-amber-500/30'
    },
    {
      icon: IconDpiTarget,
      title: 'ADAPTIVE SENSI & PRO MIRROR',
      badge: '0-200 OFICIAL',
      desc: 'Compensação angular por aquecimento e FPS, com espelhamento de sensi dos pro players Nobru, Two9 e Syblus.',
      color: 'text-emerald-400 bg-emerald-950/40 border-emerald-500/30'
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/90 backdrop-blur-2xl animate-fadeIn overflow-y-auto">
      {/* Container with Liquid Glass 2.0 depth */}
      <div className="relative w-full max-w-2xl rounded-3xl bg-gradient-to-b from-[#110d22]/95 via-[#0c0919]/95 to-[#06040c]/98 border border-violet-500/50 shadow-[0_0_60px_rgba(139,92,246,0.3)] p-5 sm:p-7 text-white overflow-hidden my-auto backdrop-blur-3xl">
        {/* Futuristic Ambient Lighting Orbs */}
        <div className="absolute -top-32 -right-32 w-80 h-80 bg-violet-600/30 rounded-full blur-[100px] pointer-events-none animate-pulse" />
        <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-cyan-500/25 rounded-full blur-[100px] pointer-events-none" />

        {/* Top Floating Cyber Bar */}
        <div className="relative z-10 flex items-center justify-between pb-3 border-b border-white/[0.08]">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-md shadow-cyan-400 animate-ping" />
            <span className="text-[10px] sm:text-xs font-black tracking-widest uppercase bg-gradient-to-r from-cyan-400 to-violet-400 bg-clip-text text-transparent">
              {CURRENT_APP_VERSION.updateTitle}
            </span>
            <span className="px-2 py-0.5 rounded-full text-[9px] font-black tracking-wider bg-violet-500/20 text-violet-300 border border-violet-500/40">
              v4.0 ULTRON
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Audio Toggle / Trigger */}
            <button
              onClick={handlePlayVoiceAgain}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-xs text-cyan-300 border border-cyan-500/30 transition-all hover:scale-105 active:scale-95"
              title="Ouvir voz do Ultron novamente"
            >
              <Volume2 className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              <span className="text-[10px] font-mono font-bold hidden sm:inline">VOZ ULTRON</span>
            </button>

            <button
              onClick={handleConfirm}
              className="p-1.5 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800/60 border border-white/[0.05] transition-colors"
              title="Fechar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Cinematic Hero Branding */}
        <div className="relative z-10 text-center pt-4 pb-2 space-y-2">
          {/* Reactor Core Icon */}
          <div className="flex justify-center">
            <div className="relative group">
              <div className="absolute -inset-2 bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 rounded-3xl blur-xl opacity-75 animate-pulse" />
              <div className="relative flex items-center justify-center w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-zinc-950/90 border-2 border-cyan-400/80 shadow-[0_0_30px_rgba(34,211,238,0.4)] p-1 overflow-hidden">
                <img
                  src="/assets/aistudio/Logo_futurista_VOIDCORE_TURBO_em_neon_azul_52418f3b.png"
                  alt="VOIDCORE TURBO"
                  className="w-full h-full object-cover rounded-2xl group-hover:scale-105 transition-transform"
                />
                <span className="absolute -bottom-2.5 px-3 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-lg border border-cyan-300/40">
                  TURBO 4.0
                </span>
              </div>
            </div>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white pt-2">
            VOIDCORE <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-cyan-200 bg-clip-text text-transparent drop-shadow-[0_0_12px_rgba(34,211,238,0.7)]">TURBO 4.0</span>
          </h1>

          {/* Ultron Speech Card */}
          <div className="max-w-lg mx-auto px-4 py-2 rounded-2xl bg-black/60 border border-cyan-500/30 flex items-center gap-3 backdrop-blur-xl">
            <div className="flex items-center gap-1">
              <span className="w-1 h-3 rounded-full bg-cyan-400 animate-pulse" />
              <span className="w-1 h-5 rounded-full bg-violet-400 animate-pulse delay-75" />
              <span className="w-1 h-4 rounded-full bg-cyan-300 animate-pulse delay-150" />
            </div>
            <p className="text-xs sm:text-sm font-mono text-cyan-200/90 italic tracking-wide text-left flex-1">
              “Atualização VOIDCORE TURBO 4.0 detectada. Novos sistemas online. Ultron Core operacional.”
            </p>
          </div>
        </div>

        {/* Feature Highlights Grid */}
        {!showFullChangelog ? (
          <div className="relative z-10 py-3 space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {KEY_HIGHLIGHTS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={idx}
                    className="p-3 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.08] transition-all flex items-start gap-3 text-left"
                  >
                    <div className={`p-2 rounded-xl border ${item.color} shrink-0`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-black tracking-wider text-white">
                          {item.title}
                        </h4>
                      </div>
                      <p className="text-[11px] text-zinc-300 leading-snug font-medium">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 100% Safe Mode Guaranteed Banner */}
            <div className="p-2.5 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 flex items-center gap-2.5 text-xs text-emerald-300">
              <IconTechShield className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="text-[11px] font-bold">
                100% Safe Mode oficial: Sem regedit, sem modificar APK ou arquivos da Garena.
              </span>
            </div>
          </div>
        ) : (
          /* Full Feature Breakdown & Architecture */
          <div className="relative z-10 py-3 space-y-2 text-left max-h-64 overflow-y-auto pr-1">
            <h4 className="text-xs font-black text-cyan-300 uppercase tracking-wider pb-1 border-b border-white/[0.08]">
              TODAS AS NOVIDADES DO VOIDCORE 4.0 ULTRON:
            </h4>
            {CURRENT_APP_VERSION.features.map((feat, i) => (
              <div key={i} className="flex items-start gap-2 p-2 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span className="text-xs text-zinc-200 leading-snug">{feat}</span>
              </div>
            ))}
          </div>
        )}

        {/* Action Buttons */}
        <div className="relative z-10 pt-3 border-t border-white/[0.08] flex flex-col sm:flex-row items-center gap-2.5">
          {/* Primary CTA: EXPERIENCIAR AGORA */}
          <button
            onClick={handleConfirm}
            className="w-full sm:flex-1 py-3 px-5 rounded-2xl bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-white font-black text-xs sm:text-sm tracking-widest uppercase shadow-[0_0_25px_rgba(139,92,246,0.6)] flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
          >
            <span>EXPERIENCIAR AGORA</span>
            <ChevronRight className="w-4 h-4" />
          </button>

          {/* Secondary CTA: Ver todas as novidades */}
          <button
            onClick={() => setShowFullChangelog(!showFullChangelog)}
            className="w-full sm:w-auto py-3 px-4 rounded-2xl bg-zinc-900/80 hover:bg-zinc-800 text-zinc-300 hover:text-white font-bold text-xs tracking-wider border border-white/[0.1] transition-all text-center cursor-pointer"
          >
            {showFullChangelog ? 'Ocultar detalhes' : 'Ver todas as novidades'}
          </button>
        </div>
      </div>
    </div>
  );
};
