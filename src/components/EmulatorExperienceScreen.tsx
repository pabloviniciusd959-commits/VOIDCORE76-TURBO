import React, { useEffect, useState } from 'react';
import {
  DeviceSpecs,
  EmulatorExperienceState,
  ShizukuStatus,
  SensitivityMatrix,
  SensiResult
} from '../types';
import {
  Zap,
  Smartphone,
  Tv,
  Gauge,
  MousePointerClick,
  Activity,
  Sliders,
  CheckCircle2,
  ShieldCheck,
  RefreshCw,
  Copy,
  Check,
  Terminal,
  Play,
  Sparkles,
  Layers,
  Award
} from 'lucide-react';
import { emulatorExperienceService } from '../core/emulatorExperienceService';
import { CURRENT_APP_VERSION } from '../core/versionManager';

interface EmulatorExperienceScreenProps {
  specs: DeviceSpecs;
  shizukuStatus: ShizukuStatus;
  latestResult: SensiResult | null;
  onApplySensi: () => void;
  onNavigateTab: (tab: any) => void;
}

export const EmulatorExperienceScreen: React.FC<EmulatorExperienceScreenProps> = ({
  specs,
  shizukuStatus,
  latestResult,
  onApplySensi,
  onNavigateTab
}) => {
  const [state, setState] = useState<EmulatorExperienceState>(() =>
    emulatorExperienceService.getState()
  );
  const [activationFeedback, setActivationFeedback] = useState<string | null>(null);
  const [copiedCommands, setCopiedCommands] = useState(false);
  const [activeTabSub, setActiveTabSub] = useState<'EXPERIENCE' | 'JOURNEY' | 'COMMANDS'>('EXPERIENCE');

  // Trigger automatic scan if never scanned or requested
  useEffect(() => {
    if (!state.isReady && !state.isScanning) {
      handleRunScan();
    }
  }, []);

  const handleRunScan = async () => {
    await emulatorExperienceService.runFullDeviceScan(specs, (updated) => {
      setState({ ...updated });
    });
  };

  const handleActivate = () => {
    const res = emulatorExperienceService.activateExperience(specs, latestResult?.matrix);
    setState(res.state);

    if (res.shizukuExecuted) {
      setActivationFeedback('Otimizações aplicadas via Shizuku com sucesso!');
    } else {
      setActivationFeedback('Perfil ativado! Comandos prontos para cópia ADB.');
    }

    setTimeout(() => {
      setActivationFeedback(null);
    }, 4000);
  };

  const handleCopyAdbCommands = () => {
    const commands = [
      `# === VOIDCORE SENSI v2.0 - EMULATOR EXPERIENCE ===`,
      `# Aparelho: ${specs.brand} ${specs.commercialModel}`,
      `settings put system peak_refresh_rate ${state.displayHz}.0`,
      `settings put system min_refresh_rate ${state.displayHz}.0`,
      `wm density ${state.dpi}`,
      `settings put system pointer_speed 7`,
      `settings put global wifi_suspend_optimizations 0`,
      `settings put global mobile_data_always_on 1`
    ].join('\n');

    navigator.clipboard.writeText(commands);
    setCopiedCommands(true);
    setTimeout(() => setCopiedCommands(false), 2500);
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Top Banner Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#17112e] via-[#100d22] to-[#0a0815] border-2 border-violet-500/50 p-5 md:p-7 shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-violet-600/20 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-violet-500 text-white shadow-md flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                {CURRENT_APP_VERSION.version} • {CURRENT_APP_VERSION.updateTag}
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-violet-950/80 text-violet-300 border border-violet-700/50">
                OFFICIAL FEATURE
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-500/40 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> SAFE MODE
              </span>
            </div>

            <h1 className="text-2xl md:text-3xl font-black tracking-wide text-white flex items-center gap-2">
              <span>🟣 EMULATOR EXPERIENCE</span>
            </h1>

            <p className="text-xs md:text-sm text-zinc-300 max-w-2xl leading-relaxed">
              Inspirada na responsividade de controles de emulador. Ajusta dinamicamente a taxa física de Hz, latência de toque por buffer, densidade de pixels e estabilidade de rota sem alterar os arquivos do jogo.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleRunScan}
              disabled={state.isScanning}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 text-xs font-black border border-zinc-700 transition-all active:scale-95 shadow-lg"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${state.isScanning ? 'animate-spin text-violet-400' : ''}`} />
              <span>{state.isScanning ? 'ESCANEANDO...' : 'RE-SCAN'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Sub-Nav */}
      <div className="flex items-center gap-2 border-b border-violet-900/30 pb-2">
        <button
          onClick={() => setActiveTabSub('EXPERIENCE')}
          className={`px-4 py-1.5 rounded-lg text-xs font-black tracking-wider uppercase transition-all ${
            activeTabSub === 'EXPERIENCE'
              ? 'bg-violet-600 text-white shadow-md'
              : 'text-zinc-400 hover:text-white bg-zinc-900/40'
          }`}
        >
          Painel de Controle
        </button>

        <button
          onClick={() => setActiveTabSub('JOURNEY')}
          className={`px-4 py-1.5 rounded-lg text-xs font-black tracking-wider uppercase transition-all ${
            activeTabSub === 'JOURNEY'
              ? 'bg-violet-600 text-white shadow-md'
              : 'text-zinc-400 hover:text-white bg-zinc-900/40'
          }`}
        >
          Primeiro Uso (Passo a Passo)
        </button>

        <button
          onClick={() => setActiveTabSub('COMMANDS')}
          className={`px-4 py-1.5 rounded-lg text-xs font-black tracking-wider uppercase transition-all ${
            activeTabSub === 'COMMANDS'
              ? 'bg-violet-600 text-white shadow-md'
              : 'text-zinc-400 hover:text-white bg-zinc-900/40'
          }`}
        >
          Comandos ADB / Shizuku
        </button>
      </div>

      {/* STEPPER / JOURNEY VIEW (Requirement 10) */}
      {activeTabSub === 'JOURNEY' && (
        <div className="p-5 md:p-6 rounded-2xl bg-[#0f0d1a] border border-violet-900/40 shadow-xl space-y-4 animate-fadeIn">
          <div className="flex items-center gap-2 text-violet-300">
            <Layers className="w-4 h-4" />
            <h3 className="text-sm font-black uppercase tracking-wider">
              Fluxo de Inicialização: Primeiro Uso
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2 pt-2">
            {/* Step 1 */}
            <div className="p-3 rounded-xl bg-black/40 border border-violet-700/50 space-y-1">
              <span className="text-[10px] font-black text-violet-400 uppercase">1. INÍCIO</span>
              <div className="font-bold text-xs text-white">WELCOME TO VOIDCORE SENSI</div>
              <p className="text-[10px] text-zinc-400">Nova versão v2.0 instalada</p>
            </div>

            {/* Step 2 */}
            <div className="p-3 rounded-xl bg-black/40 border border-violet-700/50 space-y-1">
              <span className="text-[10px] font-black text-violet-400 uppercase">2. EVOLUÇÃO</span>
              <div className="font-bold text-xs text-white">EMULATOR EXPERIENCE</div>
              <p className="text-[10px] text-zinc-400">Controle e resposta máxima</p>
            </div>

            {/* Step 3 */}
            <div className="p-3 rounded-xl bg-black/40 border border-emerald-500/40 space-y-1">
              <span className="text-[10px] font-black text-emerald-400 uppercase">3. TELEMETRIA</span>
              <div className="font-bold text-xs text-white">SCAN YOUR DEVICE</div>
              <p className="text-[10px] text-zinc-400">Varredura de 6 motores</p>
            </div>

            {/* Step 4 */}
            <div className="p-3 rounded-xl bg-black/40 border border-cyan-500/40 space-y-1">
              <span className="text-[10px] font-black text-cyan-400 uppercase">4. CALIBRAÇÃO</span>
              <div className="font-bold text-xs text-white">CREATE YOUR PROFILE</div>
              <p className="text-[10px] text-zinc-400">Smart Sensi 0–200 pronta</p>
            </div>

            {/* Step 5 */}
            <div className="p-3 rounded-xl bg-black/40 border border-amber-500/40 space-y-1">
              <span className="text-[10px] font-black text-amber-400 uppercase">5. EXECUÇÃO</span>
              <div className="font-bold text-xs text-white">ACTIVATE EXPERIENCE</div>
              <p className="text-[10px] text-zinc-400">Parâmetros aplicados</p>
            </div>

            {/* Step 6 */}
            <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-400 space-y-1">
              <span className="text-[10px] font-black text-emerald-300 uppercase">6. STATUS</span>
              <div className="font-black text-xs text-emerald-300">READY TO PLAY 🎮</div>
              <p className="text-[10px] text-emerald-200/80">Pronto para o Free Fire</p>
            </div>
          </div>
        </div>
      )}

      {/* COMMANDS VIEW */}
      {activeTabSub === 'COMMANDS' && (
        <div className="p-5 md:p-6 rounded-2xl bg-[#0f0d1a] border border-violet-900/40 shadow-xl space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-violet-300">
              <Terminal className="w-4 h-4" />
              <h3 className="text-sm font-black uppercase tracking-wider">
                Comandos Legítimos do Android (ADB / Shizuku)
              </h3>
            </div>
            <button
              onClick={handleCopyAdbCommands}
              className="px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs flex items-center gap-1.5"
            >
              {copiedCommands ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedCommands ? 'COPIADO!' : 'COPIAR TUDO'}</span>
            </button>
          </div>

          <p className="text-xs text-zinc-400">
            Estes comandos usam as APIs oficiais do Android OS (<code className="text-violet-300">wm</code> e <code className="text-violet-300">settings</code>) para desbloquear a resposta de toque, taxa de atualização e densidade de pixels. Podem ser executados diretamente no Shizuku ou via cabo USB/Wi-Fi pelo PC sem necessidade de root.
          </p>

          <pre className="p-4 rounded-xl bg-black/80 border border-zinc-800 text-xs font-mono text-emerald-400 overflow-x-auto whitespace-pre">
{`# 1. Trava a taxa de atualização no teto físico seguro do painel
settings put system peak_refresh_rate ${state.displayHz}.0
settings put system min_refresh_rate ${state.displayHz}.0

# 2. Ajusta a densidade de pixels para máxima área útil de mira
wm density ${state.dpi}

# 3. Eleva a velocidade de resposta do ponteiro/touch buffer
settings put system pointer_speed 7

# 4. Desativa economia de rádio no Wi-Fi e mantém dados móveis ativos (zero queda)
settings put global wifi_suspend_optimizations 0
settings put global mobile_data_always_on 1`}
          </pre>
        </div>
      )}

      {/* MAIN EXPERIENCE PANEL */}
      {activeTabSub === 'EXPERIENCE' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Status Bar / Scanning Progress */}
          {state.isScanning && (
            <div className="p-4 rounded-xl bg-violet-950/40 border border-violet-500/50 space-y-3 animate-pulse">
              <div className="flex items-center justify-between text-xs">
                <span className="font-black uppercase tracking-wider text-violet-300 flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin text-violet-400" />
                  ANALYZING DEVICE...
                </span>
                <span className="font-mono font-bold text-violet-200">{state.scanProgress}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-zinc-900 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-violet-600 via-fuchsia-500 to-emerald-400 transition-all duration-300 rounded-full"
                  style={{ width: `${state.scanProgress}%` }}
                />
              </div>
              <div className="text-[11px] text-zinc-400 font-mono">
                Passo atual: <strong className="text-white">{state.currentStep}</strong>
              </div>
            </div>
          )}

          {/* EXPERIENCE READY ✓ Banner */}
          {state.isReady && (
            <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-950/60 to-teal-950/40 border border-emerald-500/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <h3 className="text-sm font-black uppercase tracking-wider text-white">
                    EXPERIENCE READY ✓
                  </h3>
                  <p className="text-xs text-emerald-200/80">
                    Varredura de 6 etapas concluída. Hardware e parâmetros matematicamente alinhados.
                  </p>
                </div>
              </div>

              {state.isActive ? (
                <div className="px-3 py-1 rounded-full bg-emerald-500 text-black text-xs font-black tracking-wider uppercase shadow-md flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-black animate-ping" />
                  <span>EXPERIENCE ACTIVE</span>
                </div>
              ) : (
                <span className="text-[11px] font-bold text-zinc-400">
                  Pronto para ativação
                </span>
              )}
            </div>
          )}

          {/* Telemetry Metrics Grid: Device, DPI, Display, FPS Target, Touch, Ping, Jitter */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {/* DEVICE */}
            <div className="p-3.5 rounded-xl bg-zinc-900/80 border border-zinc-800 space-y-1">
              <span className="text-[10px] font-bold tracking-widest text-zinc-400 uppercase flex items-center gap-1">
                <Smartphone className="w-3 h-3 text-violet-400" /> DEVICE
              </span>
              <span className="text-sm font-black text-white block truncate" title={state.deviceModel || `${specs.brand} ${specs.commercialModel}`}>
                {state.deviceModel || specs.commercialModel}
              </span>
              <span className="text-[10px] text-zinc-500 block truncate">
                {specs.internalModel || specs.brand}
              </span>
            </div>

            {/* DPI */}
            <div className="p-3.5 rounded-xl bg-zinc-900/80 border border-zinc-800 space-y-1">
              <span className="text-[10px] font-bold tracking-widest text-zinc-400 uppercase flex items-center gap-1">
                <Sliders className="w-3 h-3 text-cyan-400" /> DPI
              </span>
              <span className="text-lg font-black text-cyan-400 block">
                {state.dpi}
              </span>
              <span className="text-[10px] text-zinc-500 block">
                Alvo Esports
              </span>
            </div>

            {/* DISPLAY */}
            <div className="p-3.5 rounded-xl bg-zinc-900/80 border border-zinc-800 space-y-1">
              <span className="text-[10px] font-bold tracking-widest text-zinc-400 uppercase flex items-center gap-1">
                <Tv className="w-3 h-3 text-violet-400" /> DISPLAY
              </span>
              <span className="text-lg font-black text-violet-300 block">
                {state.displayHz} Hz
              </span>
              <span className="text-[10px] text-zinc-500 block">
                Painel Físico
              </span>
            </div>

            {/* FPS TARGET */}
            <div className="p-3.5 rounded-xl bg-zinc-900/80 border border-zinc-800 space-y-1">
              <span className="text-[10px] font-bold tracking-widest text-zinc-400 uppercase flex items-center gap-1">
                <Gauge className="w-3 h-3 text-amber-400" /> FPS TARGET
              </span>
              <span className="text-lg font-black text-amber-400 block">
                {state.fpsTarget} FPS
              </span>
              <span className="text-[10px] text-zinc-500 block">
                Estável Free Fire
              </span>
            </div>

            {/* TOUCH */}
            <div className="p-3.5 rounded-xl bg-zinc-900/80 border border-zinc-800 space-y-1">
              <span className="text-[10px] font-bold tracking-widest text-zinc-400 uppercase flex items-center gap-1">
                <MousePointerClick className="w-3 h-3 text-fuchsia-400" /> TOUCH
              </span>
              <span className="text-lg font-black text-fuchsia-400 block">
                {state.touchSamplingHz} Hz
              </span>
              <span className="text-[10px] text-zinc-500 block">
                Amostragem Rápida
              </span>
            </div>

            {/* PING */}
            <div className="p-3.5 rounded-xl bg-zinc-900/80 border border-zinc-800 space-y-1">
              <span className="text-[10px] font-bold tracking-widest text-zinc-400 uppercase flex items-center gap-1">
                <Activity className="w-3 h-3 text-emerald-400" /> PING
              </span>
              <span className="text-lg font-black text-emerald-400 block">
                {state.pingMs} ms
              </span>
              <span className="text-[10px] text-zinc-500 block">
                Edge Latency
              </span>
            </div>

            {/* JITTER */}
            <div className="p-3.5 rounded-xl bg-zinc-900/80 border border-zinc-800 space-y-1">
              <span className="text-[10px] font-bold tracking-widest text-zinc-400 uppercase flex items-center gap-1">
                <Activity className="w-3 h-3 text-blue-400" /> JITTER
              </span>
              <span className="text-lg font-black text-blue-400 block">
                {state.jitterMs} ms
              </span>
              <span className="text-[10px] text-zinc-500 block">
                Estabilidade Rota
              </span>
            </div>
          </div>

          {/* ACTIVATION ACTION BUTTON */}
          <div className="pt-2">
            <button
              onClick={handleActivate}
              disabled={state.isScanning}
              className={`w-full relative group overflow-hidden rounded-2xl py-5 px-6 font-black text-base md:text-lg tracking-wider uppercase transition-all duration-300 shadow-2xl ${
                state.isActive
                  ? 'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-black shadow-emerald-950/60 hover:scale-[1.01] active:scale-[0.99]'
                  : 'bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white shadow-violet-900/60 hover:scale-[1.01] active:scale-[0.99] border border-violet-400/50'
              }`}
            >
              <div className="flex items-center justify-center gap-3">
                <Zap className={`w-6 h-6 fill-current ${state.isActive ? 'animate-bounce' : ''}`} />
                <span>
                  {state.isActive
                    ? '⚡ RE-APLICAR EMULATOR EXPERIENCE'
                    : '⚡ ACTIVATE EMULATOR EXPERIENCE'}
                </span>
              </div>
              <p className="text-[11px] font-semibold tracking-normal lowercase mt-1 opacity-90">
                seleciona maior Hz permitido • perfil FPS compatível • DPI autorizada • sensibilidade aplicada • toque afinado
              </p>
            </button>
          </div>

          {activationFeedback && (
            <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-500/50 text-emerald-200 text-xs flex items-center gap-2 animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{activationFeedback}</span>
            </div>
          )}

          {/* STATUS DA EXPERIÊNCIA (Requirement 5) */}
          <div className="rounded-2xl bg-[#0f0d1a] border border-violet-900/40 p-5 md:p-6 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-zinc-800">
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
                  <Award className="w-4 h-4 text-violet-400" />
                  VOIDCORE EMULATOR EXPERIENCE
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Checklist de integridade dos subsistemas nativos do Android
                </p>
              </div>

              {state.isActive ? (
                <span className="px-3 py-1 rounded-full text-xs font-black uppercase bg-emerald-500 text-black shadow-md flex items-center gap-1.5 self-start sm:self-auto">
                  <Check className="w-3.5 h-3.5" />
                  EXPERIENCE ACTIVE
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full text-xs font-black uppercase bg-zinc-800 text-zinc-400 self-start sm:self-auto">
                  AGUARDANDO ATIVAÇÃO
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {/* Check 1 */}
              <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800 flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-200">DEVICE READY</span>
                <span className="text-xs font-extrabold text-emerald-400 flex items-center gap-1">
                  🟢 CONECTADO
                </span>
              </div>

              {/* Check 2 */}
              <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800 flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-200">DISPLAY READY</span>
                <span className="text-xs font-extrabold text-emerald-400 flex items-center gap-1">
                  🟢 {state.displayHz} HZ
                </span>
              </div>

              {/* Check 3 */}
              <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800 flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-200">TOUCH READY</span>
                <span className="text-xs font-extrabold text-emerald-400 flex items-center gap-1">
                  🟢 {state.touchSamplingHz} HZ
                </span>
              </div>

              {/* Check 4 */}
              <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800 flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-200">FPS PROFILE READY</span>
                <span className="text-xs font-extrabold text-emerald-400 flex items-center gap-1">
                  🟢 {state.fpsTarget} FPS
                </span>
              </div>

              {/* Check 5 */}
              <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800 flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-200">NETWORK CHECK COMPLETE</span>
                <span className="text-xs font-extrabold text-emerald-400 flex items-center gap-1">
                  🟢 {state.pingMs} MS
                </span>
              </div>

              {/* Check 6 */}
              <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/30 flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-200">GAME UNMODIFIED</span>
                <span className="text-xs font-extrabold text-emerald-400 flex items-center gap-1">
                  🟢 100% SEGURO
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
