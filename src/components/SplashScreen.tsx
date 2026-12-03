import React, { useEffect, useState } from 'react';
import { Zap, Shield, Sparkles } from 'lucide-react';

interface SplashScreenProps {
  onDismiss: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onDismiss }) => {
  const [progress, setProgress] = useState(15);
  const [stepText, setStepText] = useState('Inicializando VOIDCORE TURBO Engine...');

  useEffect(() => {
    const t1 = setTimeout(() => {
      setProgress(45);
      setStepText('Sincronizando 120 FPS, taxa de 120 Hz e sensores...');
    }, 450);

    const t2 = setTimeout(() => {
      setProgress(80);
      setStepText('Ativando Anti-Throttle Guard e Liquid Glass UI...');
    }, 900);

    const t3 = setTimeout(() => {
      setProgress(100);
      setStepText('VOIDCORE TURBO 4.0 operacional.');
    }, 1300);

    const t4 = setTimeout(() => {
      onDismiss();
    }, 1750);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [onDismiss]);

  return (
    <div
      onClick={onDismiss}
      className="fixed inset-0 z-50 flex flex-col items-center justify-between p-6 sm:p-8 bg-[#040208] text-white cursor-pointer select-none overflow-hidden"
    >
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] h-[420px] bg-cyan-600/20 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 w-[380px] h-[380px] bg-violet-600/25 rounded-full blur-[100px] pointer-events-none" />

      {/* Top Brand Tag */}
      <div className="w-full flex items-center justify-between pt-4 max-w-sm">
        <span className="text-[10px] font-black tracking-widest text-cyan-400 uppercase">
          VOIDCORE ARCHITECTURE
        </span>
        <span className="text-[10px] font-mono text-zinc-500 uppercase">
          v4.0.0 TURBO CORE
        </span>
      </div>

      {/* Center Icon & Name */}
      <div className="flex flex-col items-center text-center space-y-5 animate-fadeIn max-w-md">
        {/* Official 3D Cyber Metallic Logo from attachment */}
        <div className="relative flex items-center justify-center w-36 h-36 sm:w-44 sm:h-44">
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-cyan-500 via-blue-600 to-violet-600 opacity-70 blur-2xl animate-pulse" />
          <div className="relative w-32 h-32 sm:w-40 sm:h-40 rounded-3xl bg-zinc-950/90 backdrop-blur-2xl border border-cyan-500/40 shadow-[0_0_30px_rgba(34,211,238,0.35)] p-1.5 overflow-hidden group">
            <img
              src="/assets/aistudio/Logo_futurista_VOIDCORE_TURBO_em_neon_azul_52418f3b.png"
              alt="VOIDCORE TURBO Logo"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover rounded-2xl group-hover:scale-105 transition-transform duration-300"
            />
          </div>
        </div>

        <div className="space-y-1">
          <h1 className="text-3xl sm:text-4xl font-black tracking-wider bg-gradient-to-r from-white via-cyan-100 to-cyan-400 bg-clip-text text-transparent">
            VOIDCORE <span className="text-cyan-400 drop-shadow-[0_0_12px_rgba(34,211,238,0.8)]">TURBO</span>
          </h1>
          <p className="text-[11px] text-cyan-300/80 tracking-widest uppercase font-mono">
            by VOIDCORE76
          </p>
          <p className="text-xs text-zinc-400 font-medium tracking-wide pt-1">
            Mais desempenho. Mais controle. Mais você.
          </p>
        </div>

        {/* Feature Badges */}
        <div className="flex items-center gap-2 pt-1 flex-wrap justify-center">
          <span className="px-2.5 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-[10px] font-black text-cyan-300 shadow-sm">
            120 FPS REAL
          </span>
          <span className="px-2.5 py-1 rounded-full bg-violet-950/80 border border-violet-700/50 text-[10px] font-black text-violet-300">
            TURBO ENGINE
          </span>
          <span className="px-2.5 py-1 rounded-full bg-emerald-950/80 border border-emerald-700/50 text-[10px] font-black text-emerald-300">
            100% ANTI-BAN
          </span>
        </div>
      </div>

      {/* Bottom Progress Bar */}
      <div className="w-full max-w-xs space-y-2 pb-6">
        <div className="flex justify-between text-[11px] text-zinc-400 font-mono">
          <span className="truncate pr-2">{stepText}</span>
          <span className="text-cyan-400 font-bold">{progress}%</span>
        </div>
        <div className="h-1.5 w-full bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
          <div
            style={{ width: `${progress}%` }}
            className="h-full bg-gradient-to-r from-violet-600 via-blue-500 to-cyan-400 transition-all duration-300 ease-out shadow-[0_0_8px_rgba(34,211,238,0.8)]"
          />
        </div>
        <p className="text-[10px] text-zinc-500 text-center pt-2">
          Toque em qualquer lugar para avançar
        </p>
      </div>
    </div>
  );
};
