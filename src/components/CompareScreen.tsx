import React, { useState } from 'react';
import { SensitivityMatrix, GameplayProfile } from '../types';
import { GitCompare, ArrowRight, Check, Sparkles } from 'lucide-react';

interface CompareScreenProps {
  currentMatrix: SensitivityMatrix;
  currentProfile: GameplayProfile;
  currentDpi: number;
  currentHz: number;
}

export const CompareScreen: React.FC<CompareScreenProps> = ({
  currentMatrix,
  currentProfile,
  currentDpi,
  currentHz
}) => {
  // Preset comparison candidate
  const [compareTarget, setCompareTarget] = useState<'RUSH' | 'PRECISION' | 'CONTROL'>('PRECISION');

  const presetCandidates: Record<'RUSH' | 'PRECISION' | 'CONTROL', {
    matrix: SensitivityMatrix;
    dpi: number;
    hz: number;
    title: string;
    description: string;
  }> = {
    RUSH: {
      matrix: { geral: 196, pontoVermelho: 190, mira2x: 182, mira4x: 168, miraAWM: 125, olhadinha: 198, botaoAtirar: 44 },
      dpi: 600,
      hz: 120,
      title: 'VOIDCORE RUSH AGGRESSIVE',
      description: 'Velocidade máxima em curta distância e resposta instantânea.'
    },
    PRECISION: {
      matrix: { geral: 174, pontoVermelho: 168, mira2x: 160, mira4x: 148, miraAWM: 105, olhadinha: 170, botaoAtirar: 52 },
      dpi: 480,
      hz: 120,
      title: 'VOIDCORE PRECISION CONTROL',
      description: 'Mira travada e estável para meia e longa distância.'
    },
    CONTROL: {
      matrix: { geral: 165, pontoVermelho: 158, mira2x: 150, mira4x: 140, miraAWM: 95, olhadinha: 160, botaoAtirar: 54 },
      dpi: 411,
      hz: 90,
      title: 'VOIDCORE STEADY CONTROL',
      description: 'Absorção de recuo para armas de rajada contínua como Groza e M4A1.'
    }
  };

  const target = presetCandidates[compareTarget];

  const compareRows = [
    { label: 'Geral', a: currentMatrix.geral, b: target.matrix.geral },
    { label: 'Ponto Vermelho', a: currentMatrix.pontoVermelho, b: target.matrix.pontoVermelho },
    { label: 'Mira 2X', a: currentMatrix.mira2x, b: target.matrix.mira2x },
    { label: 'Mira 4X', a: currentMatrix.mira4x, b: target.matrix.mira4x },
    { label: 'Mira AWM', a: currentMatrix.miraAWM, b: target.matrix.miraAWM },
    { label: 'Olhadinha', a: currentMatrix.olhadinha, b: target.matrix.olhadinha },
    { label: 'Botão de Atirar', a: currentMatrix.botaoAtirar, b: target.matrix.botaoAtirar, suffix: '%' },
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-[#141026] to-[#0c0916] border border-violet-800/40 shadow-xl">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-violet-400 animate-pulse" />
          <span className="text-xs font-black tracking-widest text-violet-400 uppercase">
            VOIDCORE COMPARISON MODE
          </span>
        </div>
        <h2 className="text-2xl font-black text-white mt-1">
          COMPARE SENSI
        </h2>
        <p className="text-xs text-zinc-400 mt-1">
          Compare sua sensibilidade ativa lado a lado com perfis competitivos calibrados para identificar disparidades de arraste.
        </p>

        {/* Target Profile Picker */}
        <div className="flex flex-wrap gap-2 pt-4">
          {(['RUSH', 'PRECISION', 'CONTROL'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setCompareTarget(p)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                compareTarget === p
                  ? 'bg-violet-600 text-white border-violet-400 shadow-md shadow-violet-900/40'
                  : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white'
              }`}
            >
              Comparar com {p}
            </button>
          ))}
        </div>
      </div>

      {/* Comparison Table & Delta Bars */}
      <div className="p-6 rounded-2xl bg-[#0f0d19] border border-violet-900/30 space-y-5">
        <div className="grid grid-cols-3 gap-2 pb-3 border-b border-zinc-800 text-xs font-black uppercase">
          <div className="text-zinc-400">Métrica / Escala 0–200</div>
          <div className="text-center text-violet-300">Sua Ativa ({currentProfile})</div>
          <div className="text-center text-emerald-400">{target.title}</div>
        </div>

        <div className="space-y-3">
          {compareRows.map((row, idx) => {
            const delta = row.a - row.b;
            return (
              <div key={idx} className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800/80 space-y-2">
                <div className="grid grid-cols-3 items-center text-xs font-extrabold">
                  <span className="text-zinc-300">{row.label}</span>
                  <span className="text-center text-white text-base">
                    {row.a}{row.suffix || ''}
                  </span>
                  <div className="text-center flex items-center justify-center gap-1.5">
                    <span className="text-emerald-300 text-base">{row.b}{row.suffix || ''}</span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      delta > 0 ? 'bg-amber-950/60 text-amber-400' : (delta < 0 ? 'bg-cyan-950/60 text-cyan-400' : 'bg-zinc-800 text-zinc-400')
                    }`}>
                      {delta > 0 ? `+${delta}` : (delta < 0 ? `${delta}` : '0')}
                    </span>
                  </div>
                </div>

                {/* Progress bar difference visualizer */}
                <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden flex">
                  <div
                    className="h-full bg-violet-500 rounded-full"
                    style={{ width: `${(row.a / 200) * 100}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary analysis card */}
        <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2 text-xs">
          <div className="flex items-center gap-2 text-violet-300 font-bold">
            <Sparkles className="w-4 h-4" />
            <span>Diagnóstico de Comparação:</span>
          </div>
          <p className="text-zinc-400 leading-relaxed">
            Sua configuração atual possui <strong>{currentMatrix.geral > target.matrix.geral ? 'maior velocidade de giro' : 'maior foco em estabilidade'}</strong> em relação ao perfil {compareTarget}. Para trocas em campo aberto, {compareTarget === 'RUSH' ? 'sua mira atual é mais controlada' : 'sua mira atual é mais rápida para subir capa'}.
          </p>
        </div>
      </div>
    </div>
  );
};
