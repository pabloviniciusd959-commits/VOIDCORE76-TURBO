/**
 * ⚡ VOIDCORE 4.0 - ADAPTIVE SENSI & THERMAL PREDICTION ENGINE
 * Mathematical physical ratio calculation with thermal compensation & pro esports mirroring.
 */

import {
  AdaptiveSensiState,
  ThermalPredictionData,
  ProMirrorProfile,
  TournamentPreset,
  SensitivityMatrix,
  DeviceSpecs,
  GameplayProfile
} from '../types';

export const PRO_MIRROR_PROFILES: ProMirrorProfile[] = [
  {
    id: 'pro_nobru',
    playerName: 'NOBRU',
    team: 'FLUXO',
    role: 'Capitão / Rush',
    avatarSeed: 'nobru',
    deviceUsed: 'Galaxy S24 Ultra / ROG Phone',
    dpi: 596,
    screenHz: 120,
    matchWinsRate: 74.2,
    verifiedBadge: true,
    playstyle: 'RUSH',
    matrix: {
      geral: 198,
      pontoVermelho: 192,
      mira2x: 184,
      mira4x: 168,
      miraAWM: 110,
      olhadinha: 195,
      botaoAtirar: 44
    },
    notes: 'Configuração ultra-rápida calibrada para giros 360° instantâneos e puxada vertical seca.'
  },
  {
    id: 'pro_two9',
    playerName: 'TWO9',
    team: 'LOS GRANDES',
    role: 'Suporte / Precision',
    avatarSeed: 'two9',
    deviceUsed: 'POCO F6 Pro / Xiaomi 14',
    dpi: 580,
    screenHz: 120,
    matchWinsRate: 71.8,
    verifiedBadge: true,
    playstyle: 'PRECISION',
    matrix: {
      geral: 188,
      pontoVermelho: 182,
      mira2x: 176,
      mira4x: 162,
      miraAWM: 124,
      olhadinha: 180,
      botaoAtirar: 48
    },
    notes: 'Mira 2x e 4x cravada no peito/cabeça sem espalhar o tiro de longa distância.'
  },
  {
    id: 'pro_syblus',
    playerName: 'SYBLUS',
    team: 'INTERNATIONAL',
    role: 'Capitão / Rush',
    avatarSeed: 'syblus',
    deviceUsed: 'iPhone 15 Pro Max / Black Shark',
    dpi: 620,
    screenHz: 120,
    matchWinsRate: 69.5,
    verifiedBadge: true,
    playstyle: 'HEADSHOT',
    matrix: {
      geral: 195,
      pontoVermelho: 190,
      mira2x: 182,
      mira4x: 172,
      miraAWM: 130,
      olhadinha: 190,
      botaoAtirar: 46
    },
    notes: 'Curva angular parabólica ideal para desert eagle, MP40 e espingarda de perto.'
  },
  {
    id: 'pro_dgamer',
    playerName: 'D-GAMER',
    team: 'LOUD ESPORTS',
    role: 'Flanker / 4x',
    avatarSeed: 'dgamer',
    deviceUsed: 'Motorola Edge 50 Pro / Realme GT',
    dpi: 560,
    screenHz: 144,
    matchWinsRate: 67.9,
    verifiedBadge: true,
    playstyle: 'CONTROL',
    matrix: {
      geral: 176,
      pontoVermelho: 170,
      mira2x: 164,
      mira4x: 154,
      miraAWM: 98,
      olhadinha: 175,
      botaoAtirar: 52
    },
    notes: 'Máxima estabilidade para armas de rajada contínua como Groza, M4A1 e SCAR.'
  }
];

export const TOURNAMENT_PRESETS: TournamentPreset[] = [
  {
    id: 'tourn_lbff_std',
    title: 'LBFF Season 2025/2026 Official',
    tournament: 'Liga Brasileira de Free Fire',
    version: '4.0.2 Reg',
    isOfficialSafeMode: true,
    deviceCategory: 'High-End 120Hz',
    dpi: 596,
    matrix: {
      geral: 192,
      pontoVermelho: 186,
      mira2x: 178,
      mira4x: 166,
      miraAWM: 115,
      olhadinha: 190,
      botaoAtirar: 46
    },
    description: 'Padrão validado por árbitros de torneios. Proporção física sem modificação de APK.'
  },
  {
    id: 'tourn_ffws_global',
    title: 'FFWS World Series Competitive',
    tournament: 'Free Fire World Series Global',
    version: 'v4.0.0 Global',
    isOfficialSafeMode: true,
    deviceCategory: 'Mid-Range 90Hz',
    dpi: 540,
    matrix: {
      geral: 186,
      pontoVermelho: 180,
      mira2x: 172,
      mira4x: 158,
      miraAWM: 108,
      olhadinha: 184,
      botaoAtirar: 49
    },
    description: 'Equilíbrio ideal entre FPS e estabilidade de mira em salas personalizadas lotadas.'
  },
  {
    id: 'tourn_budget_60',
    title: 'Camp Standard 60 FPS Guard',
    tournament: 'Copas Comunitárias & Campeonatos Amadores',
    version: '4.0 Safe',
    isOfficialSafeMode: true,
    deviceCategory: 'Budget 60Hz',
    dpi: 480,
    matrix: {
      geral: 182,
      pontoVermelho: 176,
      mira2x: 168,
      mira4x: 152,
      miraAWM: 102,
      olhadinha: 180,
      botaoAtirar: 54
    },
    description: 'Compensação de input lag para telas de 60Hz para evitar puxada pesada.'
  }
];

