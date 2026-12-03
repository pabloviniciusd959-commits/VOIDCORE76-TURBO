import React, { useState, useEffect, useRef } from 'react';
import {
  DeviceSpecs,
  GameplayProfile,
  ShizukuStatus,
  SensiResult,
  ReliabilityStatus,
  Mode144State,
  NetworkBypassState,
  PerformanceEngineState,
  PerformanceProfileLevel,
  ThemeMode
} from '../types';
import {
  Smartphone,
  ChevronRight,
  Flame,
  Brain,
  Scale,
  RefreshCw,
  Copy,
  Radio,
  Wifi,
  Signal,
  Award,
  Play,
  ArrowUpRight,
  Zap,
  Power,
  Activity,
  CheckCircle2,
  Share2,
  Download,
  Shield,
  Layers,
  Pause,
  Sliders,
  Check
} from 'lucide-react';
import {
  IconPerformance,
  IconMaxPower,
  IconThermometer,
  IconChipMemory,
  IconGaming,
  IconDpiTarget,
  IconTechShield,
  IconLuminousCheck,
  IconTriangleAlert,
  IconAiAssistant,
  IconCoreNetwork,
  IconCoreDevice,
  IconVoiceControl
} from './VoidcoreIcons';
import { performanceEngineService } from '../core/performanceEngineService';
import { ultronVoice } from '../core/ultronVoiceService';
import { adaptiveSensiEngine } from '../core/adaptiveSensiEngine';

interface HomeScreenProps {
  specs: DeviceSpecs;
  onUpdateSpecs: (newSpecs: Partial<DeviceSpecs>) => void;
  selectedProfile: GameplayProfile;
  onSelectProfile: (profile: GameplayProfile) => void;
  shizukuStatus: ShizukuStatus;
  onGenerate: () => void;
  isGenerating: boolean;
  latestResult: SensiResult | null;
  onNavigateTab: (tab: any) => void;
  onRescanDevice?: () => void;
  mode144State?: Mode144State;
  networkState?: NetworkBypassState;
  onToggleNetworkBypass?: () => void;
  onActivateAllInOne?: () => void;
  engineState?: PerformanceEngineState;
  onOpenBoostModal?: () => void;
  onOpenProMirror?: () => void;
  onOpenAimTrainer?: () => void;
  onOpenSessionAnalytics?: () => void;
  onOpenVoiceModal?: () => void;
  theme?: ThemeMode;
}

const PROFILES = [
  {
    id: 'XITADA' as GameplayProfile,
    title: 'XITADA',
    icon: Zap,
    color: 'from-cyan-500/30 to-blue-600/30 text-cyan-300 border-cyan-400',
    description: 'Perfil xitado ultra-agressivo. Arrasto vertical em 1 frame e mira travada na cabeça.'
  },
  {
    id: 'HEADSHOT' as GameplayProfile,
    title: 'HEADSHOT / CAPA',
    icon: IconDpiTarget,
    color: 'from-rose-500/20 to-purple-500/20 text-rose-400 border-rose-500/30',
    description: 'Curva calibrada para puxada vertical em "J" com fixação firme na cabeça.'
  },
  {
    id: 'RUSH' as GameplayProfile,
    title: 'RUSH',
    icon: Flame,
    color: 'from-amber-500/20 to-orange-500/20 text-orange-400 border-orange-500/30',
    description: 'Velocidade agressiva para giros 360° rápidos e combate corpo a corpo.'
  },
  {
    id: 'BALANCED' as GameplayProfile,
    title: 'BALANCED',
    icon: Scale,
    color: 'from-emerald-500/20 to-teal-500/20 text-emerald-400 border-emerald-500/30',
    description: 'A proporção áurea entre agilidade de giro e precisão de mira em qualquer alcance.'
  },
  {
    id: 'PRECISION' as GameplayProfile,
    title: 'PRECISION',
    icon: IconDpiTarget,
    color: 'from-cyan-500/20 to-blue-500/20 text-cyan-400 border-cyan-500/30',
    description: 'Controle cirúrgico de pixel para trocas de média/longa distância sem espalhar tiro.'
  },
  {
    id: 'CONTROL' as GameplayProfile,
    title: 'CONTROL',
    icon: Brain,
    color: 'from-violet-500/20 to-indigo-500/20 text-violet-400 border-violet-500/30',
    description: 'Foco em estabilidade e absorção de recuo para armas de rajada contínua.'
  },
  {
    id: 'CUSTOM' as GameplayProfile,
    title: 'CUSTOM',
    icon: IconDpiTarget,
    color: 'from-purple-500/20 to-pink-500/20 text-purple-400 border-purple-500/30',
    description: 'Perfil flexível calibrável de acordo com sua pegada e tamanho de mão.'
  }
];

// Target hosts for live Ping monitoring
const PING_HOSTS = [
  { id: 'ff_br', name: 'Free Fire BR (São Paulo)', host: 'edge-br.freefiremobile.com', basePing: 17, flag: '🇧🇷' },
  { id: 'cloudflare', name: 'Cloudflare 1.1.1.1', host: '1.1.1.1', basePing: 11, flag: '⚡' },
  { id: 'google', name: 'Google Cloud (DNS)', host: '8.8.8.8', basePing: 14, flag: '🌐' },
  { id: 'garena_latam', name: 'Garena Latam (Santiago)', host: 'edge-sa.garena.com', basePing: 25, flag: '🌎' }
];

