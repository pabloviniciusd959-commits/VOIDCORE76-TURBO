import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Target,
  Play,
  RotateCcw,
  Trophy,
  Zap,
  Timer,
  CheckCircle2,
  Volume2
} from 'lucide-react';
import { IconDpiTarget, IconAiAssistant } from './VoidcoreIcons';
import { AimTarget, AimTrainingStats } from '../types';
import { ultronVoice } from '../core/ultronVoiceService';

interface AimTrainerModalProps {
  isOpen: boolean;
  onClose: () => void;
  dpi: number;
}

export const AimTrainerModal: React.FC<AimTrainerModalProps> = ({ isOpen, onClose, dpi }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [timeLeft, setTimeLeft] = useState(20);
  const [targets, setTargets] = useState<AimTarget[]>([]);
  const [stats, setStats] = useState<AimTrainingStats>({
    hits: 0,
    misses: 0,
    headshots: 0,
    avgReactionTimeMs: 0,
    accuracyPercent: 100,
    score: 0
  });
  const [reactionTimes, setReactionTimes] = useState<number[]>([]);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const spawnTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isOpen) {
      ultronVoice.announceAimTraining();
    }
  }, [isOpen]);

  // Game countdown loop
  useEffect(() => {
    if (isPlaying && timeLeft > 0) {
      timerRef.current = setTimeout(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (isPlaying && timeLeft === 0) {
      handleGameOver();
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isPlaying, timeLeft]);

  // Target spawner loop
  useEffect(() => {
    if (isPlaying) {
      spawnTimerRef.current = setInterval(() => {
        spawnTarget();
      }, 750);
    }
    return () => {
      if (spawnTimerRef.current) clearInterval(spawnTimerRef.current);
    };
  }, [isPlaying]);

  const spawnTarget = () => {
    const isHead = Math.random() > 0.45;
    const newTarget: AimTarget = {
      id: Date.now() + Math.random(),
      x: Math.floor(Math.random() * 75) + 10,
      y: Math.floor(Math.random() * 65) + 15,
      size: isHead ? 42 : 56,
      type: isHead ? 'HEAD' : 'BODY',
      spawnTime: Date.now(),
      lifespanMs: 1400
    };

    setTargets((prev) => [...prev.slice(-4), newTarget]);
  };

  const handleStart = () => {
    setStats({
      hits: 0,
      misses: 0,
      headshots: 0,
      avgReactionTimeMs: 0,
      accuracyPercent: 100,
      score: 0
    });
    setReactionTimes([]);
    setTargets([]);
    setTimeLeft(20);
    setIsPlaying(true);
    spawnTarget();
  };

  const handleGameOver = () => {
    setIsPlaying(false);
    if (spawnTimerRef.current) clearInterval(spawnTimerRef.current);
    setTargets([]);
    ultronVoice.speak(`Treino concluído. Pontuação: ${stats.score}. Precisão de ${stats.accuracyPercent} porcento.`);
  };

  const handleHitTarget = (target: AimTarget, e: React.MouseEvent) => {
    e.stopPropagation();
    const reaction = Date.now() - target.spawnTime;
    const updatedReactions = [...reactionTimes, reaction];
    setReactionTimes(updatedReactions);

    const isHead = target.type === 'HEAD';
    const hitPoints = isHead ? 250 : 100;

    setStats((prev) => {
      const hits = prev.hits + 1;
      const totalShots = hits + prev.misses;
      const headshots = isHead ? prev.headshots + 1 : prev.headshots;
      const accuracy = Math.round((hits / totalShots) * 100);
      const avgReaction = Math.round(
        updatedReactions.reduce((a, b) => a + b, 0) / updatedReactions.length
      );
      return {
        hits,
        misses: prev.misses,
        headshots,
        avgReactionTimeMs: avgReaction,
        accuracyPercent: accuracy,
        score: prev.score + hitPoints
      };
    });

    setTargets((prev) => prev.filter((t) => t.id !== target.id));
  };

  const handleMiss = () => {
    if (!isPlaying) return;
    setStats((prev) => {
      const misses = prev.misses + 1;
      const totalShots = prev.hits + misses;
      const accuracy = Math.round((prev.hits / totalShots) * 100);
      return {
        ...prev,
        misses,
        accuracyPercent: accuracy
      };
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-2xl animate-fadeIn">
      <div className="relative w-full max-w-2xl rounded-3xl bg-gradient-to-b from-[#120d26] via-[#0c091a] to-[#070511] border border-violet-500/50 shadow-2xl p-5 sm:p-6 text-white flex flex-col gap-3">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-rose-950/50 border border-rose-500/40 text-rose-400">
              <IconDpiTarget className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black tracking-wider uppercase text-white flex items-center gap-1.5">
                TREINO DE MIRA <span className="text-cyan-400 font-mono">ULTRON</span>
              </h3>
              <p className="text-[11px] text-zinc-400">
                Calibre o reflexo de puxada no digitalizador em escala 0-200 (DPI {dpi})
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dashboard Bar */}
        <div className="grid grid-cols-4 gap-2 font-mono text-center">
          <div className="p-2 rounded-xl bg-white/[0.03] border border-white/[0.06]">
            <span className="text-[9px] text-zinc-400 uppercase font-sans block">TEMPO</span>
            <span className="text-base sm:text-lg font-black text-amber-300">{timeLeft}s</span>
          </div>
          <div className="p-2 rounded-xl bg-white/[0.03] border border-white/[0.06]">
            <span className="text-[9px] text-zinc-400 uppercase font-sans block">SCORE</span>
            <span className="text-base sm:text-lg font-black text-cyan-300">{stats.score}</span>
          </div>
          <div className="p-2 rounded-xl bg-white/[0.03] border border-white/[0.06]">
            <span className="text-[9px] text-zinc-400 uppercase font-sans block">CAPAS</span>
            <span className="text-base sm:text-lg font-black text-rose-400">{stats.headshots}</span>
          </div>
          <div className="p-2 rounded-xl bg-white/[0.03] border border-white/[0.06]">
            <span className="text-[9px] text-zinc-400 uppercase font-sans block">REFLEXO</span>
            <span className="text-base sm:text-lg font-black text-emerald-400">
              {stats.avgReactionTimeMs ? `${stats.avgReactionTimeMs}ms` : '--'}
            </span>
          </div>
        </div>

        {/* Tactical Interactive Shooting Range */}
        <div
          onClick={handleMiss}
          className="relative w-full h-64 sm:h-72 rounded-2xl bg-zinc-950/80 border border-violet-500/30 overflow-hidden cursor-crosshair select-none flex items-center justify-center shadow-inner"
        >
          {/* Cybernetic grid overlay */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-violet-950/20 via-transparent to-transparent pointer-events-none" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808010_1px,transparent_1px),linear-gradient(to_bottom,#80808010_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

          {!isPlaying ? (
            <div className="text-center space-y-3 z-10 p-4">
              <div className="inline-block p-3 rounded-2xl bg-cyan-950/50 border border-cyan-500/40 text-cyan-300 shadow-lg shadow-cyan-950/60">
                <Target className="w-8 h-8 animate-pulse" />
              </div>
              <h4 className="text-sm sm:text-base font-black uppercase text-white">
                TESTE SUA SENSIBILIDADE NA PRÁTICA
              </h4>
              <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                Toque nos alvos vermelhos (Capa) e ciano para medir a estabilidade da puxada do seu dedo.
              </p>
              <button
                onClick={handleStart}
                className="py-2.5 px-6 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-white font-black text-xs uppercase tracking-widest shadow-lg shadow-violet-950/60 flex items-center gap-2 mx-auto transition-all hover:scale-105 active:scale-95 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>INICIAR TREINO 20s</span>
              </button>
            </div>
          ) : (
            targets.map((target) => (
              <button
                key={target.id}
                onClick={(e) => handleHitTarget(target, e)}
                style={{
                  top: `${target.y}%`,
                  left: `${target.x}%`,
                  width: `${target.size}px`,
                  height: `${target.size}px`
                }}
                className={`absolute rounded-full border-2 transform -translate-x-1/2 -translate-y-1/2 flex items-center justify-center transition-transform active:scale-90 animate-ping-once ${
                  target.type === 'HEAD'
                    ? 'bg-rose-600/80 border-rose-300 text-white shadow-[0_0_15px_rgba(244,63,94,0.8)]'
                    : 'bg-cyan-600/80 border-cyan-300 text-white shadow-[0_0_15px_rgba(34,211,238,0.8)]'
                }`}
              >
                <span className="text-[9px] font-black tracking-tighter">
                  {target.type === 'HEAD' ? 'CAPA' : 'ALVO'}
                </span>
              </button>
            ))
          )}
        </div>

        {/* Footer with accuracy analysis */}
        <div className="flex items-center justify-between text-xs pt-1 border-t border-white/[0.08]">
          <div className="flex items-center gap-2 text-zinc-400">
            <CheckCircle2 className="w-4 h-4 text-cyan-400" />
            <span>Precisão: <strong className="text-white font-mono">{stats.accuracyPercent}%</strong></span>
          </div>
          {isPlaying && (
            <button
              onClick={handleStart}
              className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-zinc-800 text-zinc-300 hover:text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reiniciar</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
