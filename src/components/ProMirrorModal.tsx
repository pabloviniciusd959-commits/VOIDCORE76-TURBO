import React, { useState } from 'react';
import {
  X,
  Award,
  Sparkles,
  CheckCircle2,
  Copy,
  ChevronRight,
  ShieldCheck,
  Flame,
  UserCheck,
  Sliders
} from 'lucide-react';
import {
  IconDpiTarget,
  IconGaming,
  IconTechShield,
  IconLuminousCheck
} from './VoidcoreIcons';
import {
  PRO_MIRROR_PROFILES,
  TOURNAMENT_PRESETS
} from '../core/adaptiveSensiEngine';
import { ProMirrorProfile, TournamentPreset, SensitivityMatrix } from '../types';
import { ultronVoice } from '../core/ultronVoiceService';

interface ProMirrorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyMatrix: (matrix: SensitivityMatrix, sourceName: string) => void;
}

export const ProMirrorModal: React.FC<ProMirrorModalProps> = ({
  isOpen,
  onClose,
  onApplyMatrix
}) => {
  const [tab, setTab] = useState<'PROS' | 'TOURNAMENTS'>('PROS');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleApplyPro = (pro: ProMirrorProfile) => {
    onApplyMatrix(pro.matrix, pro.playerName);
    ultronVoice.speak(`Sensibilidade de ${pro.playerName} aplicada na escala oficial. Calibração concluída.`);
    setCopiedId(pro.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleApplyTournament = (preset: TournamentPreset) => {
    onApplyMatrix(preset.matrix, preset.title);
    ultronVoice.speak(`Preset oficial ${preset.tournament} aplicado. 100% seguro para campeonatos.`);
    setCopiedId(preset.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-2xl animate-fadeIn overflow-y-auto">
      <div className="relative w-full max-w-2xl rounded-3xl bg-gradient-to-b from-[#120d26] via-[#0c0919] to-[#070512] border border-violet-500/50 shadow-2xl p-5 sm:p-7 text-white flex flex-col gap-4 my-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-violet-950/50 border border-violet-500/40 text-violet-400">
              <Award className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black tracking-wider uppercase text-white flex items-center gap-2">
                PRO MIRROR & PRESETS <span className="text-cyan-400 font-mono text-xs">4.0</span>
              </h3>
              <p className="text-[11px] text-zinc-400">
                Compare e replique configurações verificadas dos maiores jogadores competitivos
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-black/50 border border-white/[0.08]">
          <button
            onClick={() => setTab('PROS')}
            className={`py-2 px-3 rounded-xl font-bold text-xs tracking-wider transition-all cursor-pointer ${
              tab === 'PROS'
                ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            PRO PLAYERS VERIFICADOS
          </button>
          <button
            onClick={() => setTab('TOURNAMENTS')}
            className={`py-2 px-3 rounded-xl font-bold text-xs tracking-wider transition-all cursor-pointer ${
              tab === 'TOURNAMENTS'
                ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            PRESETS DE CAMPEONATO (SAFE)
          </button>
        </div>

        {/* Content Section */}
        <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
          {tab === 'PROS' ? (
            PRO_MIRROR_PROFILES.map((pro) => (
              <div
                key={pro.id}
                className="p-3.5 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.08] transition-all flex flex-col gap-2.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center font-black text-white text-sm shadow-md">
                      {pro.playerName.substring(0, 2)}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h4 className="text-sm font-black text-white">{pro.playerName}</h4>
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-cyan-950/60 text-cyan-300 border border-cyan-500/30">
                          {pro.team}
                        </span>
                        <UserCheck className="w-3.5 h-3.5 text-cyan-400" />
                      </div>
                      <p className="text-[10px] text-zinc-400">
                        {pro.role} • {pro.deviceUsed}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] text-zinc-400 block font-mono">Taxa de Vitória</span>
                    <span className="text-xs font-black text-emerald-400 font-mono">{pro.matchWinsRate}%</span>
                  </div>
                </div>

                {/* Sensi Matrix Grid */}
                <div className="grid grid-cols-6 gap-1 font-mono text-center text-[10px] py-1 bg-black/40 rounded-xl p-1.5">
                  <div>
                    <span className="text-[8px] text-zinc-500 block">GERAL</span>
                    <span className="font-black text-cyan-300">{pro.matrix.geral}</span>
                  </div>
                  <div>
                    <span className="text-[8px] text-zinc-500 block">RED DOT</span>
                    <span className="font-black text-rose-300">{pro.matrix.pontoVermelho}</span>
                  </div>
                  <div>
                    <span className="text-[8px] text-zinc-500 block">MIRA 2X</span>
                    <span className="font-black text-violet-300">{pro.matrix.mira2x}</span>
                  </div>
                  <div>
                    <span className="text-[8px] text-zinc-500 block">MIRA 4X</span>
                    <span className="font-black text-emerald-300">{pro.matrix.mira4x}</span>
                  </div>
                  <div>
                    <span className="text-[8px] text-zinc-500 block">AWM</span>
                    <span className="font-black text-amber-300">{pro.matrix.miraAWM}</span>
                  </div>
                  <div>
                    <span className="text-[8px] text-zinc-500 block">BOTÃO %</span>
                    <span className="font-black text-white">{pro.matrix.botaoAtirar}%</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <p className="text-[10px] text-zinc-400 italic max-w-sm">"{pro.notes}"</p>
                  <button
                    onClick={() => handleApplyPro(pro)}
                    className="py-1.5 px-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-white font-black text-[11px] uppercase tracking-wider flex items-center gap-1.5 shadow-md active:scale-95 transition-all cursor-pointer"
                  >
                    {copiedId === pro.id ? (
                      <>
                        <IconLuminousCheck className="w-3.5 h-3.5 text-white" />
                        <span>APLICADO</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>APLICAR</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))
          ) : (
            TOURNAMENT_PRESETS.map((preset) => (
              <div
                key={preset.id}
                className="p-3.5 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.08] transition-all flex flex-col gap-2.5"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs sm:text-sm font-black text-white">{preset.title}</h4>
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-emerald-950/60 text-emerald-300 border border-emerald-500/40">
                        100% SAFE
                      </span>
                    </div>
                    <p className="text-[10px] text-zinc-400 font-medium">
                      {preset.tournament} • Categoria: {preset.deviceCategory}
                    </p>
                  </div>

                  <button
                    onClick={() => handleApplyTournament(preset)}
                    className="py-1.5 px-3.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-500 hover:from-cyan-500 hover:to-blue-400 text-white font-black text-[11px] uppercase tracking-wider flex items-center gap-1.5 shadow-md active:scale-95 transition-all cursor-pointer"
                  >
                    {copiedId === preset.id ? (
                      <>
                        <IconLuminousCheck className="w-3.5 h-3.5 text-white" />
                        <span>APLICADO</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>APLICAR</span>
                      </>
                    )}
                  </button>
                </div>

                <p className="text-[11px] text-zinc-300 leading-relaxed font-medium">
                  {preset.description}
                </p>

                {/* Sensi Matrix Grid */}
                <div className="grid grid-cols-6 gap-1 font-mono text-center text-[10px] py-1 bg-black/40 rounded-xl p-1.5">
                  <div>
                    <span className="text-[8px] text-zinc-500 block">GERAL</span>
                    <span className="font-black text-cyan-300">{preset.matrix.geral}</span>
                  </div>
                  <div>
                    <span className="text-[8px] text-zinc-500 block">RED DOT</span>
                    <span className="font-black text-rose-300">{preset.matrix.pontoVermelho}</span>
                  </div>
                  <div>
                    <span className="text-[8px] text-zinc-500 block">MIRA 2X</span>
                    <span className="font-black text-violet-300">{preset.matrix.mira2x}</span>
                  </div>
                  <div>
                    <span className="text-[8px] text-zinc-500 block">MIRA 4X</span>
                    <span className="font-black text-emerald-300">{preset.matrix.mira4x}</span>
                  </div>
                  <div>
                    <span className="text-[8px] text-zinc-500 block">AWM</span>
                    <span className="font-black text-amber-300">{preset.matrix.miraAWM}</span>
                  </div>
                  <div>
                    <span className="text-[8px] text-zinc-500 block">BOTÃO %</span>
                    <span className="font-black text-white">{preset.matrix.botaoAtirar}%</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Guarantee */}
        <div className="p-2.5 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 flex items-center gap-2 text-xs text-emerald-300">
          <IconTechShield className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="text-[11px] font-bold">
            Garantia Anti-Ban: Todos os valores trabalham estritamente na escala física nativa 0-200.
          </span>
        </div>
      </div>
    </div>
  );
};
