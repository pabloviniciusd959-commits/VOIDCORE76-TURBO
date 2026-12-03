import React, { useEffect, useState } from 'react';
import { inAppUpdateService } from '../core/inAppUpdateService';
import { InAppUpdateState } from '../types';
import {
  Sparkles,
  Download,
  CheckCircle2,
  X,
  RefreshCw,
  Layers,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

interface UpdateModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const UpdateModal: React.FC<UpdateModalProps> = ({ isOpen, onClose }) => {
  const [updateState, setUpdateState] = useState<InAppUpdateState>(() => inAppUpdateService.getState());

  useEffect(() => {
    const unsub = inAppUpdateService.subscribe(setUpdateState);
    return () => unsub();
  }, []);

  if (!isOpen) return null;

  const isUpdating =
    updateState.status === 'PREPARING' ||
    updateState.status === 'DOWNLOADING' ||
    updateState.status === 'INSTALLING' ||
    updateState.status === 'FINALIZING';

  const isSuccess = updateState.status === 'SUCCESS';

  const handleStartUpdate = () => {
    inAppUpdateService.startUpdate();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl animate-fadeIn">
      <div className="relative w-full max-w-lg rounded-3xl bg-zinc-950/95 border border-violet-500/40 shadow-2xl p-6 sm:p-7 text-white overflow-hidden backdrop-blur-2xl">
        {/* Ambient lighting */}
        <div className="absolute -top-24 -right-24 w-60 h-60 bg-violet-600/25 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-60 h-60 bg-cyan-600/20 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
            <h3 className="text-xs font-black tracking-widest uppercase text-cyan-300">
              ATUALIZAÇÃO DO VOIDCORE
            </h3>
          </div>
          {!isUpdating && (
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Update Card Showcase */}
        <div className="py-4 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-zinc-900 border border-cyan-500/30 p-0.5 shrink-0 overflow-hidden shadow-lg shadow-cyan-950/50">
                <img
                  src="/assets/aistudio/Logo_futurista_VOIDCORE_TURBO_em_neon_azul_52418f3b.png"
                  alt="VOIDCORE TURBO"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover rounded-[14px]"
                />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-black text-white">VOIDCORE TURBO</h2>
                  <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-cyan-600 text-white">
                    NOVO
                  </span>
                </div>
                <p className="text-xs text-zinc-400 font-mono mt-0.5">
                  Versão instalada: v{updateState.currentVersion}
                </p>
              </div>
            </div>

            {updateState.hasUpdate && (
              <div className="text-right">
                <span className="text-[10px] font-bold text-amber-400 uppercase block">
                  Nova versão disponível
                </span>
                <span className="text-base font-black font-mono text-cyan-400">
                  v{updateState.newVersion}
                </span>
              </div>
            )}
          </div>

          {/* Interactive Progress or Changelog */}
          {isUpdating || isSuccess ? (
            <div className="p-5 rounded-2xl bg-zinc-900/80 border border-violet-500/30 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-white flex items-center gap-1.5">
                  {isSuccess ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <RefreshCw className="w-4 h-4 text-cyan-400 animate-spin" />
                  )}
                  {updateState.stepText}
                </span>
                <span className="font-mono text-cyan-300">{updateState.progress}%</span>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-2.5 bg-black/60 rounded-full overflow-hidden border border-zinc-800">
                <div
                  style={{ width: `${updateState.progress}%` }}
                  className="h-full bg-gradient-to-r from-violet-500 via-cyan-400 to-emerald-400 transition-all duration-300"
                />
              </div>

              {isSuccess && (
                <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-xs text-emerald-300 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-400" />
                  <span>Todos os módulos foram atualizados. Aproveite a fluidez máxima a 120 FPS!</span>
                </div>
              )}
            </div>
          ) : (
            /* Changelog List */
            <div className="space-y-3">
              <span className="text-xs font-bold text-zinc-300 uppercase tracking-wider block">
                O que há de novo:
              </span>
              <div className="max-h-52 overflow-y-auto pr-1 space-y-1.5">
                {updateState.changelog.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80 text-xs text-zinc-300 flex items-center gap-2"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="pt-3 border-t border-zinc-800 flex items-center justify-end gap-3">
          {isSuccess ? (
            <button
              onClick={onClose}
              className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-emerald-950/50 cursor-pointer transition-all"
            >
              OK, Entendido
            </button>
          ) : isUpdating ? (
            <span className="text-xs text-zinc-500 italic">Atualizando em segundo plano...</span>
          ) : updateState.hasUpdate ? (
            <>
              <button
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white text-xs font-bold cursor-pointer transition-all"
              >
                MAIS TARDE
              </button>
              <button
                onClick={handleStartUpdate}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white text-xs font-black uppercase tracking-wider shadow-xl shadow-violet-950/60 flex items-center gap-2 cursor-pointer transition-all"
              >
                <Download className="w-4 h-4" />
                <span>ATUALIZAR AGORA</span>
              </button>
            </>
          ) : (
            <button
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-zinc-800 text-white text-xs font-bold cursor-pointer"
            >
              Fechar
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
