/**
 * 🤖 ULTRON CORE VOICE ENGINE v4.0
 * Deep, cold, robotic synthesized vocal telemetry & command assistant for Free Fire esports.
 * Powered by Web Audio API cybernetic sound synthesis + Web Speech API.
 */

import { UltronVoiceState, VoiceCommandIntent } from '../types';

type Listener = (state: UltronVoiceState) => void;

class UltronVoiceService {
  private state: UltronVoiceState = {
    isSpeaking: false,
    isListening: false,
    lastMessage: null,
    volume: 1.0,
    pitch: 0.65, // Grave, robótica
    rate: 0.88,  // Fria, cadenciada
    enabled: true
  };

  private listeners: Set<Listener> = new Set();
  private audioCtx: AudioContext | null = null;
  private speechSynth: SpeechSynthesis | null = null;
  private recognition: any = null;

  constructor() {
    if (typeof window !== 'undefined') {
      if ('speechSynthesis' in window) {
        this.speechSynth = window.speechSynthesis;
      }
      this.initRecognition();
    }
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    const fresh = { ...this.state };
    this.listeners.forEach((l) => l(fresh));
  }

  public getState(): UltronVoiceState {
    return { ...this.state };
  }

  public setEnabled(enabled: boolean): void {
    this.state.enabled = enabled;
    if (!enabled && this.speechSynth) {
      this.speechSynth.cancel();
      this.state.isSpeaking = false;
    }
    this.notify();
  }

  public toggleMute(): boolean {
    this.setEnabled(!this.state.enabled);
    return this.state.enabled;
  }

