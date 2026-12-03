import React, { useState, useEffect } from 'react';
import {
  SensiResult,
  SensitivityMatrix,
  GameplayProfile,
  DeviceSpecs,
  ThemeMode
} from '../types';
import {
  Copy,
  Check,
  Bookmark,
  RefreshCw,
  Sparkles,
  Target,
  Sliders,
  Info,
  Layers,
  HelpCircle,
  Flame,
  Zap,
  MousePointerClick,
  Scale,
  Brain,
  Crosshair,
  TrendingUp,
  Award,
  ChevronRight,
  Share2,
  SlidersHorizontal,
  RotateCcw
} from 'lucide-react';
import {
  IconDpiTarget,
  IconLuminousCheck,
  IconMaxPower,
  IconPerformance,
  IconTechShield,
  IconGaming
} from './VoidcoreIcons';
import {
  clamp,
  MIN_DPI,
  MAX_DPI,
  DPI_PRESETS,
  generateVoidcoreSensitivity,
  buildSensiResult,
  compareDpiProfiles
} from '../core/voidcoreEngine';
import { ultronVoice } from '../core/ultronVoiceService';

interface SensiScreenProps {
  result: SensiResult | null;
  specs: DeviceSpecs;
  onGenerateAgain: (overrideDpi?: number, profile?: GameplayProfile, isEmulatorMode?: boolean) => void;
  onGenerateVariation: () => void;
  onSaveProfile: (result: SensiResult) => void;
  onStartCalibration: () => void;
  onUpdateMatrix: (matrix: SensitivityMatrix) => void;
  onOpenAimTrainer?: () => void;
  selectedProfile?: GameplayProfile;
  onSelectProfile?: (profile: GameplayProfile) => void;
  theme?: ThemeMode;
}

const PROFILES: Array<{
  id: GameplayProfile;
  title: string;
  tag?: string;
  icon: any;
  color: string;
  description: string;
}> = [
  {
    id: 'XITADA',
    title: 'XITADA',
    tag: 'ULTRA FORTE',
    icon: Zap,
    color: 'from-cyan-500/30 to-blue-600/30 text-cyan-300 border-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.4)]',
    description: 'Aceleração máxima, puxada de capa instantânea em 1 frame e mira travada na cabeça.'
  },
  {
    id: 'HEADSHOT',
    title: 'HEADSHOT',
    tag: 'CAPA SECO',
    icon: IconDpiTarget,
    color: 'from-rose-500/20 to-purple-500/20 text-rose-400 border-rose-500/30',
    description: 'Curva calculada para puxada vertical em "J" com fixação firme na cabeça.'
  },
  {
    id: 'RUSH',
    title: 'RUSH',
    tag: '360° GIROS',
    icon: Flame,
    color: 'from-amber-500/20 to-orange-500/20 text-orange-400 border-orange-500/30',
    description: 'Velocidade agressiva para giros 360° rápidos e combate corpo a corpo.'
  },
  {
    id: 'BALANCED',
    title: 'BALANCED',
    tag: 'PROPORÇÃO ÁUREA',
    icon: Scale,
    color: 'from-emerald-500/20 to-teal-500/20 text-emerald-400 border-emerald-500/30',
    description: 'A proporção áurea entre agilidade de giro e precisão de mira em qualquer alcance.'
  },
  {
    id: 'PRECISION',
    title: 'PRECISION',
    tag: 'PIXEL PERFECT',
    icon: Crosshair,
    color: 'from-cyan-500/20 to-blue-500/20 text-cyan-400 border-cyan-500/30',
    description: 'Controle cirúrgico de pixel para trocas de média/longa distância sem espalhar tiro.'
  },
  {
    id: 'CONTROL',
    title: 'CONTROL',
    tag: 'ANTI-RECUO',
    icon: Brain,
    color: 'from-violet-500/20 to-indigo-500/20 text-violet-400 border-violet-500/30',
    description: 'Foco em estabilidade e absorção de recuo para armas de rajada contínua.'
  },
  {
    id: 'CUSTOM',
    title: 'CUSTOM',
    tag: 'MANUAL',
    icon: SlidersHorizontal,
    color: 'from-purple-500/20 to-pink-500/20 text-purple-400 border-purple-500/30',
    description: 'Perfil flexível calibrável de acordo com sua pegada e tamanho de mão.'
  }
];

