import React, { useState, useRef, useEffect } from 'react';
import {
  PerformanceEngineState,
  OverlayDisplayMode
} from '../types';
import {
  Minimize2,
  Maximize2,
  X,
  GripHorizontal,
  Eye,
  EyeOff,
  Flame,
  Radio,
  Sliders,
  Sparkles,
  Zap,
  Volume2,
  ShieldCheck,
  Target,
  BatteryCharging
} from 'lucide-react';
import {
  IconPerformance,
  IconMaxPower,
  IconGaming,
  IconStopSquare,
  IconThermometer,
  IconChipMemory,
  IconTechShield,
  IconAiAssistant,
  IconDpiTarget
} from './VoidcoreIcons';
import { performanceEngineService } from '../core/performanceEngineService';
import { ultronVoice } from '../core/ultronVoiceService';

interface FloatingGamerHudProps {
  engineState: PerformanceEngineState;
}

export const FloatingGamerHud: React.FC<FloatingGamerHudProps> = ({ engineState }) => {
  const { hud, framePacing, display, thermal, network, resources, profile, gameSpace } = engineState;

  const [position, setPosition] = useState({ x: hud.positionX || 16, y: hud.positionY || 80 });
  const [isDragging, setIsDragging] = useState(false);
  const [scale, setScale] = useState(1);
  const [activeTab, setActiveTab] = useState<'TELEMETRY' | 'CORES' | 'SENSI'>('TELEMETRY');
  const [isGhost, setIsGhost] = useState(hud.overlayMode === 'ghost');
  const [isFocus, setIsFocus] = useState(hud.overlayMode === 'focus');
  const dragStartRef = useRef({ startX: 0, startY: 0, initialX: 0, initialY: 0 });
  const longPressTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setIsGhost(hud.overlayMode === 'ghost');
    setIsFocus(hud.overlayMode === 'focus');
  }, [hud.overlayMode]);

  if (!hud.isVisible) return null;

  // --- Pointer / Drag Gestures ---
  const handlePointerDown = (e: React.PointerEvent) => {
    setIsDragging(true);
    dragStartRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initialX: position.x,
      initialY: position.y
    };
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);

    // Long-press detection to trigger Ghost Mode
    longPressTimerRef.current = setTimeout(() => {
      handleToggleGhost();
    }, 700);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartRef.current.startX;
    const dy = e.clientY - dragStartRef.current.startY;

    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
        longPressTimerRef.current = null;
      }
    }

    const nextX = Math.max(10, Math.min(window.innerWidth - 220, dragStartRef.current.initialX + dx));
    const nextY = Math.max(10, Math.min(window.innerHeight - 100, dragStartRef.current.initialY + dy));
    setPosition({ x: nextX, y: nextY });
  };

  const handlePointerUp = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    if (isDragging) {
      setIsDragging(false);
      performanceEngineService.updateHudPosition(position.x, position.y);
    }
  };

  const handleClose = () => {
    performanceEngineService.setHudVisibility(false);
  };

  const handleToggleCollapse = () => {
    performanceEngineService.toggleHudCollapse();
  };

  const handleToggleGhost = () => {
    const nextGhost = !isGhost;
    setIsGhost(nextGhost);
    performanceEngineService.setOverlayMode(nextGhost ? 'ghost' : 'expanded');
    if (nextGhost) {
      ultronVoice.speak('Modo Ghost ativado. Transparência tática em 28%.');
    }
  };

  const handleToggleFocus = () => {
    const nextFocus = !isFocus;
    setIsFocus(nextFocus);
    performanceEngineService.setOverlayMode(nextFocus ? 'focus' : 'expanded');
    if (nextFocus) {
      ultronVoice.speak('Modo Focus ativado. Visão limpa para combate.');
    }
  };

  // Thermal dynamic color classes
  const thermalColorClass =
    thermal.level === 'CRITICO'
      ? 'text-rose-400 bg-rose-950/60 border-rose-500/40'
      : thermal.level === 'ATENCAO'
      ? 'text-amber-300 bg-amber-950/60 border-amber-500/40'
      : 'text-emerald-400 bg-emerald-950/60 border-emerald-500/40';

  // Per-core simulated data (8 cores: 4 Little, 3 Big, 1 Prime)
  const coreLoads = resources.perCoreUsagePercent || [35, 30, 32, 40, 65, 70, 68, 85];
  const coreFreqs = resources.perCoreFreqGhz || [1.8, 1.8, 1.8, 1.8, 2.4, 2.4, 2.8, 3.2];

  return (
    <div
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        touchAction: 'none',
        opacity: isGhost ? 0.28 : hud.opacity || 0.95,
        transform: `scale(${scale})`,
        transformOrigin: 'top left'
      }}
      className={`fixed z-50 select-none animate-fadeIn font-sans transition-opacity duration-300 ${
        isGhost ? 'hover:opacity-90' : ''
      }`}
    >
      {/* 1. COLLAPSED PILL VIEW / COMPACT MODE */}
      {hud.isCollapsed ? (
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onDoubleClick={handleToggleCollapse}
          className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-black/90 via-[#0d091e]/90 to-black/90 backdrop-blur-2xl border border-cyan-400/50 shadow-[0_0_20px_rgba(34,211,238,0.35)] cursor-move hover:border-cyan-300 transition-all active:scale-95"
        >
          <span className={`w-2 h-2 rounded-full ${engineState.batterySaverActive ? 'bg-emerald-400' : 'bg-cyan-400'} animate-ping`} />
          <div className="flex items-center gap-1.5 font-mono text-[10px] sm:text-[11px] font-black text-white">
            <span className={engineState.batterySaverActive ? 'text-emerald-300' : 'text-cyan-300'}>
              {framePacing.instantFps} FPS
            </span>
            {engineState.batterySaverActive && (
              <span className="px-1.5 py-0.2 rounded text-[8px] font-black uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                ECO 60
              </span>
            )}
            <span className="text-zinc-600">/</span>
            <span className="text-violet-300">{display.currentAppliedHz} Hz</span>
            <span className="text-zinc-600">/</span>
            <span className="text-emerald-400">{network.realLatencyMs} ms</span>
            <span className="text-zinc-600">/</span>
            <span className={thermal.level === 'CRITICO' ? 'text-rose-400' : 'text-amber-300'}>
              {thermal.temperatureC}°C
            </span>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              handleToggleCollapse();
            }}
            className="p-1 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
            title="Expandir Painel 4.0"
          >
            <Maximize2 className="w-3 h-3 text-cyan-400" />
          </button>
        </div>
      ) : isFocus ? (
        /* 2. FOCUS MODE (MINIMALIST HUD) */
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          className="w-52 rounded-2xl bg-black/85 backdrop-blur-2xl border border-violet-500/50 shadow-2xl p-2.5 text-white flex flex-col gap-1.5"
        >
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-1 cursor-move">
            <div className="flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
              <span className="text-[10px] font-black text-cyan-300">FOCUS MODE</span>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={handleToggleFocus}
                className="p-1 rounded text-zinc-400 hover:text-white"
                title="Sair do Modo Focus"
              >
                <Minimize2 className="w-3 h-3" />
              </button>
              <button onClick={handleClose} className="p-1 rounded text-zinc-400 hover:text-white">
                <X className="w-3 h-3" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-1.5 font-mono text-[11px] font-bold">
            <div className="p-1 rounded-lg bg-white/[0.04] text-center">
              <div className="text-[9px] text-zinc-400">FPS REAL</div>
              <div className="text-cyan-300 font-black">{framePacing.instantFps}</div>
            </div>
            <div className="p-1 rounded-lg bg-white/[0.04] text-center">
              <div className="text-[9px] text-zinc-400">LATÊNCIA</div>
              <div className="text-emerald-400 font-black">{network.realLatencyMs} ms</div>
            </div>
          </div>
        </div>
      ) : (
        /* 3. EXPANDED TACTICAL HUD (LIQUID GLASS 2.0 ULTRON CORE) */
        <div className="w-72 sm:w-80 rounded-3xl bg-gradient-to-b from-[#120d26]/95 via-[#0b0818]/95 to-[#06040e]/98 backdrop-blur-3xl border border-violet-500/50 shadow-[0_0_40px_rgba(139,92,246,0.35)] overflow-hidden text-white flex flex-col">
          {/* Header & Drag Bar */}
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="flex items-center justify-between px-3.5 py-2.5 bg-white/[0.04] border-b border-white/[0.08] cursor-move active:bg-white/[0.08] transition-colors"
          >
            <div className="flex items-center gap-2">
              <GripHorizontal className="w-3.5 h-3.5 text-zinc-500" />
              <div className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${engineState.batterySaverActive ? 'bg-emerald-400' : 'bg-cyan-400'} animate-pulse`} />
                <span className="text-[10px] font-black tracking-widest text-white uppercase flex items-center gap-1">
                  ULTRON OVERLAY <span className="text-cyan-400 font-mono">4.0</span>
                </span>
                {engineState.batterySaverActive && (
                  <span className="px-1.5 py-0.5 rounded text-[8px] font-black uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                    ECO 60
                  </span>
                )}
              </div>
            </div>

            {/* Quick Actions (Ghost, Focus, Collapse, Close) */}
            <div className="flex items-center gap-1">
              <button
                onClick={handleToggleGhost}
                className="p-1 rounded-lg text-zinc-400 hover:text-cyan-300 hover:bg-white/[0.08] transition-colors"
                title="Modo Ghost (28% opacidade)"
              >
                {isGhost ? <EyeOff className="w-3.5 h-3.5 text-cyan-400" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={handleToggleFocus}
                className="p-1 rounded-lg text-zinc-400 hover:text-violet-300 hover:bg-white/[0.08] transition-colors"
                title="Modo Focus"
              >
                <Target className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleToggleCollapse}
                className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.08] transition-colors"
                title="Minimizar para Pill"
              >
                <Minimize2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleClose}
                className="p-1 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-white/[0.08] transition-colors"
                title="Fechar Overlay"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Tab Navigation inside Overlay */}
          <div className="flex items-center justify-around px-2 py-1.5 bg-black/40 border-b border-white/[0.06] text-[10px] font-black">
            <button
              onClick={() => setActiveTab('TELEMETRY')}
              className={`px-3 py-1 rounded-lg transition-all ${
                activeTab === 'TELEMETRY'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              TELEMETRIA
            </button>
            <button
              onClick={() => setActiveTab('CORES')}
              className={`px-3 py-1 rounded-lg transition-all ${
                activeTab === 'CORES'
                  ? 'bg-violet-500/20 text-violet-300 border border-violet-500/40'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              8 NÚCLEOS
            </button>
            <button
              onClick={() => setActiveTab('SENSI')}
              className={`px-3 py-1 rounded-lg transition-all ${
                activeTab === 'SENSI'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              SENSI 0-200
            </button>
          </div>

          {/* TAB CONTENT */}
          <div className="p-3.5 space-y-3 text-xs">
            {activeTab === 'TELEMETRY' && (
              <>
                {/* Metrics 4-Grid */}
                <div className="grid grid-cols-2 gap-2 font-mono">
                  {/* FPS & Target */}
                  <div className="p-2.5 rounded-2xl bg-white/[0.03] border border-white/[0.08] flex items-center justify-between">
                    <div>
                      <div className="text-[9px] text-zinc-400 uppercase font-sans font-bold">FPS REAL</div>
                      <div className="text-lg font-black text-cyan-300 leading-none pt-0.5">
                        {framePacing.instantFps}
                      </div>
                      <div className="text-[9px] text-zinc-500 pt-0.5">P99: {framePacing.p99Fps}</div>
                    </div>
                    <div className="p-2 rounded-xl bg-cyan-950/40 border border-cyan-500/30 text-cyan-400">
                      <IconPerformance className="w-4 h-4" />
                    </div>
                  </div>

                  {/* Refresh Rate Hz */}
                  <div className="p-2.5 rounded-2xl bg-white/[0.03] border border-white/[0.08] flex items-center justify-between">
                    <div>
                      <div className="text-[9px] text-zinc-400 uppercase font-sans font-bold">DISPLAY HZ</div>
                      <div className="text-lg font-black text-violet-300 leading-none pt-0.5">
                        {display.currentAppliedHz}
                      </div>
                      <div className="text-[9px] text-zinc-500 pt-0.5">120 Hz Target</div>
                    </div>
                    <div className="p-2 rounded-xl bg-violet-950/40 border border-violet-500/30 text-violet-400">
                      <IconMaxPower className="w-4 h-4" />
                    </div>
                  </div>

                  {/* Latency & Jitter */}
                  <div className="p-2.5 rounded-2xl bg-white/[0.03] border border-white/[0.08] flex items-center justify-between">
                    <div>
                      <div className="text-[9px] text-zinc-400 uppercase font-sans font-bold">LATÊNCIA PING</div>
                      <div className="text-lg font-black text-emerald-400 leading-none pt-0.5">
                        {network.realLatencyMs} <span className="text-[10px]">ms</span>
                      </div>
                      <div className="text-[9px] text-zinc-500 pt-0.5">Jitter: {network.jitterMs}ms</div>
                    </div>
                    <div className="p-2 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-400">
                      <Radio className="w-4 h-4" />
                    </div>
                  </div>

                  {/* Temperature */}
                  <div className="p-2.5 rounded-2xl bg-white/[0.03] border border-white/[0.08] flex items-center justify-between">
                    <div>
                      <div className="text-[9px] text-zinc-400 uppercase font-sans font-bold">TEMPERATURA</div>
                      <div className={`text-lg font-black leading-none pt-0.5 ${thermal.level === 'CRITICO' ? 'text-rose-400' : 'text-amber-300'}`}>
                        {thermal.temperatureC}°C
                      </div>
                      <div className="text-[9px] text-zinc-500 pt-0.5">{thermal.level}</div>
                    </div>
                    <div className={`p-2 rounded-xl border ${thermalColorClass}`}>
                      <IconThermometer className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                {/* RAM & CPU Bar */}
                <div className="space-y-1.5 p-2 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className="text-zinc-400">RAM: {resources.ramUsedGb}GB / {resources.ramTotalGb}GB</span>
                    <span className="text-cyan-300 font-bold">{resources.ramUsagePercent}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 to-violet-500 rounded-full transition-all duration-500"
                      style={{ width: `${resources.ramUsagePercent}%` }}
                    />
                  </div>
                </div>
              </>
            )}

            {/* TAB 2: 8 CPU CORES METRICS */}
            {activeTab === 'CORES' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[10px] pb-1 border-b border-white/[0.06]">
                  <span className="text-zinc-400 font-bold uppercase">Octa-Core Kryo/Cortex</span>
                  <span className="text-cyan-400 font-mono font-bold">{resources.cpuFreqGhz} GHz Peak</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5 font-mono text-[9px]">
                  {coreLoads.map((load, i) => {
                    const isPrime = i === 7;
                    const isBig = i >= 4 && i < 7;
                    return (
                      <div
                        key={i}
                        className={`p-1.5 rounded-xl border flex flex-col items-center justify-center ${
                          isPrime
                            ? 'bg-rose-950/30 border-rose-500/40 text-rose-300'
                            : isBig
                            ? 'bg-violet-950/30 border-violet-500/40 text-violet-300'
                            : 'bg-zinc-900/60 border-zinc-800 text-zinc-300'
                        }`}
                      >
                        <span className="text-[8px] font-black text-zinc-400">
                          {isPrime ? 'PRIME' : isBig ? `BIG ${i - 3}` : `LIT ${i + 1}`}
                        </span>
                        <span className="text-[11px] font-black py-0.5">{load}%</span>
                        <span className="text-[8px] text-zinc-500">{coreFreqs[i]}G</span>
                      </div>
                    );
                  })}
                </div>
                <div className="p-2 rounded-xl bg-emerald-950/20 border border-emerald-500/30 flex items-center justify-between text-[10px] text-emerald-300">
                  <span>Anti-Throttle Guard:</span>
                  <span className="font-bold font-mono">ATIVO (0% Throttling)</span>
                </div>
              </div>
            )}

            {/* TAB 3: QUICK SENSI 0-200 */}
            {activeTab === 'SENSI' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[10px] pb-1 border-b border-white/[0.06]">
                  <span className="text-zinc-400 font-bold uppercase">Matriz Atual (0-200)</span>
                  <span className="text-violet-400 font-bold font-mono">SAFE MODE</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5 font-mono text-[10px]">
                  <div className="p-1.5 rounded-xl bg-white/[0.03] border border-white/[0.06] text-center">
                    <span className="text-[8px] text-zinc-400 block">GERAL</span>
                    <span className="text-cyan-300 font-black text-sm">194</span>
                  </div>
                  <div className="p-1.5 rounded-xl bg-white/[0.03] border border-white/[0.06] text-center">
                    <span className="text-[8px] text-zinc-400 block">RED DOT</span>
                    <span className="text-rose-400 font-black text-sm">188</span>
                  </div>
                  <div className="p-1.5 rounded-xl bg-white/[0.03] border border-white/[0.06] text-center">
                    <span className="text-[8px] text-zinc-400 block">MIRA 2X</span>
                    <span className="text-violet-300 font-black text-sm">178</span>
                  </div>
                  <div className="p-1.5 rounded-xl bg-white/[0.03] border border-white/[0.06] text-center">
                    <span className="text-[8px] text-zinc-400 block">MIRA 4X</span>
                    <span className="text-emerald-300 font-black text-sm">164</span>
                  </div>
                  <div className="p-1.5 rounded-xl bg-white/[0.03] border border-white/[0.06] text-center">
                    <span className="text-[8px] text-zinc-400 block">AWM</span>
                    <span className="text-amber-300 font-black text-sm">118</span>
                  </div>
                  <div className="p-1.5 rounded-xl bg-white/[0.03] border border-white/[0.06] text-center">
                    <span className="text-[8px] text-zinc-400 block">BOTÃO %</span>
                    <span className="text-cyan-400 font-black text-sm">46%</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer Controls: Turbo 1-Click Boost & Voice */}
          <div className="px-3.5 py-2.5 bg-black/50 border-t border-white/[0.06] flex items-center justify-between text-[11px]">
            <button
              onClick={() => {
                performanceEngineService.setProfile('EXTREME');
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-white font-black text-[10px] tracking-wider uppercase shadow-md shadow-violet-950/50 active:scale-95 transition-all cursor-pointer"
            >
              <Zap className="w-3 h-3 text-cyan-200 animate-bounce" />
              <span>FORÇAR EXTREME</span>
            </button>

            <button
              onClick={() => {
                ultronVoice.speak(`Status atual: ${framePacing.instantFps} quadros por segundo. Temperatura em ${thermal.temperatureC} graus. Todos os motores operacionais.`);
              }}
              className="p-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-cyan-300 border border-cyan-500/30 transition-all cursor-pointer"
              title="Relatório por Voz do Ultron"
            >
              <Volume2 className="w-4 h-4 text-cyan-400" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
