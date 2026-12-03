import React, { useEffect, useState } from 'react';
import { BoostStepItem } from '../types';
import { boostService } from '../core/boostService';
import {
  X,
  Sparkles
} from 'lucide-react';
import {
  IconChipMemory,
  IconMaxPower,
  IconThermometer,
  IconTechShield,
  IconLuminousCheck,
  IconStopSquare
} from './VoidcoreIcons';

interface BoostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCompleted?: () => void;
}

export const BoostModal: React.FC<BoostModalProps> = ({ isOpen, onClose, onCompleted }) => {
  const [steps, setSteps] = useState<BoostStepItem[]>(() => boostService.getSteps());
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    setIsDone(false);
    boostService.runFullBoost((updatedSteps, idx, completed) => {
      setSteps(updatedSteps);
      setCurrentIdx(idx);
      if (completed) {
        setIsDone(true);
        onCompleted?.();
      }
    });
  }, [isOpen]);

  if (!isOpen) return null;

  const getStepIcon = (target: BoostStepItem['target']) => {
    switch (target) {
      case 'CPU':
        return <IconChipMemory size={16} className="text-violet-400" active={true} />;
      case 'GPU':
        return <IconMaxPower size={16} className="text-cyan-400" active={true} />;
      case 'RAM':
        return <IconChipMemory size={16} className="text-indigo-400" active={true} />;
      case 'THERMAL':
        return <IconThermometer size={16} className="text-amber-400" active={true} />;
      case 'HZ':
        return <IconMaxPower size={16} className="text-emerald-400" active={true} />;
      case 'TASKS':
        return <IconTechShield size={16} className="text-teal-400" active={true} />;
    }
  };

  const progressPercent = Math.round(((isDone ? steps.length : currentIdx) / steps.length) * 100);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl animate-fadeIn">
      <div className="relative w-full max-w-md rounded-3xl bg-zinc-950/90 border border-violet-500/40 shadow-2xl p-6 text-white overflow-hidden backdrop-blur-2xl">
        {/* Glow ambient */}
        <div className="absolute -top-20 -right-20 w-48 h-48 bg-violet-600/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-cyan-600/20 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
            <h3 className="text-sm font-black tracking-wider uppercase text-cyan-300">
              VOIDCORE BOOST ENGINE
            </h3>
          </div>
          {isDone && (
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Center Progress Animation */}
        <div className="py-6 flex flex-col items-center text-center space-y-3">
          <div className="relative flex items-center justify-center w-20 h-20">
            <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-violet-600 to-cyan-500 opacity-30 blur-lg animate-spin" />
            <div className="relative w-16 h-16 rounded-full bg-black/80 border border-violet-500/50 flex items-center justify-center shadow-xl">
              <IconMaxPower size={32} className="text-cyan-400" active={true} />
            </div>
          </div>

          <div className="space-y-1">
            <h4 className="text-lg font-black text-white">
              {isDone ? 'Desempenho otimizado.' : 'Otimizando dispositivo...'}
            </h4>
            <p className="text-xs text-zinc-400 font-mono">
              {isDone ? 'Todos os módulos sincronizados a 120 FPS / 120 Hz' : `${progressPercent}% concluído`}
            </p>
          </div>

          {/* Bar */}
          <div className="w-full h-2 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
            <div
              style={{ width: `${progressPercent}%` }}
              className="h-full bg-gradient-to-r from-violet-500 via-cyan-400 to-emerald-400 transition-all duration-300"
            />
          </div>
        </div>

        {/* Steps List */}
        <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
          {steps.map((s, idx) => {
            const isCompleted = s.status === 'COMPLETED';
            const isRunning = s.status === 'RUNNING';

            return (
              <div
                key={s.id}
                className={`p-2.5 rounded-xl border flex items-center justify-between text-xs transition-all ${
                  isCompleted
                    ? 'bg-zinc-900/80 border-emerald-500/40 text-zinc-200'
                    : isRunning
                    ? 'bg-violet-950/60 border-violet-500 text-white animate-pulse'
                    : 'bg-black/40 border-zinc-800/80 text-zinc-500'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-1 rounded-lg bg-black/60">{getStepIcon(s.target)}</div>
                  <div>
                    <span className="font-bold block">{s.title}</span>
                    <span className="text-[10px] text-zinc-400 block">{s.detail}</span>
                  </div>
                </div>

                <div className="shrink-0 font-mono text-[10px]">
                  {isCompleted ? (
                    <span className="text-emerald-400 flex items-center gap-1 font-bold">
                      <IconLuminousCheck size={14} className="text-emerald-400" active={true} />
                      OK
                    </span>
                  ) : isRunning ? (
                    <span className="text-cyan-400 font-bold">Otimizando...</span>
                  ) : (
                    <span className="text-zinc-600">Aguardando</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Actions */}
        <div className="pt-5 flex items-center gap-2">
          {!isDone && (
            <button
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-zinc-900 hover:bg-rose-950/60 border border-zinc-800 hover:border-rose-700/60 text-zinc-400 hover:text-rose-300 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <IconStopSquare size={16} className="text-rose-400" />
              <span>Interromper Otimização</span>
            </button>
          )}

          {isDone && (
            <button
              onClick={onClose}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white font-black text-xs uppercase tracking-wider shadow-xl shadow-violet-950/60 cursor-pointer transition-all flex items-center justify-center gap-2"
            >
              <IconLuminousCheck size={18} className="text-cyan-300" active={true} />
              <span>Concluir & Voltar ao Jogo</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