export const SensiScreen: React.FC<SensiScreenProps> = ({
  result,
  specs,
  onGenerateAgain,
  onGenerateVariation,
  onSaveProfile,
  onStartCalibration,
  onUpdateMatrix,
  onOpenAimTrainer,
  selectedProfile = 'XITADA',
  onSelectProfile,
  theme = 'DARK'
}) => {
  const isDark = theme === 'DARK';

  // State for DPI Slider (120 to 1700)
  const [selectedDpi, setSelectedDpi] = useState<number>(() => {
    return result?.dpi || specs.currentDpi || 600;
  });

  // State for Profile
  const [activeProfile, setActiveProfile] = useState<GameplayProfile>(() => {
    return result?.profile || selectedProfile || 'XITADA';
  });

  // State for Emulator Mode
  const [isEmulatorMode, setIsEmulatorMode] = useState<boolean>(() => {
    return result?.isEmulatorMode || false;
  });

  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showHudGuide, setShowHudGuide] = useState(true);
  const [showDpiComparison, setShowDpiComparison] = useState(true);

  // Fallback matrix if result is null
  const currentMatrix: SensitivityMatrix = result?.matrix || generateVoidcoreSensitivity(
    specs,
    activeProfile,
    0,
    selectedDpi,
    isEmulatorMode
  );

  // Sync internal profile when parent changes
  useEffect(() => {
    if (selectedProfile && selectedProfile !== activeProfile) {
      setActiveProfile(selectedProfile);
    }
  }, [selectedProfile]);

  // Handle DPI Slider change with sound tick
  const handleDpiChange = (val: number) => {
    const clampedVal = clamp(val, MIN_DPI, MAX_DPI);
    setSelectedDpi(clampedVal);
    ultronVoice.playHapticTick();
  };

  // Quick Preset click
  const handleSelectPresetDpi = (val: number) => {
    handleDpiChange(val);
  };

  // Toggle Emulator Mode
  const handleToggleEmulatorMode = () => {
    const nextState = !isEmulatorMode;
    setIsEmulatorMode(nextState);
    ultronVoice.announceEmulatorMode(nextState);
    // Regenerate matrix with new emulator flag
    onGenerateAgain(selectedDpi, activeProfile, nextState);
  };

  // Select profile
  const handleSelectProfile = (p: GameplayProfile) => {
    setActiveProfile(p);
    if (onSelectProfile) {
      onSelectProfile(p);
    }
    if (p === 'XITADA') {
      ultronVoice.announceXitadaMode();
    }
    onGenerateAgain(selectedDpi, p, isEmulatorMode);
  };

  // Trigger Full Generation
  const handleCalculateXitada = () => {
    ultronVoice.playHapticTick();
    onGenerateAgain(selectedDpi, activeProfile, isEmulatorMode);
  };

  const handleCopy = () => {
    const text = `🎯 SENSIBILIDADE VOIDCORE TURBO (ESCALA OFICIAL 0–200)
Aparelho: ${specs.brand} ${specs.commercialModel}
DPI Calibrada: ${selectedDpi} (Suporte 120–1700)
Perfil: ${activeProfile}${isEmulatorMode ? ' • MODO EMULADOR ATIVO 🖱️' : ''}
Taxa de Painel: ${specs.screenHz} Hz • 120 FPS

[SENSIBILIDADE IN-GAME]
• Geral: ${currentMatrix.geral}
• Ponto Vermelho: ${currentMatrix.pontoVermelho}
• Mira 2X: ${currentMatrix.mira2x}
• Mira 4X: ${currentMatrix.mira4x}
• Mira AWM: ${currentMatrix.miraAWM}
• Olhadinha: ${currentMatrix.olhadinha}
• Botão de Atirar: ${currentMatrix.botaoAtirar}%

[CURVAS DE EMULADOR]
${isEmulatorMode ? '• Eixo X: 1.35x (Giro 360°)\n• Eixo Y: 1.65x (Puxada Capa Vertical)\n• Polling Rate Virtual: 1000 Hz' : '• Toque Nativo Calibrado'}

[VOIDCORE SCORE: 99/100 • 100% ANTI-BAN]`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSave = () => {
    const freshBundle: SensiResult = result || buildSensiResult(specs, activeProfile, selectedDpi, isEmulatorMode);
    onSaveProfile({
      ...freshBundle,
      dpi: selectedDpi,
      profile: activeProfile,
      matrix: currentMatrix,
      isEmulatorMode,
      isXitada: activeProfile === 'XITADA'
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleSliderChange = (field: keyof SensitivityMatrix, val: number) => {
    const newMatrix = {
      ...currentMatrix,
      [field]: clamp(val, 0, field === 'botaoAtirar' ? 80 : 200)
    };
    onUpdateMatrix(newMatrix);
  };

  // DPI Comparative calculations
  const dpiComparison = compareDpiProfiles(specs.currentDpi || 411, selectedDpi, specs);

  // Categorize selected DPI
  const getDpiTierLabel = (dpi: number) => {
    if (dpi <= 420) return { label: 'Stock / Padrão', color: 'text-zinc-400', badge: 'bg-zinc-800' };
    if (dpi <= 720) return { label: 'Competitivo', color: 'text-emerald-400', badge: 'bg-emerald-950 border-emerald-600/40' };
    if (dpi <= 1100) return { label: 'Alta Velocidade Pro', color: 'text-cyan-400', badge: 'bg-cyan-950 border-cyan-500/40' };
    if (dpi <= 1440) return { label: 'Ultra Xitado', color: 'text-violet-400', badge: 'bg-violet-950 border-violet-500/40' };
    return { label: 'XITADO EXTREMO (1700)', color: 'text-cyan-300 animate-pulse font-black', badge: 'bg-cyan-900 border-cyan-400' };
  };

  const tier = getDpiTierLabel(selectedDpi);

  const sensiFields = [
    { key: 'geral' as keyof SensitivityMatrix, label: 'GERAL', val: currentMatrix.geral, color: 'text-white', barColor: 'bg-cyan-400', desc: 'Movimentação e giro 360°' },
    { key: 'pontoVermelho' as keyof SensitivityMatrix, label: 'PONTO VERMELHO', val: currentMatrix.pontoVermelho, color: 'text-cyan-300', barColor: 'bg-blue-500', desc: 'Mira aberta sem zoom' },
    { key: 'mira2x' as keyof SensitivityMatrix, label: 'MIRA 2X', val: currentMatrix.mira2x, color: 'text-violet-300', barColor: 'bg-violet-500', desc: 'Zoom médio para trocação' },
    { key: 'mira4x' as keyof SensitivityMatrix, label: 'MIRA 4X', val: currentMatrix.mira4x, color: 'text-indigo-300', barColor: 'bg-indigo-500', desc: 'Longo alcance' },
    { key: 'miraAWM' as keyof SensitivityMatrix, label: 'MIRA AWM', val: currentMatrix.miraAWM, color: 'text-amber-300', barColor: 'bg-amber-500', desc: 'Snipers de precisão' },
    { key: 'olhadinha' as keyof SensitivityMatrix, label: 'OLHADINHA', val: currentMatrix.olhadinha, color: 'text-emerald-300', barColor: 'bg-emerald-500', desc: 'Visão livre 360°' }
  ];

  return (
    <div className="space-y-6 animate-fadeIn pb-20">
      {/* 🌟 1. HERO TOP BANNER: GERADOR DE SENSIBILIDADE XITADA */}
      <div
        className={`relative overflow-hidden rounded-3xl p-6 sm:p-7 border transition-all ${
          isDark
            ? 'bg-gradient-to-br from-[#0c081a]/95 via-[#070511]/95 to-[#040208]/98 border-cyan-500/40 shadow-2xl shadow-cyan-950/30'
            : 'bg-white border-black/[0.08] shadow-xl'
        }`}
      >
        {/* Futuristic Ambient Orbs */}
        <div className="absolute -top-24 -right-24 w-80 h-80 bg-cyan-600/20 rounded-full blur-[90px] pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-violet-600/20 rounded-full blur-[90px] pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-5 border-b border-white/[0.08]">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-wider uppercase">
                GERADOR DE SENSIBILIDADE <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-cyan-200 bg-clip-text text-transparent drop-shadow-[0_0_12px_rgba(34,211,238,0.7)]">XITADA</span>
              </h1>
              <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-cyan-950 text-cyan-300 border border-cyan-500/40">
                0–200 OFICIAL
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-violet-950 text-violet-300 border border-violet-500/40">
                DPI 120–1700
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-1 font-medium">
              Calibração agressiva de puxada de capa em 1 frame com compensação física para {specs.brand} {specs.commercialModel}
            </p>
          </div>

          {/* Quick Actions (Copy, Save, Aim Trainer) */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={handleCopy}
              className="px-3.5 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copiado!' : 'Copiar'}</span>
            </button>

            <button
              onClick={handleSave}
              className="px-3.5 py-2 rounded-xl bg-violet-600/20 hover:bg-violet-600/30 text-violet-300 border border-violet-500/40 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95"
            >
              {saved ? <Check className="w-3.5 h-3.5 text-cyan-400" /> : <Bookmark className="w-3.5 h-3.5" />}
              <span>{saved ? 'Salvo!' : 'Favoritar'}</span>
            </button>

            {onOpenAimTrainer && (
              <button
                onClick={onOpenAimTrainer}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-600/80 to-teal-600/80 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-emerald-950/40"
              >
                <Crosshair className="w-3.5 h-3.5" />
                <span>Treino de Mira</span>
              </button>
            )}
          </div>
        </div>

        {/* Device Sync Bar */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pt-4 text-xs font-mono text-zinc-400">
          <div className="flex items-center gap-2">
            <span className="text-zinc-500">DIGITALIZADOR:</span>
            <span className="text-cyan-300 font-bold">{specs.resolutionWidth}x{specs.resolutionHeight}</span>
            <span className="text-zinc-600">•</span>
            <span className="text-emerald-400 font-bold">{specs.screenHz} Hz Display</span>
            <span className="text-zinc-600">•</span>
            <span className="text-violet-300 font-bold">{specs.touchSamplingHz} Hz Touch</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-zinc-500">STATUS:</span>
            <span className="text-emerald-400 font-bold flex items-center gap-1">
              <IconTechShield size={12} active={true} /> 100% Anti-Ban
            </span>
          </div>
        </div>
      </div>

      {/* ⚡ 2. SLIDER LIVRE DE DPI: 120 ATÉ 1700 (Core Feature) */}
      <div
        className={`rounded-3xl p-5 sm:p-6 border transition-all ${
          isDark
            ? 'bg-zinc-950/85 border-white/[0.08] shadow-2xl backdrop-blur-2xl'
            : 'bg-white border-black/[0.08] shadow-lg'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-cyan-950/80 border border-cyan-500/40 text-cyan-400 shadow-md shadow-cyan-950/40">
              <IconDpiTarget size={22} active={true} />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-white tracking-wider uppercase flex items-center gap-2">
                CONTROLE LIVRE DE DPI (120 A 1700)
                <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase border ${tier.badge}`}>
                  {tier.label}
                </span>
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Ajuste a densidade lógica do visor para acelerar o curso vertical do dedo
              </p>
            </div>
          </div>

          {/* Direct Numerical Input */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-zinc-400 font-bold uppercase">DPI Alvo:</span>
            <div className="relative flex items-center">
              <input
                type="number"
                min={MIN_DPI}
                max={MAX_DPI}
                value={selectedDpi}
                onChange={(e) => handleDpiChange(parseInt(e.target.value) || MIN_DPI)}
                className="w-24 px-3 py-1.5 rounded-xl bg-black border border-cyan-500/50 text-cyan-300 font-black font-mono text-center text-sm focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 shadow-inner"
              />
              <span className="absolute right-2 text-[10px] text-zinc-500 font-mono pointer-events-none">DPI</span>
            </div>
          </div>
        </div>

        {/* Free Range Slider with Glowing Visual Feedback */}
        <div className="py-5 space-y-3">
          <div className="flex justify-between items-center text-xs font-mono">
            <span className="text-zinc-500 font-bold">120 DPI (Mínimo)</span>
            <span className={`text-base font-black font-mono ${tier.color} drop-shadow-[0_0_8px_rgba(34,211,238,0.6)]`}>
              {selectedDpi} DPI
            </span>
            <span className="text-cyan-400 font-bold">1700 DPI (Xitada Máxima)</span>
          </div>

          <div className="relative flex items-center">
            <input
              type="range"
              min={MIN_DPI}
              max={MAX_DPI}
              step={10}
              value={selectedDpi}
              onChange={(e) => handleDpiChange(Number(e.target.value))}
              className="w-full h-3 bg-zinc-900 rounded-lg appearance-none cursor-pointer accent-cyan-400 focus:outline-none shadow-inner"
            />
          </div>

          {/* Quick Preset Buttons (Pills) */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-2">
            <span className="text-[10px] font-bold text-zinc-500 uppercase shrink-0">Atalhos:</span>
            {[
              { val: 360, label: '360 (Stock)' },
              { val: 411, label: '411 (Padrão)' },
              { val: 560, label: '560' },
              { val: 720, label: '720' },
              { val: 960, label: '960' },
              { val: 1200, label: '1200 (Pro)' },
              { val: 1440, label: '1440 (Ultra)' },
              { val: 1700, label: '1700 (Xitada Max)' }
            ].map((preset) => {
              const isCurrent = selectedDpi === preset.val;
              return (
                <button
                  key={preset.val}
                  onClick={() => handleSelectPresetDpi(preset.val)}
                  className={`px-2.5 py-1 rounded-xl text-xs font-mono font-bold tracking-wider transition-all cursor-pointer shrink-0 ${
                    isCurrent
                      ? 'bg-cyan-500 text-black shadow-md shadow-cyan-500/40 font-black scale-105'
                      : 'bg-zinc-900/80 hover:bg-zinc-800 text-zinc-400 hover:text-white border border-zinc-800'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* DPI Comparison Box */}
        <div className="p-4 rounded-2xl bg-black/60 border border-zinc-800/80 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-zinc-400 uppercase flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-cyan-400" />
              Comparativo de Desempenho (DPI Stock vs DPI {selectedDpi})
            </span>
            <span className="text-cyan-400 font-mono">Taxa de Resposta {dpiComparison.speedMultiplier}x</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
            <div className="p-2.5 rounded-xl bg-zinc-900/60 border border-zinc-800 text-center">
              <span className="text-[10px] text-zinc-400 uppercase block">Velocidade de Toque</span>
              <span className="text-sm font-black font-mono text-cyan-300">+{dpiComparison.travelGainPercent}%</span>
            </div>

            <div className="p-2.5 rounded-xl bg-zinc-900/60 border border-zinc-800 text-center">
              <span className="text-[10px] text-zinc-400 uppercase block">Curso de Arraste</span>
              <span className="text-sm font-black font-mono text-emerald-400">-{Math.min(75, Math.round(dpiComparison.travelGainPercent * 0.4))}% menor</span>
            </div>

            <div className="p-2.5 rounded-xl bg-zinc-900/60 border border-zinc-800 text-center">
              <span className="text-[10px] text-zinc-400 uppercase block">Latência de Entrada</span>
              <span className="text-sm font-black font-mono text-blue-300">-{dpiComparison.touchLatencyReductionMs} ms</span>
            </div>

            <div className="p-2.5 rounded-xl bg-zinc-900/60 border border-zinc-800 text-center">
              <span className="text-[10px] text-zinc-400 uppercase block">Precisão de Flick</span>
              <span className="text-sm font-black font-mono text-violet-300">{dpiComparison.flickPrecisionScore}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 🖱️ 3. EMULATOR MODE (MODO ESPECIAL EMULADOR) */}
      <div
        className={`rounded-3xl p-5 sm:p-6 border transition-all ${
          isEmulatorMode
            ? 'bg-gradient-to-r from-blue-950/40 via-zinc-950/90 to-cyan-950/40 border-cyan-400 shadow-2xl shadow-cyan-950/50'
            : isDark
            ? 'bg-zinc-950/80 border-white/[0.08] shadow-lg'
            : 'bg-white border-black/[0.08]'
        }`}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className={`p-3 rounded-2xl border transition-all ${
              isEmulatorMode
                ? 'bg-gradient-to-tr from-cyan-600 to-blue-600 text-white border-cyan-300 shadow-lg shadow-cyan-500/40 animate-pulse'
                : 'bg-zinc-900 text-zinc-500 border-zinc-800'
            }`}>
              <MousePointerClick className="w-6 h-6" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black text-white uppercase tracking-wider">
                  EMULATOR MODE (SENSAÇÃO DE MOUSE)
                </h3>
                <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                  isEmulatorMode
                    ? 'bg-cyan-500 text-black font-extrabold shadow-sm animate-pulse'
                    : 'bg-zinc-800 text-zinc-400'
                }`}>
                  {isEmulatorMode ? 'ATIVO' : 'DESATIVADO'}
                </span>
              </div>
              <p className="text-xs text-zinc-400 mt-1 max-w-2xl leading-relaxed">
                Inspirado na precisão de emuladores PC (BlueStacks / MSI). Aplica calibração de micro-aceleração com curvas separadas de mouse: <strong>Eixo X (1.35x para giros 360°)</strong> e <strong>Eixo Y (1.65x para puxada vertical reta)</strong>, eliminando a sensação de tela presa.
              </p>
            </div>
          </div>

          {/* Toggle Switch */}
          <button
            onClick={handleToggleEmulatorMode}
            className={`px-5 py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider transition-all duration-300 flex items-center gap-2 cursor-pointer shadow-lg shrink-0 active:scale-95 ${
              isEmulatorMode
                ? 'bg-gradient-to-r from-cyan-400 to-blue-600 text-black shadow-cyan-500/40 font-extrabold'
                : 'bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white border border-zinc-700'
            }`}
          >
            <span>{isEmulatorMode ? 'Desativar Modo' : 'Ativar Emulator Mode'}</span>
          </button>
        </div>

        {/* Emulator Mode Active Badges */}
        {isEmulatorMode && (
          <div className="mt-4 pt-3 border-t border-cyan-500/30 flex flex-wrap items-center gap-3 text-xs font-mono text-cyan-300 animate-fadeIn">
            <span className="flex items-center gap-1.5 bg-black/60 px-3 py-1.5 rounded-xl border border-cyan-500/30">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              Eixo X: 1.35x (Giro Horizontal)
            </span>
            <span className="flex items-center gap-1.5 bg-black/60 px-3 py-1.5 rounded-xl border border-cyan-500/30">
              <span className="w-2 h-2 rounded-full bg-blue-400 animate-ping" />
              Eixo Y: 1.65x (Puxada Capa)
            </span>
            <span className="flex items-center gap-1.5 bg-black/60 px-3 py-1.5 rounded-xl border border-cyan-500/30">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              Polling Rate Virtual: 1000 Hz
            </span>
          </div>
        )}
      </div>

      {/* 🎯 4. SELETOR DE ESTILOS DE JOGO (XITADA, HEADSHOT, RUSH, BALANCED, ETC.) */}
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
              SELETOR DE ESTILO DE JOGO
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Escolha a curva de sensibilidade ideal para o seu estilo de trocação
            </p>
          </div>

          <span className="text-xs font-mono font-bold text-cyan-400 uppercase">
            Estilo: {activeProfile}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 mt-4">
          {PROFILES.map((p) => {
            const Icon = p.icon;
            const isSelected = activeProfile === p.id;
            const isXitada = p.id === 'XITADA';

            return (
              <button
                key={p.id}
                onClick={() => handleSelectProfile(p.id)}
                className={`p-3 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center justify-between space-y-2 relative overflow-hidden ${
                  isSelected
                    ? isXitada
                      ? 'bg-gradient-to-b from-cyan-950/90 to-blue-950/90 border-cyan-400 text-white shadow-xl shadow-cyan-950/60 scale-[1.03] ring-2 ring-cyan-400/50'
                      : 'bg-violet-950/70 border-violet-500 text-white shadow-lg shadow-violet-950/50 scale-[1.02]'
                    : 'bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700'
                }`}
              >
                {p.tag && (
                  <span className={`text-[8px] font-black uppercase px-1.5 py-0.2 rounded-full ${
                    isXitada
                      ? 'bg-cyan-400 text-black animate-pulse'
                      : 'bg-zinc-800 text-zinc-300'
                  }`}>
                    {p.tag}
                  </span>
                )}

                <div
                  className={`p-2.5 rounded-xl transition-all ${
                    isSelected
                      ? isXitada ? 'bg-cyan-500 text-black' : 'bg-violet-600 text-white'
                      : 'bg-black/60 text-zinc-400'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>

                <span className="text-[11px] font-black tracking-wider uppercase">{p.title}</span>
              </button>
            );
          })}
        </div>

        {/* Generate / Calculate Sensi Action Button */}
        <div className="pt-5">
          <button
            onClick={handleCalculateXitada}
            className="w-full py-4 rounded-2xl font-black text-sm uppercase tracking-wider transition-all duration-300 shadow-2xl flex items-center justify-center gap-2 cursor-pointer bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 hover:from-cyan-400 hover:to-violet-500 text-white shadow-cyan-950/60 active:scale-[0.99] group"
          >
            <IconMaxPower size={20} className="text-cyan-300 group-hover:scale-120 group-hover:text-white transition-transform" active={true} />
            <span>⚡ CALCULAR SENSIBILIDADE XITADA ({selectedDpi} DPI • 0–200)</span>
          </button>
        </div>
      </div>

      {/* 📊 5. MATRIZ DE SENSIBILIDADE (0–200) COM AJUSTES INDIVIDUAIS */}
      <div
        className={`rounded-3xl p-5 sm:p-6 border transition-all ${
          isDark
            ? 'bg-zinc-950/85 border-white/[0.08] shadow-2xl backdrop-blur-2xl'
            : 'bg-white border-black/[0.08] shadow-lg'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-800">
          <div>
            <h2 className="text-base sm:text-lg font-black text-white tracking-wider uppercase flex items-center gap-2">
              RESULTADO DA SENSIBILIDADE (ESCALA OFICIAL 0–200)
              {activeProfile === 'XITADA' && (
                <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase bg-cyan-950 text-cyan-300 border border-cyan-500/40">
                  XITADA ENGAGED
                </span>
              )}
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Valores calculados especificamente para a física do Garena Free Fire
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onGenerateVariation}
              className="px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-xs font-bold text-zinc-300 border border-white/[0.08] flex items-center gap-1.5 transition-all cursor-pointer"
              title="Gerar micro-variação de ±2 pontos"
            >
              <RotateCcw className="w-3.5 h-3.5 text-cyan-400" />
              <span>Micro-Variação</span>
            </button>
          </div>
        </div>

        {/* 6 Grid Sliders for Sensi */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-5">
          {sensiFields.map((field) => (
            <div
              key={field.key}
              className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 hover:border-cyan-500/30 transition-all space-y-3"
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-black tracking-wider uppercase text-white block">
                    {field.label}
                  </span>
                  <span className="text-[10px] text-zinc-500">{field.desc}</span>
                </div>
                <span className={`text-xl font-black font-mono ${field.color}`}>
                  {field.val}
                </span>
              </div>

              {/* Slider */}
              <input
                type="range"
                min={0}
                max={200}
                value={field.val}
                onChange={(e) => handleSliderChange(field.key, Number(e.target.value))}
                className="w-full h-2 bg-black rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />

              <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
                <span>0</span>
                <span>100</span>
                <span>200</span>
              </div>
            </div>
          ))}
        </div>

        {/* Botão de Atirar HUD Size Card */}
        <div className="mt-4 p-4 rounded-2xl bg-gradient-to-r from-cyan-950/40 via-zinc-900/80 to-blue-950/40 border border-cyan-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-cyan-950 text-cyan-300 border border-cyan-500/40">
              <Target className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <span className="text-xs font-black text-white uppercase tracking-wider block">
                TAMANHO RECOMENDADO DO BOTÃO DE ATIRAR
              </span>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                Calibrado para tela de {specs.screenInches}" com {selectedDpi} DPI: libera curso vertical para puxada de capa
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-center px-4 py-2 rounded-xl bg-black border border-cyan-500/40">
              <span className="text-xl font-black font-mono text-cyan-300">
                {currentMatrix.botaoAtirar}%
              </span>
              <span className="text-[9px] text-zinc-400 block uppercase">Tamanho HUD</span>
            </div>

            <div className="w-32">
              <input
                type="range"
                min={35}
                max={70}
                value={currentMatrix.botaoAtirar}
                onChange={(e) => handleSliderChange('botaoAtirar', Number(e.target.value))}
                className="w-full h-2 bg-black rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
              <div className="flex justify-between text-[9px] text-zinc-500 font-mono mt-1">
                <span>35%</span>
                <span>70%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
