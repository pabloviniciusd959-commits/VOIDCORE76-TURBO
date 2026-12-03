import React, { useState, useEffect } from 'react';
import {
  IconAiAssistant,
  IconVoiceControl,
  IconStopSquare,
  IconLuminousCheck,
  IconTriangleAlert,
  IconMaxPower,
  IconDpiTarget,
  IconGaming,
  IconTechSettings,
  IconHistory
} from './VoidcoreIcons';
import { X, Sparkles, Volume2 } from 'lucide-react';

interface VoiceAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExecuteCommand?: (cmd: string) => void;
}

export const VoiceAssistantModal: React.FC<VoiceAssistantModalProps> = ({
  isOpen,
  onClose,
  onExecuteCommand
}) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);
  const [audioLevel, setAudioLevel] = useState<number[]>([40, 65, 90, 75, 50, 85, 30]);

  useEffect(() => {
    if (!isOpen) {
      setIsListening(false);
      setTranscript('');
      setFeedback(null);
      return;
    }

    // Dynamic wave animation when listening
    let interval: any;
    if (isListening) {
      interval = setInterval(() => {
        setAudioLevel([
          Math.floor(25 + Math.random() * 70),
          Math.floor(35 + Math.random() * 65),
          Math.floor(50 + Math.random() * 50),
          Math.floor(40 + Math.random() * 60),
          Math.floor(30 + Math.random() * 70),
          Math.floor(55 + Math.random() * 45),
          Math.floor(20 + Math.random() * 60)
        ]);
      }, 120);
    } else {
      setAudioLevel([20, 30, 25, 40, 25, 30, 20]);
    }

    return () => clearInterval(interval);
  }, [isOpen, isListening]);

  if (!isOpen) return null;

  const handleStartListening = () => {
    setIsListening(true);
    setTranscript('Ouvindo comando de voz...');
    setFeedback(null);

    // Simulated speech recognition timeout
    setTimeout(() => {
      setIsListening(false);
      setTranscript('"Ativar modo Turbo 120 FPS e calibrar sensi para Capa"');
      setFeedback({
        type: 'success',
        message: 'Comando reconhecido e executado com sucesso!'
      });
      onExecuteCommand?.('TURBO_120FPS');
    }, 2800);
  };

  const handleStopListening = () => {
    setIsListening(false);
    setTranscript('Comando de voz interrompido pelo usuário.');
    setFeedback({
      type: 'info',
      message: 'Escuta finalizada.'
    });
  };

  const handleQuickCommand = (cmdText: string, executionKey: string) => {
    setTranscript(`"${cmdText}"`);
    setFeedback({
      type: 'success',
      message: `Comando "${cmdText}" executado com sucesso no motor VOIDCORE.`
    });
    onExecuteCommand?.(executionKey);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-xl animate-fadeIn">
      <div className="relative w-full max-w-lg rounded-3xl bg-zinc-950/95 border border-cyan-500/40 shadow-2xl p-5 sm:p-6 text-white overflow-hidden backdrop-blur-2xl">
        {/* Glow lights */}
        <div className="absolute -top-24 -left-24 w-56 h-56 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-56 h-56 bg-violet-600/20 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-2xl bg-cyan-950/70 border border-cyan-500/40 text-cyan-400">
              <IconAiAssistant size={22} active={isListening} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-black tracking-wider uppercase bg-gradient-to-r from-white via-cyan-200 to-violet-300 bg-clip-text text-transparent">
                  VOIDEX AI & CONTROLE DE VOZ
                </h3>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase bg-cyan-600/30 text-cyan-300 border border-cyan-500/40">
                  ONLINE
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 font-semibold mt-0.5">
                Assistente de performance por comando sonoro e IA
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Center Voice Waveform & Microphone Visualizer */}
        <div className="py-6 flex flex-col items-center justify-center text-center space-y-4">
          <div className="relative flex items-center justify-center">
            {/* Concentric rings */}
            {isListening && (
              <>
                <div className="absolute w-36 h-36 rounded-full bg-cyan-500/20 blur-md animate-ping pointer-events-none" />
                <div className="absolute w-28 h-28 rounded-full bg-violet-500/30 blur-sm animate-pulse pointer-events-none" />
              </>
            )}

            {/* Main Interactive Mic Button */}
            <button
              onClick={isListening ? handleStopListening : handleStartListening}
              className={`relative z-10 w-24 h-24 rounded-full p-1 transition-all duration-300 shadow-2xl cursor-pointer ${
                isListening
                  ? 'bg-gradient-to-tr from-rose-600 via-violet-600 to-cyan-400 scale-105 shadow-cyan-500/50'
                  : 'bg-gradient-to-tr from-violet-700 via-indigo-900 to-cyan-500 hover:scale-105 shadow-violet-950/60'
              }`}
            >
              <div className="w-full h-full rounded-full bg-zinc-950/90 border border-white/20 flex flex-col items-center justify-center text-center">
                {isListening ? (
                  <IconStopSquare size={36} className="text-rose-400" active={true} />
                ) : (
                  <IconVoiceControl size={36} className="text-cyan-400" active={false} />
                )}
                <span className="text-[9px] font-black uppercase tracking-wider text-zinc-300 mt-1">
                  {isListening ? 'PARAR' : 'FALAR'}
                </span>
              </div>
            </button>
          </div>

          {/* Dynamic Audio Waves Bar Visualizer */}
          <div className="flex items-center gap-1.5 h-10 px-4 py-1.5 rounded-2xl bg-zinc-900/60 border border-zinc-800">
            {audioLevel.map((height, i) => (
              <span
                key={i}
                style={{ height: `${height}%` }}
                className={`w-1.5 rounded-full transition-all duration-100 ${
                  isListening
                    ? i % 2 === 0
                      ? 'bg-cyan-400 shadow-[0_0_6px_rgba(34,211,238,0.8)]'
                      : 'bg-violet-400 shadow-[0_0_6px_rgba(168,85,247,0.8)]'
                    : 'bg-zinc-700'
                }`}
              />
            ))}
          </div>

          {/* Transcript / Subtitle */}
          <div className="w-full max-w-sm px-4 py-2.5 rounded-2xl bg-black/50 border border-zinc-800/80 text-xs font-mono text-zinc-300">
            {transcript || 'Toque no microfone e diga um comando ou selecione um atalho abaixo.'}
          </div>

          {/* Status Feedback Pill */}
          {feedback && (
            <div
              className={`w-full max-w-sm p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 animate-fadeIn ${
                feedback.type === 'success'
                  ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300'
                  : feedback.type === 'error'
                  ? 'bg-rose-950/70 border-rose-500/50 text-rose-300'
                  : 'bg-zinc-900 border-zinc-700 text-zinc-300'
              }`}
            >
              {feedback.type === 'success' && <IconLuminousCheck size={18} className="text-emerald-400" active={true} />}
              {feedback.type === 'error' && <IconTriangleAlert size={18} className="text-rose-400" active={true} />}
              <span>{feedback.message}</span>
            </div>
          )}
        </div>

        {/* Quick Voice Command Action Buttons */}
        <div className="space-y-2 pt-2 border-t border-white/[0.06]">
          <span className="text-[10px] font-black tracking-widest uppercase text-zinc-400 block">
            COMANDOS RÁPIDOS SUGERIDOS:
          </span>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              onClick={() => handleQuickCommand('Ativar Potência Máxima 120 FPS', 'TURBO')}
              className="p-2.5 rounded-xl bg-zinc-900/70 hover:bg-zinc-800 border border-cyan-500/30 hover:border-cyan-400 text-left flex items-center gap-2 transition-all cursor-pointer group"
            >
              <IconMaxPower size={18} className="text-cyan-400 group-hover:scale-110 transition-transform" />
              <span className="font-bold text-[11px] text-zinc-200">Potência Máxima</span>
            </button>

            <button
              onClick={() => handleQuickCommand('Calibrar Sensi de Capa', 'SENSI')}
              className="p-2.5 rounded-xl bg-zinc-900/70 hover:bg-zinc-800 border border-violet-500/30 hover:border-violet-400 text-left flex items-center gap-2 transition-all cursor-pointer group"
            >
              <IconDpiTarget size={18} className="text-violet-400 group-hover:scale-110 transition-transform" />
              <span className="font-bold text-[11px] text-zinc-200">Calibrar Sensi</span>
            </button>

            <button
              onClick={() => handleQuickCommand('Iniciar Game Space Free Fire', 'GAME')}
              className="p-2.5 rounded-xl bg-zinc-900/70 hover:bg-zinc-800 border border-emerald-500/30 hover:border-emerald-400 text-left flex items-center gap-2 transition-all cursor-pointer group"
            >
              <IconGaming size={18} className="text-emerald-400 group-hover:scale-110 transition-transform" />
              <span className="font-bold text-[11px] text-zinc-200">Iniciar Jogos</span>
            </button>

            <button
              onClick={() => handleQuickCommand('Interromper e Restaurar Padrões', 'STOP')}
              className="p-2.5 rounded-xl bg-zinc-900/70 hover:bg-zinc-800 border border-rose-500/30 hover:border-rose-400 text-left flex items-center gap-2 transition-all cursor-pointer group"
            >
              <IconStopSquare size={18} className="text-rose-400 group-hover:scale-110 transition-transform" />
              <span className="font-bold text-[11px] text-zinc-200">Interromper Turbo</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
