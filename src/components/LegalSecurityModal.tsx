import React, { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  FileText,
  AlertTriangle,
  X,
  CheckCircle2,
  Info,
  Smartphone,
  ExternalLink
} from 'lucide-react';
import { SecurityRootType } from '../types';

interface LegalSecurityModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'SECURITY' | 'TERMS' | 'PRIVACY' | 'ABOUT';
}

export const LegalSecurityModal: React.FC<LegalSecurityModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'SECURITY'
}) => {
  const [activeTab, setActiveTab] = useState<'SECURITY' | 'TERMS' | 'PRIVACY' | 'ABOUT'>(initialTab);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl animate-fadeIn">
      <div className="relative w-full max-w-lg rounded-3xl bg-zinc-950/95 border border-violet-500/40 shadow-2xl p-6 sm:p-7 text-white overflow-hidden backdrop-blur-2xl">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <h3 className="text-xs font-black tracking-widest uppercase text-emerald-300">
              CENTRAL DE SEGURANÇA & CONFORMIDADE
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-zinc-900 my-4 border border-zinc-800 text-[11px] font-bold">
          <button
            onClick={() => setActiveTab('SECURITY')}
            className={`py-1.5 rounded-lg transition-all cursor-pointer ${
              activeTab === 'SECURITY' ? 'bg-violet-600 text-white shadow-md' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Segurança
          </button>
          <button
            onClick={() => setActiveTab('TERMS')}
            className={`py-1.5 rounded-lg transition-all cursor-pointer ${
              activeTab === 'TERMS' ? 'bg-violet-600 text-white shadow-md' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Termos
          </button>
          <button
            onClick={() => setActiveTab('PRIVACY')}
            className={`py-1.5 rounded-lg transition-all cursor-pointer ${
              activeTab === 'PRIVACY' ? 'bg-violet-600 text-white shadow-md' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Privacidade
          </button>
          <button
            onClick={() => setActiveTab('ABOUT')}
            className={`py-1.5 rounded-lg transition-all cursor-pointer ${
              activeTab === 'ABOUT' ? 'bg-violet-600 text-white shadow-md' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Sobre
          </button>
        </div>

        {/* CONTENT */}
        <div className="py-2 max-h-80 overflow-y-auto pr-1 text-xs text-zinc-300 leading-relaxed space-y-3">
          {activeTab === 'SECURITY' && (
            <div className="space-y-3">
              <div className="p-3.5 rounded-2xl bg-emerald-950/50 border border-emerald-500/40 text-emerald-200">
                <div className="flex items-center gap-2 font-black text-xs uppercase text-emerald-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Ambiente Protegido: SEM ROOT (Padrão 100% Seguro)</span>
                </div>
                <p className="text-[11px] mt-1 text-zinc-300">
                  O VOIDCORE TURBO opera sem modificar partições do sistema e sem injetar código no processo do Garena Free Fire. Não há risco de banimentos anti-cheat.
                </p>
              </div>

              <div className="space-y-2">
                <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">
                  Auditoria de Níveis de Acesso:
                </span>

                <div className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-white block">SEM ROOT (Padrão)</span>
                    <span className="text-[10px] text-zinc-400">APIs nativas do Android, GameManager, WindowManager</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-emerald-950 text-emerald-300 border border-emerald-600/40">
                    ATIVO
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-white block">SHIZUKU / WIRELESS ADB</span>
                    <span className="text-[10px] text-zinc-400">Configuração de peak_refresh_rate e densidade lógica</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-zinc-800 text-zinc-400">
                    STANDBY
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-white block">MAGISK / KERNELSU / APATCH</span>
                    <span className="text-[10px] text-zinc-400">Governors de CPU e clock locking (somente com autorização explícita)</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-zinc-800 text-zinc-500">
                    NÃO DETECTADO
                  </span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'TERMS' && (
            <div className="space-y-2">
              <h4 className="font-black text-white text-sm">Termos de Uso do VOIDCORE TURBO</h4>
              <p>
                1. <strong>Finalidade:</strong> O VOIDCORE TURBO é uma ferramenta de auxílio ao cálculo de sensibilidade, monitoramento de rede e desempenho de hardware para jogos eletrônicos.
              </p>
              <p>
                2. <strong>Zero Modificação de Jogo:</strong> O VOIDCORE não altera memória, APK, pacotes de rede ou regras internas do jogo Free Fire. As configurações recomendadas utilizam as opções legítimas do menu oficial do jogo e opções de desenvolvedor do Android.
              </p>
              <p>
                3. <strong>Garantia de Integridade:</strong> O usuário é o único responsável pela aplicação voluntária das sugestões de sensibilidade e resolução lógica.
              </p>
            </div>
          )}

          {activeTab === 'PRIVACY' && (
            <div className="space-y-2">
              <h4 className="font-black text-white text-sm">Política de Privacidade & Zero Coleta</h4>
              <p>
                1. <strong>Armazenamento Local:</strong> Todos os seus perfis, matrizes de sensibilidade e históricos permanecem exclusivamente na memória local do seu dispositivo (Local Storage).
              </p>
              <p>
                2. <strong>Zero Identificadores Pessoais:</strong> O VOIDCORE não coleta IMEI, número de telefone, localização geográfica nem dados de conta do Google.
              </p>
              <p>
                3. <strong>Sondas de Rede:</strong> O teste de latência e DNS benchmarking apenas mede o Round-Trip Time (RTT) de conexões públicas da Cloudflare e Google, sem tráfego de dados pessoais.
              </p>
            </div>
          )}

          {activeTab === 'ABOUT' && (
            <div className="space-y-3">
              <div className="text-center py-2">
                <h4 className="text-lg font-black text-white">VOIDCORE TURBO</h4>
                <p className="text-xs text-cyan-400 font-mono">Versão Oficial 4.0.0 (Build 2026 Esports)</p>
                <p className="text-[11px] text-zinc-400 mt-1">
                  Engine arquitetado com tecnologia Liquid Core para alta fluidez e estabilidade em 120 FPS / 120 Hz.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 space-y-1 font-mono text-[11px]">
                <div className="flex justify-between">
                  <span className="text-zinc-500">Desenvolvimento:</span>
                  <span className="text-white">VOIDCORE LABS</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Assistente IA:</span>
                  <span className="text-violet-400">VOIDEX Engine v2</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Plataformas:</span>
                  <span className="text-white">Android & Web PWA</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-zinc-800">
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-xs font-bold text-zinc-300 cursor-pointer transition-colors"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};
