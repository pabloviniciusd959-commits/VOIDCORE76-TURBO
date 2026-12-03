import React, { useState } from 'react';
import {
  Zap,
  Smartphone,
  Sliders,
  Tv,
  Activity,
  Terminal,
  CheckCircle2,
  X,
  ArrowRight,
  ArrowLeft,
  ShieldCheck
} from 'lucide-react';
import { DeviceSpecs } from '../types';

interface BeginnerTourProps {
  isOpen: boolean;
  onClose: () => void;
  specs: DeviceSpecs;
  onCompleteTour: () => void;
}

export const BeginnerTour: React.FC<BeginnerTourProps> = ({
  isOpen,
  onClose,
  specs,
  onCompleteTour
}) => {
  const [currentStep, setCurrentStep] = useState(0);

  if (!isOpen) return null;

  const steps = [
    {
      title: 'BEM-VINDO AO VOIDCORE',
      subtitle: 'PRECISION ENGINEERED.',
      badge: 'ETAPA 1/7 • INTRODUÇÃO',
      icon: <Zap className="w-8 h-8 text-violet-400" />,
      content: (
        <div className="space-y-3 text-xs text-zinc-300">
          <p className="leading-relaxed">
            O <strong>VOIDCORE SENSI</strong> é o motor analítico definitivo para Free Fire na <strong>escala oficial 0–200</strong>. Ele calcula a proporção angular física entre o digitalizador da sua tela e a câmera do jogo.
          </p>
          <div className="p-3 rounded-xl bg-violet-950/40 border border-violet-800/40 text-violet-200">
            <strong>Compromisso de Integridade:</strong> 100% livre de regedit, sem manipulação de APK ou arquivos do jogo. Seguro e aprovado para campeonatos.
          </div>
        </div>
      )
    },
    {
      title: 'ANÁLISE DE HARDWARE',
      subtitle: `${specs.brand} ${specs.model}`,
      badge: 'ETAPA 2/7 • DISPOSITIVO',
      icon: <Smartphone className="w-8 h-8 text-cyan-400" />,
      content: (
        <div className="space-y-3 text-xs text-zinc-300">
          <p>
            Detectamos automaticamente os parâmetros físicos do seu aparelho:
          </p>
          <div className="grid grid-cols-2 gap-2 text-[11px] bg-zinc-950 p-3 rounded-xl border border-zinc-800">
            <div>• Resolução: <strong>{specs.resolutionWidth}x{specs.resolutionHeight}</strong></div>
            <div>• Diagonal: <strong>{specs.screenInches}"</strong></div>
            <div>• SO: <strong>{specs.androidVersion}</strong></div>
            <div>• DPR: <strong>{specs.devicePixelRatio}x</strong></div>
          </div>
        </div>
      )
    },
    {
      title: 'ENTENDENDO A DPI (120–960)',
      subtitle: 'Densidade Lógica do Android',
      badge: 'ETAPA 3/7 • DENSIDADE',
      icon: <Sliders className="w-8 h-8 text-indigo-400" />,
      content: (
        <div className="space-y-3 text-xs text-zinc-300">
          <p>
            A DPI (Menor Largura) define a resolução de renderização da interface e a sensibilidade de pixels do touch.
          </p>
          <p>
            O VOIDCORE opera na faixa segura de <strong>120 a 960 DPI</strong>, evitando telas pretas e bugs de SystemUI comuns em valores perigosos de tutoriais na internet.
          </p>
        </div>
      )
    },
    {
      title: 'TAXA DE ATUALIZAÇÃO (Hz)',
      subtitle: `${specs.screenHz} Hz Detectados`,
      badge: 'ETAPA 4/7 • DISPLAY',
      icon: <Tv className="w-8 h-8 text-violet-400" />,
      content: (
        <div className="space-y-3 text-xs text-zinc-300">
          <p>
            Telas de 120Hz ou 144Hz atualizam os frames a cada ~8.3ms, o que diminui a sensação de atrito visual no arraste de mira.
          </p>
          <p>
            O VOIDCORE compensa o frame pacing automaticamente para que sua mira não ultrapasse a cabeça do inimigo.
          </p>
        </div>
      )
    },
    {
      title: 'FPS ALVO vs OBSERVADO',
      subtitle: 'Estabilidade de Quadros',
      badge: 'ETAPA 5/7 • FRAMERATE',
      icon: <Activity className="w-8 h-8 text-emerald-400" />,
      content: (
        <div className="space-y-3 text-xs text-zinc-300">
          <p>
            Diferenciamos a meta de quadros (<strong>{specs.targetFps} FPS</strong>) do framerate real observado.
          </p>
          <p>
            Sem promessas falsas: o app informa quando medições diretas de hardware exigem permissões especiais de telemetria.
          </p>
        </div>
      )
    },
    {
      title: 'PROTOCOLO SHIZUKU',
      subtitle: 'Aplicação Segura via Wireless Debugging',
      badge: 'ETAPA 6/7 • SHIZUKU',
      icon: <Terminal className="w-8 h-8 text-emerald-400" />,
      content: (
        <div className="space-y-3 text-xs text-zinc-300">
          <p>
            Com o Shizuku ativado, você pode aplicar e restaurar a DPI original do aparelho diretamente pelo app, com um clique e sem necessidade de computador ou root.
          </p>
          <p>
            Se o Shizuku estiver desconectado, os comandos ADB shell correspondentes estarão sempre prontos para cópia manual.
          </p>
        </div>
      )
    },
    {
      title: 'YOUR DEVICE IS READY.',
      subtitle: 'Tudo Pronto para a Calibração',
      badge: 'ETAPA 7/7 • CONCLUÍDO',
      icon: <CheckCircle2 className="w-8 h-8 text-emerald-400" />,
      content: (
        <div className="space-y-3 text-xs text-zinc-300 text-center">
          <p className="text-sm font-black text-white">
            SEU APARELHO FOI ANALISADO E MAPEADO!
          </p>
          <p>
            Escolha seu estilo de jogo (Rush, Precision, Headshot, Control ou Balanced) e clique em <strong>⚡ GENERATE SENSI</strong>.
          </p>
        </div>
      )
    }
  ];

  const current = steps[currentStep];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onCompleteTour();
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
      <div className="w-full max-w-lg rounded-2xl bg-gradient-to-b from-[#161226] to-[#0c0a15] border border-violet-700/50 shadow-2xl p-6 space-y-5 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg bg-zinc-900 text-zinc-400 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-violet-950/70 border border-violet-600/40">
            {current.icon}
          </div>
          <div>
            <span className="text-[10px] font-black tracking-widest text-violet-400 uppercase">
              {current.badge}
            </span>
            <h3 className="text-lg font-black text-white">{current.title}</h3>
            <p className="text-xs text-zinc-400">{current.subtitle}</p>
          </div>
        </div>

        <div className="py-2">{current.content}</div>

        {/* Dots indicator */}
        <div className="flex items-center justify-center gap-1.5 py-1">
          {steps.map((_, idx) => (
            <span
              key={idx}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === currentStep ? 'w-6 bg-violet-400' : 'w-1.5 bg-zinc-800'
              }`}
            />
          ))}
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-between pt-2 border-t border-zinc-800">
          <button
            onClick={handlePrev}
            disabled={currentStep === 0}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors ${
              currentStep === 0 ? 'text-zinc-600 cursor-not-allowed' : 'text-zinc-300 hover:bg-zinc-800'
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Anterior</span>
          </button>

          <button
            onClick={handleNext}
            className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-violet-900/40 transition-all"
          >
            <span>{currentStep === steps.length - 1 ? 'COMEÇAR AGORA' : 'Próximo'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
