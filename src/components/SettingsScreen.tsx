import React, { useState } from 'react';
import {
  Trash2,
  RotateCcw,
  Volume2,
  Info,
  Check,
  Smartphone
} from 'lucide-react';
import {
  IconTechSettings,
  IconTechShield,
  IconStopSquare,
  IconLuminousCheck,
  IconTriangleAlert
} from './VoidcoreIcons';
import { shizukuManager } from '../core/shizukuService';

interface SettingsScreenProps {
  onClearHistory: () => void;
  onResetAllData: () => void;
  onRestoreDpi: () => void;
  onShowWelcomeAgain?: () => void;
  onOpenUpdateModal?: () => void;
  onOpenLegalSecurityModal?: () => void;
  onOpenAuthModal?: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  onClearHistory,
  onResetAllData,
  onRestoreDpi,
  onShowWelcomeAgain,
  onOpenUpdateModal,
  onOpenLegalSecurityModal,
  onOpenAuthModal
}) => {
  const [hapticFeedback, setHapticFeedback] = useState(true);
  const [soundEffects, setSoundEffects] = useState(true);
  const [confirmClear, setConfirmClear] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const handleResetDpiAction = () => {
    onRestoreDpi();
    setFeedbackMsg('Comando de restauração de DPI disparado com sucesso!');
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  const handleClearHistoryAction = () => {
    onClearHistory();
    setFeedbackMsg('Histórico de sensibilidade e perfis apagados.');
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  const handleFullResetAction = () => {
    onResetAllData();
    setConfirmClear(false);
    setFeedbackMsg('Todos os dados locais e preferências foram redefinidos para o padrão de fábrica.');
    setTimeout(() => setFeedbackMsg(null), 3500);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-[#141026] to-[#0c0916] border border-violet-800/40 shadow-xl">
        <div className="flex items-center gap-2">
          <IconTechSettings size={18} className="text-violet-400" active={true} />
          <span className="text-xs font-black tracking-widest text-violet-400 uppercase">
            CONFIGURAÇÕES & INTEGRIDADE
          </span>
        </div>
        <h2 className="text-2xl font-black text-white mt-1">
          SETTINGS & PRIVACY
        </h2>
        <p className="text-xs text-zinc-400 mt-1">
          Preferências da interface, governança de dados locais e garantias de segurança.
        </p>
      </div>

      {feedbackMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-950/50 border border-emerald-500/50 text-xs text-emerald-300 font-bold flex items-center gap-2">
          <IconLuminousCheck size={18} className="text-emerald-400 shrink-0" active={true} />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {/* Privacy Policy & Offline Guarantee Card */}
      <div className="p-6 rounded-2xl bg-[#0f0d19] border border-violet-900/30 space-y-4">
        <div className="flex items-center gap-2">
          <IconTechShield size={20} className="text-emerald-400" active={true} />
          <h3 className="text-base font-black tracking-wider text-white uppercase">
            Privacidade & Processamento Local
          </h3>
        </div>

        <div className="space-y-3 text-xs text-zinc-400 leading-relaxed">
          <p>
            • <strong>Processamento 100% Offline:</strong> Todos os cálculos da heurística do VOIDCORE TURBO ENGINE são processados na CPU do seu celular. Suas configurações pessoais de sensibilidade não são transmitidas para bancos externos sem autorização.
          </p>
          <p>
            • <strong>Zero Modificação de Jogo:</strong> O VOIDCORE TURBO não acessa, altera ou injeta arquivos na pasta do Free Fire (<code className="text-cyan-300">/Android/data/com.dts.freefireth</code>). O aplicativo trabalha exclusivamente calibrando a resolução, DPI, conexão de rede e resposta física do Android.
          </p>
          <p>
            • <strong>Uso do Shizuku:</strong> A integração com o serviço Shizuku limita-se à execução da API nativa do Android <code className="text-violet-300">wm density</code> para alterar a densidade da tela a pedido expresso do usuário.
          </p>
        </div>
      </div>

      {/* Interactive Preferences */}
      <div className="p-6 rounded-2xl bg-[#0f0d19] border border-violet-900/30 space-y-4">
        <h3 className="text-base font-black tracking-wider text-white uppercase flex items-center gap-2">
          <IconTechSettings size={20} className="text-violet-400" />
          <span>Preferências da Aplicação</span>
        </h3>

        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-900/70 border border-zinc-800">
            <div>
              <span className="text-xs font-bold text-white block">Feedback Háptico / Vibração</span>
              <span className="text-[11px] text-zinc-400">Vibrar ao gerar sensibilidade e mudar sliders</span>
            </div>
            <button
              onClick={() => setHapticFeedback(!hapticFeedback)}
              className={`w-11 h-6 rounded-full transition-colors relative p-1 ${
                hapticFeedback ? 'bg-violet-600' : 'bg-zinc-800'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform ${
                  hapticFeedback ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-900/70 border border-zinc-800">
            <div>
              <span className="text-xs font-bold text-white block">Sons Gamer de Confirmação</span>
              <span className="text-[11px] text-zinc-400">Micro-sons futuristas ao aplicar parâmetros</span>
            </div>
            <button
              onClick={() => setSoundEffects(!soundEffects)}
              className={`w-11 h-6 rounded-full transition-colors relative p-1 ${
                soundEffects ? 'bg-violet-600' : 'bg-zinc-800'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform ${
                  soundEffects ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Official Update & Emulator Experience */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-violet-950/40 via-[#120d24] to-[#0d091a] border border-violet-500/40 space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-violet-500 text-white shadow-md mb-1">
              MAJOR UPDATE • v2.0
            </div>
            <h3 className="text-base font-black tracking-wider text-white uppercase flex items-center gap-2">
              <span>⚡ ATUALIZAÇÃO DO VOIDCORE</span>
            </h3>
            <p className="text-xs text-zinc-300 mt-1">
              Design Liquid Core, Game Space, Monitor FPS/Hz, Guarda Térmica e estabilidade a 120 FPS.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onOpenUpdateModal && (
              <button
                onClick={onOpenUpdateModal}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-violet-950/60 transition-all active:scale-95 cursor-pointer"
              >
                ATUALIZAR AGORA
              </button>
            )}
            {onShowWelcomeAgain && (
              <button
                onClick={onShowWelcomeAgain}
                className="px-3.5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white font-bold text-xs uppercase tracking-wider border border-zinc-800 transition-all cursor-pointer"
              >
                TOUR
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Commercial Compliance & Legal */}
      <div className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-black tracking-wider text-white uppercase flex items-center gap-2">
              <IconTechShield size={20} className="text-emerald-400" active={true} />
              <span>Segurança, Termos & Perfil</span>
            </h3>
            <p className="text-xs text-zinc-400 mt-1">
              Auditoria de permissões, política de zero telemetria e personalização da conta gamer.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onOpenAuthModal && (
              <button
                onClick={onOpenAuthModal}
                className="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-cyan-300 text-xs font-bold border border-zinc-700 transition-all cursor-pointer"
              >
                Perfil Gamer
              </button>
            )}
            {onOpenLegalSecurityModal && (
              <button
                onClick={onOpenLegalSecurityModal}
                className="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-emerald-300 text-xs font-bold border border-zinc-700 transition-all cursor-pointer"
              >
                Termos & Root
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Danger Zone / Data Reset */}
      <div className="p-6 rounded-2xl bg-zinc-900/40 border border-zinc-800 space-y-4">
        <h3 className="text-base font-black tracking-wider text-rose-400 uppercase flex items-center gap-2">
          <Trash2 className="w-5 h-5" />
          <span>Gestão de Armazenamento Local</span>
        </h3>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-zinc-900/80 border border-zinc-800">
          <div>
            <span className="text-xs font-bold text-white block">Restaurar DPI de Fábrica</span>
            <span className="text-[11px] text-zinc-400">Reverte o valor de densidade do Android para o padrão original</span>
          </div>
          <button
            onClick={handleResetDpiAction}
            className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-200 border border-zinc-700 transition-colors shrink-0"
          >
            Restaurar DPI Original
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-zinc-900/80 border border-zinc-800">
          <div>
            <span className="text-xs font-bold text-white block">Limpar Histórico de Sensibilidade</span>
            <span className="text-[11px] text-zinc-400">Apaga todas as configurações e testes salvos</span>
          </div>
          <button
            onClick={handleClearHistoryAction}
            className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-rose-950 text-xs font-bold text-rose-300 border border-zinc-700 hover:border-rose-700 transition-colors shrink-0"
          >
            Apagar Histórico
          </button>
        </div>

        {!confirmClear ? (
          <button
            onClick={() => setConfirmClear(true)}
            className="w-full p-3 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800/50 text-rose-300 text-xs font-black uppercase tracking-wider transition-colors"
          >
            Redefinir Todo o Aplicativo
          </button>
        ) : (
          <div className="p-4 rounded-xl bg-rose-950/70 border border-rose-600 text-center space-y-3">
            <span className="text-xs font-black text-white block uppercase">
              Confirmar Exclusão de Todos os Dados Locais?
            </span>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={handleFullResetAction}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold"
              >
                Sim, Limpar Tudo
              </button>
              <button
                onClick={() => setConfirmClear(false)}
                className="px-4 py-2 rounded-lg bg-zinc-800 text-zinc-300 text-xs font-bold"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Build Info */}
      <div className="text-center text-[11px] text-zinc-400 space-y-1">
        <p className="font-extrabold text-cyan-300 tracking-wider">
          VOIDCORE TURBO v4.0 • ULTRON CORE EDITION
        </p>
        <p>Motor de Rede & Desempenho 120 FPS • Safe Mode • Compatível com Free Fire OB47+</p>
      </div>
    </div>
  );
};
