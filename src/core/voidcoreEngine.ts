/**
 * VOIDCORE ENGINE - MATHEMATICAL SENSITIVITY PIPELINE
 * Precision Engineered for Mobile Esports (Free Fire 0–200 Scale)
 */

import {
  GameplayProfile,
  SensitivityMatrix,
  DeviceSpecs,
  VoidcoreScore,
  FeedbackRating,
  SensiResult
} from '../types';

export const DPI_PRESETS = [
  120, 240, 320, 360, 411, 480, 560, 600, 720, 800, 960, 1080, 1200, 1440, 1600, 1700
];

export const MIN_DPI = 120;
export const MAX_DPI = 1700;
export const MIN_SENSI = 0;
export const MAX_SENSI = 200;

// Profile Weights for calculating sensitivities
interface ProfileWeights {
  geralWeight: number;
  redDotWeight: number;
  mira2xWeight: number;
  mira4xWeight: number;
  awmWeight: number;
  olhadinhaWeight: number;
  botaoAtirarPercent: number;
  description: string;
}

const PROFILE_CONFIGS: Record<GameplayProfile, ProfileWeights> = {
  XITADA: {
    geralWeight: 1.35,
    redDotWeight: 1.30,
    mira2xWeight: 1.25,
    mira4xWeight: 1.18,
    awmWeight: 0.98,
    olhadinhaWeight: 1.35,
    botaoAtirarPercent: 41,
    description: 'Perfil xitado ultra-agressivo: aceleração máxima, puxada de capa instantânea em 1 frame e fixação firme na cabeça.'
  },
  RUSH: {
    geralWeight: 1.18,
    redDotWeight: 1.14,
    mira2xWeight: 1.08,
    mira4xWeight: 1.02,
    awmWeight: 0.85,
    olhadinhaWeight: 1.15,
    botaoAtirarPercent: 44,
    description: 'Foco em velocidade extrema de movimentação, giros rápidos e puxadas agressivas em curta distância.'
  },
  PRECISION: {
    geralWeight: 0.94,
    redDotWeight: 0.92,
    mira2xWeight: 0.90,
    mira4xWeight: 0.88,
    awmWeight: 0.72,
    olhadinhaWeight: 0.90,
    botaoAtirarPercent: 52,
    description: 'Controle cirúrgico de pixel, estabilidade para trocação de média/longa distância sem espalhar tiros.'
  },
  HEADSHOT: {
    geralWeight: 1.08,
    redDotWeight: 1.06,
    mira2xWeight: 1.04,
    mira4xWeight: 0.96,
    awmWeight: 0.76,
    olhadinhaWeight: 1.02,
    botaoAtirarPercent: 47,
    description: 'Equilíbrio ideal de arraste vertical em "J" para fixação consistente na altura da cabeça.'
  },
  CONTROL: {
    geralWeight: 0.90,
    redDotWeight: 0.88,
    mira2xWeight: 0.86,
    mira4xWeight: 0.84,
    awmWeight: 0.68,
    olhadinhaWeight: 0.88,
    botaoAtirarPercent: 54,
    description: 'Máxima firmeza de mira, reduzindo o recuo visual e garantindo tiros agrupados com armas de rajada.'
  },
  BALANCED: {
    geralWeight: 1.00,
    redDotWeight: 0.98,
    mira2xWeight: 0.96,
    mira4xWeight: 0.92,
    awmWeight: 0.75,
    olhadinhaWeight: 1.00,
    botaoAtirarPercent: 48,
    description: 'Harmonia balanceada para transitar entre curta, média e longa distância com fluidez.'
  },
  CUSTOM: {
    geralWeight: 1.02,
    redDotWeight: 1.00,
    mira2xWeight: 0.97,
    mira4xWeight: 0.93,
    awmWeight: 0.78,
    olhadinhaWeight: 1.00,
    botaoAtirarPercent: 49,
    description: 'Curva customizada calibrada de acordo com as preferências manuais do jogador.'
  }
};

/**
 * Validates and clamps a value strictly within bounds [min, max]
 */
export function clamp(val: number, min: number, max: number): number {
  if (isNaN(val)) return min;
  return Math.min(Math.max(Math.round(val), min), max);
}

