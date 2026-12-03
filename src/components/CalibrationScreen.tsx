import React, { useState } from 'react';
import {
  SensitivityMatrix,
  FeedbackRating,
  CalibrationSession,
  DeviceSpecs,
  GameplayProfile
} from '../types';
import {
  ArrowRight,
  RotateCcw,
  Sparkles,
  Save,
  Award
} from 'lucide-react';
import {
  IconDpiTarget,
  IconLuminousCheck
} from './VoidcoreIcons';
import { applyCalibrationFeedback, generateVoidcoreSensitivity } from '../core/voidcoreEngine';

interface CalibrationScreenProps {
  specs: DeviceSpecs;
  currentMatrix: SensitivityMatrix;
  profile: GameplayProfile;
  onCalibrationFinished: (finalMatrix: SensitivityMatrix) => void;
}

export const CalibrationScreen: React.FC<CalibrationScreenProps> = ({
  specs,
  currentMatrix,
  profile,
  onCalibrationFinished
}) => {
  const [session, setSession] = useState<CalibrationSession>(() => ({
    id: `calib_${Date.now()}`,
    step: 1,
    device: `${specs.brand} ${specs.model}`,
    profile,
    initialMatrix: { ...currentMatrix },
    currentMatrix: { ...currentMatrix },
    history: [],
    isComplete: false
  }));

  const [lastFeedback, setLastFeedback] = useState<FeedbackRating | null>(null);
  const [lastNote, setLastNote] = useState<string>('');
  const [isSaved, setIsSaved] = useState(false);

  const handleFeedback = (feedback: FeedbackRating) => {
    setLastFeedback(feedback);

    if (feedback === 'PERFEITA') {
      setSession(prev => ({
        ...prev,
        step: 5,
        isComplete: true,
        history: [
          ...prev.history,
          {
            step: prev.step,
            matrix: { ...prev.currentMatrix },
            feedback,
            appliedAdjustment: 'Mira calibrada no ponto ideal pelo usuário.',
            timestamp: new Date().toLocaleTimeString()
          }
        ]
      }));
      setLastNote('Parabéns! Ponto de calibração perfeito atingido.');
      return;
    }

    const { matrix: updatedMatrix, adjustmentNote } = applyCalibrationFeedback(
      session.currentMatrix,
      feedback,
      session.step
    );

    const nextStep = Math.min(session.step + 1, 5) as any;

    setSession(prev => ({
      ...prev,
      step: nextStep,
      currentMatrix: updatedMatrix,
      isComplete: nextStep === 5,
      history: [
        ...prev.history,
        {
          step: prev.step,
          matrix: { ...prev.currentMatrix },
          feedback,
          appliedAdjustment: adjustmentNote,
          timestamp: new Date().toLocaleTimeString()
        }
      ]
    }));

    setLastNote(adjustmentNote);
  };

  const handleReset = () => {
    const fresh = generateVoidcoreSensitivity(specs, profile);
    setSession({
      id: `calib_${Date.now()}`,
      step: 1,
      device: `${specs.brand} ${specs.model}`,
      profile,
      initialMatrix: fresh,
      currentMatrix: fresh,
      history: [],
      isComplete: false
    });
    setLastFeedback(null);
    setLastNote('');
    setIsSaved(false);
  };

  const handleFinish = () => {
    onCalibrationFinished(session.currentMatrix);
    setIsSaved(true);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Calibration Header */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-[#141026] to-[#0c0916] border border-violet-800/40 shadow-xl relative">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-violet-400 animate-pulse" />
              <span className="text-xs font-black tracking-widest text-violet-400 uppercase">
                VOIDCORE CALIBRATION ENGINE
              </span>
            </div>
            <h2 className="text-2xl font-black text-white mt-1">
              CALIBRAR MINHA SENSI
            </h2>
            <p className="text-xs text-zinc-400 mt-1 max-w-xl">
              Ciclo adaptativo de 5 etapas com amortecimento progressivo (damping) para encontrar o ponto exato da sua mira sem mudanças bruscas.
            </p>
          </div>

          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white text-xs font-semibold border border-zinc-700/60 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reiniciar Ciclo</span>
          </button>
        </div>

        {/* Step Progress Bar */}
        <div className="pt-6">
          <div className="flex items-center justify-between text-xs font-extrabold text-zinc-400 mb-2">
            <span>ETAPA {session.step} DE 5</span>
            <span className="text-violet-400">{session.isComplete ? 'CALIBRAÇÃO CONCLUÍDA' : 'AJUSTE DINÂMICO'}</span>
          </div>
          <div className="grid grid-cols-5 gap-1.5 h-2 bg-zinc-800/80 rounded-full overflow-hidden p-0.5">
            {[1, 2, 3, 4, 5].map((s) => (
              <div
                key={s}
                className={`h-full rounded-full transition-all duration-500 ${
                  s <= session.step ? 'bg-gradient-to-r from-violet-500 to-purple-400' : 'bg-zinc-800'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Main Interactive Calibration Arena */}
      {!session.isComplete ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Active Values Card */}
          <div className="p-5 rounded-2xl bg-[#110f1c] border border-violet-900/30 space-y-4">
            <h3 className="text-xs font-black tracking-widest uppercase text-violet-400 flex items-center gap-2">
              <IconDpiTarget size={16} className="text-violet-400" active={true} />
              <span>Sensibilidade Atual (0–200)</span>
            </h3>

            <div className="space-y-2">
              <div className="flex justify-between items-center p-2 rounded-lg bg-zinc-900/60 text-xs">
                <span className="text-zinc-400">GERAL</span>
                <span className="font-extrabold text-white text-base">{session.currentMatrix.geral}</span>
              </div>
              <div className="flex justify-between items-center p-2 rounded-lg bg-zinc-900/60 text-xs">
                <span className="text-zinc-400">PONTO VERMELHO</span>
                <span className="font-extrabold text-violet-300 text-base">{session.currentMatrix.pontoVermelho}</span>
              </div>
              <div className="flex justify-between items-center p-2 rounded-lg bg-zinc-900/60 text-xs">
                <span className="text-zinc-400">MIRA 2X</span>
                <span className="font-extrabold text-white text-base">{session.currentMatrix.mira2x}</span>
              </div>
              <div className="flex justify-between items-center p-2 rounded-lg bg-zinc-900/60 text-xs">
                <span className="text-zinc-400">MIRA 4X</span>
                <span className="font-extrabold text-white text-base">{session.currentMatrix.mira4x}</span>
              </div>
              <div className="flex justify-between items-center p-2 rounded-lg bg-zinc-900/60 text-xs">
                <span className="text-zinc-400">MIRA AWM</span>
                <span className="font-extrabold text-amber-300 text-base">{session.currentMatrix.miraAWM}</span>
              </div>
              <div className="flex justify-between items-center p-2 rounded-lg bg-zinc-900/60 text-xs">
                <span className="text-zinc-400">OLHADINHA</span>
                <span className="font-extrabold text-cyan-300 text-base">{session.currentMatrix.olhadinha}</span>
              </div>
            </div>

            {lastNote && (
              <div className="p-3 rounded-xl bg-violet-950/40 border border-violet-800/40 text-[11px] text-violet-200">
                <strong>Ajuste Aplicado:</strong> {lastNote}
              </div>
            )}
          </div>

          {/* User Feedback Question Form */}
          <div className="lg:col-span-2 p-6 rounded-2xl bg-[#0f0d1a] border border-violet-900/40 space-y-5 flex flex-col justify-between">
            <div>
              <span className="text-xs font-black tracking-widest text-emerald-400 uppercase">
                ETAPA 3: AVALIAÇÃO DE COMPORTAMENTO
              </span>
              <h3 className="text-xl md:text-2xl font-black text-white mt-1">
                Como ficou sua mira ao testar?
              </h3>
              <p className="text-xs text-zinc-400 mt-1">
                Dê alguns tiros no boneco parado e em movimento na ilha de treinamento. Em seguida, selecione o comportamento observado para calibrar o motor:
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                onClick={() => handleFeedback('MUITO_RAPIDA')}
                className="p-3.5 rounded-xl bg-zinc-900/90 hover:bg-rose-950/30 hover:border-rose-500/50 border border-zinc-800 text-left transition-all group"
              >
                <span className="text-xs font-black text-rose-400 block group-hover:translate-x-0.5 transition-transform">
                  Muito Rápida ↗
                </span>
                <span className="text-[11px] text-zinc-400">
                  A mira passa direto da cabeça e vai para o céu
                </span>
              </button>

              <button
                onClick={() => handleFeedback('RAPIDA')}
                className="p-3.5 rounded-xl bg-zinc-900/90 hover:bg-amber-950/30 hover:border-amber-500/50 border border-zinc-800 text-left transition-all group"
              >
                <span className="text-xs font-black text-amber-400 block group-hover:translate-x-0.5 transition-transform">
                  Ligeiramente Rápida ↑
                </span>
                <span className="text-[11px] text-zinc-400">
                  Acerta capa, mas às vezes oscila ou perde precisão
                </span>
              </button>

              <button
                onClick={() => handleFeedback('PERFEITA')}
                className="p-3.5 rounded-xl bg-gradient-to-r from-emerald-950/40 to-teal-950/40 hover:from-emerald-900/40 hover:to-teal-900/40 border border-emerald-500/50 text-left transition-all group sm:col-span-2 shadow-lg shadow-emerald-950/20"
              >
                <span className="text-xs font-black text-emerald-300 flex items-center gap-1.5">
                  <IconLuminousCheck size={16} className="text-emerald-400" active={true} />
                  Perfeita / Clica e Gruda na Cabeça ✓
                </span>
                <span className="text-[11px] text-zinc-400">
                  Sensibilidade travada com conforto máximo e sem espalhar tiros
                </span>
              </button>

              <button
                onClick={() => handleFeedback('LENTA')}
                className="p-3.5 rounded-xl bg-zinc-900/90 hover:bg-blue-950/30 hover:border-blue-500/50 border border-zinc-800 text-left transition-all group"
              >
                <span className="text-xs font-black text-blue-400 block group-hover:translate-x-0.5 transition-transform">
                  Ligeiramente Lenta ↓
                </span>
                <span className="text-[11px] text-zinc-400">
                  Arrasta bem, mas exige muita força física na tela
                </span>
              </button>

              <button
                onClick={() => handleFeedback('MUITO_LENTA')}
                className="p-3.5 rounded-xl bg-zinc-900/90 hover:bg-indigo-950/30 hover:border-indigo-500/50 border border-zinc-800 text-left transition-all group"
              >
                <span className="text-xs font-black text-indigo-400 block group-hover:translate-x-0.5 transition-transform">
                  Muito Lenta ↘
                </span>
                <span className="text-[11px] text-zinc-400">
                  A mira trava no peito do oponente e não sobe
                </span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Completed State */
        <div className="p-8 rounded-2xl bg-gradient-to-b from-[#141224] to-[#0d0b16] border border-violet-500 shadow-2xl text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center mx-auto text-emerald-300 shadow-lg shadow-emerald-900/40">
            <Award className="w-8 h-8" />
          </div>

          <div>
            <h3 className="text-2xl md:text-3xl font-black text-white">
              CALIBRAÇÃO CONCLUÍDA COM SUCESSO!
            </h3>
            <p className="text-xs text-zinc-400 max-w-md mx-auto mt-1">
              O motor adaptativo VOIDCORE estabilizou seus parâmetros de sensibilidade no perfil {session.profile}.
            </p>
          </div>

          {/* Matrix Final Result Grid */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 max-w-2xl mx-auto">
            <div className="p-3 rounded-xl bg-zinc-900/90 border border-zinc-800">
              <span className="text-[10px] font-bold text-zinc-400 block">GERAL</span>
              <span className="text-xl font-black text-white">{session.currentMatrix.geral}</span>
            </div>
            <div className="p-3 rounded-xl bg-zinc-900/90 border border-zinc-800">
              <span className="text-[10px] font-bold text-zinc-400 block">RED DOT</span>
              <span className="text-xl font-black text-violet-300">{session.currentMatrix.pontoVermelho}</span>
            </div>
            <div className="p-3 rounded-xl bg-zinc-900/90 border border-zinc-800">
              <span className="text-[10px] font-bold text-zinc-400 block">2X</span>
              <span className="text-xl font-black text-white">{session.currentMatrix.mira2x}</span>
            </div>
            <div className="p-3 rounded-xl bg-zinc-900/90 border border-zinc-800">
              <span className="text-[10px] font-bold text-zinc-400 block">4X</span>
              <span className="text-xl font-black text-white">{session.currentMatrix.mira4x}</span>
            </div>
            <div className="p-3 rounded-xl bg-zinc-900/90 border border-zinc-800">
              <span className="text-[10px] font-bold text-zinc-400 block">AWM</span>
              <span className="text-xl font-black text-amber-300">{session.currentMatrix.miraAWM}</span>
            </div>
            <div className="p-3 rounded-xl bg-zinc-900/90 border border-zinc-800">
              <span className="text-[10px] font-bold text-zinc-400 block">OLHADINHA</span>
              <span className="text-xl font-black text-cyan-300">{session.currentMatrix.olhadinha}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={handleFinish}
              disabled={isSaved}
              className="px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-violet-900/40 transition-all cursor-pointer"
            >
              {isSaved ? <IconLuminousCheck size={16} className="text-emerald-300" active={true} /> : <Save className="w-4 h-4" />}
              <span>{isSaved ? 'CONFIGURAÇÃO SALVA!' : 'SALVAR NO MEU PERFIL'}</span>
            </button>

            <button
              onClick={handleReset}
              className="px-6 py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 font-bold text-xs uppercase tracking-wider border border-zinc-700/80 transition-all"
            >
              Iniciar Nova Calibração
            </button>
          </div>
        </div>
      )}

      {/* History of changes in this session */}
      {session.history.length > 0 && (
        <div className="p-5 rounded-2xl bg-[#0e0c17] border border-zinc-800 space-y-3">
          <h4 className="text-xs font-black tracking-widest text-zinc-400 uppercase">
            REGISTRO DE AJUSTES NESTA SESSÃO ({session.history.length})
          </h4>
          <div className="space-y-2">
            {session.history.map((h, i) => (
              <div
                key={i}
                className="p-2.5 rounded-lg bg-zinc-900/50 border border-zinc-800/80 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-2">
                  <span className="px-1.5 py-0.5 rounded bg-violet-950 text-violet-300 text-[10px] font-bold">
                    ETAPA {h.step}
                  </span>
                  <span className="text-zinc-200 font-semibold">{h.feedback}</span>
                </div>
                <span className="text-[11px] text-zinc-400 truncate max-w-md">{h.appliedAdjustment}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
