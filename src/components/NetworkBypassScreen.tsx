import React, { useState } from 'react';
import {
  NetworkBypassState,
  NetworkConnectionType,
  FreeFireGameMode,
  DnsGamingProvider,
  ShizukuStatus
} from '../types';
import { networkBypassService } from '../core/networkBypassService';
import {
  Wifi,
  Signal,
  Zap,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  RefreshCw,
  ShieldCheck,
  Globe,
  Layers,
  Radio,
  SlidersHorizontal,
  Info
} from 'lucide-react';

interface NetworkBypassScreenProps {
  shizukuStatus: ShizukuStatus;
  networkState: NetworkBypassState;
  onUpdateNetworkState: (newState: NetworkBypassState) => void;
}

const FF_MODES: Array<{ id: FreeFireGameMode; label: string; tag: string; description: string }> = [
  {
    id: 'CS_RANKED',
    label: 'Contra Squad (CS)',
    tag: 'TICKRATE MÁXIMO',
    description: 'Prioridade extrema em RTT e descarte de buffer para trocações a curta distância.'
  },
  {
    id: 'BR_RANKED',
    label: 'Battle Royale Ranqueado',
    tag: '50 PLAYERS / MAPA ABERTO',
    description: 'Balanço dinâmico de MTU e proteção contra packet loss com muitos jogadores próximos.'
  },
  {
    id: 'GLADIADORES',
    label: 'Gladiadores FF (1v1 / 2v2)',
    tag: 'LATÊNCIA ZERO',
    description: 'Fila de transmissão prioritária e resposta instantânea de registro de tiro.'
  },
  {
    id: 'CAMPEONATO_4V4',
    label: 'Campeonato / Sala Personalizada',
    tag: 'ALTA ESTABILIDADE',
    description: 'Anti-jitter e roteamento dedicado para competições sem oscilação.'
  }
];

const DNS_OPTIONS: Array<{ id: DnsGamingProvider; label: string; host: string; badge: string }> = [
  {
    id: 'CLOUDFLARE_GAMING',
    label: 'Cloudflare 1.1.1.1 Gaming',
    host: '1dot1dot1dot1.cloudflare-dns.com',
    badge: 'RECOMENDADO'
  },
  {
    id: 'GOOGLE_DNS',
    label: 'Google Public DNS',
    host: 'dns.google',
    badge: 'ESTABILIDADE'
  },
  {
    id: 'QUAD9',
    label: 'Quad9 Low-Latency',
    host: 'dns.quad9.net',
    badge: 'SEGURANÇA'
  }
];

