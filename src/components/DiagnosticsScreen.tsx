import React, { useState, useEffect } from 'react';
import { DeviceSpecs, DiagnosticCheck, NetworkBypassState, DnsOptimizationTargetLog } from '../types';
import {
  Activity,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  RefreshCw,
  Zap,
  Globe,
  Radio,
  ArrowRight,
  Clock,
  Sparkles,
  Check
} from 'lucide-react';
import { runVoidcoreDiagnostics } from '../core/diagnosticsService';
import { networkBypassService, DNS_CONFIGS } from '../core/networkBypassService';

interface DiagnosticsScreenProps {
  specs: DeviceSpecs;
  networkState?: NetworkBypassState;
  onUpdateNetworkState?: (state: NetworkBypassState) => void;
}

export const DiagnosticsScreen: React.FC<DiagnosticsScreenProps> = ({
  specs,
  networkState: externalNetworkState,
  onUpdateNetworkState
}) => {
  const [checks, setChecks] = useState<DiagnosticCheck[]>(() => runVoidcoreDiagnostics(specs));
  const [isRunning, setIsRunning] = useState(false);
  const [netState, setNetState] = useState<NetworkBypassState>(() =>
    externalNetworkState || networkBypassService.getState()
  );
  const [isDnsBenchmarking, setIsDnsBenchmarking] = useState(false);
  const [dnsActionFeedback, setDnsActionFeedback] = useState<string | null>(null);

  // Subscribe to live network updates from the Ultra Low Latency engine
  useEffect(() => {
    const unsubscribe = networkBypassService.subscribe((fresh) => {
      setNetState(fresh);
      if (onUpdateNetworkState) {
        onUpdateNetworkState(fresh);
      }
      // Refresh system checks to reflect any new DNS target state
      setChecks(runVoidcoreDiagnostics(specs));
    });

    return () => unsubscribe();
  }, [specs, onUpdateNetworkState]);

  // Keep synced if parent changes props
  useEffect(() => {
    if (externalNetworkState) {
      setNetState(externalNetworkState);
    }
  }, [externalNetworkState]);

  const handleRerun = () => {
    setIsRunning(true);
    setTimeout(() => {
      setChecks(runVoidcoreDiagnostics(specs));
      setIsRunning(false);
    }, 600);
  };

  const handleRunSmartDnsLookup = async () => {
    setIsDnsBenchmarking(true);
    setDnsActionFeedback(null);
    try {
      const target = await networkBypassService.runSmartTop3DnsLookup();
      setDnsActionFeedback(`Auditoria concluída! Alvo mais veloz: ${target.fastestName} (${target.fastestPingMs} ms).`);
      setTimeout(() => setDnsActionFeedback(null), 4500);
    } catch {
      setDnsActionFeedback('Falha momentânea na sondagem. Dados em cache preservados.');
    } finally {
      setIsDnsBenchmarking(false);
      setChecks(runVoidcoreDiagnostics(specs));
    }
  };

  const handleApplyTargetDns = () => {
    const updated = networkBypassService.applyRecommendedDnsTarget();
    setNetState(updated);
    if (onUpdateNetworkState) {
      onUpdateNetworkState(updated);
    }
    setChecks(runVoidcoreDiagnostics(specs));
    setDnsActionFeedback(`✓ ${updated.dnsHost} aplicado como DNS ativo do sistema!`);
    setTimeout(() => setDnsActionFeedback(null), 4000);
  };

  const handleToggleMonitoring = () => {
    const updated = networkBypassService.togglePeriodicDnsMonitoring();
    setNetState(updated);
    if (onUpdateNetworkState) {
      onUpdateNetworkState(updated);
    }
  };

  const passCount = checks.filter((c) => c.status === 'PASS').length;
  const limitedCount = checks.filter((c) => c.status === 'LIMITED').length;
  const failedCount = checks.filter((c) => c.status === 'FAILED').length;

  const currentTarget: DnsOptimizationTargetLog | null = netState.potentialOptimizationTarget;
  const auditLogs = netState.dnsAuditLogs || [];
  const isTargetAlreadyActive =
    currentTarget && currentTarget.fastestProvider === netState.dnsProvider;

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-[#141026] to-[#0c0916] border border-violet-800/40 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-violet-400 animate-pulse" />
            <span className="text-xs font-black tracking-widest text-violet-400 uppercase">
              VOIDCORE DIAGNOSTICS SUITE
            </span>
          </div>
          <h2 className="text-2xl font-black text-white mt-1">
            TESTE DE SISTEMA & COMPATIBILIDADE
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Auditoria de APIs Android, camada Shizuku, integridade de DPI e motor inteligente de DNS.
          </p>
        </div>

        <button
          onClick={handleRerun}
          disabled={isRunning}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-all shadow-md shadow-violet-900/40 cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRunning ? 'animate-spin' : ''}`} />
          <span>{isRunning ? 'Auditoria em Curso...' : 'Repetir Testes'}</span>
        </button>
      </div>

      {/* Summary Score Bar */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/40 text-center">
          <span className="text-[10px] font-bold text-emerald-400 uppercase block">PASS (APROVADO)</span>
          <span className="text-2xl font-black text-white mt-1 block">{passCount}</span>
        </div>

        <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-500/40 text-center">
          <span className="text-[10px] font-bold text-amber-400 uppercase block">LIMITED (PARCIAL)</span>
          <span className="text-2xl font-black text-white mt-1 block">{limitedCount}</span>
        </div>

        <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-500/40 text-center">
          <span className="text-[10px] font-bold text-rose-400 uppercase block">FAILED (FALHA)</span>
          <span className="text-2xl font-black text-white mt-1 block">{failedCount}</span>
        </div>
      </div>

      {/* SMART DNS LOOKUP & OPTIMIZATION TARGET CARD */}
      <div className="p-6 rounded-2xl bg-[#0e0b1c] border border-violet-700/50 shadow-2xl space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-violet-900/40 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-black tracking-wider text-cyan-300 uppercase">
                ULTRA LOW LATENCY ENGINE • SMART DNS LOOKUP
              </span>
            </div>
            <h3 className="text-lg font-black text-white mt-1">
              AUDITORIA CONTÍNUA DE DNS (TOP 3 PROVIDERS)
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Sondagem periódica entre os líderes globais de performance: Cloudflare (1.1.1.1), Google (8.8.8.8) e Quad9 (9.9.9.9).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleToggleMonitoring}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border flex items-center gap-1.5 cursor-pointer ${
                netState.periodicDnsMonitoring
                  ? 'bg-emerald-950/70 text-emerald-300 border-emerald-500/50 hover:bg-emerald-900/50'
                  : 'bg-zinc-900 text-zinc-400 border-zinc-700 hover:text-white'
              }`}
            >
              <Radio
                className={`w-3.5 h-3.5 ${
                  netState.periodicDnsMonitoring ? 'text-emerald-400 animate-pulse' : 'text-zinc-500'
                }`}
              />
              <span>
                {netState.periodicDnsMonitoring
                  ? `Monitoramento Ativo (${netState.dnsMonitoringIntervalSec || 45}s)`
                  : 'Monitoramento Pausado'}
              </span>
            </button>

            <button
              onClick={handleRunSmartDnsLookup}
              disabled={isDnsBenchmarking}
              className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-cyan-600 hover:bg-cyan-500 text-white transition-all shadow-md shadow-cyan-900/40 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isDnsBenchmarking ? 'animate-spin' : ''}`} />
              <span>{isDnsBenchmarking ? 'Medindo RTT...' : 'Executar Lookup Agora'}</span>
            </button>
          </div>
        </div>

        {/* Action Feedback Banner */}
        {dnsActionFeedback && (
          <div className="p-3 rounded-xl bg-cyan-950/50 border border-cyan-500/40 text-xs text-cyan-200 flex items-center gap-2 animate-fadeIn">
            <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>{dnsActionFeedback}</span>
          </div>
        )}

        {/* Target Status Highlight Card */}
        {currentTarget && (
          <div
            className={`p-4 rounded-xl border transition-all ${
              isTargetAlreadyActive
                ? 'bg-emerald-950/25 border-emerald-500/40'
                : 'bg-amber-950/25 border-amber-500/40'
            }`}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                      isTargetAlreadyActive
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    }`}
                  >
                    {isTargetAlreadyActive
                      ? '✓ ALVO IDEAL ATUALMENTE EM USO'
                      : '🎯 POTENCIAL ALVO DE OTIMIZAÇÃO DETECTADO'}
                  </span>
                  <span className="text-[11px] text-zinc-400 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-zinc-500" />
                    Última auditoria: {netState.lastDnsAuditAt || currentTarget.timestamp}
                  </span>
                </div>

                <div className="text-sm font-extrabold text-white flex items-center gap-2">
                  <span>Provedor Mais Veloz:</span>
                  <span className="text-cyan-300 underline underline-offset-2">
                    {currentTarget.fastestName}
                  </span>
                  <span className="text-emerald-400 font-mono text-base">
                    ({currentTarget.fastestPingMs} ms)
                  </span>
                </div>

                <p className="text-xs text-zinc-300 max-w-2xl">{currentTarget.recommendation}</p>
              </div>

              {!isTargetAlreadyActive && (
                <button
                  onClick={handleApplyTargetDns}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-emerald-500 hover:from-amber-400 hover:to-emerald-400 text-zinc-950 text-xs font-black tracking-wide transition-all shadow-lg shadow-amber-950/40 flex items-center justify-center gap-2 shrink-0 cursor-pointer"
                >
                  <Zap className="w-4 h-4 fill-current" />
                  <span>APLICAR ALVO COMO DNS ATIVO (-{currentTarget.potentialGainMs} ms)</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Top 3 Providers Live Comparison Grid */}
        <div className="space-y-2">
          <div className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-violet-400" />
            <span>Métricas Comparativas em Tempo Real (Top 3):</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {(currentTarget?.testedProviders || [
              {
                provider: 'CLOUDFLARE_GAMING',
                name: 'Cloudflare Gaming 1.1.1.1',
                host: '1dot1dot1dot1.cloudflare-dns.com',
                pingMs: 11,
                jitterMs: 1.1,
                status: 'FASTEST'
              },
              {
                provider: 'GOOGLE_DNS',
                name: 'Google Public DNS',
                host: 'dns.google',
                pingMs: 14,
                jitterMs: 1.6,
                status: 'STABLE'
              },
              {
                provider: 'QUAD9',
                name: 'Quad9 Low-Latency',
                host: 'dns.quad9.net',
                pingMs: 16,
                jitterMs: 1.9,
                status: 'RECOMMENDED'
              }
            ]).map((dns) => {
              const isActive = netState.dnsProvider === dns.provider;
              const isFastest = dns.status === 'FASTEST';

              return (
                <div
                  key={dns.provider}
                  className={`p-3.5 rounded-xl border transition-all relative ${
                    isActive
                      ? 'bg-violet-950/40 border-violet-500/60 shadow-lg shadow-violet-950/30'
                      : isFastest
                      ? 'bg-emerald-950/20 border-emerald-500/40'
                      : 'bg-zinc-950/50 border-zinc-800'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-white truncate">{dns.name}</div>
                      <div className="text-[10px] font-mono text-zinc-400 truncate">{dns.host}</div>
                    </div>
                    {isActive ? (
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase bg-violet-600 text-white shrink-0 flex items-center gap-1">
                        <Check className="w-3 h-3" />
                        Ativo
                      </span>
                    ) : isFastest ? (
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shrink-0">
                        ⚡ Mais Rápido
                      </span>
                    ) : (
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-zinc-800 text-zinc-400 shrink-0">
                        {dns.status}
                      </span>
                    )}
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs border-t border-zinc-800/80 pt-2">
                    <div>
                      <span className="text-[10px] text-zinc-500 uppercase font-bold block">Latência RTT</span>
                      <span className="text-sm font-black text-cyan-300">{dns.pingMs} ms</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-zinc-500 uppercase font-bold block">Jitter</span>
                      <span className="text-sm font-bold text-zinc-300">±{dns.jitterMs} ms</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Audit Log Timeline */}
        {auditLogs.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-violet-950">
            <div className="flex items-center justify-between text-xs font-bold text-zinc-400">
              <span className="uppercase tracking-wider">Histórico de Alvos de Otimização Registrados:</span>
              <span className="text-[10px] text-zinc-500">{auditLogs.length} auditorias salvas</span>
            </div>

            <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1 text-xs">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-2 rounded-lg bg-zinc-950/70 border border-zinc-900 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2">
                    <Clock className="w-3 h-3 text-zinc-500 shrink-0" />
                    <span className="font-mono text-[11px] text-zinc-400">{log.timestamp}</span>
                    <span className="font-bold text-white">
                      Alvo: <span className="text-cyan-300">{log.fastestName}</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-emerald-400">{log.fastestPingMs} ms</span>
                    {log.potentialGainMs > 0 ? (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-950/60 text-amber-300 border border-amber-500/30">
                        -{log.potentialGainMs} ms ganho
                      </span>
                    ) : (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-950/60 text-emerald-300 border border-emerald-500/30">
                        Ideal
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Checks List */}
      <div className="space-y-3">
        <div className="text-xs font-black tracking-wider text-zinc-400 uppercase">
          CHECKLIST GERAL DE COMPATIBILIDADE VOIDCORE
        </div>

        {checks.map((check) => {
          let statusBadge = (
            <span className="flex items-center gap-1 text-xs font-extrabold text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded-md border border-emerald-500/40">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>PASS</span>
            </span>
          );

          if (check.status === 'LIMITED') {
            statusBadge = (
              <span className="flex items-center gap-1 text-xs font-extrabold text-amber-400 bg-amber-950/60 px-2.5 py-1 rounded-md border border-amber-500/40">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>LIMITED</span>
              </span>
            );
          } else if (check.status === 'FAILED') {
            statusBadge = (
              <span className="flex items-center gap-1 text-xs font-extrabold text-rose-400 bg-rose-950/60 px-2.5 py-1 rounded-md border border-rose-500/40">
                <XCircle className="w-3.5 h-3.5" />
                <span>FAILED</span>
              </span>
            );
          }

          return (
            <div
              key={check.id}
              className="p-4 rounded-xl bg-[#0f0d19] border border-violet-900/30 space-y-2.5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-violet-950 text-violet-300 border border-violet-800/40">
                    {check.category}
                  </span>
                  <h4 className="text-sm font-extrabold text-white">{check.name}</h4>
                </div>
                <div>{statusBadge}</div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs bg-zinc-950/60 p-2.5 rounded-lg border border-zinc-900">
                <div>
                  <span className="text-zinc-500 block text-[10px] uppercase font-bold">Valor Detectado</span>
                  <span className="text-zinc-200 font-semibold">{check.currentValue}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block text-[10px] uppercase font-bold">Critério / Esperado</span>
                  <span className="text-zinc-400 font-medium">{check.expectedValue}</span>
                </div>
              </div>

              <p className="text-xs text-zinc-400">{check.details}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

