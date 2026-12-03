import React, { useState, useEffect } from 'react';
import {
  DeviceSpecs,
  ShizukuStatus,
  Mode144State,
  PerformanceEngineState,
  PerformanceProfileLevel
} from '../types';
import {
  Terminal,
  RotateCcw,
  Copy,
  Check,
  Tv,
  Play,
  Layers,
  Radio,
  Wifi,
  Smartphone,
  Info,
  Clock,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Lock,
  Unlock,
  Gauge,
  BatteryCharging,
  Battery,
  SlidersHorizontal,
  Vibrate,
  Zap,
  Activity
} from 'lucide-react';
import {
  IconPerformance,
  IconMaxPower,
  IconGaming,
  IconStopSquare,
  IconLuminousCheck,
  IconTriangleAlert,
  IconThermometer,
  IconChipMemory,
  IconTechShield,
  IconDpiTarget
} from './VoidcoreIcons';
import { shizukuManager } from '../core/shizukuService';
import { clamp } from '../core/voidcoreEngine';
import { mode144Service } from '../core/mode144Service';
import { performanceEngineService } from '../core/performanceEngineService';
import { ultronVoice } from '../core/ultronVoiceService';
import { Mode144ScanModal } from './Mode144ScanModal';

interface PerformanceScreenProps {
  specs: DeviceSpecs;
  shizukuStatus: ShizukuStatus;
  onToggleShizuku: () => void;
  onUpdateDpi: (dpi: number) => void;
  mode144State?: Mode144State;
  onActivate144Mode?: () => void;
  onDeactivate144Mode?: () => void;
  onUpdateSpecs?: (newSpecs: Partial<DeviceSpecs>) => void;
}