  /**
   * Generates a cold, metallic cybernetic synthesizer ping using Web Audio API
   */
  private playRoboticBeep(): void {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      if (!this.audioCtx) {
        this.audioCtx = new AudioContextClass();
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }

      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const osc2 = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      const filter = this.audioCtx.createBiquadFilter();

      // Cybernetic dual-tone resonant frequency
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(70, now + 0.18);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(420, now);
      osc2.frequency.exponentialRampToValueAtTime(210, now + 0.14);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(800, now);
      filter.Q.setValueAtTime(6, now);

      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start(now);
      osc2.start(now);
      osc.stop(now + 0.24);
      osc2.stop(now + 0.24);
    } catch {
      // AudioContext muted/unsupported
    }
  }

  /**
   * Speak with the cold, deep, robotic tone of Ultron
   */
  public speak(text: string, force = false): Promise<void> {
    return new Promise((resolve) => {
      if (!this.state.enabled && !force) {
        this.state.lastMessage = text;
        this.notify();
        resolve();
        return;
      }

      this.playRoboticBeep();

      if (!this.speechSynth) {
        this.state.lastMessage = text;
        this.notify();
        resolve();
        return;
      }

      // Stop previous utterance
      this.speechSynth.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = this.state.rate;
      utterance.pitch = this.state.pitch; // deep robotic
      utterance.volume = this.state.volume;
      utterance.lang = 'pt-BR';

      // Pick best voice (prefer masculine or deep if available)
      const voices = this.speechSynth.getVoices();
      const ptVoice = voices.find(
        (v) =>
          (v.lang.includes('pt-BR') || v.lang.includes('pt')) &&
          (v.name.toLowerCase().includes('lucas') ||
            v.name.toLowerCase().includes('daniel') ||
            v.name.toLowerCase().includes('felipe') ||
            v.name.toLowerCase().includes('male'))
      ) || voices.find((v) => v.lang.includes('pt-BR') || v.lang.includes('pt')) || voices[0];

      if (ptVoice) {
        utterance.voice = ptVoice;
      }

      this.state.isSpeaking = true;
      this.state.lastMessage = text;
      this.notify();

      utterance.onend = () => {
        this.state.isSpeaking = false;
        this.notify();
        resolve();
      };

      utterance.onerror = () => {
        this.state.isSpeaking = false;
        this.notify();
        resolve();
      };

      try {
        this.speechSynth.speak(utterance);
      } catch {
        this.state.isSpeaking = false;
        this.notify();
        resolve();
      }
    });
  }

  // Pre-configured Ultron tactical announcements
  public announceUpdate40(): Promise<void> {
    return this.speak('Atualização 4.0 detectada. Novos sistemas online. Ultron Core operacional.');
  }

  public announceExtremeMode(): Promise<void> {
    return this.speak('Modo Extreme ativado. Anti-Throttle Guard engajado. Prioridade máxima ao Free Fire.');
  }

  public announceThermalWarning(tempC: number): Promise<void> {
    return this.speak(`Alerta térmico. Temperatura em ${tempC} graus. Compensação de sensibilidade ativada.`);
  }

  public announceSensiApplied(): Promise<void> {
    return this.speak('Sensibilidade calculada na escala oficial 0 a 200. Proporção física de tela sincronizada.');
  }

  public announceXitadaMode(): Promise<void> {
    return this.speak('Sensibilidade Xitada calculada. Parâmetros ultra-agressivos aplicados na escala 0 a 200 com precisão máxima de capa.');
  }

  public announceEmulatorMode(active: boolean): Promise<void> {
    if (active) {
      return this.speak('Modo Emulador acionado. Resposta de ponteiro estilo mouse e compensação de latência ativadas.');
    } else {
      return this.speak('Modo Emulador desativado. Retornando para calibração padrão de toque.');
    }
  }

  public announceAutoOptimize(): Promise<void> {
    return this.speak('Auto-otimização concluída. Frequência de CPU, taxa de quadros e sensibilidade unificados.');
  }

  public announceOverlayActive(): Promise<void> {
    return this.speak('Painel flutuante Ultron Core ativo sobre a tela do jogo.');
  }

  public playHapticTick(): void {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      if (!this.audioCtx) {
        this.audioCtx = new AudioContextClass();
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.04);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.045);
    } catch {
      // AudioContext fallback
    }
  }

  public announceBatterySaver(active: boolean): Promise<void> {
    if (active) {
      return this.speak('Modo Economia ativado. Taxa limitada a 60 FPS e consumo em segundo plano reduzido.');
    } else {
      return this.speak('Modo Economia desativado. Potência total e taxa máxima restabelecidas.');
    }
  }

  public announceDpiApplied(dpi: number): Promise<void> {
    return this.speak(`Densidade lógica calibrada para ${dpi} DP.`);
  }

  public announceAimTraining(): Promise<void> {
    return this.speak('Modo de treino de mira iniciado. Calibração de reflexos de puxada ativada.');
  }

  /**
   * Initialize voice recognition for Ultron Voice Commands
   */
  private initRecognition(): void {
    try {
      const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRec) {
        this.recognition = new SpeechRec();
        this.recognition.lang = 'pt-BR';
        this.recognition.continuous = false;
        this.recognition.interimResults = false;
      }
    } catch {
      this.recognition = null;
    }
  }

  public startListening(onCommand: (intent: VoiceCommandIntent, rawText: string) => void): void {
    if (!this.recognition) {
      // simulate fallback for demo
      this.state.isListening = true;
      this.notify();
      setTimeout(() => {
        this.state.isListening = false;
        this.notify();
        onCommand('OPTIMIZE_ALL', 'otimizar sistema');
      }, 1500);
      return;
    }

    try {
      this.state.isListening = true;
      this.notify();

      this.recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript.toLowerCase();
        this.state.isListening = false;
        this.notify();

        let intent: VoiceCommandIntent = 'UNKNOWN';
        if (transcript.includes('extreme') || transcript.includes('turbo') || transcript.includes('potencia')) {
          intent = 'ACTIVATE_EXTREME';
        } else if (transcript.includes('sensi') || transcript.includes('sensibilidade') || transcript.includes('capa')) {
          intent = 'APPLY_BEST_SENSI';
        } else if (transcript.includes('painel') || transcript.includes('overlay') || transcript.includes('flutuante')) {
          intent = 'TOGGLE_OVERLAY';
        } else if (transcript.includes('otimizar') || transcript.includes('limpar') || transcript.includes('auto')) {
          intent = 'OPTIMIZE_ALL';
        } else if (transcript.includes('temperatura') || transcript.includes('calor') || transcript.includes('status')) {
          intent = 'CHECK_THERMAL';
        } else if (transcript.includes('treino') || transcript.includes('mira') || transcript.includes('tiro')) {
          intent = 'AIM_TRAINING';
        }

        onCommand(intent, transcript);
      };

      this.recognition.onerror = () => {
        this.state.isListening = false;
        this.notify();
      };

      this.recognition.onend = () => {
        this.state.isListening = false;
        this.notify();
      };

      this.recognition.start();
    } catch {
      this.state.isListening = false;
      this.notify();
    }
  }

  public stopListening(): void {
    if (this.recognition && this.state.isListening) {
      try {
        this.recognition.stop();
      } catch {}
    }
    this.state.isListening = false;
    this.notify();
  }
}

export const ultronVoice = new UltronVoiceService();