/**
 * Normalizes input device parameters into mathematical factors
 */
export function calculateDeviceFactors(specs: DeviceSpecs) {
  // Baseline DPI is 411 (typical Android phone)
  const dpiFactor = specs.currentDpi > 0 ? 411 / specs.currentDpi : 1.0;

  // Screen refresh rate factor: higher Hz (120/144Hz) feels smoother, requires tighter inputs
  const hzFactor = specs.screenHz > 0 ? Math.pow(60 / specs.screenHz, 0.25) : 1.0;

  // Touch sampling factor: higher touch sampling (240Hz, 360Hz, 480Hz) registers swipes faster
  const touchFactor = specs.touchSamplingHz > 0 ? Math.pow(240 / specs.touchSamplingHz, 0.2) : 1.0;

  // Screen size factor: larger screens require slightly more physical travel
  const sizeFactor = specs.screenInches > 0 ? specs.screenInches / 6.5 : 1.0;

  return {
    dpiFactor,
    hzFactor,
    touchFactor,
    sizeFactor
  };
}

/**
 * Main VOIDCORE calculation pipeline
 */
export function generateVoidcoreSensitivity(
  specs: DeviceSpecs,
  profile: GameplayProfile,
  customOffset: number = 0,
  overrideDpi?: number,
  isEmulatorMode: boolean = false
): SensitivityMatrix {
  const profileWeights = PROFILE_CONFIGS[profile] || PROFILE_CONFIGS.BALANCED;
  const effectiveDpi = overrideDpi && overrideDpi >= MIN_DPI && overrideDpi <= MAX_DPI ? overrideDpi : (specs.currentDpi || 411);
  const specsWithDpi = { ...specs, currentDpi: effectiveDpi };
  const { dpiFactor, hzFactor, touchFactor, sizeFactor } = calculateDeviceFactors(specsWithDpi);

  // Core base calculation for 0–200 scale (Base Geral centered around ~182, elevated for XITADA and EMULATOR)
  let baseReference = 182;
  if (profile === 'XITADA') {
    baseReference = 195;
  }
  if (isEmulatorMode) {
    baseReference = Math.min(200, baseReference + 6);
  }

  // Progressive high-DPI scaling (up to 1700 DPI)
  const highDpiDampening = effectiveDpi > 800 ? Math.pow(800 / effectiveDpi, 0.16) : 1.0;
  const compositeModifier = (dpiFactor * 0.45 + hzFactor * 0.25 + touchFactor * 0.20 + sizeFactor * 0.10) * highDpiDampening;

  // Calculate Geral
  let geral = Math.round(baseReference * profileWeights.geralWeight * compositeModifier + customOffset);
  geral = clamp(geral, profile === 'XITADA' ? 175 : 120, 200);

  // Red Dot: calibrated for tight vertical head lock
  let pontoVermelho = Math.round(geral * (profileWeights.redDotWeight / profileWeights.geralWeight) * (isEmulatorMode ? 0.99 : 0.98));
  pontoVermelho = clamp(pontoVermelho, profile === 'XITADA' ? 165 : 110, geral);

  // 2X: calibrated for FOV zoom magnification
  let mira2x = Math.round(pontoVermelho * (profileWeights.mira2xWeight / profileWeights.redDotWeight) * (isEmulatorMode ? 0.98 : 0.97));
  mira2x = clamp(mira2x, profile === 'XITADA' ? 155 : 100, pontoVermelho);

  // 4X: tighter FOV requires lower raw degrees/pixel
  let mira4x = Math.round(mira2x * (profileWeights.mira4xWeight / profileWeights.mira2xWeight) * 0.95);
  mira4x = clamp(mira4x, profile === 'XITADA' ? 140 : 90, mira2x);

  // AWM: precision scope with heavy zoom
  let miraAWM = Math.round(mira4x * 0.76 * (profileWeights.awmWeight / profileWeights.mira4xWeight));
  miraAWM = clamp(miraAWM, 40, 160);

  // Olhadinha (Free Look): rapid awareness check, usually close to Geral
  let olhadinha = Math.round(geral * 0.96 * profileWeights.olhadinhaWeight);
  olhadinha = clamp(olhadinha, profile === 'XITADA' ? 170 : 100, 200);

  // Botão de atirar calculation based on screen inches & DPI
  let botaoAtirar = profileWeights.botaoAtirarPercent;
  if (specs.screenInches > 6.7) botaoAtirar -= 2;
  if (effectiveDpi > 600) botaoAtirar -= 1;
  if (effectiveDpi > 1000) botaoAtirar -= 2;
  if (isEmulatorMode) botaoAtirar = Math.min(botaoAtirar, 42);
  botaoAtirar = clamp(botaoAtirar, 35, 62);

  return {
    geral,
    pontoVermelho,
    mira2x,
    mira4x,
    miraAWM,
    olhadinha,
    botaoAtirar
  };
}