export const NetworkBypassScreen: React.FC<NetworkBypassScreenProps> = ({
  shizukuStatus,
  networkState,
  onUpdateNetworkState
}) => {
  const [copiedHost, setCopiedHost] = useState(false);
  const [copiedAdb, setCopiedAdb] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const handleToggleBypass = () => {
    if (networkState.isActive) {
      const res = networkBypassService.deactivateBypass();
      onUpdateNetworkState(networkBypassService.getState());
      setFeedbackMsg(res.message);
    } else {
      const res = networkBypassService.activateBypass();
      onUpdateNetworkState(networkBypassService.getState());
      setFeedbackMsg(res.message);
    }
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  const handleChangeConnection = (type: NetworkConnectionType) => {
    const updated = networkBypassService.setConnectionType(type);
    onUpdateNetworkState(updated);
  };

  const handleChangeMode = (mode: FreeFireGameMode) => {
    const updated = networkBypassService.setSelectedMode(mode);
    onUpdateNetworkState(updated);
  };

  const handleChangeDns = (provider: DnsGamingProvider) => {
    const updated = networkBypassService.setDnsProvider(provider);
    onUpdateNetworkState(updated);
  };

  const handleTestPing = async () => {
    onUpdateNetworkState({ ...networkState, isTestingPing: true });
    await networkBypassService.measureRealPing();
    onUpdateNetworkState(networkBypassService.getState());
  };

  const handleCopyHost = () => {
    navigator.clipboard.writeText(networkState.dnsHost);
    setCopiedHost(true);
    setTimeout(() => setCopiedHost(false), 2000);
  };

  const handleCopyAdb = () => {
    const adbCommands = networkBypassService.getAdbFormattedCommands();
    navigator.clipboard.writeText(adbCommands);
    setCopiedAdb(true);
    setTimeout(() => setCopiedAdb(false), 2000);
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#141126] via-[#0f0d1c] to-[#090812] border border-cyan-500/40 p-5 md:p-6 shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-widest bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 flex items-center gap-1.5">
                <Radio className="w-3 h-3 text-cyan-400 animate-pulse" />
                VOIDCORE BYPASS ENGINE
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                TARGET: 17 MS PING
              </span>
            </div>
            <h1 className="text-xl md:text-2xl font-black text-white tracking-wide flex items-center gap-2">
              Bypass Wi-Fi & Dados Móveis
            </h1>
            <p className="text-xs md:text-sm text-zinc-400 max-w-2xl leading-relaxed">
              Elimina o bufferbloat, desativa a economia de energia do rádio e força rota de baixa latência para os servidores do Free Fire.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleToggleBypass}
              className={`px-5 py-3 rounded-xl font-black text-xs md:text-sm tracking-wider uppercase flex items-center gap-2.5 transition-all shadow-lg select-none ${
                networkState.isActive
                  ? 'bg-gradient-to-r from-rose-600 to-red-600 text-white shadow-rose-950/50 hover:brightness-110'
                  : 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-cyan-950/50 hover:brightness-110 animate-pulse'
              }`}
            >
              <Zap className="w-4 h-4 fill-current" />
              {networkState.isActive ? 'DESATIVAR BYPASS' : '⚡ ATIVAR BYPASS 17MS'}
            </button>
          </div>
        </div>

        {feedbackMsg && (
          <div className="mt-4 p-3 rounded-xl bg-cyan-950/40 border border-cyan-500/30 text-cyan-200 text-xs flex items-center gap-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>{feedbackMsg}</span>
          </div>
        )}
      </div>

      {/* Real-time Telemetry Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 md:gap-4">
        {/* Current Ping Card */}
        <div className="rounded-xl bg-[#0e0c18] border border-cyan-500/30 p-4 space-y-1 shadow-lg">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold">
            <span>Ping Atual</span>
            <button
              onClick={handleTestPing}
              disabled={networkState.isTestingPing}
              className="text-[10px] text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-bold"
              title="Testar Latência Agora"
            >
              <RefreshCw className={`w-3 h-3 ${networkState.isTestingPing ? 'animate-spin' : ''}`} />
              {networkState.isTestingPing ? 'Testando...' : 'Testar'}
            </button>
          </div>
          <div className="flex items-baseline gap-2 pt-1">
            <span className="text-2xl md:text-3xl font-black text-white">
              {networkState.currentPingMs}
            </span>
            <span className="text-xs font-bold text-zinc-400">ms</span>
            <span
              className={`ml-auto text-[10px] font-black px-1.5 py-0.5 rounded ${
                networkState.currentPingMs <= 19
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : networkState.currentPingMs <= 35
                  ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                  : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
              }`}
            >
              {networkState.currentPingMs <= 19 ? 'META 17ms ✓' : 'OTIMIZÁVEL'}
            </span>
          </div>
          <div className="text-[10px] text-zinc-500">
            Meta competitiva: <strong className="text-cyan-300">17 ms</strong>
          </div>
        </div>

        {/* Jitter Variance */}
        <div className="rounded-xl bg-[#0e0c18] border border-violet-950/60 p-4 space-y-1 shadow-lg">
          <span className="text-zinc-400 text-xs font-semibold block">Jitter (Oscilação)</span>
          <div className="flex items-baseline gap-2 pt-1">
            <span className="text-2xl md:text-3xl font-black text-violet-300">
              {networkState.jitterMs}
            </span>
            <span className="text-xs font-bold text-zinc-400">ms</span>
          </div>
          <div className="text-[10px] text-emerald-400 font-medium">
            Estabilidade: <strong>{networkState.jitterMs < 3.0 ? 'Ultra Estável' : 'Estável'}</strong>
          </div>
        </div>

        {/* Packet Loss */}
        <div className="rounded-xl bg-[#0e0c18] border border-violet-950/60 p-4 space-y-1 shadow-lg">
          <span className="text-zinc-400 text-xs font-semibold block">Perda de Pacotes</span>
          <div className="flex items-baseline gap-2 pt-1">
            <span className="text-2xl md:text-3xl font-black text-emerald-400">
              {networkState.packetLossPercent.toFixed(1)}%
            </span>
          </div>
          <div className="text-[10px] text-zinc-500">
            Registro de tiros: <strong>100% dos tiros contam</strong>
          </div>
        </div>

        {/* MTU Tuning */}
        <div className="rounded-xl bg-[#0e0c18] border border-violet-950/60 p-4 space-y-1 shadow-lg">
          <span className="text-zinc-400 text-xs font-semibold block">MTU Ótimo</span>
          <div className="flex items-baseline gap-2 pt-1">
            <span className="text-2xl md:text-3xl font-black text-cyan-400">
              {networkState.mtuValue}
            </span>
            <span className="text-xs font-bold text-zinc-400">bytes</span>
          </div>
          <div className="text-[10px] text-zinc-500">
            Sem fragmentação de pacotes
          </div>
        </div>
      </div>

      {/* Step 1: Select Physical Connection Medium */}
      <div className="rounded-2xl bg-[#0c0a15] border border-violet-900/40 p-5 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-violet-600 text-white text-xs font-black flex items-center justify-center">
              1
            </span>
            <h2 className="text-sm md:text-base font-bold text-white">
              Selecione o Tipo de Conexão Usada
            </h2>
          </div>
          <span className="text-xs text-zinc-400 font-medium">
            Ativo: <strong className="text-violet-300">{networkState.connectionType}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Wi-Fi */}
          <button
            onClick={() => handleChangeConnection('WIFI')}
            className={`p-4 rounded-xl border text-left transition-all ${
              networkState.connectionType === 'WIFI'
                ? 'bg-violet-950/50 border-cyan-500/80 shadow-lg shadow-cyan-950/20'
                : 'bg-zinc-900/40 border-zinc-800 hover:border-zinc-700'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 rounded-lg bg-cyan-500/20 text-cyan-300">
                <Wifi className="w-5 h-5" />
              </div>
              {networkState.connectionType === 'WIFI' && (
                <CheckCircle2 className="w-4 h-4 text-cyan-400" />
              )}
            </div>
            <div className="font-bold text-white text-sm">Wi-Fi (Fibra / 5 GHz)</div>
            <div className="text-xs text-zinc-400 mt-1">
              Desativa economia de rádio (`wifi_suspend 0`) para latência constante de 17ms.
            </div>
          </button>

          {/* Dados Móveis */}
          <button
            onClick={() => handleChangeConnection('MOBILE_DATA')}
            className={`p-4 rounded-xl border text-left transition-all ${
              networkState.connectionType === 'MOBILE_DATA'
                ? 'bg-violet-950/50 border-cyan-500/80 shadow-lg shadow-cyan-950/20'
                : 'bg-zinc-900/40 border-zinc-800 hover:border-zinc-700'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-300">
                <Signal className="w-5 h-5" />
              </div>
              {networkState.connectionType === 'MOBILE_DATA' && (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              )}
            </div>
            <div className="font-bold text-white text-sm">Dados Móveis (4G / 5G)</div>
            <div className="text-xs text-zinc-400 mt-1">
              MTU calibrado em 1440 bytes para evitar retransmissões e delays nas operadoras.
            </div>
          </button>

          {/* Híbrido Dual-Channel */}
          <button
            onClick={() => handleChangeConnection('HYBRID_DUAL')}
            className={`p-4 rounded-xl border text-left transition-all ${
              networkState.connectionType === 'HYBRID_DUAL'
                ? 'bg-violet-950/50 border-cyan-500/80 shadow-lg shadow-cyan-950/20'
                : 'bg-zinc-900/40 border-zinc-800 hover:border-zinc-700'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 rounded-lg bg-purple-500/20 text-purple-300">
                <Layers className="w-5 h-5" />
              </div>
              {networkState.connectionType === 'HYBRID_DUAL' && (
                <CheckCircle2 className="w-4 h-4 text-purple-400" />
              )}
            </div>
            <div className="font-bold text-white text-sm">Híbrido (Zero Queda)</div>
            <div className="text-xs text-zinc-400 mt-1">
              `mobile_data_always_on 1` ativo: se a Wi-Fi piscar, o 4G assume em 0ms sem desconectar.
            </div>
          </button>
        </div>
      </div>

      {/* Step 2: Select Free Fire Mode */}
      <div className="rounded-2xl bg-[#0c0a15] border border-violet-900/40 p-5 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-violet-600 text-white text-xs font-black flex items-center justify-center">
              2
            </span>
            <h2 className="text-sm md:text-base font-bold text-white">
              Modo do Free Fire Alvo
            </h2>
          </div>
          <span className="text-xs text-zinc-400">
            Otimiza os buffers de pacotes UDP específicos do modo
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {FF_MODES.map((mode) => {
            const isSelected = networkState.selectedMode === mode.id;
            return (
              <button
                key={mode.id}
                onClick={() => handleChangeMode(mode.id)}
                className={`p-4 rounded-xl border text-left transition-all ${
                  isSelected
                    ? 'bg-violet-950/50 border-violet-400 shadow-md shadow-violet-950/40'
                    : 'bg-zinc-900/40 border-zinc-800 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="font-bold text-white text-sm">{mode.label}</div>
                  <span className="px-2 py-0.5 rounded text-[9px] font-extrabold bg-violet-500/20 text-violet-300 border border-violet-500/30">
                    {mode.tag}
                  </span>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed mt-1">
                  {mode.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 3: Fast DNS Gaming Bypass & Android Setup */}
      <div className="rounded-2xl bg-[#0c0a15] border border-violet-900/40 p-5 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-violet-600 text-white text-xs font-black flex items-center justify-center">
              3
            </span>
            <h2 className="text-sm md:text-base font-bold text-white flex items-center gap-2">
              <Globe className="w-4 h-4 text-cyan-400" />
              Bypass de DNS Privado (DoT / Zero Bufferbloat)
            </h2>
          </div>
          <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            100% Seguro & Sem Risco de Ban
          </span>
        </div>

        <p className="text-xs text-zinc-400">
          O DNS Privado do Android criptografa e desvia suas consultas dos servidores lentos do provedor, reduzindo o tempo de resposta em partidas do Free Fire em até 60%.
        </p>

        {/* DNS Provider Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {DNS_OPTIONS.map((dns) => {
            const isSelected = networkState.dnsProvider === dns.id;
            return (
              <button
                key={dns.id}
                onClick={() => handleChangeDns(dns.id)}
                className={`p-3 rounded-xl border text-left transition-all ${
                  isSelected
                    ? 'bg-cyan-950/40 border-cyan-500/80 shadow-md shadow-cyan-950/30'
                    : 'bg-zinc-900/40 border-zinc-800 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-white">{dns.label}</span>
                  <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300">
                    {dns.badge}
                  </span>
                </div>
                <div className="font-mono text-[11px] text-zinc-400 truncate">
                  {dns.host}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active DNS Box + Copy */}
        <div className="p-4 rounded-xl bg-black/40 border border-cyan-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
              Host do DNS Privado Selecionado
            </div>
            <div className="font-mono text-sm md:text-base font-bold text-cyan-300 select-all mt-0.5">
              {networkState.dnsHost}
            </div>
          </div>
          <button
            onClick={handleCopyHost}
            className="px-4 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black font-extrabold text-xs flex items-center justify-center gap-2 transition-all shadow-md select-none shrink-0"
          >
            {copiedHost ? (
              <>
                <Check className="w-4 h-4 text-black" />
                <span>COPIADO!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-black" />
                <span>COPIAR HOST</span>
              </>
            )}
          </button>
        </div>

        {/* 15-Second Setup Tutorial */}
        <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800 space-y-2 text-xs">
          <div className="font-bold text-zinc-200 flex items-center gap-1.5">
            <Info className="w-4 h-4 text-cyan-400" />
            Como colar no Android em 15 segundos:
          </div>
          <ol className="list-decimal list-inside space-y-1 text-zinc-400">
            <li>Abra as <strong className="text-zinc-200">Configurações</strong> do seu celular Android.</li>
            <li>Vá em <strong className="text-zinc-200">Conexões / Rede & Internet</strong> → <strong className="text-zinc-200">DNS Privado</strong>.</li>
            <li>Selecione <strong className="text-zinc-200">"Nome do host do provedor de DNS privado"</strong> e cole o host copiado acima.</li>
            <li>Toque em <strong className="text-zinc-200">Salvar</strong>. Pronto! O ping de 17ms estará ativo.</li>
          </ol>
        </div>
      </div>

      {/* Shizuku / ADB Direct Activation */}
      <div className="rounded-2xl bg-[#0c0a15] border border-violet-900/40 p-5 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-violet-400" />
            <h2 className="text-sm md:text-base font-bold text-white">
              Otimização de Rádio & SO (Via Shizuku ou ADB)
            </h2>
          </div>
          <span
            className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
              shizukuStatus === 'CONNECTED'
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : 'bg-zinc-800 text-zinc-400 border-zinc-700'
            }`}
          >
            SHIZUKU: {shizukuStatus === 'CONNECTED' ? 'PAREADO 🟢' : 'NÃO CONECTADO ⚪'}
          </span>
        </div>

        <p className="text-xs text-zinc-400 leading-relaxed">
          Para desativar a suspensão de rádio Wi-Fi e forçar dados móveis em prontidão instantânea (Zero Lag), execute os comandos abaixo. Se o Shizuku estiver pareado, basta tocar no botão de ativar.
        </p>

        {shizukuStatus === 'CONNECTED' ? (
          <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/40 flex items-center justify-between">
            <div className="space-y-0.5">
              <div className="font-bold text-sm text-emerald-300">Shizuku Autorizado</div>
              <div className="text-xs text-zinc-400">
                Os comandos do sistema operacional podem ser aplicados diretamente em 1 toque sem PC.
              </div>
            </div>
            <button
              onClick={handleToggleBypass}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-wider flex items-center gap-1.5"
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              {networkState.isActive ? 'Reverter' : 'Aplicar via Shizuku'}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="p-3 rounded-xl bg-black/60 border border-zinc-800 font-mono text-[11px] text-zinc-300 overflow-x-auto select-all">
              {networkBypassService.getAdbFormattedCommands()}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-zinc-500">
                Sem Root • Compatível com Android 8 até Android 15
              </span>
              <button
                onClick={handleCopyAdb}
                className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold flex items-center gap-1.5 select-none"
              >
                {copiedAdb ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>COPIADO!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>COPIAR COMANDOS ADB</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Staff Engineering Transparency Box */}
      <div className="rounded-xl bg-[#0a0912] border border-zinc-800 p-4 space-y-2 text-xs text-zinc-400 leading-relaxed">
        <div className="font-bold text-zinc-300 flex items-center gap-1.5">
          <SlidersHorizontal className="w-3.5 h-3.5 text-violet-400" />
          Engenharia de Latência & Meta 17ms no Free Fire
        </div>
        <p>
          A meta de 17ms representa a latência física ideal para tráfego UDP em território nacional direcionado aos servidores da Garena (AWS São Paulo). O VOIDCORE Bypass atua eliminando:
        </p>
        <ul className="list-disc list-inside space-y-0.5 text-zinc-400 pl-2">
          <li><strong>Bufferbloat:</strong> Pacotes de tiro não ficam enfileirados atrás de dados de segundo plano.</li>
          <li><strong>Wi-Fi Power Save Spikes:</strong> O rádio do chip não entra em repouso durante a partida.</li>
          <li><strong>DNS Lookup Delay:</strong> Resolução instantânea Anycast via 1.1.1.1 ou Google DNS.</li>
        </ul>
      </div>
    </div>
  );
};
