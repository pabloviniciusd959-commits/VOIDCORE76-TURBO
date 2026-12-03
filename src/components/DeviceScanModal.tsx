import React, { useState, useEffect } from 'react';
import { DeviceSpecs, ReliabilityStatus } from '../types';
import {
  Smartphone,
  Eye,
  Activity,
  Layers,
  Sparkles,
  Zap,
  RefreshCw,
  X
} from 'lucide-react';
import {
  IconChipMemory,
  IconStopSquare,
  IconLuminousCheck,
  IconTriangleAlert
} from './VoidcoreIcons';

interface DeviceScanModalProps {
  isOpen: boolean;
  onClose: () => void;
  specs: DeviceSpecs;
  onScanComplete?: () => void;
}

interface ScanStepItem {
  id: string;
  label: string;
  done: boolean;
  active: boolean;
  value?: string;
  status?: ReliabilityStatus;
}

export const DeviceScanModal: React.FC<DeviceScanModalProps> = ({
  isOpen,
  onClose,
  specs,
  onScanComplete
}) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const initialSteps: ScanStepItem[] = [
    { id: 'device', label: 'Detecting Device', done: false, active: false, value: `${specs.brand} ${specs.commercialModel}`, status: specs.reliability.device },
    { id: 'android', label: 'Detecting Android', done: false, active: false, value: `${specs.androidVersion} (API ${specs.apiLevel || '34'})`, status: specs.reliability.android },
    { id: 'cpu', label: 'Detecting CPU', done: false, active: false, value: `${specs.cpuCores} Cores • ${specs.abi}`, status: specs.reliability.cpu },
    { id: 'gpu', label: 'Detecting GPU', done: false, active: false, value: specs.gpuRenderer || 'Not Available', status: specs.reliability.gpu },
    { id: 'ram', label: 'Detecting RAM', done: false, active: false, value: `${specs.ramGb} GB LPDDR`, status: specs.reliability.ram },
    { id: 'display', label: 'Detecting Display', done: false, active: false, value: `${specs.resolutionWidth}x${specs.resolutionHeight}px (${specs.screenInches}")`, status: specs.reliability.display },
    { id: 'dpi', label: 'Detecting DPI', done: false, active: false, value: `${specs.currentDpi} DPI (${specs.densityCategory})`, status: specs.reliability.dpi },
    { id: 'refresh', label: 'Detecting Refresh Rate', done: false, active: false, value: `${specs.screenHz} Hz Panel`, status: specs.reliability.refreshRate },
    { id: 'touch', label: 'Detecting Touch', done: false, active: false, value: `${specs.touchSamplingHz} Hz • ${specs.maxTouchPoints} pts`, status: specs.reliability.touch },
    { id: 'profile', label: 'Creating Device Profile', done: false, active: false, value: 'VOIDCORE PROFILE CREATED', status: 'DETECTED' }
  ];

  const [steps, setSteps] = useState<ScanStepItem[]>(initialSteps);

  useEffect(() => {
    if (!isOpen) {
      setCurrentStepIndex(0);
      setIsFinished(false);
      setSteps(initialSteps.map(s => ({ ...s, done: false, active: false })));
      return;
    }

    // Run progressive scanning animation
    let step = 0;
    const interval = setInterval(() => {
      if (step < initialSteps.length) {
        const idx = step;
        setSteps(prev =>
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
        setSteps(prev => prev.map(item => ({ ...item, done: true, active: false })));
        setIsFinished(true);
        if (onScanComplete) {
          onScanComplete();
        }
      }
    }, 280);

    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen) return null;

  const renderStatusBadge = (status?: ReliabilityStatus) => {
    switch (status) {
      case 'DETECTED':
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase bg-emerald-950/80 text-emerald-400 border border-emerald-500/40">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Detected
          </span>
        );
      case 'PARTIAL':
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase bg-amber-950/80 text-amber-300 border border-amber-500/40">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            Partially Available
          </span>
        );
      case 'NOT_AVAILABLE':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase bg-zinc-800 text-zinc-400 border border-zinc-700">
            <span className="w-1.5 h-1.5 rounded-full bg-zinc-500" />
            Not Available
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-2xl bg-gradient-to-b from-[#131122] via-[#0e0c18] to-[#0a0911] border border-violet-600/40 shadow-2xl p-5 md:p-6 text-white space-y-5">
        {/* Glow ambient */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-40 bg-violet-600/15 blur-3xl pointer-events-none" />

        {/* Modal Top Bar */}
        <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-violet-600/20 border border-violet-500/40 text-violet-400">
              <Zap className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <span className="text-[10px] font-black tracking-widest text-violet-400 uppercase">
                VOIDCORE DEVICE DETECTOR
              </span>
              <h3 className="text-base font-black tracking-wide text-white">
                VOIDCORE DEVICE SCAN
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

        {/* Scan Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span className="font-semibold text-zinc-300">
              {isFinished ? 'Análise de Hardware Concluída' : 'Escaneando barramentos de hardware...'}
            </span>
            <span className="font-mono text-violet-400 font-bold">
              {Math.round((Math.min(currentStepIndex, steps.length) / steps.length) * 100)}%
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-zinc-900 overflow-hidden border border-zinc-800">
            <div
              className="h-full bg-gradient-to-r from-violet-600 via-purple-500 to-indigo-500 transition-all duration-300 rounded-full"
              style={{
                width: `${Math.round((Math.min(currentStepIndex, steps.length) / steps.length) * 100)}%`
              }}
            />
          </div>
        </div>

        {/* Scan Checklist */}
        <div className="space-y-1.5 bg-black/40 border border-zinc-800/80 rounded-xl p-3 max-h-56 overflow-y-auto font-mono text-xs">
          {steps.map((s, idx) => {
            const isCompleted = s.done;
            return (
              <div
                key={s.id}
                className={`flex items-center justify-between gap-2 py-1 px-2 rounded-lg transition-all ${
                  isCompleted
                    ? 'bg-violet-950/30 text-white border border-violet-900/30'
                    : 'text-zinc-600'
                }`}
              >
                <div className="flex items-center gap-2">
                  {isCompleted ? (
                    <span className="text-emerald-400 font-black">[✓]</span>
                  ) : (
                    <span className="text-zinc-600">[ ]</span>
                  )}
                  <span className={isCompleted ? 'text-zinc-200 font-medium' : 'text-zinc-500'}>
                    {s.label}
                  </span>
                </div>

                {isCompleted && (
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-violet-300 font-semibold truncate max-w-[170px] text-right">
                      {s.value}
                    </span>
                    {s.status && renderStatusBadge(s.status)}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Finished Conclusion Box */}
        {isFinished && (
          <div className="rounded-xl bg-gradient-to-b from-emerald-950/40 via-[#101915] to-[#0c120f] border border-emerald-500/40 p-4 space-y-3 animate-fadeIn">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <IconLuminousCheck size={20} className="text-emerald-400" active={true} />
                  <span className="text-sm font-black tracking-wider uppercase text-emerald-400">
                    DEVICE DETECTED ✓
                  </span>
                </div>
                <h4 className="text-xl font-black text-white mt-1">
                  {specs.brand} {specs.commercialModel}
                </h4>
                <p className="text-[11px] font-bold text-violet-400 tracking-widest uppercase mt-0.5">
                  VOIDCORE PROFILE CREATED
                </p>
              </div>

              <div className="text-right">
                <span className="text-[10px] text-zinc-400 block">Identificação</span>
                <span className="text-xs font-mono text-zinc-300 font-bold">
                  {specs.internalModel !== 'Desconhecido' ? specs.internalModel : specs.commercialModel}
                </span>
              </div>
            </div>

            {/* Spec Matrix as requested */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-zinc-800/80 text-xs">
              <div className="p-2 rounded-lg bg-black/40 border border-zinc-800">
                <span className="text-[10px] text-zinc-400 block uppercase">Android</span>
                <span className="font-semibold text-white truncate block">
                  {specs.androidVersion}
                </span>
                <div className="mt-1">{renderStatusBadge(specs.reliability.android)}</div>
              </div>

              <div className="p-2 rounded-lg bg-black/40 border border-zinc-800">
                <span className="text-[10px] text-zinc-400 block uppercase">CPU</span>
                <span className="font-semibold text-white truncate block">
                  {specs.cpuCores} Cores ({specs.abi})
                </span>
                <div className="mt-1">{renderStatusBadge(specs.reliability.cpu)}</div>
              </div>

              <div className="p-2 rounded-lg bg-black/40 border border-zinc-800">
                <span className="text-[10px] text-zinc-400 block uppercase">GPU</span>
                <span className="font-semibold text-white truncate block" title={specs.gpuRenderer}>
                  {specs.gpuRenderer.split('/')[0]}
                </span>
                <div className="mt-1">{renderStatusBadge(specs.reliability.gpu)}</div>
              </div>

              <div className="p-2 rounded-lg bg-black/40 border border-zinc-800">
                <span className="text-[10px] text-zinc-400 block uppercase">RAM</span>
                <span className="font-semibold text-white truncate block">
                  {specs.ramGb} GB
                </span>
                <div className="mt-1">{renderStatusBadge(specs.reliability.ram)}</div>
              </div>

              <div className="p-2 rounded-lg bg-black/40 border border-zinc-800">
                <span className="text-[10px] text-zinc-400 block uppercase">Resolution</span>
                <span className="font-semibold text-white truncate block">
                  {specs.resolutionWidth}x{specs.resolutionHeight} ({specs.aspectRatio})
                </span>
                <div className="mt-1">{renderStatusBadge(specs.reliability.display)}</div>
              </div>

              <div className="p-2 rounded-lg bg-black/40 border border-zinc-800">
                <span className="text-[10px] text-zinc-400 block uppercase">DPI</span>
                <span className="font-semibold text-white truncate block">
                  {specs.currentDpi} DPI
                </span>
                <div className="mt-1">{renderStatusBadge(specs.reliability.dpi)}</div>
              </div>

              <div className="p-2 rounded-lg bg-black/40 border border-zinc-800">
                <span className="text-[10px] text-zinc-400 block uppercase">Refresh Rate</span>
                <span className="font-semibold text-white truncate block">
                  {specs.screenHz} Hz
                </span>
                <div className="mt-1">{renderStatusBadge(specs.reliability.refreshRate)}</div>
              </div>

              <div className="p-2 rounded-lg bg-black/40 border border-zinc-800">
                <span className="text-[10px] text-zinc-400 block uppercase">Touch Sampling</span>
                <span className="font-semibold text-white truncate block">
                  {specs.touchSamplingHz} Hz
                </span>
                <div className="mt-1">{renderStatusBadge(specs.reliability.touch)}</div>
              </div>

              <div className="p-2 rounded-lg bg-black/40 border border-zinc-800">
                <span className="text-[10px] text-zinc-400 block uppercase">SoC / Chipset</span>
                <span className="font-semibold text-white truncate block" title={specs.socChipset || 'Not Available'}>
                  {specs.socChipset || 'Not Available'}
                </span>
                <div className="mt-1">{renderStatusBadge(specs.reliability.soc)}</div>
              </div>
            </div>
          </div>
        )}

        {/* Action button */}
        <div className="pt-1 flex gap-3">
          <button
            onClick={onClose}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-black text-sm tracking-wider uppercase transition-all shadow-lg shadow-violet-950/60 border border-violet-400/40 flex items-center justify-center gap-2 cursor-pointer"
          >
            {isFinished ? (
              <>
                <IconLuminousCheck size={18} className="text-cyan-300" active={true} />
                <span>APLICAR NO VOIDCORE ENGINE</span>
              </>
            ) : (
              <>
                <IconStopSquare size={16} className="text-rose-400" />
                <span>INTERROMPER VARREDURA</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