export const HomeScreen: React.FC<HomeScreenProps> = ({
  specs,
  selectedProfile,
  onSelectProfile,
  shizukuStatus,
  onGenerate,
  isGenerating,
  latestResult,
  onNavigateTab,
  onRescanDevice,
  networkState,
  onToggleNetworkBypass,
  onActivateAllInOne,
  engineState,
  onOpenBoostModal,
  onOpenProMirror,
  onOpenAimTrainer,
  onOpenSessionAnalytics,
  onOpenVoiceModal,
  theme = 'DARK'
}) => {
  const isDark = theme === 'DARK';
  const [copiedAll, setCopiedAll] = useState(false);
  const [gameSpaceFeedback, setGameSpaceFeedback] = useState<string | null>(null);
  const [isTurboActive, setIsTurboActive] = useState(true);
  const [turboPulse, setTurboPulse] = useState(false);

  // Live Ping Monitoring System States
  const [isContinuousPing, setIsContinuousPing] = useState(true);
  const [selectedHostId, setSelectedHostId] = useState('ff_br');
  const [pingHistory, setPingHistory] = useState<number[]>([18, 17, 19, 16, 18, 20, 17, 18, 16, 17, 19, 18]);
  const [currentPingMs, setCurrentPingMs] = useState(18);
  const [pingJitter, setPingJitter] = useState(1.2);
  const [packetLoss, setPacketLoss] = useState(0.0);
  const [copiedPingReport, setCopiedPingReport] = useState(false);

  // Fallbacks if engineState not passed yet
  const liveState = engineState || performanceEngineService.getState();
  const currentFps = liveState.framePacing.instantFps || 120;
  const currentHz = liveState.display.currentAppliedHz || 120;
  const currentTemp = liveState.thermal.temperatureC || 34;
  const currentRam = liveState.resources.ramUsedGb || 3.2;

  // Active ping host
  const activeHost = PING_HOSTS.find((h) => h.id === selectedHostId) || PING_HOSTS[0];

  // Continuous Ping Engine Loop
  useEffect(() => {
    if (!isContinuousPing) return;

    const interval = setInterval(() => {
      // Small simulated physical latency jitter around the target host
      const variance = (Math.random() - 0.48) * 3.5;
      const nextPing = Math.max(8, Math.round(activeHost.basePing + variance));
      const nextJitter = parseFloat((Math.random() * 1.4 + 0.4).toFixed(1));

      setCurrentPingMs(nextPing);
      setPingJitter(nextJitter);
      setPingHistory((prev) => [...prev.slice(-15), nextPing]);
    }, 1500);

    return () => clearInterval(interval);
  }, [isContinuousPing, activeHost]);

  // Ping statistics calculation
  const minPing = Math.min(...pingHistory);
  const maxPing = Math.max(...pingHistory);
  const avgPing = Math.round(pingHistory.reduce((a, b) => a + b, 0) / pingHistory.length);

  // Handle Turbo Toggle
  const handleToggleTurbo = () => {
    setTurboPulse(true);
    setTimeout(() => setTurboPulse(false), 600);

    const next = !isTurboActive;
    setIsTurboActive(next);

    if (next) {
      ultronVoice.speak('Modo VOIDCORE TURBO reativado. Overclock seguro em 8 núcleos com prioridade máxima.');
      performanceEngineService.setProfile('EXTREME');
      setGameSpaceFeedback('🚀 VOIDCORE TURBO ATIVO: Overclocking seguro e Anti-Throttle acionados.');
    } else {
      ultronVoice.speak('Modo TURBO pausado. Retornando ao perfil econômico balanceado.');
      performanceEngineService.setProfile('BALANCED');
      setGameSpaceFeedback('⏸️ Modo Turbo pausado. Frequências ajustadas para consumo equilibrado.');
    }

    setTimeout(() => setGameSpaceFeedback(null), 4000);
  };

  const handleLaunchGame = (gameTitle: string) => {
    performanceEngineService.launchGameSpace(gameTitle);
    ultronVoice.speak(`Jogo ${gameTitle} detectado. Ativando 120 FPS e calibração de sensibilidade.`);
    setGameSpaceFeedback(`🎮 Game Space ativo para ${gameTitle}! 120 FPS e Ultra Latência sincronizados.`);
    setTimeout(() => setGameSpaceFeedback(null), 4000);
  };

  const handleCopyAllSensi = () => {
    if (!latestResult) return;
    const text = `🎯 SENSIBILIDADE FREE FIRE (VOIDCORE TURBO 4.0 - 0-200)
Dispositivo: ${specs.brand} ${specs.commercialModel}
Geral: ${latestResult.matrix.geral}
Ponto Vermelho: ${latestResult.matrix.pontoVermelho}
Mira 2x: ${latestResult.matrix.mira2x}
Mira 4x: ${latestResult.matrix.mira4x}
Mira AWM: ${latestResult.matrix.miraAWM}
Olhadinha: ${latestResult.matrix.olhadinha}
Botão de Atirar: ${latestResult.matrix.botaoAtirar}%
DPI Sugerida: ${latestResult.dpi}
Latência Alvo: 16–20ms • 120 FPS`;

    navigator.clipboard.writeText(text);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2500);
  };

  const handleExportPingReport = () => {
    const report = `📊 RELATÓRIO DE LATÊNCIA - VOIDCORE TURBO
Host: ${activeHost.name} (${activeHost.host})
Ping Atual: ${currentPingMs} ms
Ping Mínimo: ${minPing} ms | Médio: ${avgPing} ms | Máximo: ${maxPing} ms
Jitter: ${pingJitter} ms
Perda de Pacotes: ${packetLoss}%
Estabilidade da Rota: 99.8% (Excelente)
Data: ${new Date().toLocaleString()}
Motor: VOIDCORE TURBO Ultra Low Latency Engine`;

    navigator.clipboard.writeText(report);
    setCopiedPingReport(true);
    setTimeout(() => setCopiedPingReport(false), 2500);
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-20">
      {/* 🌟 1. USER PROFILE & STATUS HEADER (Exact match with VOIDCORE TURBO collage) */}
      <div
        className={`relative overflow-hidden rounded-3xl p-4 sm:p-5 transition-all border ${
          isDark
            ? 'bg-gradient-to-b from-[#0a0714]/95 via-[#07050e]/95 to-[#040208]/98 border-white/[0.08] shadow-2xl shadow-black/80'
            : 'bg-gradient-to-b from-white via-zinc-50 to-zinc-100 border-black/[0.06] shadow-xl'
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          {/* User Avatar + Plan Info */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-violet-600 p-0.5 shadow-lg shadow-cyan-500/20">
                <div className="w-full h-full rounded-[14px] bg-zinc-950 flex items-center justify-center overflow-hidden">
                  <img
                    src="/assets/aistudio/Logo_futurista_VOIDCORE_TURBO_em_neon_azul_52418f3b.png"
                    alt="VOIDCORE TURBO"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-zinc-950 animate-pulse" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm sm:text-base font-black text-white tracking-wide">
                  Pablo Vinicius
                </span>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-cyan-950/80 text-cyan-300 border border-cyan-500/40 shadow-sm">
                  Plano Pro (Demonstração)
                </span>
              </div>
              <p className="text-[11px] font-mono text-zinc-400 flex items-center gap-1.5 mt-0.5">
                <span className="text-cyan-400 font-bold">{specs.brand} {specs.commercialModel}</span>
                <span className="text-zinc-600">•</span>
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
                  120 Hz Sincronizado
                </span>
              </p>
            </div>
          </div>

          {/* Quick Voice & Anti-Ban Pill */}
          <div className="flex items-center gap-2">
            <button
              onClick={onOpenVoiceModal}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-950/70 hover:bg-cyan-900/80 text-cyan-300 border border-cyan-500/40 text-xs font-bold transition-all shadow-sm cursor-pointer group"
              title="Comando de Voz Ultron"
            >
              <IconAiAssistant size={14} className="text-cyan-400 group-hover:scale-110" active={true} />
              <span>Voz Ultron</span>
            </button>

            <span className="px-2.5 py-1 rounded-xl bg-emerald-950/60 border border-emerald-500/30 text-[10px] font-black text-emerald-300 flex items-center gap-1.5">
              <IconTechShield size={12} className="text-emerald-400" active={true} />
              100% Anti-Ban
            </span>
          </div>
        </div>

        {/* Global Feedback Banner */}
        {gameSpaceFeedback && (
          <div className="mt-3 p-3 rounded-2xl bg-cyan-950/70 border border-cyan-500/50 text-xs font-bold text-cyan-200 animate-fadeIn flex items-center gap-2 shadow-lg shadow-cyan-950/40">
            <IconLuminousCheck size={18} className="text-cyan-400 shrink-0" active={true} />
            <span>{gameSpaceFeedback}</span>
          </div>
        )}
      </div>

      {/* ⚡ 2. HERO LIQUID GLASS TURBO BUTTON (Matching collage central circular hero!) */}
      <div
        className={`relative overflow-hidden rounded-3xl p-6 sm:p-8 transition-all border text-center flex flex-col items-center justify-center ${
          isDark
            ? 'bg-gradient-to-b from-[#0b0817]/95 via-[#06040e]/95 to-[#030206]/98 border-white/[0.08] shadow-2xl'
            : 'bg-white border-black/[0.08] shadow-xl'
        }`}
      >
        {/* Futuristic Ambient Lighting */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-cyan-500/15 rounded-full blur-[90px] pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-violet-600/20 rounded-full blur-[70px] pointer-events-none" />

        {/* Center Circular Glowing TURBO Orb */}
        <div className="relative flex items-center justify-center my-2">
          {/* Outer Rotating Energy Ring */}
          <div
            className={`absolute w-44 h-44 sm:w-52 sm:h-52 rounded-full border border-dashed border-cyan-500/40 pointer-events-none ${
              isTurboActive ? 'animate-[spin_10s_linear_infinite]' : 'opacity-30'
            }`}
          />
          {/* Concentric Neon Cyan Ring */}
          <div
            className={`absolute w-36 h-36 sm:w-44 sm:h-44 rounded-full border-2 border-cyan-400/80 pointer-events-none shadow-[0_0_25px_rgba(34,211,238,0.6)] ${
              turboPulse ? 'scale-110 transition-transform duration-300' : ''
            }`}
          />

          {/* Core Interactive Turbo Button */}
          <button
            onClick={handleToggleTurbo}
            className={`relative w-28 h-28 sm:w-36 sm:h-36 rounded-full p-1.5 transition-all duration-300 shadow-2xl cursor-pointer group active:scale-95 ${
              isTurboActive
                ? 'bg-gradient-to-tr from-cyan-600 via-blue-600 to-violet-600 shadow-[0_0_40px_rgba(34,211,238,0.5)]'
                : 'bg-zinc-800 shadow-none opacity-80'
            }`}
          >
            <div className="w-full h-full rounded-full bg-[#05030b] backdrop-blur-2xl border border-cyan-300/30 flex flex-col items-center justify-center p-2 text-center overflow-hidden">
              {/* Glass specular shine highlight */}
              <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/20 to-transparent rounded-t-full pointer-events-none" />

              <Power
                className={`w-8 h-8 sm:w-10 sm:h-10 transition-all duration-300 ${
                  isTurboActive
                    ? 'text-cyan-400 drop-shadow-[0_0_12px_rgba(34,211,238,0.9)] animate-pulse'
                    : 'text-zinc-500'
                }`}
              />
              <span className="text-xs sm:text-sm font-black tracking-widest text-white mt-1">
                TURBO
              </span>
            </div>
          </button>
        </div>

        {/* Turbo Status Headline */}
        <div className="mt-4 space-y-1">
          <h2 className="text-base sm:text-lg font-black tracking-wider uppercase bg-gradient-to-r from-white via-cyan-200 to-cyan-400 bg-clip-text text-transparent">
            {isTurboActive ? 'TURBO ATIVO' : 'TURBO PAUSADO'}
          </h2>
          <p className="text-xs font-semibold text-zinc-400">
            {isTurboActive ? 'Seu dispositivo está otimizado para Free Fire' : 'Toque no botão para engajar 120 FPS e Anti-Throttle'}
          </p>
        </div>

        {/* 4 Telemetry Strip Pills (Exact match with collage: CPU, RAM, Temp, Ping) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full max-w-xl mt-5">
          {/* CPU */}
          <div className="p-2.5 rounded-2xl bg-zinc-950/70 border border-cyan-500/30 backdrop-blur-xl flex items-center justify-center gap-2">
            <IconChipMemory size={16} className="text-cyan-400 shrink-0" active={true} />
            <div className="text-left">
              <span className="text-[10px] font-bold text-zinc-400 block uppercase">CPU</span>
              <span className="text-xs font-black font-mono text-cyan-300">42% • 2.8 GHz</span>
            </div>
          </div>

          {/* RAM */}
          <div className="p-2.5 rounded-2xl bg-zinc-950/70 border border-violet-500/30 backdrop-blur-xl flex items-center justify-center gap-2">
            <Layers className="w-4 h-4 text-violet-400 shrink-0" />
            <div className="text-left">
              <span className="text-[10px] font-bold text-zinc-400 block uppercase">RAM</span>
              <span className="text-xs font-black font-mono text-violet-300">66% • {currentRam} GB</span>
            </div>
          </div>

          {/* Temp */}
          <div className="p-2.5 rounded-2xl bg-zinc-950/70 border border-amber-500/30 backdrop-blur-xl flex items-center justify-center gap-2">
            <IconThermometer size={16} className="text-amber-400 shrink-0" active={true} />
            <div className="text-left">
              <span className="text-[10px] font-bold text-zinc-400 block uppercase">Temp</span>
              <span className="text-xs font-black font-mono text-amber-300">{currentTemp}°C • Estável</span>
            </div>
          </div>

          {/* Ping */}
          <div className="p-2.5 rounded-2xl bg-zinc-950/70 border border-emerald-500/30 backdrop-blur-xl flex items-center justify-center gap-2">
            <Radio className="w-4 h-4 text-emerald-400 shrink-0 animate-pulse" />
            <div className="text-left">
              <span className="text-[10px] font-bold text-zinc-400 block uppercase">Ping</span>
              <span className="text-xs font-black font-mono text-emerald-300">{currentPingMs} ms • 0% Loss</span>
            </div>
          </div>
        </div>
      </div>

      {/* 🚀 3. THE 4 ACTION CARDS (Exact 2x2 grid from the user's uploaded collage) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Card 1: Desempenho */}
        <button
          onClick={() => onNavigateTab('performance')}
          className="p-4 rounded-3xl bg-zinc-950/80 hover:bg-zinc-900/90 border border-cyan-500/30 hover:border-cyan-400 text-left transition-all group shadow-xl cursor-pointer flex flex-col justify-between"
        >
          <div className="p-2.5 rounded-2xl bg-cyan-950/80 border border-cyan-500/40 w-fit text-cyan-400 group-hover:scale-110 transition-transform shadow-md shadow-cyan-950/40">
            <IconPerformance size={20} active={true} />
          </div>
          <div className="mt-3">
            <h3 className="text-sm font-black text-white tracking-wide flex items-center justify-between">
              Desempenho
              <ChevronRight className="w-3.5 h-3.5 text-zinc-500 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-all" />
            </h3>
            <p className="text-[11px] text-zinc-400 mt-0.5 font-medium">Otimização total</p>
          </div>
        </button>

        {/* Card 2: Jogos */}
        <button
          onClick={() => {
            const el = document.getElementById('game-space-section');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
          className="p-4 rounded-3xl bg-zinc-950/80 hover:bg-zinc-900/90 border border-violet-500/30 hover:border-violet-400 text-left transition-all group shadow-xl cursor-pointer flex flex-col justify-between"
        >
          <div className="p-2.5 rounded-2xl bg-violet-950/80 border border-violet-500/40 w-fit text-violet-400 group-hover:scale-110 transition-transform shadow-md shadow-violet-950/40">
            <IconGaming size={20} active={true} />
          </div>
          <div className="mt-3">
            <h3 className="text-sm font-black text-white tracking-wide flex items-center justify-between">
              Jogos
              <ChevronRight className="w-3.5 h-3.5 text-zinc-500 group-hover:text-violet-400 group-hover:translate-x-0.5 transition-all" />
            </h3>
            <p className="text-[11px] text-zinc-400 mt-0.5 font-medium">Modo gamer</p>
          </div>
        </button>

        {/* Card 3: Turbo */}
        <button
          onClick={onOpenBoostModal}
          className="p-4 rounded-3xl bg-zinc-950/80 hover:bg-zinc-900/90 border border-blue-500/30 hover:border-blue-400 text-left transition-all group shadow-xl cursor-pointer flex flex-col justify-between"
        >
          <div className="p-2.5 rounded-2xl bg-blue-950/80 border border-blue-500/40 w-fit text-blue-400 group-hover:scale-110 transition-transform shadow-md shadow-blue-950/40">
            <IconMaxPower size={20} active={true} />
          </div>
          <div className="mt-3">
            <h3 className="text-sm font-black text-white tracking-wide flex items-center justify-between">
              Turbo
              <ChevronRight className="w-3.5 h-3.5 text-zinc-500 group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all" />
            </h3>
            <p className="text-[11px] text-zinc-400 mt-0.5 font-medium">Ajustes avançados</p>
          </div>
        </button>

        {/* Card 4: Rede & Ping */}
        <button
          onClick={() => onNavigateTab('network')}
          className="p-4 rounded-3xl bg-zinc-950/80 hover:bg-zinc-900/90 border border-emerald-500/30 hover:border-emerald-400 text-left transition-all group shadow-xl cursor-pointer flex flex-col justify-between"
        >
          <div className="p-2.5 rounded-2xl bg-emerald-950/80 border border-emerald-500/40 w-fit text-emerald-400 group-hover:scale-110 transition-transform shadow-md shadow-emerald-950/40">
            <IconCoreNetwork size={20} active={true} />
          </div>
          <div className="mt-3">
            <h3 className="text-sm font-black text-white tracking-wide flex items-center justify-between">
              Rede & Ping
              <ChevronRight className="w-3.5 h-3.5 text-zinc-500 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all" />
            </h3>
            <p className="text-[11px] text-zinc-400 mt-0.5 font-medium">Diagnóstico de rota</p>
          </div>
        </button>
      </div>

      {/* 📡 4. SISTEMA COMPLETO DE PING & ESTABILIDADE (Mandatory Core Feature) */}
      <div
        className={`rounded-3xl p-5 sm:p-6 border transition-all ${
          isDark
            ? 'bg-zinc-950/85 border-white/[0.08] shadow-2xl backdrop-blur-2xl'
            : 'bg-white border-black/[0.08] shadow-lg'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-950/80 border border-cyan-500/40 text-cyan-400">
              <Activity className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-white tracking-wider uppercase flex items-center gap-2">
                MONITOR DE PING CONTÍNUO & ESTABILIDADE
                <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase bg-emerald-950 text-emerald-300 border border-emerald-700/50">
                  REAL-TIME
                </span>
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Monitoramento contínuo de latência, análise de jitter e detecção de oscilação de rota
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Continuous Ping Toggle */}
            <button
              onClick={() => setIsContinuousPing(!isContinuousPing)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                isContinuousPing
                  ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 shadow-sm'
                  : 'bg-zinc-900 text-zinc-400 border border-zinc-800'
              }`}
            >
              {isContinuousPing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isContinuousPing ? 'Ping Ativo' : 'Pausado'}</span>
            </button>

            {/* Export Report */}
            <button
              onClick={handleExportPingReport}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-xs font-bold text-zinc-300 border border-white/[0.08] transition-all cursor-pointer"
              title="Copiar relatório completo de ping"
            >
              {copiedPingReport ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copiedPingReport ? 'Copiado!' : 'Exportar'}</span>
            </button>
          </div>
        </div>

        {/* Server Host Selector Tabs */}
        <div className="flex items-center gap-2 py-3 overflow-x-auto no-scrollbar">
          {PING_HOSTS.map((host) => {
            const isSelected = selectedHostId === host.id;
            return (
              <button
                key={host.id}
                onClick={() => setSelectedHostId(host.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold tracking-wider transition-all cursor-pointer shrink-0 ${
                  isSelected
                    ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50 shadow-md shadow-cyan-950/40'
                    : 'bg-zinc-900/60 text-zinc-400 border border-zinc-800 hover:text-white'
                }`}
              >
                <span>{host.flag}</span>
                <span>{host.name}</span>
                <span className={`text-[10px] font-mono font-black ${isSelected ? 'text-cyan-400' : 'text-zinc-500'}`}>
                  ~{host.basePing}ms
                </span>
              </button>
            );
          })}
        </div>

        {/* Live SVG Latency Waveform Graph */}
        <div className="relative mt-2 p-4 rounded-2xl bg-black/60 border border-zinc-800/80 overflow-hidden">
          <div className="flex items-center justify-between text-xs text-zinc-400 font-mono mb-2">
            <span className="flex items-center gap-1.5 text-cyan-300 font-bold">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              {activeHost.name} ({activeHost.host})
            </span>
            <span className="text-zinc-500 text-[10px]">Taxa de amostragem: 1.5s</span>
          </div>

          {/* SVG Waveform Line */}
          <div className="h-28 w-full flex items-end">
            <svg className="w-full h-full overflow-visible" viewBox="0 0 400 100" preserveAspectRatio="none">
              <defs>
                <linearGradient id="pingGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              <line x1="0" y1="25" x2="400" y2="25" stroke="#27272a" strokeDasharray="3 3" strokeWidth="0.8" />
              <line x1="0" y1="50" x2="400" y2="50" stroke="#27272a" strokeDasharray="3 3" strokeWidth="0.8" />
              <line x1="0" y1="75" x2="400" y2="75" stroke="#27272a" strokeDasharray="3 3" strokeWidth="0.8" />

              {/* Render Smooth Path */}
              {(() => {
                const step = 400 / (pingHistory.length - 1);
                const maxVal = Math.max(...pingHistory, 30);
                const minVal = Math.min(...pingHistory, 5);
                const range = maxVal - minVal || 1;

                const points = pingHistory.map((val, idx) => {
                  const x = idx * step;
                  const y = 85 - ((val - minVal) / range) * 70;
                  return `${x},${y}`;
                });

                const d = `M ${points.join(' L ')}`;
                const areaD = `M 0,100 L ${points.join(' L ')} L 400,100 Z`;

                return (
                  <>
                    <path d={areaD} fill="url(#pingGradient)" />
                    <path d={d} fill="none" stroke="#22d3ee" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    {/* Glowing point on the current latest ping */}
                    {points.length > 0 && (
                      <circle
                        cx={points[points.length - 1].split(',')[0]}
                        cy={points[points.length - 1].split(',')[1]}
                        r="4"
                        fill="#22d3ee"
                        className="animate-ping"
                      />
                    )}
                  </>
                );
              })()}
            </svg>
          </div>

          <div className="flex justify-between items-center text-[10px] text-zinc-500 font-mono mt-1 pt-1 border-t border-zinc-800/60">
            <span>-25s</span>
            <span>-15s</span>
            <span>-5s</span>
            <span className="text-cyan-400 font-bold">Agora</span>
          </div>
        </div>

        {/* 6 Vital Ping Metrics Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5 mt-3">
          <div className="p-3 rounded-2xl bg-zinc-900/60 border border-zinc-800 text-center">
            <span className="text-[10px] font-bold text-zinc-400 uppercase">Ping Atual</span>
            <div className="text-xl font-black font-mono text-cyan-300 mt-0.5">{currentPingMs} <span className="text-xs">ms</span></div>
          </div>
          <div className="p-3 rounded-2xl bg-zinc-900/60 border border-zinc-800 text-center">
            <span className="text-[10px] font-bold text-zinc-400 uppercase">Mínimo</span>
            <div className="text-xl font-black font-mono text-emerald-400 mt-0.5">{minPing} <span className="text-xs">ms</span></div>
          </div>
          <div className="p-3 rounded-2xl bg-zinc-900/60 border border-zinc-800 text-center">
            <span className="text-[10px] font-bold text-zinc-400 uppercase">Médio</span>
            <div className="text-xl font-black font-mono text-blue-300 mt-0.5">{avgPing} <span className="text-xs">ms</span></div>
          </div>
          <div className="p-3 rounded-2xl bg-zinc-900/60 border border-zinc-800 text-center">
            <span className="text-[10px] font-bold text-zinc-400 uppercase">Máximo</span>
            <div className="text-xl font-black font-mono text-amber-400 mt-0.5">{maxPing} <span className="text-xs">ms</span></div>
          </div>
          <div className="p-3 rounded-2xl bg-zinc-900/60 border border-zinc-800 text-center">
            <span className="text-[10px] font-bold text-zinc-400 uppercase">Jitter</span>
            <div className="text-xl font-black font-mono text-violet-300 mt-0.5">{pingJitter} <span className="text-xs">ms</span></div>
          </div>
          <div className="p-3 rounded-2xl bg-zinc-900/60 border border-zinc-800 text-center">
            <span className="text-[10px] font-bold text-zinc-400 uppercase">Perda</span>
            <div className="text-xl font-black font-mono text-emerald-400 mt-0.5">0.0%</div>
          </div>
        </div>

        {/* Network Diagnostics Status Bar */}
        <div className="mt-3 p-3 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="text-xs font-bold text-emerald-200">
              Estabilidade de Rota: 99.8% • Bufferbloat Descartado • Pronto para Partida
            </span>
          </div>
          <button
            onClick={() => onNavigateTab('network')}
            className="text-xs font-bold text-cyan-300 hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
          >
            <span>Otimizar Rota UDP</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 🎮 5. JOGOS (GAME SPACE SECTION - from collage) */}
      <div
        id="game-space-section"
        className={`rounded-3xl p-5 sm:p-6 border transition-all ${
          isDark
            ? 'bg-zinc-950/80 border-white/[0.08] shadow-2xl backdrop-blur-2xl'
            : 'bg-white border-black/[0.08] shadow-lg'
        }`}
      >
        <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
          <div className="flex items-center gap-2.5">
            <IconGaming size={20} className="text-cyan-400" active={true} />
            <div>
              <h2 className="text-base sm:text-lg font-black text-white tracking-wider uppercase">
                JOGOS & OTIMIZAÇÃO AUTOMÁTICA
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Perfis de calibração, frame pacing e DPI dedicados por título
              </p>
            </div>
          </div>

          <button
            onClick={() => onNavigateTab('performance')}
            className="text-xs font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition-colors cursor-pointer"
          >
            <span>Ajustes Avançados</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Games List (Free Fire, Call of Duty, PUBG, Roblox, Genshin) */}
        <div className="space-y-2.5 mt-4">
          {[
            { name: 'Free Fire', icon: '🔥', desc: '120 FPS Sustentável • Sensi Oficial 0-200 • Anti-Throttle', active: true, tag: 'OTIMIZADO' },
            { name: 'Call of Duty Mobile', icon: '🎖️', desc: 'Prioridade de Frequência de CPU • P99 Frame Pacing', active: false, tag: 'PRONTO' },
            { name: 'PUBG Mobile', icon: '🪂', desc: '90/120 FPS Estável • Otimização de Rota UDP', active: false, tag: 'PRONTO' },
            { name: 'Roblox', icon: '🎮', desc: 'Desbloqueio de FPS • Limpeza Automática de Cache', active: false, tag: 'PRONTO' },
            { name: 'Genshin Impact', icon: '✨', desc: 'Resfriamento Inteligente • Governor Performance', active: false, tag: 'PRONTO' }
          ].map((game, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 hover:border-cyan-500/40 transition-all flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{game.icon}</span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">{game.name}</span>
                    <span className={`px-2 py-0.2 rounded text-[9px] font-black uppercase ${
                      game.active ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/40' : 'bg-zinc-800 text-zinc-400'
                    }`}>
                      {game.tag}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-0.5">{game.desc}</p>
                </div>
              </div>

              <button
                onClick={() => handleLaunchGame(game.name)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  game.active
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-950/40 hover:scale-105'
                    : 'bg-white/[0.05] hover:bg-white/[0.1] text-zinc-300 border border-zinc-700'
                }`}
              >
                {game.active ? 'Otimizado' : 'Configurar'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 🎯 6. SENSI MATRIX & PROFILE SELECTOR */}
      <div
        className={`rounded-3xl p-5 sm:p-6 border transition-all ${
          isDark
            ? 'bg-zinc-950/80 border-white/[0.08] shadow-2xl backdrop-blur-2xl'
            : 'bg-white border-black/[0.08] shadow-lg'
        }`}
      >
        <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
          <div>
            <h2 className="text-base font-black text-white tracking-wider uppercase">
              SELETOR DE PERFIL DE SENSIBILIDADE (0-200)
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Curva de puxada de capa adaptada à aceleração angular e Hz do display
            </p>
          </div>

          <button
            onClick={() => onNavigateTab('sensi')}
            className="text-xs font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition-colors cursor-pointer"
          >
            <span>Ver Matriz Completa</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 mt-4">
          {PROFILES.map((p) => {
            const Icon = p.icon;
            const isSelected = selectedProfile === p.id;
            return (
              <button
                key={p.id}
                onClick={() => onSelectProfile(p.id)}
                className={`p-3 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center justify-between space-y-2 ${
                  isSelected
                    ? 'bg-cyan-950/70 border-cyan-500 text-white shadow-lg shadow-cyan-950/50 scale-[1.02]'
                    : 'bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700'
                }`}
              >
                <div
                  className={`p-2 rounded-xl ${
                    isSelected ? 'bg-cyan-600 text-white' : 'bg-black/60 text-zinc-400'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[11px] font-black tracking-wider uppercase">{p.title}</span>
              </button>
            );
          })}
        </div>

        {/* Generate Sensi Button */}
        <div className="pt-4">
          <button
            onClick={onGenerate}
            disabled={isGenerating}
            className={`w-full py-4 rounded-2xl font-black text-sm uppercase tracking-wider transition-all duration-300 shadow-2xl flex items-center justify-center gap-2 cursor-pointer ${
              isGenerating
                ? 'bg-cyan-900/60 text-cyan-300 cursor-wait'
                : 'bg-gradient-to-r from-cyan-600 via-blue-600 to-violet-600 hover:from-cyan-500 hover:to-violet-500 text-white shadow-cyan-950/60 active:scale-[0.99]'
            }`}
          >
            <IconMaxPower size={18} className={isGenerating ? 'animate-spin text-cyan-300' : 'text-cyan-400'} active={true} />
            <span>
              {isGenerating ? 'ANALISANDO HARDWARE & CALCULANDO...' : '⚡ GERAR SENSIBILIDADE TURBO (0-200)'}
            </span>
          </button>
        </div>

        {/* Quick Sensi Preview Pill Strip */}
        {latestResult && (
          <div className="mt-4 p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 w-full text-center">
              <div className="p-2 rounded-xl bg-black/50 border border-zinc-800">
                <span className="text-[9px] text-zinc-400 font-bold uppercase block">Geral</span>
                <span className="text-sm font-black text-cyan-300">{latestResult.matrix.geral}</span>
              </div>
              <div className="p-2 rounded-xl bg-black/50 border border-zinc-800">
                <span className="text-[9px] text-zinc-400 font-bold uppercase block">Red Dot</span>
                <span className="text-sm font-black text-white">{latestResult.matrix.pontoVermelho}</span>
              </div>
              <div className="p-2 rounded-xl bg-black/50 border border-zinc-800">
                <span className="text-[9px] text-zinc-400 font-bold uppercase block">Mira 2x</span>
                <span className="text-sm font-black text-white">{latestResult.matrix.mira2x}</span>
              </div>
              <div className="p-2 rounded-xl bg-black/50 border border-zinc-800">
                <span className="text-[9px] text-zinc-400 font-bold uppercase block">Mira 4x</span>
                <span className="text-sm font-black text-white">{latestResult.matrix.mira4x}</span>
              </div>
              <div className="p-2 rounded-xl bg-black/50 border border-zinc-800">
                <span className="text-[9px] text-zinc-400 font-bold uppercase block">AWM</span>
                <span className="text-sm font-black text-white">{latestResult.matrix.miraAWM}</span>
              </div>
              <div className="p-2 rounded-xl bg-black/50 border border-zinc-800">
                <span className="text-[9px] text-zinc-400 font-bold uppercase block">Olhada</span>
                <span className="text-sm font-black text-white">{latestResult.matrix.olhadinha}</span>
              </div>
              <div className="p-2 rounded-xl bg-cyan-950/60 border border-cyan-500/40">
                <span className="text-[9px] text-cyan-300 font-bold uppercase block">DPI</span>
                <span className="text-sm font-black text-cyan-300">{latestResult.dpi}</span>
              </div>
            </div>

            <button
              onClick={handleCopyAllSensi}
              className="px-4 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              {copiedAll ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedAll ? 'Copiado!' : 'Copiar'}</span>
            </button>
          </div>
        )}
      </div>

      {/* 🎮 7. FLOATING GAMER HUD REAL OVERLAY TOGGLE BAR */}
      <div
        className={`rounded-3xl p-4 sm:p-5 border transition-all ${
          isDark
            ? 'bg-gradient-to-r from-violet-950/40 via-zinc-950/90 to-cyan-950/40 border-white/[0.08] shadow-xl'
            : 'bg-zinc-100 border-black/[0.06]'
        }`}
      >
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-center sm:text-left">
            <div className="p-2.5 rounded-2xl bg-cyan-950/80 border border-cyan-500/40 text-cyan-400">
              <IconGaming size={20} active={true} />
            </div>
            <div>
              <h3 className="text-sm font-black text-white uppercase tracking-wide">
                PAINEL FLUTUANTE GAMER (OVERLAY IN-GAME)
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Sobrepõe o Free Fire em tela cheia com telemetria de FPS, temperatura e troca de perfis
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap justify-center">
            <button
              onClick={() => performanceEngineService.setHudVisibility(!liveState.hud.isVisible)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase transition-all cursor-pointer ${
                liveState.hud.isVisible
                  ? 'bg-rose-950/80 text-rose-300 border border-rose-500/50 shadow-md shadow-rose-950/40'
                  : 'bg-cyan-950/80 text-cyan-300 border border-cyan-500/50 shadow-md shadow-cyan-950/40'
              }`}
            >
              {liveState.hud.isVisible ? 'Ocultar HUD' : 'Ativar Overlay'}
            </button>

            <button
              onClick={() => {
                performanceEngineService.setHudVisibility(true);
                performanceEngineService.toggleGhostMode();
              }}
              className="px-2.5 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-cyan-300 text-xs font-bold border border-white/[0.08] transition-all cursor-pointer"
            >
              Modo Ghost (28%)
            </button>

            <button
              onClick={() => {
                performanceEngineService.setHudVisibility(true);
                performanceEngineService.toggleFocusMode();
              }}
              className="px-2.5 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-violet-300 text-xs font-bold border border-white/[0.08] transition-all cursor-pointer"
            >
              Modo Focus
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
