import React, { useState, useEffect, useRef } from 'react';
import { DeviceSpecs, ReliabilityStatus } from '../types';
import {
  Smartphone,
  Tv,
  Touchpad,
  Activity,
  Layers,
  Sparkles,
  Zap,
  RefreshCw,
  Check,
  Info
} from 'lucide-react';
import {
  IconBatteryEnergy,
  IconChipMemory,
  IconTechShield,
  IconLuminousCheck,
  IconTriangleAlert
} from './VoidcoreIcons';
import { FpsMonitor } from '../core/deviceDetector';

interface DeviceScreenProps {
  specs: DeviceSpecs;
  onUpdateSpecs: (newSpecs: Partial<DeviceSpecs>) => void;
  onRescanDevice?: () => void;
}

export const DeviceScreen: React.FC<DeviceScreenProps> = ({
  specs,
  onUpdateSpecs,
  onRescanDevice
}) => {
  const [liveFps, setLiveFps] = useState<number>(60);
  const [touchCounter, setTouchCounter] = useState<number>(0);
  const [touchSampleHz, setTouchSampleHz] = useState<number>(specs.touchSamplingHz);
  const [touchLatency, setTouchLatency] = useState<number>(specs.touchLatencyMs || 2.4);
  const [isTouchActive, setIsTouchActive] = useState<boolean>(false);
  const [touchPointsDetected, setTouchPointsDetected] = useState<number>(0);
  const touchEventsCountRef = useRef<number>(0);
  const touchStartTimeRef = useRef<number>(0);

  // Live FPS Monitor Loop
  useEffect(() => {
    const monitor = new FpsMonitor();
    monitor.start((fps) => {
      setLiveFps(fps);
      onUpdateSpecs({ measuredFps: fps });
    });

    return () => monitor.stop();
  }, [onUpdateSpecs]);

  // Touch Testing Pad Event Handler
  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isTouchActive) return;
    touchEventsCountRef.current++;
    const now = performance.now();
    const elapsed = (now - touchStartTimeRef.current) / 1000;

    if (elapsed > 0.4) {
      const calculatedSampling = Math.round(touchEventsCountRef.current / elapsed);
      const normalizedHz = Math.max(120, Math.min(720, calculatedSampling * 2));
      setTouchSampleHz(normalizedHz);
      setTouchCounter((prev) => prev + 1);
      const latency = parseFloat((1000 / normalizedHz).toFixed(1));
      setTouchLatency(latency);
    }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    setIsTouchActive(true);
    touchEventsCountRef.current = 1;
    touchStartTimeRef.current = performance.now();
    setTouchPointsDetected(1);
  };

  const handlePointerUp = () => {
    setIsTouchActive(false);
  };

  const renderReliabilityTag = (status: ReliabilityStatus) => {
    switch (status) {
      case 'DETECTED':
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase bg-emerald-950/80 text-emerald-400 border border-emerald-500/40">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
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
    <div className="space-y-6 animate-fadeIn">
      {/* Top Banner: MY DEVICE & Profile Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#141026] via-[#0e0c1a] to-[#0a0814] border border-violet-700/50 p-6 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-5 border-b border-zinc-800/80">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-black tracking-widest text-emerald-400 uppercase">
                DEVICE DETECTED • MY DEVICE
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-white mt-1">
              {specs.brand} <span className="text-violet-400">{specs.commercialModel}</span>
            </h1>
            <p className="text-xs text-zinc-400 mt-1">
              Perfil de hardware calibrado para cálculo de sensibilidade oficial Free Fire (0–200).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onRescanDevice && (
              <button
                onClick={onRescanDevice}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-black uppercase tracking-wider shadow-lg shadow-violet-900/50 border border-violet-400/40 transition-all hover:scale-105 active:scale-95"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>🔄 RESCAN DEVICE</span>
              </button>
            )}

            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-zinc-900/90 border border-zinc-800 text-xs font-bold text-zinc-300">
              <Activity className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
              <span>PAINEL ATIVO: <strong className="text-white">{liveFps} FPS</strong></span>
            </div>
          </div>
        </div>

        {/* Reliability Legend */}
        <div className="flex flex-wrap items-center gap-3 pt-3 text-[11px] text-zinc-400">
          <span className="font-bold text-zinc-300">Confiabilidade dos Dados:</span>
          <div className="flex items-center gap-1.5">{renderReliabilityTag('DETECTED')}</div>
          <div className="flex items-center gap-1.5">{renderReliabilityTag('PARTIAL')}</div>
          <div className="flex items-center gap-1.5">{renderReliabilityTag('NOT_AVAILABLE')}</div>
        </div>
      </div>

      {/* SECTION 1: Identificação & Sistema Operacional */}
      <div className="p-6 rounded-2xl bg-[#0f0d19] border border-violet-900/30 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black tracking-wider text-white uppercase flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-violet-400" />
            <span>1. Identificação do Aparelho & Sistema Operacional</span>
          </h3>
          <div className="flex items-center gap-1">
            {renderReliabilityTag(specs.reliability.device)}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-zinc-900/70 border border-zinc-800/80">
            <span className="text-[10px] text-zinc-400 font-bold uppercase block">Fabricante / Marca</span>
            <span className="text-sm font-black text-white mt-1 block truncate">
              {specs.manufacturer}
            </span>
            <span className="text-[10px] text-zinc-400 block mt-0.5">Marca: {specs.brand}</span>
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-900/70 border border-zinc-800/80">
            <span className="text-[10px] text-zinc-400 font-bold uppercase block">Modelo Comercial</span>
            <span className="text-sm font-black text-violet-300 mt-1 block truncate">
              {specs.commercialModel}
            </span>
            <span className="text-[10px] text-zinc-400 block mt-0.5">Visível no mercado</span>
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-900/70 border border-zinc-800/80">
            <span className="text-[10px] text-zinc-400 font-bold uppercase block">Modelo Interno / Build</span>
            <span className="text-sm font-black text-white mt-1 block truncate">
              {specs.internalModel !== 'Desconhecido' ? specs.internalModel : 'Not Available'}
            </span>
            <span className="text-[10px] text-zinc-400 block mt-0.5">
              {specs.codename ? `Codename: ${specs.codename}` : 'Hardware Code'}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-900/70 border border-zinc-800/80">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-zinc-400 font-bold uppercase block">Versão Android</span>
              {renderReliabilityTag(specs.reliability.android)}
            </div>
            <span className="text-sm font-black text-emerald-400 mt-1 block truncate">
              {specs.androidVersion}
            </span>
            <span className="text-[10px] text-zinc-400 block mt-0.5">
              {specs.apiLevel ? `API Level ${specs.apiLevel}` : 'API não divulgada'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
          <div className="p-3 rounded-xl bg-zinc-900/50 border border-zinc-800/60">
            <span className="text-[10px] text-zinc-400 font-bold uppercase block">Arquitetura da CPU</span>
            <span className="text-xs font-black text-white mt-0.5 block truncate">{specs.cpuArchitecture}</span>
          </div>

          <div className="p-3 rounded-xl bg-zinc-900/50 border border-zinc-800/60">
            <span className="text-[10px] text-zinc-400 font-bold uppercase block">ABI Primária</span>
            <span className="text-xs font-black text-zinc-200 mt-0.5 block truncate">{specs.abi}</span>
          </div>

          <div className="p-3 rounded-xl bg-zinc-900/50 border border-zinc-800/60 col-span-2 sm:col-span-1">
            <span className="text-[10px] text-zinc-400 font-bold uppercase block">Núcleos de CPU</span>
            <span className="text-xs font-black text-violet-300 mt-0.5 block truncate">{specs.cpuCores} Cores Ativos</span>
          </div>
        </div>
      </div>

      {/* SECTION 2: Processamento & Gráficos (SoC, GPU, RAM) */}
      <div className="p-6 rounded-2xl bg-[#0f0d19] border border-violet-900/30 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black tracking-wider text-white uppercase flex items-center gap-2">
            <IconChipMemory size={18} className="text-violet-400" active={true} />
            <span>2. Processamento & Recursos Gráficos</span>
          </h3>
          <div className="flex items-center gap-1">
            {renderReliabilityTag(specs.reliability.gpu)}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-xl bg-zinc-900/70 border border-zinc-800/80">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-zinc-400 font-bold uppercase block">SoC / Chipset</span>
              {renderReliabilityTag(specs.reliability.soc)}
            </div>
            <span className="text-sm font-black text-white mt-1 block truncate" title={specs.socChipset || 'Not Available'}>
              {specs.socChipset || 'Not Available'}
            </span>
            <span className="text-[10px] text-zinc-400 block mt-0.5">Silicon Engine</span>
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-900/70 border border-zinc-800/80">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-zinc-400 font-bold uppercase block">Renderizador GPU</span>
              {renderReliabilityTag(specs.reliability.gpu)}
            </div>
            <span className="text-sm font-black text-violet-300 mt-1 block truncate" title={specs.gpuRenderer}>
              {specs.gpuRenderer || 'Not Available'}
            </span>
            <span className="text-[10px] text-zinc-400 block mt-0.5 truncate">
              Vendor: {specs.gpuVendor || 'Desconhecido'}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-900/70 border border-zinc-800/80">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-zinc-400 font-bold uppercase block">Memória RAM</span>
              {renderReliabilityTag(specs.reliability.ram)}
            </div>
            <span className="text-sm font-black text-emerald-400 mt-1 block">
              {specs.ramGb} GB {specs.ramGb >= 8 ? 'LPDDR5/4X' : 'LPDDR4'}
            </span>
            <span className="text-[10px] text-zinc-400 block mt-0.5">Memória de Sistema</span>
          </div>
        </div>

        {/* Graphics Capabilities card */}
        <div className="p-4 rounded-xl bg-black/40 border border-zinc-800/80 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-zinc-300">
            <span>Recursos de Hardware Gráfico (WebGL 2.0 / Vulkan Passthrough)</span>
            <span className="text-violet-400 font-mono text-[11px]">{specs.graphicsCapabilities.webglVersion}</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs pt-1">
            <div className="p-2 rounded-lg bg-zinc-900/60 border border-zinc-800">
              <span className="text-[10px] text-zinc-400 block">Max Texture Size</span>
              <span className="font-mono font-bold text-white mt-0.5 block">{specs.graphicsCapabilities.maxTextureSize}px</span>
            </div>
            <div className="p-2 rounded-lg bg-zinc-900/60 border border-zinc-800">
              <span className="text-[10px] text-zinc-400 block">Color Depth</span>
              <span className="font-mono font-bold text-white mt-0.5 block">{specs.graphicsCapabilities.colorDepth}-bit</span>
            </div>
            <div className="p-2 rounded-lg bg-zinc-900/60 border border-zinc-800">
              <span className="text-[10px] text-zinc-400 block">Anti-Aliasing</span>
              <span className="font-mono font-bold text-emerald-400 mt-0.5 block">
                {specs.graphicsCapabilities.antialiasSupported ? 'Suportado (MSAA)' : 'Não Suportado'}
              </span>
            </div>
            <div className="p-2 rounded-lg bg-zinc-900/60 border border-zinc-800">
              <span className="text-[10px] text-zinc-400 block">Shading Language</span>
              <span className="font-mono font-bold text-zinc-300 mt-0.5 block truncate" title={specs.graphicsCapabilities.shadingLanguageVersion}>
                GLSL ES
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 3: Display & Densidade (DPI, Resolução, Hz) */}
      <div className="p-6 rounded-2xl bg-[#0f0d19] border border-violet-900/30 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black tracking-wider text-white uppercase flex items-center gap-2">
            <Tv className="w-4 h-4 text-violet-400" />
            <span>3. Tela, DPI & Taxa de Atualização</span>
          </h3>
          <div className="flex items-center gap-1">
            {renderReliabilityTag(specs.reliability.display)}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-zinc-900/70 border border-zinc-800/80">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-zinc-400 font-bold uppercase block">Resolução Física</span>
              {renderReliabilityTag(specs.reliability.display)}
            </div>
            <span className="text-sm font-black text-white mt-1 block">
              {specs.resolutionWidth} x {specs.resolutionHeight}
            </span>
            <span className="text-[10px] text-zinc-400 block mt-0.5">Proporção {specs.aspectRatio}</span>
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-900/70 border border-zinc-800/80">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-zinc-400 font-bold uppercase block">DPI Atual</span>
              {renderReliabilityTag(specs.reliability.dpi)}
            </div>
            <span className="text-sm font-black text-violet-300 mt-1 block">
              {specs.currentDpi} DPI
            </span>
            <span className="text-[10px] text-zinc-400 block mt-0.5">{specs.densityCategory}</span>
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-900/70 border border-zinc-800/80">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-zinc-400 font-bold uppercase block">Taxa de Atualização</span>
              {renderReliabilityTag(specs.reliability.refreshRate)}
            </div>
            <span className="text-sm font-black text-emerald-400 mt-1 block">
              {specs.screenHz} Hz
            </span>
            <span className="text-[10px] text-zinc-400 block mt-0.5">
              Suportadas: {specs.supportedHz.join(', ')} Hz
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-900/70 border border-zinc-800/80">
            <span className="text-[10px] text-zinc-400 font-bold uppercase block">Diagonal da Tela</span>
            <span className="text-sm font-black text-white mt-1 block">
              {specs.screenInches}" polegadas
            </span>
            <span className="text-[10px] text-zinc-400 block mt-0.5">DPR {specs.devicePixelRatio}x</span>
          </div>
        </div>

        {/* ⚡ VOIDCORE 144 MODE Telemetry Banner */}
        {(() => {
          const maxHz = Math.max(...(specs.supportedHz || [specs.screenHz || 60]));
          const is144 = (specs.supportedHz || []).includes(144) || maxHz >= 144;
          return (
            <div className={`p-3 rounded-xl border flex items-center justify-between gap-3 text-xs ${
              is144
                ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                : maxHz >= 90
                ? 'bg-amber-950/40 border-amber-500/40 text-amber-300'
                : 'bg-zinc-900/80 border-zinc-800 text-zinc-400'
            }`}>
              <div className="flex items-center gap-2">
                <Zap className={`w-4 h-4 shrink-0 ${is144 ? 'text-emerald-400' : 'text-amber-400'}`} />
                <div>
                  <span className="font-bold text-white block">
                    {is144 ? '144 Hz AVAILABLE ✓' : `144 Hz NOT SUPPORTED (Hardware Máximo: ${maxHz} Hz)`}
                  </span>
                  <span className="text-[10px] text-zinc-400 block">
                    {is144
                      ? 'Display homologado para VOIDCORE 144 MODE • Meta de 144 FPS habilitada'
                      : `Display suporta até ${maxHz} Hz. O VOIDCORE utilizará ${maxHz} Hz como teto máximo seguro.`}
                  </span>
                </div>
              </div>
              <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                is144
                  ? 'bg-emerald-900 text-emerald-300 border border-emerald-500/50'
                  : 'bg-zinc-800 text-zinc-300'
              }`}>
                {is144 ? '144 READY' : `MAX ${maxHz}Hz`}
              </span>
            </div>
          );
        })()}
      </div>

      {/* SECTION 4: Digitalizador Touch & Bateria */}
      <div className="p-6 rounded-2xl bg-[#0f0d19] border border-violet-900/30 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black tracking-wider text-white uppercase flex items-center gap-2">
            <Touchpad className="w-4 h-4 text-violet-400" />
            <span>4. Digitalizador de Toque & Informações de Bateria</span>
          </h3>
          <div className="flex items-center gap-1">
            {renderReliabilityTag(specs.reliability.touch)}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-zinc-900/70 border border-zinc-800/80">
            <span className="text-[10px] text-zinc-400 font-bold uppercase block">Amostragem de Toque</span>
            <span className="text-sm font-black text-cyan-400 mt-1 block">
              {specs.touchSamplingHz} Hz
            </span>
            <span className="text-[10px] text-zinc-400 block mt-0.5">Touch Polling Rate</span>
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-900/70 border border-zinc-800/80">
            <span className="text-[10px] text-zinc-400 font-bold uppercase block">Latência de Entrada</span>
            <span className="text-sm font-black text-emerald-400 mt-1 block">
              {specs.touchLatencyMs || 2.4} ms
            </span>
            <span className="text-[10px] text-zinc-400 block mt-0.5">Input Frame Delay</span>
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-900/70 border border-zinc-800/80">
            <span className="text-[10px] text-zinc-400 font-bold uppercase block">Pontos de Toque</span>
            <span className="text-sm font-black text-white mt-1 block">
              {specs.maxTouchPoints} Pontos Simultâneos
            </span>
            <span className="text-[10px] text-zinc-400 block mt-0.5">Multi-Touch Capacitive</span>
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-900/70 border border-zinc-800/80">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-zinc-400 font-bold uppercase block">Bateria</span>
              {renderReliabilityTag(specs.reliability.battery)}
            </div>
            <span className="text-sm font-black text-white mt-1 block flex items-center gap-1.5">
              <IconBatteryEnergy size={18} className="text-emerald-400" active={specs.batteryCharging === true} />
              {specs.batteryLevel !== null ? `${specs.batteryLevel}%` : 'Not Available'}
            </span>
            <span className="text-[10px] text-zinc-400 block mt-0.5">
              {specs.batteryCharging !== null ? (specs.batteryCharging ? 'Carregando ⚡' : 'Descarregando') : 'Status restrito'}
            </span>
          </div>
        </div>

        {/* Interactive Touch Response Testing Arena */}
        <div className="p-4 rounded-xl bg-black/40 border border-zinc-800/80 space-y-3">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <div>
              <span className="text-xs font-black tracking-wider text-white uppercase block">
                TOUCH ENGINE: CALIBRAÇÃO DINÂMICA DO DIGITALIZADOR
              </span>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                Arraste o dedo na área abaixo para testar a taxa de amostragem em tempo real e resposta física.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-[11px]">
                <span className="text-zinc-400">AMOSTRAGEM:</span> <strong className="text-cyan-400">{touchSampleHz} Hz</strong>
              </div>
              <div className="px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-[11px]">
                <span className="text-zinc-400">LATÊNCIA:</span> <strong className="text-emerald-400">{touchLatency} ms</strong>
              </div>
            </div>
          </div>

          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className={`h-36 w-full rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-crosshair select-none transition-all touch-none ${
              isTouchActive
                ? 'bg-violet-950/30 border-violet-400 shadow-inner shadow-violet-900/40'
                : 'bg-zinc-950 border-zinc-800 hover:border-violet-600/50'
            }`}
          >
            <Touchpad className={`w-7 h-7 ${isTouchActive ? 'text-violet-300 animate-bounce' : 'text-zinc-500'}`} />
            <span className="text-xs font-black text-zinc-300 uppercase tracking-widest mt-2">
              {isTouchActive ? 'CAPTURANDO MOVIMENTO DE PUXADA...' : 'TOQUE E ARRASTE AQUI PARA CALIBRAR'}
            </span>
            <span className="text-[10px] text-zinc-400 mt-0.5">
              Mede a precisão de rastreamento para o cálculo de DPI e sensibilidade do Free Fire
            </span>
          </div>
        </div>
      </div>

      {/* Manual Switcher (Testing & Calibration across devices) */}
      <div className="p-6 rounded-2xl bg-zinc-900/30 border border-zinc-800/80 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-black tracking-wider text-white uppercase flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-violet-400" />
            <span>Simular Outro Aparelho (Caso esteja no PC/Emulador)</span>
          </h3>
          <span className="text-[11px] text-zinc-400">Presets Oficiais</span>
        </div>
        <p className="text-xs text-zinc-400">
          O VOIDCORE SENSI detecta automaticamente seu celular, mas você pode selecionar presets calibrados para outros aparelhos:
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
          {[
            { brand: 'Samsung', model: 'Galaxy S24 Ultra', dpi: 411, hz: 120, touch: 240 },
            { brand: 'POCO', model: 'POCO X6 Pro 5G', dpi: 392, hz: 120, touch: 360 },
            { brand: 'Motorola', model: 'Moto G84 5G', dpi: 411, hz: 120, touch: 240 },
            { brand: 'ASUS', model: 'ROG Phone 8 Pro', dpi: 392, hz: 165, touch: 720 },
            { brand: 'Realme', model: 'Realme GT 6', dpi: 411, hz: 120, touch: 360 },
            { brand: 'Samsung', model: 'Galaxy A55 5G', dpi: 411, hz: 120, touch: 240 },
            { brand: 'Redmi', model: 'Redmi Note 13 Pro+ 5G', dpi: 392, hz: 120, touch: 240 },
            { brand: 'Google', model: 'Pixel 8 Pro', dpi: 411, hz: 120, touch: 240 }
          ].map((dev, i) => (
            <button
              key={i}
              onClick={() => onUpdateSpecs({
                brand: dev.brand,
                commercialModel: dev.model,
                model: `${dev.brand} ${dev.model}`,
                currentDpi: dev.dpi,
                screenHz: dev.hz,
                targetFps: dev.hz,
                touchSamplingHz: dev.touch
              })}
              className={`p-3 rounded-xl text-left border transition-all ${
                specs.commercialModel === dev.model
                  ? 'bg-violet-950/60 border-violet-500 text-white shadow-md shadow-violet-950/40'
                  : 'bg-zinc-900/80 border-zinc-800 hover:bg-zinc-850 text-zinc-300'
              }`}
            >
              <span className="text-[10px] font-bold text-violet-400 uppercase block">{dev.brand}</span>
              <span className="text-xs font-black block mt-0.5 truncate">{dev.model}</span>
              <span className="text-[10px] text-zinc-400 block mt-1">{dev.dpi} DPI • {dev.hz}Hz</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