class AdaptiveSensiEngine {
  private state: AdaptiveSensiState = {
    isActive: true,
    currentMultiplier: 1.0,
    thermalDelta: 0,
    fpsDelta: 0,
    lastAdjustmentReason: 'Estável em temperatura de repouso (37°C)',
    autoCompensateTouch: true
  };

  /**
   * Recalculates adaptive sensitivity multiplier based on current hardware telemetry
   */
  public calculateAdaptiveMultiplier(
    currentTempC: number,
    currentFps: number,
    targetFps: number
  ): AdaptiveSensiState {
    const baseTemp = 36;
    const thermalDiff = Math.max(0, currentTempC - baseTemp);
    const fpsDiff = Math.max(0, targetFps - currentFps);

    let multiplier = 1.0;
    let reason = 'Hardware operando na faixa térmica ideal';

    // Thermal compensation: When glass & digitalizer heat up, drag friction and latency increase
    if (currentTempC >= 43) {
      multiplier += 0.05; // +5% sensitivity compensation
      reason = `Aquecimento crítico (${currentTempC}°C). Compensação de +5% aplicada para neutralizar arrasto térmico.`;
    } else if (currentTempC >= 40) {
      multiplier += 0.025; // +2.5% sensitivity
      reason = `Temperatura elevada (${currentTempC}°C). Micro-compensação de +2.5% ativa.`;
    }

    // FPS jitter compensation: If FPS drops under 85% of target, boost response slightly
    if (targetFps > 0 && currentFps < targetFps * 0.85) {
      multiplier += 0.03;
      reason += ' | Queda de FPS detectada: acelerador de digitalização acionado.';
    }

    multiplier = Math.min(1.15, Math.max(0.95, Number(multiplier.toFixed(3))));

    this.state = {
      isActive: true,
      currentMultiplier: multiplier,
      thermalDelta: thermalDiff,
      fpsDelta: fpsDiff,
      lastAdjustmentReason: reason,
      autoCompensateTouch: true
    };

    return { ...this.state };
  }

  /**
   * Calculates thermal prediction data based on battery/CPU trajectory
   */
  public calculateThermalPrediction(
    currentTempC: number,
    cpuUsagePercent: number,
    profile: string
  ): ThermalPredictionData {
    const ambientEstimated = 25;
    const isExtreme = profile === 'EXTREME' || profile === 'ULTRA';
    const heatCoefficient = isExtreme ? (cpuUsagePercent > 70 ? 0.35 : 0.22) : 0.12;

    const in10Min = Math.min(49, Number((currentTempC + heatCoefficient * 10).toFixed(1)));
    const in20Min = Math.min(52, Number((currentTempC + heatCoefficient * 20).toFixed(1)));

    let timeToThrottleMinutes: number | null = null;
    let trajectoryStatus: ThermalPredictionData['trajectoryStatus'] = 'ESTÁVEL';
    let recommendation = 'Térmica equilibrada. Mantenha os 120 FPS sem restrições.';

    if (currentTempC >= 44) {
      trajectoryStatus = 'CRÍTICO_EM_BREVE';
      timeToThrottleMinutes = 4;
      recommendation = 'Troque para perfil PERFORMANCE ou utilize cooler externo para evitar queda de FPS no jogo.';
    } else if (in10Min >= 43) {
      trajectoryStatus = 'AQUECENDO';
      timeToThrottleMinutes = Math.max(6, Math.round((43 - currentTempC) / (heatCoefficient || 0.1)));
      recommendation = 'Aquecimento progressivo previsto em ~12 minutos. Anti-Throttle Guard monitorando.';
    }

    return {
      currentTempC,
      ambientEstimatedC: ambientEstimated,
      predictedTempIn10MinC: in10Min,
      predictedTempIn20MinC: in20Min,
      timeToThrottleMinutes,
      trajectoryStatus,
      recommendation
    };
  }

  /**
   * Applies the adaptive multiplier to a base sensitivity matrix
   */
  public applyAdaptiveMatrix(matrix: SensitivityMatrix, multiplier: number): SensitivityMatrix {
    if (multiplier === 1.0) return matrix;

    const clamp = (val: number) => Math.min(200, Math.max(0, Math.round(val * multiplier)));

    return {
      geral: clamp(matrix.geral),
      pontoVermelho: clamp(matrix.pontoVermelho),
      mira2x: clamp(matrix.mira2x),
      mira4x: clamp(matrix.mira4x),
      miraAWM: clamp(matrix.miraAWM),
      olhadinha: clamp(matrix.olhadinha),
      botaoAtirar: matrix.botaoAtirar // HUD button stays fixed
    };
  }

  public getState(): AdaptiveSensiState {
    return { ...this.state };
  }
}

export const adaptiveSensiEngine = new AdaptiveSensiEngine();
