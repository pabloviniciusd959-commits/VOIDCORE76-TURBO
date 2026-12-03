import React, { useState } from 'react';
import {
  Zap,
  Crosshair,
  Smartphone,
  Tv,
  Gauge,
  MousePointerClick,
  Globe,
  ShieldCheck,
  ChevronRight,
  Sparkles,
  X,
  Award
} from 'lucide-react';
import { CURRENT_APP_VERSION } from '../core/versionManager';

interface WelcomeUpdateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToEmulatorExperience: () => void;
}

export const WelcomeUpdateModal: React.FC<WelcomeUpdateModalProps> = ({
  isOpen,
  onClose,
  onNavigateToEmulatorExperience
}) => {
  const [step, setStep] = useState<1 | 2>(1);

  if (!isOpen) return null;

  const handleFinish = () => {
    onClose();
    onNavigateToEmulatorExperience();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-xl animate-fadeIn overflow-y-auto">
      <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl bg-gradient-to-b from-[#18132e] via-[#100d20] to-[#0a0814] border-2 border-violet-500/60 shadow-2xl shadow-violet-950/80 p-6 sm:p-8 my-auto">
        {/* Ambient glow backgrounds */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-purple-700/15 rounded-full blur-3xl pointer-events-none" />

        {/* Top Dismiss Icon */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-zinc-900/60 text-zinc-400 hover:text-white border border-zinc-700/50 transition-colors z-20"
          title="Fechar"
        >
          <X className="w-4 h-4" />
        </button>

        {/* STEP 1: WELCOME SCREEN */}
        {step === 1 && (
          <div className="relative z-10 text-center space-y-6 animate-fadeIn py-4">
            {/* Animated Brand Crest / Logo */}
            <div className="flex justify-center">
              <div className="relative group">
                <div className="absolute -inset-2 bg-gradient-to-r from-violet-600 via-fuchsia-600 to-indigo-600 rounded-3xl blur-xl opacity-75 group-hover:opacity-100 animate-pulse transition duration-1000" />
                <div className="relative flex items-center justify-center w-24 h-24 rounded-3xl bg-gradient-to-br from-[#1a1438] to-[#0c081e] border-2 border-violet-400/80 shadow-2xl shadow-violet-900">
                  <Zap className="w-12 h-12 text-violet-300 animate-bounce" />
                  <span className="absolute -bottom-2 px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest bg-violet-500 text-white shadow-md">
                    {CURRENT_APP_VERSION.version}
                  </span>
                </div>
              </div>
            </div>

            {/* Typography & Copy */}
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-950/80 border border-violet-600/50 text-violet-300 text-[11px] font-black tracking-widest uppercase shadow-inner">
                <Sparkles className="w-3.5 h-3.5 text-violet-400 animate-spin" />
                <span>{CURRENT_APP_VERSION.updateTag}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-black tracking-wider text-white">
                VOIDCORE <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">SENSI</span>
              </h1>

              <h3 className="text-sm sm:text-base font-extrabold tracking-widest uppercase text-violet-300">
                WELCOME TO THE NEW EXPERIENCE
              </h3>

              <div className="pt-2">
                <div className="inline-block px-4 py-1.5 rounded-xl bg-gradient-to-r from-violet-600/30 to-purple-600/30 border border-violet-400/50 text-lg sm:text-xl font-black text-white tracking-wide shadow-lg">
                  ⚡ EMULATOR EXPERIENCE
                </div>
              </div>

              <p className="text-sm sm:text-base text-zinc-300 max-w-lg mx-auto italic font-medium pt-2 leading-relaxed">
                "Uma nova geração de controle, resposta e desempenho para seu dispositivo."
              </p>
            </div>

            {/* Stepper indicator */}
            <div className="flex items-center justify-center gap-2 pt-2">
              <span className="w-6 h-1.5 rounded-full bg-violet-500" />
              <span className="w-2 h-1.5 rounded-full bg-zinc-700" />
            </div>

            {/* Continue Button */}
            <div className="pt-2">
              <button
                onClick={() => setStep(2)}
                className="w-full sm:w-auto min-w-[240px] px-8 py-4 rounded-2xl bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-black text-base tracking-wider uppercase shadow-xl shadow-violet-950/80 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2.5 mx-auto"
              >
                <span>🚀 CONTINUE</span>
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: WHAT'S NEW INTRODUCTION */}
        {step === 2 && (
          <div className="relative z-10 space-y-5 animate-fadeIn">
            {/* Header */}
            <div className="text-center space-y-1 pb-2 border-b border-violet-900/40">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-violet-500/20 text-violet-300 border border-violet-500/40">
                <Award className="w-3 h-3 text-violet-400" />
                <span>OFFICIAL UPDATE RELEASE</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-wide">
                WHAT'S NEW
              </h2>
              <p className="text-xs text-zinc-400">
                Conheça os 8 novos motores integrados no {CURRENT_APP_VERSION.displayVersion}
              </p>
            </div>

            {/* 8 Feature Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[50vh] overflow-y-auto pr-1 no-scrollbar">
              {/* 1 */}
              <div className="p-3 rounded-xl bg-black/40 border border-violet-500/40 space-y-1">
                <div className="flex items-center gap-2 text-violet-300 font-extrabold text-xs">
                  <Zap className="w-4 h-4 text-violet-400 shrink-0" />
                  <span>⚡ EMULATOR EXPERIENCE</span>
                </div>
                <p className="text-[11px] text-zinc-300 leading-snug">
                  Nova experiência de controle inspirada na responsividade de um emulador.
                </p>
              </div>

              {/* 2 */}
              <div className="p-3 rounded-xl bg-black/40 border border-violet-900/40 space-y-1">
                <div className="flex items-center gap-2 text-rose-300 font-extrabold text-xs">
                  <Crosshair className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>🎯 SMART SENSI</span>
                </div>
                <p className="text-[11px] text-zinc-300 leading-snug">
                  Sensibilidade calculada automaticamente de acordo com o dispositivo.
                </p>
              </div>

              {/* 3 */}
              <div className="p-3 rounded-xl bg-black/40 border border-violet-900/40 space-y-1">
                <div className="flex items-center gap-2 text-emerald-300 font-extrabold text-xs">
                  <Smartphone className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>📱 DEVICE DETECTION</span>
                </div>
                <p className="text-[11px] text-zinc-300 leading-snug">
                  Reconhecimento automático do aparelho e especificações de tela.
                </p>
              </div>

              {/* 4 */}
              <div className="p-3 rounded-xl bg-black/40 border border-violet-900/40 space-y-1">
                <div className="flex items-center gap-2 text-cyan-300 font-extrabold text-xs">
                  <Tv className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>🖥️ DISPLAY ENGINE</span>
                </div>
                <p className="text-[11px] text-zinc-300 leading-snug">
                  Detecção e utilização do maior Hz realmente suportado pelo painel.
                </p>
              </div>

              {/* 5 */}
              <div className="p-3 rounded-xl bg-black/40 border border-violet-900/40 space-y-1">
                <div className="flex items-center gap-2 text-amber-300 font-extrabold text-xs">
                  <Gauge className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>⚡ FPS ENGINE</span>
                </div>
                <p className="text-[11px] text-zinc-300 leading-snug">
                  Configuração de FPS alvo conforme a capacidade real do dispositivo e do jogo.
                </p>
              </div>

              {/* 6 */}
              <div className="p-3 rounded-xl bg-black/40 border border-violet-900/40 space-y-1">
                <div className="flex items-center gap-2 text-fuchsia-300 font-extrabold text-xs">
                  <MousePointerClick className="w-4 h-4 text-fuchsia-400 shrink-0" />
                  <span>🖱️ TOUCH ENGINE</span>
                </div>
                <p className="text-[11px] text-zinc-300 leading-snug">
                  Ajuste da experiência de resposta do toque e taxa de amostragem.
                </p>
              </div>

              {/* 7 */}
              <div className="p-3 rounded-xl bg-black/40 border border-violet-900/40 space-y-1">
                <div className="flex items-center gap-2 text-blue-300 font-extrabold text-xs">
                  <Globe className="w-4 h-4 text-blue-400 shrink-0" />
                  <span>🌐 NETWORK ENGINE</span>
                </div>
                <p className="text-[11px] text-zinc-300 leading-snug">
                  Diagnóstico de ping, jitter e perda de pacotes com rota otimizada.
                </p>
              </div>

              {/* 8 */}
              <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/40 space-y-1">
                <div className="flex items-center gap-2 text-emerald-300 font-extrabold text-xs">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>🔒 SAFE MODE</span>
                </div>
                <p className="text-[11px] text-emerald-200/90 leading-snug">
                  O jogo permanece 100% sem modificações e seguro para sua conta.
                </p>
              </div>
            </div>

            {/* Stepper indicator */}
            <div className="flex items-center justify-center gap-2 pt-1">
              <span className="w-2 h-1.5 rounded-full bg-zinc-700" />
              <span className="w-6 h-1.5 rounded-full bg-violet-500" />
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <button
                onClick={() => setStep(1)}
                className="w-full sm:w-auto px-4 py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-bold transition-colors"
              >
                ← Voltar
              </button>

              <button
                onClick={handleFinish}
                className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-black font-black text-sm tracking-wider uppercase shadow-xl shadow-emerald-950/60 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                <span>CONTINUE</span>
                <ChevronRight className="w-4 h-4 text-black" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