/**
 * Calculates VOIDCORE Score (0 to 100) representing device/sensitivity harmony
 */
export function calculateVoidcoreScore(specs: DeviceSpecs, matrix: SensitivityMatrix, profile: GameplayProfile): VoidcoreScore {
  // DPI synchronization (optimal DPI range for Free Fire: 450 - 640, or high-performance up to 1700)
  let dpiSync = 96;
  if (specs.currentDpi < 360) {
    dpiSync = 84;
  } else if (specs.currentDpi >= 500 && specs.currentDpi <= 1440) {
    dpiSync = 99;
  } else if (specs.currentDpi > 1440) {
    dpiSync = 97;
  }

  // Touch pacing (higher touch sampling provides better pacing)
  let touchPacing = specs.touchSamplingHz >= 240 ? 98 : (specs.touchSamplingHz >= 180 ? 91 : 84);

  // Screen Ratio coherence
  const ratio = specs.resolutionHeight > 0 && specs.resolutionWidth > 0 
    ? specs.resolutionHeight / specs.resolutionWidth 
    : 2.1;
  const screenRatio = (ratio >= 1.9 && ratio <= 2.2) ? 97 : 90;

  // FOV balance: verifies strict descending curve
  const isDescending = matrix.geral >= matrix.pontoVermelho &&
    matrix.pontoVermelho >= matrix.mira2x &&
    matrix.mira2x >= matrix.mira4x &&
    matrix.mira4x > matrix.miraAWM;
  const fovBalance = isDescending ? 99 : 80;

  const composite = Math.round(
    dpiSync * 0.30 +
    touchPacing * 0.25 +
    screenRatio * 0.20 +
    fovBalance * 0.25
  );

  const finalScore = clamp(composite, 75, 99);

  let label: 'PERFEITA' | 'ALTA' | 'EQUILIBRADA' | 'MODERADA' = 'ALTA';
  if (finalScore >= 95) label = 'PERFEITA';
  else if (finalScore >= 90) label = 'ALTA';
  else if (finalScore >= 80) label = 'EQUILIBRADA';
  else label = 'MODERADA';

  return {
    score: finalScore,
    compatibilityLabel: label,
    metrics: {
      dpiSync,
      touchPacing,
      screenRatio,
      fovBalance
    }
  };
}

/**
 * Generates pro tips customized to the device brand and specs
 */