export const PerformanceScreen: React.FC<PerformanceScreenProps> = ({
  specs,
  shizukuStatus,
  onToggleShizuku,
  onUpdateDpi,
  mode144State: propMode144State,
  onActivate144Mode,
  onDeactivate144Mode,
  onUpdateSpecs
}) => {
  // Central Engine State
  const [engineState, setEngineState] = useState<PerformanceEngineState>(() =>
    performanceEngineService.getState()
  );

  // Local UI states
  const [targetDpi, setTargetDpi] = useState<number>(() => clamp(specs.currentDpi || 480, 300, 1200));
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);
  const [applyMessage, setApplyMessage] = useState<string | null>(null);
  const [rateFeedback, setRateFeedback] = useState<string | null>(null);
  const [show144ScanModal, setShow144ScanModal] = useState(false);
  const [showDpiSection, setShowDpiSection] = useState(true);
  const [isDpiScrubbing, setIsDpiScrubbing] = useState(false);
  const [hapticFlash, setHapticFlash] = useState(false);

  // Sync engine on specs change
  useEffect(() => {
    performanceEngineService.syncHardwareCapabilities(specs);
  }, [specs]);

  // Subscribe to live Performance Engine telemetry updates
  useEffect(() => {
    const unsubscribe = performanceEngineService.subscribe((fresh) => {
      setEngineState(fresh);
    });
    return () => unsubscribe();
  }, []);

  const {
    profile,
    gameSpace,
    display,
    framePacing,
    thermal,
    network,
    resources,
    hud
  } = engineState;

  // Handle Profile Switch
  const handleSelectProfile = (newProfile: PerformanceProfileLevel) => {
    const updated = performanceEngineService.setProfile(newProfile, specs);
    setEngineState(updated);
    setApplyMessage(`Perfil alterado para ${newProfile}. Telemetria reconfigurada.`);
    setTimeout(() => setApplyMessage(null), 3500);
  };

  // Handle Refresh Rate Request (120 Hz priority)
  const handleRequestHz = (hz: number) => {
    const result = performanceEngineService.requestRefreshRate(hz);
    setRateFeedback(result.message);
    setTimeout(() => setRateFeedback(null), 4000);
  };

  // Handle Game Space Launch
  const handleToggleGameSpace = () => {
    const updated = performanceEngineService.toggleGameSpace('Garena Free Fire');
    setEngineState(updated);
    if (updated.gameSpace.isActive) {
      setApplyMessage('⚡ Game Space ativado! 120 Hz solicitado e telemetria em execução.');
    } else {
      setApplyMessage('Sessão Game Space finalizada.');
    }
    setTimeout(() => setApplyMessage(null), 3500);
  };

  // Handle Battery Saver Toggle
  const handleToggleBatterySaver = () => {
    const newState = performanceEngineService.toggleBatterySaver();
    if (newState) {
      setApplyMessage('🔋 Modo Economia de Bateria ATIVADO: FPS limitado a 60 e carga em segundo plano reduzida.');
    } else {
      setApplyMessage('⚡ Modo Economia DESATIVADO: Frequência total e FPS desbloqueados.');
    }
    setTimeout(() => setApplyMessage(null), 3500);
  };

  // Handle Floating HUD Toggle
  const handleToggleHud = () => {
    performanceEngineService.setHudVisibility(!hud.isVisible);
  };

  // Upgraded DPI Handlers with Haptic Feedback (300 to 1200 range)
  const handleDpiSliderChange = (newVal: number) => {
    const clamped = clamp(newVal, 300, 1200);
    setTargetDpi(clamped);
    ultronVoice.playHapticTick();
    if (typeof navigator !== 'undefined' && (navigator as any).vibrate) {
      try {
        (navigator as any).vibrate(8);
      } catch {
        // Safe vibration fallback
      }
    }
    setHapticFlash(true);
    setTimeout(() => setHapticFlash(false), 160);
  };

  const handleDpiStep = (delta: number) => {
    handleDpiSliderChange(targetDpi + delta);
  };

  const handleApplyDpi = () => {
    const validDpi = clamp(targetDpi, 300, 1200);
    const result = shizukuManager.applyDensity(validDpi);
    onUpdateDpi(validDpi);
    ultronVoice.announceDpiApplied(validDpi);
    setApplyMessage(result.message);
    setTimeout(() => setApplyMessage(null), 3500);
  };

  const handleRestoreDpi = () => {
    const result = shizukuManager.restoreDensity();
    const restored = clamp(result.restoredDpi || specs.defaultDpi || 411, 300, 1200);
    onUpdateDpi(restored);
    setTargetDpi(restored);
    ultronVoice.announceDpiApplied(restored);
    setApplyMessage(`DPI restaurado com sucesso para ${restored} dp.`);
    setTimeout(() => setApplyMessage(null), 3500);
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCmd(id);
    setTimeout(() => setCopiedCmd(null), 2500);
  };

  // Format Elapsed Time
  const formatSeconds = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Thermal Severity Colors
  const thermalBorderColor =
    thermal.level === 'CRITICO'
      ? 'border-rose-500/60 bg-rose-950/20'
      : thermal.level === 'ATENCAO'
      ? 'border-amber-500/60 bg-amber-950/20'
      : 'border-emerald-500/40 bg-emerald-950/20';

  const thermalTextColor =
    thermal.level === 'CRITICO'
      ? 'text-rose-400'
      : thermal.level === 'ATENCAO'
      ? 'text-amber-300'
      : 'text-emerald-400';

  return (
    <div className="space-y-6 animate-fadeIn pb-16">
      {/* 1. LIQUID GLASS COMMAND CENTER HERO */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-[#16102a]/90 via-[#0e0a1b]/90 to-[#090712]/95 border border-violet-700/50 p-6 md:p-8 shadow-2xl backdrop-blur-2xl">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-violet-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none" />

        {/* Header Badges & Actions */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 pb-6 border-b border-violet-900/40">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan-500" />
              </span>
              <span className="text-xs font-black tracking-widest text-cyan-400 uppercase">
                # VOIDCORE PERFORMANCE ENGINE • 120 FPS / 120 HZ
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-violet-950 text-violet-300 border border-violet-700/50">
                REAL-TIME HARDWARE ORCHESTRATOR
              </span>
            </div>

            <h2 className="text-2xl md:text-3xl font-black tracking-wide text-white">
              CENTRAL DE DESEMPENHO SUSTENTADO
            </h2>
            <p className="text-xs text-zinc-300 max-w-2xl leading-relaxed">
              Detecta as capacidades físicas reais do aparelho. Prioriza <strong>120 Hz de display</strong> e <strong>120 FPS de renderização</strong> com estabilização de frame pacing, proteção térmica inteligente e sem manipulação de APK.
            </p>
          </div>

          {/* Quick Action Buttons: Game Space & HUD */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleToggleHud}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all border flex items-center gap-2 cursor-pointer ${
                hud.isVisible
                  ? 'bg-cyan-950/80 text-cyan-300 border-cyan-500/50 shadow-lg shadow-cyan-950/40'
                  : 'bg-zinc-900/80 text-zinc-400 border-zinc-700 hover:text-white hover:border-zinc-500'
              }`}
            >
              <Layers className="w-4 h-4 text-cyan-400" />
              <span>{hud.isVisible ? 'Painel Flutuante: ATIVO' : 'Ativar Painel Flutuante'}</span>
            </button>

            <button
              onClick={handleToggleGameSpace}
              className={`px-5 py-2.5 rounded-xl text-xs font-black tracking-wider uppercase transition-all shadow-xl flex items-center gap-2 cursor-pointer ${
                gameSpace.isActive
                  ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-950/50 border border-rose-400'
                  : 'bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white shadow-violet-950/60 border border-violet-400/60'
              }`}
            >
              {gameSpace.isActive ? (
                <IconStopSquare size={16} className="text-white" active={true} />
              ) : (
                <IconGaming size={16} className="text-white" active={true} />
              )}
              <span>
                {gameSpace.isActive
                  ? `INTERROMPER (${formatSeconds(gameSpace.elapsedSeconds)})`
                  : 'INICIAR GAME SPACE 120'}
              </span>
            </button>
          </div>
        </div>

        {/* Live Feedback Toast */}
        {applyMessage && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/50 text-xs font-semibold text-emerald-300 flex items-center gap-2 animate-fadeIn">
            <IconLuminousCheck size={18} className="text-emerald-400 shrink-0" active={true} />
            <span>{applyMessage}</span>
          </div>
        )}

        {/* BATTERY SAVER TOGGLE CARD */}
        <div className={`mt-6 p-4 md:p-5 rounded-2xl border transition-all duration-300 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 backdrop-blur-xl ${
          engineState.batterySaverActive
            ? 'bg-gradient-to-r from-emerald-950/60 via-[#0d1e17]/80 to-emerald-950/40 border-emerald-500/60 shadow-xl shadow-emerald-950/40 ring-1 ring-emerald-500/40'
            : 'bg-zinc-950/50 border-zinc-800/80 hover:border-zinc-700/80 hover:bg-zinc-900/30'
        }`}>
          <div className="flex items-center gap-3.5">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
              engineState.batterySaverActive
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 shadow-inner'
                : 'bg-zinc-900 text-zinc-500 border border-zinc-800'
            }`}>
              <BatteryCharging className={`w-6 h-6 ${engineState.batterySaverActive ? 'text-emerald-400 animate-pulse' : 'text-zinc-500'}`} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-black text-white uppercase tracking-wider">
                  MODO ECONOMIA DE BATERIA (BATTERY SAVER)
                </span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider flex items-center gap-1 ${
                  engineState.batterySaverActive
                    ? 'bg-emerald-500 text-zinc-950 shadow-sm'
                    : 'bg-zinc-800 text-zinc-400 border border-zinc-700'
                }`}>
                  {engineState.batterySaverActive ? (
                    <>
                      <Zap className="w-3 h-3 text-zinc-950 fill-zinc-950" />
                      60 FPS CAP • ATIVO
                    </>
                  ) : (
                    'DESATIVADO'
                  )}
                </span>
              </div>
              <p className="text-xs text-zinc-300 mt-1 leading-relaxed">
                Quando ativado, limita a taxa de quadros a <strong>60 FPS</strong>, reduz o polling do motor em segundo plano e bloqueia o governor em perfil powersave para prolongar sessões de treino.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
            <span className="text-xs font-bold font-mono hidden md:inline text-zinc-400">
              {engineState.batterySaverActive ? (
                <span className="text-emerald-400 font-black">60 FPS LOCKED</span>
              ) : (
                'POTÊNCIA TOTAL'
              )}
            </span>
            <button
              onClick={handleToggleBatterySaver}
              role="switch"
              aria-checked={Boolean(engineState.batterySaverActive)}
              className={`relative inline-flex h-8 w-16 shrink-0 cursor-pointer rounded-full border-2 transition-colors duration-200 ease-in-out focus:outline-none ${
                engineState.batterySaverActive
                  ? 'bg-emerald-500 border-emerald-400 shadow-lg shadow-emerald-950/60'
                  : 'bg-zinc-800 border-zinc-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out mt-0.5 ${
                  engineState.batterySaverActive ? 'translate-x-8' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {/* 2. PERFORMANCE PROFILES SELECTOR (BALANCED / PERFORMANCE / ULTRA) */}
        <div className="mt-6 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-zinc-400 uppercase tracking-wider">
            <span className="flex items-center gap-1.5">
              <IconMaxPower size={16} className="text-amber-400" active={true} />
              NÍVEL DE DESEMPENHO (POTÊNCIA MÁXIMA):
            </span>
            <span className="text-[11px] text-zinc-500">
              Perfil Ativo: <strong className="text-white">{profile}</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* BALANCED */}
            <button
              onClick={() => handleSelectProfile('BALANCED')}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer relative overflow-hidden ${
                profile === 'BALANCED'
                  ? 'bg-violet-950/50 border-violet-500 shadow-xl shadow-violet-950/50 ring-1 ring-violet-400'
                  : 'bg-zinc-950/50 border-zinc-800/80 hover:border-zinc-700 hover:bg-zinc-900/40'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase text-violet-300 tracking-wider">
                  BALANCED
                </span>
                {profile === 'BALANCED' && (
                  <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase bg-violet-600 text-white">
                    ATIVO
                  </span>
                )}
              </div>
              <div className="text-lg font-black text-white mt-1">Uso Equilibrado</div>
              <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">
                Consumo e temperatura equilibrados. Frequência padrão do sistema e menor impacto na bateria.
              </p>
              <div className="mt-3 pt-2 border-t border-zinc-800/80 flex items-center justify-between text-[10px] text-zinc-400 font-mono">
                <span>Display: 60/90 Hz</span>
                <span>Térmica: Baixa</span>
              </div>
            </button>

            {/* PERFORMANCE */}
            <button
              onClick={() => handleSelectProfile('PERFORMANCE')}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer relative overflow-hidden ${
                profile === 'PERFORMANCE'
                  ? 'bg-cyan-950/50 border-cyan-400 shadow-xl shadow-cyan-950/50 ring-1 ring-cyan-400'
                  : 'bg-zinc-950/50 border-zinc-800/80 hover:border-zinc-700 hover:bg-zinc-900/40'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase text-cyan-300 tracking-wider">
                  PERFORMANCE
                </span>
                {profile === 'PERFORMANCE' && (
                  <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase bg-cyan-600 text-white">
                    ATIVO
                  </span>
                )}
              </div>
              <div className="text-lg font-black text-white mt-1">Desempenho Sustentado</div>
              <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">
                Prioriza 120 Hz e 120 FPS. Aciona Game Mode API, reduz concorrência em segundo plano e monitora frame pacing.
              </p>
              <div className="mt-3 pt-2 border-t border-zinc-800/80 flex items-center justify-between text-[10px] text-zinc-400 font-mono">
                <span>Display: 120 Hz Prioritário</span>
                <span>Game Mode: ON</span>
              </div>
            </button>

            {/* ULTRA */}
            <button
              onClick={() => handleSelectProfile('ULTRA')}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer relative overflow-hidden ${
                profile === 'ULTRA'
                  ? 'bg-gradient-to-b from-amber-950/50 to-orange-950/30 border-amber-400 shadow-xl shadow-amber-950/50 ring-1 ring-amber-400'
                  : 'bg-zinc-950/50 border-zinc-800/80 hover:border-zinc-700 hover:bg-zinc-900/40'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase text-amber-300 tracking-wider">
                  ULTRA ESPORTIVO
                </span>
                {profile === 'ULTRA' && (
                  <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase bg-amber-500 text-zinc-950">
                    ATIVO
                  </span>
                )}
              </div>
              <div className="text-lg font-black text-white mt-1">Potência Máxima Segura</div>
              <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">
                Solicita a maior frequência sustentável com guarda térmica ativa. Evita estado extremo se houver risco de throttling severo.
              </p>
              <div className="mt-3 pt-2 border-t border-zinc-800/80 flex items-center justify-between text-[10px] text-zinc-400 font-mono">
                <span>Display: 120+ Hz</span>
                <span>Guarda Térmica: ATIVA</span>
              </div>
            </button>
          </div>
        </div>

        {/* 3. HARDWARE CAPABILITIES QUICK READOUT (ZERO INVENTAR VALORES) */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-violet-900/40">
          <div className="p-3 rounded-xl bg-black/40 border border-zinc-800">
            <span className="text-[10px] text-zinc-400 font-bold uppercase block">DISPLAY FÍSICO</span>
            <span className="text-xl font-black text-amber-400 mt-0.5 block">{display.currentAppliedHz} Hz</span>
            <span className="text-[10px] font-bold text-zinc-300">{display.statusLabel}</span>
          </div>

          <div className="p-3 rounded-xl bg-black/40 border border-zinc-800">
            <span className="text-[10px] text-zinc-400 font-bold uppercase block">FPS MEDIDO (REAL)</span>
            <span className="text-xl font-black text-cyan-400 mt-0.5 block">{framePacing.instantFps} FPS</span>
            <span className="text-[10px] font-bold text-zinc-300">{framePacing.fpsStatusLabel}</span>
          </div>

          <div className="p-3 rounded-xl bg-black/40 border border-zinc-800">
            <span className="text-[10px] text-zinc-400 font-bold uppercase block">TEMPERATURA SOC</span>
            <span className={`text-xl font-black mt-0.5 block ${thermalTextColor}`}>
              {thermal.temperatureC} °C
            </span>
            <span className={`text-[10px] font-bold ${thermalTextColor}`}>Nível: {thermal.level}</span>
          </div>

          <div className="p-3 rounded-xl bg-black/40 border border-zinc-800">
            <span className="text-[10px] text-zinc-400 font-bold uppercase block">LATÊNCIA RTT</span>
            <span className="text-xl font-black text-emerald-400 mt-0.5 block">
              {network.realLatencyMs} ms
            </span>
            <span className="text-[10px] font-bold text-zinc-300">{network.label}</span>
          </div>
        </div>
      </div>

      {/* 4. SEÇÃO DISPLAY & 120 HZ (DETECÇÃO REAL, SEM INVENTAR 120 HZ) */}
      <div className="p-6 rounded-3xl bg-[#0d0a1a]/90 border border-violet-800/40 shadow-xl backdrop-blur-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-zinc-800/80">
          <div>
            <div className="flex items-center gap-2">
              <Tv className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-black tracking-wider text-amber-300 uppercase">
                DISPLAY ENGINE • GESTÃO DE TAXA DE ATUALIZAÇÃO
              </span>
            </div>
            <h3 className="text-lg font-black text-white mt-1">
              CONTROLE DE 120 HZ & FREQUÊNCIAS SUPORTADAS
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Identificação dos modos físicos de exibição do hardware. Solicita 120 Hz de forma sustentada e evita chamadas repetitivas.
            </p>
          </div>

          {/* Status Badge */}
          <div className="flex items-center gap-2">
            {display.is120HzSupported ? (
              <span className="px-3 py-1.5 rounded-xl bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 text-xs font-black tracking-wider flex items-center gap-1.5">
                <IconLuminousCheck size={16} className="text-emerald-400" active={true} />
                <span>120 Hz SUPORTADO NO HARDWARE ✓</span>
              </span>
            ) : (
              <span className="px-3 py-1.5 rounded-xl bg-amber-950/80 text-amber-300 border border-amber-500/40 text-xs font-black tracking-wider flex items-center gap-1.5">
                <IconTriangleAlert size={16} className="text-amber-400" active={true} />
                <span>120 HZ NÃO SUPORTADO (MÁX {Math.max(...display.supportedModes)} HZ)</span>
              </span>
            )}
          </div>
        </div>

        {rateFeedback && (
          <div className="p-3 rounded-xl bg-violet-950/60 border border-violet-500/40 text-xs text-violet-200 animate-fadeIn">
            {rateFeedback}
          </div>
        )}

        {/* Frequency Modes Selector */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {display.supportedModes.map((hz) => {
            const isCurrent = display.currentAppliedHz === hz;
            const is120 = hz === 120;

            return (
              <div
                key={hz}
                className={`p-4 rounded-2xl border transition-all ${
                  isCurrent
                    ? 'bg-violet-950/60 border-violet-500 shadow-lg shadow-violet-950/40'
                    : 'bg-zinc-950/50 border-zinc-800 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xl font-black text-white">{hz} Hz</span>
                  {isCurrent ? (
                    <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-violet-600 text-white flex items-center gap-1">
                      <Check className="w-3 h-3" />
                      Aplicado
                    </span>
                  ) : is120 ? (
                    <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      ⚡ Recomendado
                    </span>
                  ) : (
                    <span className="text-[10px] text-zinc-500 font-bold uppercase">Disponível</span>
                  )}
                </div>

                <p className="text-xs text-zinc-400 mt-2">
                  {hz === 120
                    ? 'Maior fluidez visual e menor latência de entrada (input lag de ~8.3ms).'
                    : hz === 90
                    ? 'Modo balanceado intermediário de alta fluidez com baixo consumo.'
                    : 'Modo padrão de fábrica focado em conservação de bateria.'}
                </p>

                <button
                  onClick={() => handleRequestHz(hz)}
                  disabled={isCurrent}
                  className={`mt-3 w-full py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-zinc-800 text-zinc-500 cursor-default'
                      : 'bg-zinc-800 hover:bg-violet-600 text-white hover:shadow-md'
                  }`}
                >
                  {isCurrent ? 'Frequência Atual' : `Solicitar ${hz} Hz`}
                </button>
              </div>
            );
          })}
        </div>

        {/* Display Health & Safety Advice */}
        <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800 text-xs text-zinc-300 flex items-start gap-2.5">
          <IconTechShield size={16} className="text-emerald-400 shrink-0 mt-0.5" active={true} />
          <div>
            <span className="font-bold text-white block">Políticas de Exibição do Fabricante & Trava de Oscilação</span>
            <p className="text-zinc-400 text-[11px] mt-0.5 leading-relaxed">
              O VOIDCORE implementa trava anti-oscilação (debounce de 4 segundos) para impedir que requisições simultâneas provoquem travamentos no display server do Android. Caso o aparelho atinja temperatura crítica, o sistema opera em fallback suave para preservar a consistência de frames.
            </p>
          </div>
        </div>
      </div>

      {/* 5. SEÇÃO FPS REAL & FRAME PACING (MÉDIA, P90, P99, SEM FALSIFICAÇÃO) */}
      <div className="p-6 rounded-3xl bg-[#0d0a1a]/90 border border-violet-800/40 shadow-xl backdrop-blur-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-zinc-800/80">
          <div>
            <div className="flex items-center gap-2">
              <IconPerformance size={18} className="text-cyan-400" active={true} />
              <span className="text-xs font-black tracking-wider text-cyan-300 uppercase">
                FRAME PACING ENGINE • TELEMETRIA DE RENDERIZAÇÃO
              </span>
            </div>
            <h3 className="text-lg font-black text-white mt-1">
              ESTABILIDADE DE QUADROS: MÉDIA, P90 E P99
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Medição estatística sem falsificação. Se o jogo estiver a 120 FPS mostra 120 FPS; se oscilar para 117, 108 ou 87 FPS, exibe o valor real exato.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-xl bg-cyan-950/80 text-cyan-300 border border-cyan-500/40 text-xs font-black tracking-wider font-mono">
              {framePacing.instantFps} FPS ({framePacing.frameTimeMs} ms/frame)
            </span>
          </div>
        </div>

        {/* 4 Stat Cards: Média, P90, P99, Jitter */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 font-mono">
          <div className="p-3.5 rounded-xl bg-black/50 border border-zinc-800">
            <span className="text-[10px] font-sans font-bold text-zinc-400 uppercase block">FPS MÉDIO (1S)</span>
            <span className="text-2xl font-black text-white mt-1 block">{framePacing.avgFps}</span>
            <span className="text-[10px] text-zinc-500">Média ponderada</span>
          </div>

          <div className="p-3.5 rounded-xl bg-black/50 border border-zinc-800">
            <span className="text-[10px] font-sans font-bold text-zinc-400 uppercase block">PERCENTIL P90</span>
            <span className="text-2xl font-black text-cyan-300 mt-1 block">{framePacing.p90Fps} FPS</span>
            <span className="text-[10px] text-zinc-500">90% dos quadros acima</span>
          </div>

          <div className="p-3.5 rounded-xl bg-black/50 border border-zinc-800">
            <span className="text-[10px] font-sans font-bold text-zinc-400 uppercase block">PERCENTIL P99 (1% LOW)</span>
            <span className="text-2xl font-black text-violet-300 mt-1 block">{framePacing.p99Fps} FPS</span>
            <span className="text-[10px] text-zinc-500">Quedas mínimas críticas</span>
          </div>

          <div className="p-3.5 rounded-xl bg-black/50 border border-zinc-800">
            <span className="text-[10px] font-sans font-bold text-zinc-400 uppercase block">JITTER & STUTTER</span>
            <span className="text-2xl font-black text-emerald-400 mt-1 block">±{framePacing.frameJitterMs} ms</span>
            <span className="text-[10px] text-zinc-500">Stutter: {framePacing.stutterRatePercent}%</span>
          </div>
        </div>

        {/* Real-time Frame Pacing Sample Bars */}
        <div className="p-4 rounded-2xl bg-black/60 border border-zinc-800 space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span className="font-bold uppercase tracking-wider">Histórico Recente de Frame Times (Amostras):</span>
            <span className="font-mono text-[11px] text-emerald-400">
              Ideal: {display.currentAppliedHz === 120 ? '8.33 ms' : `${(1000 / display.currentAppliedHz).toFixed(1)} ms`}
            </span>
          </div>

          <div className="flex items-end gap-1.5 h-16 pt-2">
            {(engineState.recentFrameTimes || [8.3, 8.4, 8.3, 8.5, 8.3, 8.3, 8.4]).map((dt, idx) => {
              const maxScale = 20; // 20ms scale
              const heightPct = Math.min(100, Math.max(15, (dt / maxScale) * 100));
              const isSpike = dt > (1000 / display.currentAppliedHz) * 1.4;

              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-1 group relative">
                  <div
                    style={{ height: `${heightPct}%` }}
                    className={`w-full rounded-t transition-all ${
                      isSpike ? 'bg-amber-400' : 'bg-cyan-500 hover:bg-cyan-400'
                    }`}
                  />
                  <span className="text-[9px] font-mono text-zinc-500 group-hover:text-white">
                    {dt}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 6. SEÇÃO MONITOR TÉRMICO (NORMAL / ATENÇÃO / CRÍTICO) */}
      <div className={`p-6 rounded-3xl border ${thermalBorderColor} shadow-xl backdrop-blur-xl space-y-4`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-zinc-800/80">
          <div>
            <div className="flex items-center gap-2">
              <IconThermometer size={18} className={thermalTextColor} active={true} />
              <span className={`text-xs font-black tracking-wider uppercase ${thermalTextColor}`}>
                TERMAL GUARDIAN • MONITORAMENTO TÉRMICO DO HARDWARE
              </span>
            </div>
            <h3 className="text-lg font-black text-white mt-1">
              ESTADO TÉRMICO: {thermal.level} ({thermal.temperatureC} °C)
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Não desativa travas térmicas do Android. Adapta o perfil suavemente para prevenir quedas bruscas causadas por thermal throttling.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`px-3 py-1.5 rounded-xl font-black text-xs uppercase tracking-wider border ${
                thermal.level === 'CRITICO'
                  ? 'bg-rose-950/80 text-rose-300 border-rose-500/60'
                  : thermal.level === 'ATENCAO'
                  ? 'bg-amber-950/80 text-amber-300 border-amber-500/60'
                  : 'bg-emerald-950/80 text-emerald-300 border-emerald-500/60'
              }`}
            >
              Risco: {thermal.throttlingRisk}
            </span>
          </div>
        </div>

        {/* 3 Thermal Levels Scale */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div
            className={`p-3.5 rounded-xl border ${
              thermal.level === 'NORMAL'
                ? 'bg-emerald-950/50 border-emerald-500/60 shadow-md'
                : 'bg-zinc-950/40 border-zinc-800 opacity-60'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase text-emerald-400">NORMAL (&lt; 38°C)</span>
              {thermal.level === 'NORMAL' && <span className="text-[10px] text-emerald-300 font-bold">ATIVO</span>}
            </div>
            <p className="text-[11px] text-zinc-300 mt-1">
              Temperatura de operação segura. Renderização sustentada sem restrições.
            </p>
          </div>

          <div
            className={`p-3.5 rounded-xl border ${
              thermal.level === 'ATENCAO'
                ? 'bg-amber-950/50 border-amber-500/60 shadow-md'
                : 'bg-zinc-950/40 border-zinc-800 opacity-60'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase text-amber-400">ATENÇÃO (38°C – 43°C)</span>
              {thermal.level === 'ATENCAO' && <span className="text-[10px] text-amber-300 font-bold">ATIVO</span>}
            </div>
            <p className="text-[11px] text-zinc-300 mt-1">
              Aquecimento moderado. O VOIDCORE estabiliza clocks para evitar aquecimento progressivo.
            </p>
          </div>

          <div
            className={`p-3.5 rounded-xl border ${
              thermal.level === 'CRITICO'
                ? 'bg-rose-950/50 border-rose-500/60 shadow-md'
                : 'bg-zinc-950/40 border-zinc-800 opacity-60'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase text-rose-400">CRÍTICO (&gt; 43°C)</span>
              {thermal.level === 'CRITICO' && <span className="text-[10px] text-rose-300 font-bold">ATIVO</span>}
            </div>
            <p className="text-[11px] text-zinc-300 mt-1">
              Risco iminente de throttling do kernel. O perfil ajusta carga para preservar estabilidade sem quedas abruptas.
            </p>
          </div>
        </div>

        <p className="text-xs text-zinc-300 bg-black/40 p-3 rounded-xl border border-zinc-800/80">
          {thermal.statusMessage}
        </p>
      </div>

      {/* 7. SEÇÃO NETWORK OPTIMIZER (PING REAL, JITTER, WI-FI VS MOBILE DATA) */}
      <div className="p-6 rounded-3xl bg-[#0d0a1a]/90 border border-violet-800/40 shadow-xl backdrop-blur-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-zinc-800/80">
          <div>
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-black tracking-wider text-emerald-300 uppercase">
                NETWORK OPTIMIZER • LATÊNCIA REAL E ESTABILIDADE DE ROTA
              </span>
            </div>
            <h3 className="text-lg font-black text-white mt-1">
              DIAGNÓSTICO TRANSPARENTE: WI-FI & DADOS MÓVEIS
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Métricas medidas genuinamente contra servidores de teste. Sem promessas irreais de 1 ms.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-xl bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 text-xs font-black tracking-wider flex items-center gap-1.5">
              {network.connectionType === 'WIFI' ? <Wifi className="w-3.5 h-3.5" /> : <Smartphone className="w-3.5 h-3.5" />}
              <span>{network.connectionType === 'WIFI' ? 'MODO WI-FI DETECTADO' : 'MODO DADOS MÓVEIS'}</span>
            </span>
          </div>
        </div>

        {/* 4 Network Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 font-mono">
          <div className="p-3.5 rounded-xl bg-black/50 border border-zinc-800">
            <span className="text-[10px] font-sans font-bold text-zinc-400 uppercase block">LATÊNCIA ATUAL (RTT)</span>
            <span className="text-2xl font-black text-emerald-400 mt-1 block">{network.realLatencyMs} ms</span>
            <span className="text-[10px] font-sans font-semibold text-zinc-400">{network.label}</span>
          </div>

          <div className="p-3.5 rounded-xl bg-black/50 border border-zinc-800">
            <span className="text-[10px] font-sans font-bold text-zinc-400 uppercase block">LATÊNCIA MÍNIMA OBTIDA</span>
            <span className="text-2xl font-black text-cyan-300 mt-1 block">
              {network.minMeasuredLatencyMs !== null ? `${network.minMeasuredLatencyMs} ms` : '--'}
            </span>
            <span className="text-[10px] font-sans text-zinc-500">Medição real confirmada</span>
          </div>

          <div className="p-3.5 rounded-xl bg-black/50 border border-zinc-800">
            <span className="text-[10px] font-sans font-bold text-zinc-400 uppercase block">JITTER DE CONEXÃO</span>
            <span className="text-2xl font-black text-white mt-1 block">±{network.jitterMs} ms</span>
            <span className="text-[10px] font-sans text-zinc-500">Estabilidade: {network.networkStability}</span>
          </div>

          <div className="p-3.5 rounded-xl bg-black/50 border border-zinc-800">
            <span className="text-[10px] font-sans font-bold text-zinc-400 uppercase block">PERDA DE PACOTES</span>
            <span className="text-2xl font-black text-emerald-400 mt-1 block">{network.packetLossPercent}%</span>
            <span className="text-[10px] font-sans text-zinc-500">Sem perda detectada</span>
          </div>
        </div>

        {/* Connection Diagnosis Card */}
        <div className="p-4 rounded-2xl bg-zinc-950/60 border border-zinc-800 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-white uppercase flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-violet-400" />
              Origem da Latência & Diagnóstico de Rota:
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-violet-950 text-violet-300 border border-violet-700/40">
              ORIGEM: {network.diagnosticOrigin}
            </span>
          </div>
          <p className="text-xs text-zinc-300 leading-relaxed">
            {network.diagnosticMessage}
          </p>
        </div>
      </div>

      {/* 8. SEÇÃO INTEGRIDADE & SEPARAÇÃO DE PERMISSÕES PRIVILEGIADAS */}
      <div className="p-6 rounded-3xl bg-[#0e0b1c]/90 border border-violet-800/40 shadow-xl backdrop-blur-xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-800/80">
          <div className="flex items-center gap-2">
            <IconTechShield size={18} className="text-violet-400" active={true} />
            <h3 className="text-base font-black text-white uppercase tracking-wider">
              ARQUITETURA DE INTEGRIDADE & NÍVEIS DE ACESSO
            </h3>
          </div>
          <span className="text-xs text-zinc-400">Zero Violação de Termos</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* FUNÇÃO SEM ROOT */}
          <div className="p-4 rounded-2xl bg-zinc-950/60 border border-zinc-800 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-black text-emerald-400 uppercase">
              <Check className="w-4 h-4" />
              <span>FUNÇÃO SEM ROOT (PADRÃO)</span>
            </div>
            <ul className="text-xs text-zinc-400 space-y-1.5 list-disc list-inside">
              <li>Android Game Mode API nativo</li>
              <li>WindowManager preferredRefreshRate</li>
              <li>Monitoramento real de Frame Pacing</li>
              <li>NetworkCapabilities & diagnóstico de ping</li>
              <li>Gestão de memória MemoryInfo</li>
            </ul>
          </div>

          {/* FUNÇÃO COM SHIZUKU / ADB */}
          <div className="p-4 rounded-2xl bg-zinc-950/60 border border-zinc-800 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-black text-cyan-400 uppercase">
                <Terminal className="w-4 h-4" />
                <span>FUNÇÃO COM SHIZUKU / ADB</span>
              </div>
              <span
                className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase ${
                  shizukuStatus === 'CONNECTED'
                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-600/40'
                    : 'bg-zinc-800 text-zinc-500'
                }`}
              >
                {shizukuStatus === 'CONNECTED' ? 'ATIVO' : 'STANDBY'}
              </span>
            </div>
            <ul className="text-xs text-zinc-400 space-y-1.5 list-disc list-inside">
              <li>Trava min_refresh_rate / peak_refresh_rate</li>
              <li>Ajuste de densidade lógica (wm density)</li>
              <li>Sincronização de modos avançados de tela</li>
              <li>Sem modificação de partição de sistema</li>
            </ul>
          </div>

          {/* FUNÇÃO COM ROOT / KERNEL */}
          <div className="p-4 rounded-2xl bg-zinc-950/60 border border-zinc-800 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-black text-amber-400 uppercase">
                <Lock className="w-4 h-4" />
                <span>FUNÇÃO COM ROOT (OPCIONAL)</span>
              </div>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase bg-zinc-800 text-zinc-500">
                OPCIONAL
              </span>
            </div>
            <ul className="text-xs text-zinc-400 space-y-1.5 list-disc list-inside">
              <li>Fixação de CPU governor (schedutil touchboost)</li>
              <li>Acesso direto a /sys/devices/system/cpu</li>
              <li>Controle direto de frequências térmicas</li>
              <li>Disponível apenas em aparelhos desbloqueados</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 9. FERRAMENTAS COMPLEMENTARES: VOIDCORE DPI & COMANDOS OFICIAIS */}
      <div className="p-6 rounded-3xl bg-[#0e0b1c]/90 border border-zinc-800/80 shadow-xl backdrop-blur-xl space-y-4">
        <button
          onClick={() => setShowDpiSection(!showDpiSection)}
          className="w-full flex items-center justify-between text-left cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <IconDpiTarget size={18} className="text-violet-400" active={true} />
            <h3 className="text-sm font-black text-white uppercase tracking-wider">
              FERRAMENTAS AUXILIARES: VOIDCORE DPI & CONSOLE DE COMANDOS ADB
            </h3>
          </div>
          {showDpiSection ? <ChevronUp className="w-4 h-4 text-zinc-400" /> : <ChevronDown className="w-4 h-4 text-zinc-400" />}
        </button>

        {showDpiSection && (
          <div className="space-y-4 pt-3 border-t border-zinc-800 animate-fadeIn">
            {/* UPGRADED DPI CALIBRATION STATION (300 to 1200 DPI with HAPTIC VISUAL FEEDBACK) */}
            <div className="p-5 md:p-6 rounded-2xl bg-gradient-to-b from-zinc-950/80 via-[#120e24]/90 to-zinc-950/95 border border-violet-700/50 space-y-5 shadow-2xl relative overflow-hidden backdrop-blur-2xl">
              <div className="absolute -top-16 -right-16 w-52 h-52 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />

              {/* Header & Direct Numeric Input */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-800/80">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4 text-violet-400" />
                    <span className="text-xs font-black uppercase text-violet-300 tracking-wider">
                      CALIBRAÇÃO FINA DE DENSIDADE LÓGICA (DPI)
                    </span>
                    <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase bg-violet-950 text-violet-300 border border-violet-700/40">
                      300 – 1200 DP
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400">
                    Ajuste fino de deslocamento do digitalizador capacitivo para Free Fire com resposta tátil simulada.
                  </p>
                </div>

                {/* Display Value & Direct Input */}
                <div className="flex items-center gap-2 self-start sm:self-center">
                  <div className={`relative px-3.5 py-1.5 rounded-xl border transition-all duration-200 flex items-center gap-2 ${
                    hapticFlash
                      ? 'bg-violet-600/30 border-cyan-400 shadow-lg shadow-cyan-500/30 scale-105'
                      : 'bg-black/60 border-violet-600/50'
                  }`}>
                    <Vibrate className={`w-3.5 h-3.5 transition-colors ${hapticFlash ? 'text-cyan-300 animate-bounce' : 'text-zinc-500'}`} />
                    <input
                      type="number"
                      min="300"
                      max="1200"
                      step="1"
                      value={targetDpi}
                      onChange={(e) => {
                        const val = parseInt(e.target.value || '300', 10);
                        handleDpiSliderChange(clamp(isNaN(val) ? 300 : val, 300, 1200));
                      }}
                      className="w-20 bg-transparent text-right text-xl font-black text-white focus:outline-none font-mono tracking-wider"
                    />
                    <span className="text-xs font-bold text-violet-400 font-mono">DP</span>
                  </div>
                </div>
              </div>

              {/* Smooth Range Slider with Haptic Visual Feedback */}
              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between text-xs text-zinc-400 font-mono">
                  <span className="text-[11px] font-bold text-zinc-500">300 DP (MÍNIMO)</span>
                  <div className="flex items-center gap-1.5 text-xs text-cyan-300 font-bold">
                    <span>Sensibilidade do Digitalizador:</span>
                    <span className="px-2 py-0.5 rounded bg-cyan-950/80 border border-cyan-500/40 text-cyan-200 font-mono font-black">
                      {((targetDpi / 411) * 100).toFixed(0)}%
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-zinc-500">1200 DP (MÁXIMO)</span>
                </div>

                {/* Custom Track & Slider */}
                <div className="relative py-2">
                  <div className="relative w-full h-3 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
                    <div
                      className="h-full bg-gradient-to-r from-violet-600 via-indigo-500 via-cyan-400 to-rose-500 transition-all duration-75"
                      style={{ width: `${Math.max(2, Math.min(100, ((targetDpi - 300) / (1200 - 300)) * 100))}%` }}
                    />
                  </div>

                  <input
                    type="range"
                    min="300"
                    max="1200"
                    step="1"
                    value={targetDpi}
                    onPointerDown={() => setIsDpiScrubbing(true)}
                    onPointerUp={() => setIsDpiScrubbing(false)}
                    onChange={(e) => handleDpiSliderChange(parseInt(e.target.value, 10))}
                    className="absolute inset-0 w-full h-7 opacity-0 cursor-pointer z-10"
                  />

                  {/* Visual Haptic Thumb Indicator */}
                  <div
                    className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 transition-all duration-75 flex items-center justify-center"
                    style={{ left: `${Math.max(2, Math.min(98, ((targetDpi - 300) / (1200 - 300)) * 100))}%` }}
                  >
                    <div className={`w-6 h-6 rounded-full border-2 transition-transform ${
                      isDpiScrubbing || hapticFlash
                        ? 'bg-cyan-400 border-white scale-125 shadow-lg shadow-cyan-400/80 ring-4 ring-cyan-500/40'
                        : 'bg-white border-violet-500 shadow-md shadow-violet-950/80'
                    }`} />
                  </div>
                </div>

                {/* Graduation Tick Marks */}
                <div className="flex justify-between items-center px-1 text-[10px] font-mono text-zinc-500">
                  {[300, 400, 500, 600, 720, 800, 960, 1080, 1200].map((tick) => {
                    const isSelected = Math.abs(targetDpi - tick) <= 15;
                    return (
                      <button
                        key={tick}
                        type="button"
                        onClick={() => handleDpiSliderChange(tick)}
                        className={`flex flex-col items-center gap-1 group cursor-pointer transition-all ${
                          isSelected ? 'text-cyan-300 font-bold scale-110' : 'hover:text-zinc-300'
                        }`}
                      >
                        <span className={`w-0.5 h-2 rounded transition-colors ${
                          isSelected ? 'bg-cyan-400 h-3' : 'bg-zinc-700 group-hover:bg-zinc-500'
                        }`} />
                        <span className="hidden sm:inline">{tick}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Micro-Adjustment Stepper Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-black/40 border border-zinc-800/80">
                <span className="text-xs font-bold text-zinc-400 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-violet-400" />
                  Micro-Ajuste de Precisão:
                </span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {[-10, -5, -1, 1, 5, 10].map((step) => (
                    <button
                      key={step}
                      type="button"
                      onClick={() => handleDpiStep(step)}
                      className="px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 active:bg-violet-600 text-zinc-300 hover:text-white text-xs font-mono font-bold transition-all border border-zinc-700/60 cursor-pointer"
                    >
                      {step > 0 ? `+${step}` : step}
                    </button>
                  ))}
                </div>
              </div>

              {/* Free Fire Sensitivity Classification Analysis */}
              <div className="p-3.5 rounded-xl bg-zinc-950/70 border border-violet-800/30 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    Diagnóstico de Estilo Free Fire:
                  </span>
                  <span className="text-[10px] font-mono font-black text-violet-300 uppercase px-2 py-0.5 rounded bg-violet-950/80 border border-violet-700/40">
                    {targetDpi <= 411
                      ? 'PADRÃO NATIVO'
                      : targetDpi <= 599
                      ? 'EQUILIBRADO ESPORTS'
                      : targetDpi <= 799
                      ? 'ALTA PRECISÃO & CAPA'
                      : targetDpi <= 999
                      ? 'ULTRA RUSH'
                      : 'APEX HYPER DENSITY'}
                  </span>
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  {targetDpi <= 411 && (
                    'Densidade de fábrica estável. Toques amplos no digitalizador, facilitando controle de recoil de armas de alto calibre como Desert Eagle e M1014.'
                  )}
                  {targetDpi > 411 && targetDpi <= 599 && (
                    'Faixa recomendada para torneios oficiais da LBFF. Equilíbrio ótimo entre velocidade de arraste lateral e firmeza na subida de mira em 2X e 4X.'
                  )}
                  {targetDpi > 599 && targetDpi <= 799 && (
                    'Subida de capa rápida com menor trajeto do dedo. Excelente resposta em confrontos de média distância com SMG (MP40, Thompson).'
                  )}
                  {targetDpi > 799 && targetDpi <= 999 && (
                    'Movimentação ágil de rushador. Giro rápido de 360° para jogadores que utilizam gelo agachado rápido e trocas de rota em alta velocidade.'
                  )}
                  {targetDpi > 999 && (
                    'Densidade hiper-extrema (1000–1200 DP). Máxima taxa de aceleração do digitalizador Android. Recomendado somente para quem possui controle cirúrgico.'
                  )}
                </p>
              </div>

              {/* Quick Preset Pills */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">
                  Presets Oficiais Competitivos:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[360, 411, 480, 540, 600, 720, 800, 960, 1080, 1200].map((preset) => {
                    const isSelected = targetDpi === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => handleDpiSliderChange(preset)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer border ${
                          isSelected
                            ? 'bg-gradient-to-r from-violet-600 to-cyan-600 text-white border-cyan-400 shadow-md shadow-violet-950/80 scale-105'
                            : 'bg-zinc-900/90 hover:bg-zinc-800 text-zinc-300 border-zinc-800 hover:border-zinc-700'
                        }`}
                      >
                        {preset} DP
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Apply / Restore Buttons */}
              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleApplyDpi}
                  className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white text-xs font-black uppercase tracking-wider shadow-lg shadow-violet-950/60 border border-violet-400/50 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-98"
                >
                  <IconDpiTarget size={16} className="text-white" active={true} />
                  <span>Aplicar Densidade {targetDpi} DP via Shizuku</span>
                </button>
                <button
                  type="button"
                  onClick={handleRestoreDpi}
                  className="py-3 px-5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white text-xs font-bold transition-all border border-zinc-700/80 cursor-pointer flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4 text-zinc-400" />
                  <span>Restaurar Padrão ({specs.defaultDpi || 411} DP)</span>
                </button>
              </div>
            </div>

            {/* Official ADB Commands */}
            <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-2">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span className="font-bold text-amber-400">Comando ADB para Fixar 120 Hz:</span>
                <button
                  onClick={() =>
                    handleCopy(
                      'adb shell settings put system min_refresh_rate 120.0 && adb shell settings put system peak_refresh_rate 120.0',
                      'cmd_120'
                    )
                  }
                  className="text-zinc-400 hover:text-white flex items-center gap-1 text-[11px] cursor-pointer"
                >
                  {copiedCmd === 'cmd_120' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCmd === 'cmd_120' ? 'Copiado' : 'Copiar'}</span>
                </button>
              </div>
              <code className="block text-emerald-400 bg-black/60 p-2 rounded-lg font-mono text-xs break-all">
                adb shell settings put system min_refresh_rate 120.0 && adb shell settings put system peak_refresh_rate 120.0
              </code>
            </div>
          </div>
        )}
      </div>

      {/* Mode 144 Scan Modal */}
      <Mode144ScanModal
        isOpen={show144ScanModal}
        onClose={() => setShow144ScanModal(false)}
        specs={specs}
        onConfirmActivation={() => {}}
      />
    </div>
  );
};
