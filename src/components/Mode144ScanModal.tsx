import React, { useState, useEffect } from 'react';
import { DeviceSpecs, Mode144ScanStep, Mode144State } from '../types';
import { mode144Service } from '../core/mode144Service';
import {
  Zap,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  X,
  Activity,
  Cpu,
  Tv,
  Thermometer,
  Flame,
  ShieldCheck,
  Smartphone
} from 'lucide-react';

interface Mode144ScanModalProps {
  isOpen: boolean;
  onClose: () => void;
  specs: DeviceSpecs;
  onConfirmActivation: () => void;
}

export const Mode144ScanModal: React.FC<Mode144ScanModalProps> = ({
  isOpen,
  onClose,
  specs,
  onConfirmActivation
}) => {
  const [steps, setSteps] = useState<Mode144ScanStep[]>(() => mode144Service.generateScanSteps(specs));
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [isFinished, setIsFinished] = useState<boolean>(false);

  const comp = mode144Service.evaluateCompatibility(specs);

  useEffect(() => {
    if (!isOpen) {
      setCurrentStepIndex(0);
      setIsFinished(false);
      setSteps(mode144Service.generateScanSteps(specs));
      return;
    }

    const generated = mode144Service.generateScanSteps(specs);
    setSteps(generated);

    let step = 0;
    const interval = setInterval(() => {
      if (step < generated.length) {
        const idx = step;
        setSteps((prev) =>
          prev.map((item, i) => {
            if (i < idx) return { ...item, done: true, active: false };
            if (i === idx) return { ...item, done: true, active: true };
            return { ...item, done: false, active: false };
          })
        );
        setCurrentStepIndex(idx + 1);
        step++;
      } else {
        clearInterval(interval);
        setSteps((prev) => prev.map((item) => ({ ...item, done: true, active: false })));
        setIsFinished(true);
      }
    }, 240);

    return () => clearInterval(interval);
  }, [isOpen, specs]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-2xl bg-gradient-to-b from-[#141022] via-[#0d0b16] to-[#08070e] border border-amber-500/40 shadow-2xl p-5 md:p-6 text-white space-y-5">
        {/* Ambient Top Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-32 bg-amber-500/15 blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-400">
              <Zap className="w-4 h-4 animate-bounce" />
            </div>
            <div>
              <span className="text-[10px] font-black tracking-widest text-amber-400 uppercase">
                VOIDCORE 144 ENGINE
              </span>
              <h3 className="text-base font-black tracking-wide text-white">
                {isFinished ? '144 MODE ANALYSIS' : 'SCANNING PERFORMANCE...'}
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/80 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span className="font-semibold text-zinc-300">
              {isFinished ? 'Inspeção de Hardware Finalizada' : 'Testando barramento de taxa de atualização...'}
            </span>
            <span className="font-mono text-amber-400 font-bold">
              {Math.round((Math.min(currentStepIndex, steps.length) / steps.length) * 100)}%
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-zinc-900 overflow-hidden border border-zinc-800">
            <div
              className="h-full bg-gradient-to-r from-amber-500 via-orange-500 to-violet-500 transition-all duration-200 rounded-full"
              style={{
                width: `${Math.round((Math.min(currentStepIndex, steps.length) / steps.length) * 100)}%`
              }}
            />
          </div>
        </div>

        {/* Performance Scan Checklist (8 Steps) */}
        <div className="space-y-1.5 bg-black/40 border border-zinc-800/80 rounded-xl p-3 max-h-56 overflow-y-auto font-mono text-xs">
          {steps.map((s) => {
            const isCompleted = s.done;
            return (
              <div
                key={s.id}
                className={`flex items-center justify-between gap-2 py-1 px-2 rounded-lg transition-all ${
                  isCompleted
                    ? 'bg-zinc-900/60 text-white border border-zinc-800/80'
                    : 'text-zinc-600'
                }`}
              >
                <div className="flex items-center gap-2">
                  {isCompleted ? (
                    <span className="text-emerald-400 font-black">[✓]</span>
                  ) : (
                    <span className="text-zinc-600">[ ]</span>
                  )}
                  <span className={isCompleted ? 'text-zinc-200 font-bold' : 'text-zinc-500'}>
                    {s.label}
                  </span>
                </div>

                {isCompleted && (
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-zinc-400 truncate max-w-[190px] text-right">
                      {s.detail}
                    </span>
                    {s.status === 'PASS' && (
                      <span className="px-1 py-0.5 rounded text-[8px] font-black uppercase bg-emerald-950 text-emerald-400 border border-emerald-600/40">
                        PASS
                      </span>
                    )}
                    {s.status === 'LIMITED' && (
                      <span className="px-1 py-0.5 rounded text-[8px] font-black uppercase bg-amber-950 text-amber-300 border border-amber-600/40">
                        MAX SAFE
                      </span>
                    )}
                    {s.status === 'UNSUPPORTED' && (
                      <span className="px-1 py-0.5 rounded text-[8px] font-black uppercase bg-rose-950 text-rose-400 border border-rose-600/40">
                        60Hz ONLY
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Final Result Card: ⚡ 144 MODE ANALYSIS */}
        {isFinished && (
          <div
            className={`rounded-xl border p-4 space-y-3 animate-fadeIn ${
              comp.is144Supported
                ? 'bg-gradient-to-b from-emerald-950/40 to-black/60 border-emerald-500/40'
                : comp.status === 'PARTIAL'
                ? 'bg-gradient-to-b from-amber-950/40 to-black/60 border-amber-500/40'
                : 'bg-gradient-to-b from-rose-950/30 to-black/60 border-rose-500/40'
            }`}
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Zap className={`w-5 h-5 ${comp.is144Supported ? 'text-emerald-400' : 'text-amber-400'}`} />
                  <span className="text-sm font-black tracking-wider uppercase text-white">
                    # ⚡ 144 MODE ANALYSIS
                  </span>
                </div>
                <h4 className="text-lg font-black text-white mt-1">
                  {comp.is144Supported
                    ? '144 Hz AVAILABLE ✓'
                    : `144 Hz NOT SUPPORTED (${comp.maxRealHz} Hz Detected)`}
                </h4>
              </div>

              <div>
                {comp.status === 'READY' && (
                  <span className="px-2.5 py-1 rounded-md bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-xs font-black uppercase tracking-wider">
                    🟢 144 MODE READY
                  </span>
                )}
                {comp.status === 'PARTIAL' && (
                  <span className="px-2.5 py-1 rounded-md bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-black uppercase tracking-wider">
                    🟡 PARTIAL 144 MODE
                  </span>
                )}
                {comp.status === 'UNAVAILABLE' && (
                  <span className="px-2.5 py-1 rounded-md bg-rose-500/20 border border-rose-500/40 text-rose-400 text-xs font-black uppercase tracking-wider">
                    🔴 144 UNAVAILABLE
                  </span>
                )}
              </div>
            </div>

            {/* Spec readout */}
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-zinc-800/80 text-xs">
              <div className="p-2 rounded-lg bg-black/50 border border-zinc-800">
                <span className="text-[10px] text-zinc-400 block uppercase">Display</span>
                <span className="font-black text-white text-sm block mt-0.5">
                  {comp.recommendedHz} Hz {comp.is144Supported ? '✓' : ''}
                </span>
                <span className="text-[9px] text-zinc-400">
                  {comp.is144Supported ? 'Ultra-High Sync' : 'Painel Físico Max'}
                </span>
              </div>

              <div className="p-2 rounded-lg bg-black/50 border border-zinc-800">
                <span className="text-[10px] text-zinc-400 block uppercase">FPS Target</span>
                <span className="font-black text-emerald-400 text-sm block mt-0.5">
                  {comp.targetFps} FPS
                </span>
                <span className="text-[9px] text-zinc-400">
                  {comp.is144Supported ? 'Alvo Competitivo' : `Max ${comp.maxRealHz} FPS`}
                </span>
              </div>

              <div className="p-2 rounded-lg bg-black/50 border border-zinc-800">
                <span className="text-[10px] text-zinc-400 block uppercase">Hardware</span>
                <span className="font-black text-violet-300 text-sm block mt-0.5">
                  {comp.status === 'READY' ? 'Compatible ✓' : (comp.status === 'PARTIAL' ? 'Max Safe' : 'Fixo 60Hz')}
                </span>
                <span className="text-[9px] text-zinc-400 truncate block">
                  {specs.brand}
                </span>
              </div>
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed bg-black/40 p-2.5 rounded-lg border border-zinc-800/80">
              {comp.reason}
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3 pt-1">
          <button
            onClick={onClose}
            className="flex-1 py-3 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 font-bold text-xs uppercase tracking-wider border border-zinc-700/60 transition-colors"
          >
            Fechar
          </button>

          <button
            onClick={() => {
              onConfirmActivation();
              onClose();
            }}
            disabled={!isFinished}
            className={`flex-2 py-3 px-5 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg ${
              !isFinished
                ? 'bg-zinc-800 text-zinc-500 cursor-wait'
                : comp.status === 'READY'
                ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-violet-600 hover:from-amber-400 hover:to-violet-500 text-white shadow-amber-900/50'
                : 'bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white shadow-violet-900/50'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>
              {comp.status === 'READY'
                ? '⚡ ATIVAR 144 Hz & 144 FPS'
                : `⚡ ATIVAR MÁXIMO (${comp.recommendedHz} Hz)`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