export function generateProTips(specs: DeviceSpecs, profile: GameplayProfile): string[] {
  const brandLower = specs.brand.toLowerCase();
  const tips: string[] = [];

  if (brandLower.includes('samsung')) {
    tips.push('One UI: Ative a opção "Sensibilidade do Toque" em Configurações > Visor para resposta de 0.2ms.');
    tips.push('Game Plugins: Ajuste o Game Booster Plus para o modo "FPS Máximo" e trave os gráficos em 75% para sustentação constante.');
  } else if (brandLower.includes('xiaomi') || brandLower.includes('poco') || brandLower.includes('redmi')) {
    tips.push('Game Turbo: Configure a sensibilidade ao toque contínuo em 100% e precisão de mira no máximo.');
    tips.push('MIUI/HyperOS: Desative a opção "Otimização de sistema para jogos" se notar variações térmicas de toque.');
  } else if (brandLower.includes('motorola')) {
    tips.push('Moto Gametime: Selecione o Modo Desempenho e trave a taxa de atualização em 120Hz/144Hz sem variação dinâmica.');
    tips.push('Ajuste o ponteiro para velocidade rápida com aprimoramento de precisão desativado para evitar aceleração de mira.');
  } else {
    tips.push('Opções do Desenvolvedor: Desative as 3 escalas de animação (0.0x) para zerar a latência visual de transição.');
    tips.push('Driver Gráfico: Selecione "Driver de Jogo" ou "Driver Gráfico do Sistema" especificamente para o Garena Free Fire.');
  }

  if (profile === 'XITADA') {
    tips.push('Puxada Xitada: Mantenha o toque rápido em linha reta vertical; o DPI alto compensa micro-desvios garantindo 100% capa.');
  } else if (profile === 'HEADSHOT') {
    tips.push('Técnica de Puxada: Realize o arraste em formato de "J" curto e explosivo, soltando a pressão assim que a mira atingir a cabeça.');
  } else if (profile === 'RUSH') {
    tips.push('Movimentação 360°: O botão analógico deve ser mantido em tamanho mínimo (10-20%) para não interceptar toques rápidos de giro.');
  } else {
    tips.push('Botão de Atirar: Posicione no terço inferior direito para garantir curso livre de arraste vertical.');
  }

  tips.push(`Reinicialização: Após calibrar o DPI (${specs.currentDpi}), reinicie o Android para que a matriz capacitiva recarregue.`);

  return tips;
}

/**
 * Generates a full SensiResult bundle
 */
export function buildSensiResult(
  specs: DeviceSpecs,
  profile: GameplayProfile,
  overrideDpi?: number,
  isEmulatorMode: boolean = false
): SensiResult {
  const effectiveDpi = overrideDpi && overrideDpi >= MIN_DPI && overrideDpi <= MAX_DPI ? overrideDpi : (specs.currentDpi || 411);
  const matrix = generateVoidcoreSensitivity(specs, profile, 0, effectiveDpi, isEmulatorMode);
  const specsWithDpi = { ...specs, currentDpi: effectiveDpi };
  const score = calculateVoidcoreScore(specsWithDpi, matrix, profile);
  const proTips = generateProTips(specsWithDpi, profile);

  if (profile === 'XITADA') {
    proTips.unshift('🔥 SENSI XITADA ATIVA: Aceleração angular máxima e micro-ajuste de 1 frame engajados.');
  }
  if (isEmulatorMode) {
    proTips.unshift('🖱️ MODO EMULADOR: Resposta de toque configurada com curva de mouse (Eixo X: 1.35x / Eixo Y: 1.65x).');
  }

  return {
    id: `vc_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    matrix,
    device: `${specs.brand} ${specs.model}`.trim() || 'Android Device',
    profile,
    dpi: effectiveDpi,
    screenHz: specs.screenHz,
    targetFps: specs.targetFps,
    touchHz: specs.touchSamplingHz,
    score,
    proTips,
    recommendedHud: {
      botaoAtirarPercent: matrix.botaoAtirar,
      botaoPosition: 'Inferior Direito (30% da borda)',
      arrasteType: profile === 'XITADA' ? 'Puxada Instantânea 1-Frame' : (profile === 'HEADSHOT' ? 'Subida Seca em "J"' : 'Arraste Suave Contínuo')
    },
    generatedAt: new Date().toISOString(),
    isEmulatorMode,
    isXitada: profile === 'XITADA',
    mouseAxes: isEmulatorMode ? { xMultiplier: 1.35, yMultiplier: 1.65 } : undefined
  };
}

/**
 * Compare two DPIs for performance differential
 */
export function compareDpiProfiles(baseDpi: number, targetDpi: number, specs: DeviceSpecs) {
  const safeBase = Math.max(120, baseDpi);
  const speedRatio = targetDpi / safeBase;
  const travelGainPercent = Math.round((speedRatio - 1) * 100);
  const touchLatencyReductionMs = (Math.max(0, (targetDpi - safeBase) / 250)).toFixed(1);
  const flickPrecisionScore = targetDpi > 1400 ? 'XITADO EXTREMO' : targetDpi > 900 ? 'ALTO DESEMPENHO' : 'EQUILIBRADO';

  return {
    speedMultiplier: speedRatio.toFixed(2),
    travelGainPercent,
    touchLatencyReductionMs,
    flickPrecisionScore
  };
}

/**
 * Smart Variation: generates subtle variations (±2 to ±4) without breaking the curve
 */
export function generateSmartVariation(current: SensitivityMatrix): SensitivityMatrix {
  const deltaGeral = (Math.floor(Math.random() * 5) - 2); // -2, -1, 0, 1, 2
  const deltaRedDot = (Math.floor(Math.random() * 5) - 2);
  const delta2x = (Math.floor(Math.random() * 5) - 2);
  const delta4x = (Math.floor(Math.random() * 5) - 2);
  const deltaAwm = (Math.floor(Math.random() * 7) - 3);
  const deltaOlhadinha = (Math.floor(Math.random() * 5) - 2);

  const geral = clamp(current.geral + deltaGeral, 130, 200);
  const pontoVermelho = clamp(current.pontoVermelho + deltaRedDot, 120, geral);
  const mira2x = clamp(current.mira2x + delta2x, 110, pontoVermelho);
  const mira4x = clamp(current.mira4x + delta4x, 100, mira2x);
  const miraAWM = clamp(current.miraAWM + deltaAwm, 40, 150);
  const olhadinha = clamp(current.olhadinha + deltaOlhadinha, 110, 200);

  return {
    geral,
    pontoVermelho,
    mira2x,
    mira4x,
    miraAWM,
    olhadinha,
    botaoAtirar: current.botaoAtirar
  };
}

/**
 * Feedback Engine: adjusts sensitivities with damping based on user evaluation
 */
export function applyCalibrationFeedback(
  current: SensitivityMatrix,
  feedback: FeedbackRating,
  stepNumber: number
): { matrix: SensitivityMatrix; adjustmentNote: string } {
  // Damping factor: earlier steps adjust more, later steps fine-tune
  const stepDamping = Math.max(0.6, 1.2 - (stepNumber * 0.15));

  let deltaGeral = 0;
  let deltaScopes = 0;
  let adjustmentNote = '';

  switch (feedback) {
    case 'MUITO_RAPIDA':
      deltaGeral = -Math.round(8 * stepDamping);
      deltaScopes = -Math.round(6 * stepDamping);
      adjustmentNote = `Redução moderada de ${Math.abs(deltaGeral)} pts para frear a mira e evitar ultrapassar o alvo.`;
      break;
    case 'RAPIDA':
      deltaGeral = -Math.round(4 * stepDamping);
      deltaScopes = -Math.round(3 * stepDamping);
      adjustmentNote = `Micro-ajuste de -${Math.abs(deltaGeral)} pts para estabilização precisa na altura da cabeça.`;
      break;
    case 'PERFEITA':
      deltaGeral = 0;
      deltaScopes = 0;
      adjustmentNote = 'Calibração ideal confirmada! Configuração travada no ponto perfeito.';
      break;
    case 'LENTA':
      deltaGeral = Math.round(4 * stepDamping);
      deltaScopes = Math.round(3 * stepDamping);
      adjustmentNote = `Incremento de +${deltaGeral} pts para acelerar o arraste vertical sem grudar no peito.`;
      break;
    case 'MUITO_LENTA':
      deltaGeral = Math.round(9 * stepDamping);
      deltaScopes = Math.round(7 * stepDamping);
      adjustmentNote = `Aumento expressivo de +${deltaGeral} pts para destravar a velocidade de resposta do toque.`;
      break;
  }

  const geral = clamp(current.geral + deltaGeral, 120, 200);
  const pontoVermelho = clamp(current.pontoVermelho + deltaScopes, 110, geral);
  const mira2x = clamp(current.mira2x + deltaScopes, 100, pontoVermelho);
  const mira4x = clamp(current.mira4x + deltaScopes, 90, mira2x);
  const miraAWM = clamp(current.miraAWM + Math.round(deltaScopes * 0.6), 40, 150);
  const olhadinha = clamp(current.olhadinha + deltaGeral, 100, 200);

  return {
    matrix: {
      geral,
      pontoVermelho,
      mira2x,
      mira4x,
      miraAWM,
      olhadinha,
      botaoAtirar: current.botaoAtirar
    },
    adjustmentNote
  };
}
