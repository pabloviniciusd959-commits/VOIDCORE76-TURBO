/**
 * VOIDCORE SENSI - TYPE SYSTEM
 * Precision Engineered for Mobile Esports
 */

export type GameplayProfile = 'RUSH' | 'PRECISION' | 'HEADSHOT' | 'CONTROL' | 'BALANCED' | 'XITADA' | 'CUSTOM';

export interface SensitivityMatrix {
  geral: number;         // 0–200
  pontoVermelho: number; // 0–200
  mira2x: number;        // 0–200
  mira4x: number;        // 0–200
  miraAWM: number;       // 0–200
  olhadinha: number;     // 0–200
  botaoAtirar: number;   // 35–70%
}

export type ReliabilityStatus = 'DETECTED' | 'PARTIAL' | 'NOT_AVAILABLE';

export interface GraphicsCapabilities {
  webglVersion: string;
  maxTextureSize: number;
  colorDepth: number;
  renderer: string;
  vendor: string;
  shadingLanguageVersion: string;
  antialiasSupported: boolean;
}

export interface DeviceSpecs {
  // Identification
  manufacturer: string;
  brand: string;
  commercialModel: string;
  internalModel: string;
  codename: string | null;
  model: string; // display model name
  
  // OS & Architecture
  androidVersion: string;
  apiLevel: number | null;
  cpuArchitecture: string;
  cpuCores: number;
  abi: string;
  processor: string;
  
  // Hardware & Silicon
  socChipset: string | null;
  gpuRenderer: string;
  gpuVendor: string;
  ramGb: number;
  
  // Display & Screen
  resolutionWidth: number;
  resolutionHeight: number;
  aspectRatio: string;
  devicePixelRatio: number;
  densityCategory: string;
  currentDpi: number;
  targetDpi: number;
  screenInches: number;
  screenHz: number;
  supportedHz: number[];
  targetFps: number;
  measuredFps: number | null;
  
  // Touch & Input
  touchSamplingHz: number;
  touchLatencyMs: number | null;
  maxTouchPoints: number;
  
  // Battery & Graphics
  batteryLevel: number | null; // e.g. 85
  batteryCharging: boolean | null;
  graphicsCapabilities: GraphicsCapabilities;
  
  // Reliability Indicators (🟢 DETECTED | 🟡 PARTIAL | ⚪ NOT_AVAILABLE)
  reliability: {
    device: ReliabilityStatus;
    android: ReliabilityStatus;
    cpu: ReliabilityStatus;
    gpu: ReliabilityStatus;
    ram: ReliabilityStatus;
    display: ReliabilityStatus;
    dpi: ReliabilityStatus;
    refreshRate: ReliabilityStatus;
    touch: ReliabilityStatus;
    battery: ReliabilityStatus;
    soc: ReliabilityStatus;
  };
}

export interface VoidcoreScore {
  score: number; // 0–100
  compatibilityLabel: 'PERFEITA' | 'ALTA' | 'EQUILIBRADA' | 'MODERADA';
  metrics: {
    dpiSync: number;      // 0-100
    touchPacing: number;  // 0-100
    screenRatio: number;  // 0-100
    fovBalance: number;   // 0-100
  };
}

export type ShizukuStatus = 'CONNECTED' | 'DISCONNECTED' | 'UNAVAILABLE';

export interface ShizukuState {
  status: ShizukuStatus;
  version: string;
  authorized: boolean;
  activeDensity: number | null;
  originalDensity: number | null;
  lastExecution: string | null;
}

export interface SensiResult {
  id: string;
  matrix: SensitivityMatrix;
  device: string;
  profile: GameplayProfile;
  dpi: number;
  screenHz: number;
  targetFps: number;
  touchHz: number;
  score: VoidcoreScore;
  proTips: string[];
  recommendedHud: {
    botaoAtirarPercent: number;
    botaoPosition: string;
    arrasteType: string;
  };
  generatedAt: string;
  isEmulatorMode?: boolean;
  isXitada?: boolean;
  mouseAxes?: {
    xMultiplier: number;
    yMultiplier: number;
  };
}

export type CalibrationStep = 1 | 2 | 3 | 4 | 5;

export type FeedbackRating = 'MUITO_RAPIDA' | 'RAPIDA' | 'PERFEITA' | 'LENTA' | 'MUITO_LENTA';

export interface CalibrationSession {
  id: string;
  step: CalibrationStep;
  device: string;
  profile: GameplayProfile;
  initialMatrix: SensitivityMatrix;
  currentMatrix: SensitivityMatrix;
  history: Array<{
    step: number;
    matrix: SensitivityMatrix;
    feedback: FeedbackRating;
    appliedAdjustment: string;
    timestamp: string;
  }>;
  isComplete: boolean;
  finalRating?: number; // 1-5 stars
}

export interface SensiHistoryRecord {
  id: string;
  timestamp: string;
  device: string;
  dpi: number;
  screenHz: number;
  fps: number;
  profile: GameplayProfile;
  matrix: SensitivityMatrix;
  score: number;
  userRating: number; // 1 to 5 stars
  isBest: boolean;
  notes?: string;
}

export interface DiagnosticCheck {
  id: string;
  category: 'DISPLAY' | 'SISTEMA' | 'SHIZUKU' | 'TOQUE' | 'BANCO' | 'REDE';
  name: string;
  status: 'PASS' | 'LIMITED' | 'FAILED';
  currentValue: string;
  expectedValue: string;
  details: string;
}

export interface SystemOptimizationAction {
  id: string;
  title: string;
  category: 'DISPLAY' | 'TOQUE' | 'GPU' | 'SISTEMA';
  description: string;
  benefit: string;
  shizukuCommand?: string;
  adbCommand: string;
  manualPath: string;
  isSafe: boolean;
}

export type Mode144Status = 'READY' | 'PARTIAL' | 'UNAVAILABLE';

export interface Mode144State {
  isActive: boolean;
  status: Mode144Status;
  displayHz: number;
  targetFps: number;
  maxRealHz: number;
  is144Supported: boolean;
  activationResult: 'SUCCESS' | 'PARTIAL_FALLBACK' | 'FAILED' | 'IDLE';
  statusMessage: string;
  appliedAt: string | null;
  shizukuOverrideApplied: boolean;
  thermalStatus: 'OPTIMAL' | 'MODERATE' | 'THROTTLED';
}

export interface Mode144ScanStep {
  id: string;
  label: string;
  done: boolean;
  active: boolean;
  detail: string;
  status: 'PASS' | 'LIMITED' | 'UNSUPPORTED';
}

export type NetworkConnectionType = 'WIFI' | 'MOBILE_DATA' | 'HYBRID_DUAL';
export type FreeFireGameMode = 'BR_RANKED' | 'CS_RANKED' | 'GLADIADORES' | 'CAMPEONATO_4V4';
export type DnsGamingProvider = 'CLOUDFLARE_GAMING' | 'GOOGLE_DNS' | 'QUAD9' | 'ADGUARD_GAMING' | 'OPENDNS';

export type LatencyTier = 'EXCELLENT' | 'VERY_GOOD' | 'GOOD' | 'MODERATE' | 'HIGH_LATENCY';

export interface DnsBenchmarkResult {
  provider: DnsGamingProvider;
  name: string;
  host: string;
  pingMs: number;
  stability: number;
  isAvailable: boolean;
  status: 'FASTEST' | 'STABLE' | 'STANDBY' | 'RECOMMENDED';
}

export interface RouteAnalysisData {
  currentRoute: string;
  avgLatency: number;
  variance: number;
  packetLoss: number;
  stability: number;
  bottlenecks: string[];
  activeDns: string;
  connectionQuality: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
  recommendedMedium: NetworkConnectionType;
  bestFrequencyHint: string;
  linkSpeedEstimate: string;
}

export interface LatencyTestResult {
  pingMs: number;
  jitterMs: number;
  packetLossPercent: number;
  dnsLatencyMs: number;
  stabilityPercent: number;
  status: LatencyTier;
  testedAt: string;
}

export interface OptimizationDelta {
  beforePing: number;
  afterPing: number;
  improvementMs: number;
  beforeDns: number;
  afterDns: number;
  beforeJitter: number;
  afterJitter: number;
  timestamp: string;
}

export interface AdaptiveNetworkRecord {
  id: string;
  timestamp: string;
  connectionType: NetworkConnectionType;
  avgPing: number;
  jitter: number;
  packetLoss: number;
  stability: number;
  bestConfig: string;
}

export interface AdaptiveStats {
  bestPing: number;
  avgPing: number;
  worstPing: number;
  totalSamples: number;
}

export type OneTapStepId =
  | 'SCAN_NETWORK'
  | 'MEASURE_LATENCY'
  | 'CHECK_JITTER'
  | 'CHECK_PACKET_LOSS'
  | 'TEST_DNS'
  | 'ANALYZE_CONNECTION'
  | 'APPLY_SAFE_OPTIMIZATIONS'
  | 'VERIFY_RESULTS'
  | 'LATENCY_PROFILE_READY';

export interface Top3DnsProviderResult {
  provider: DnsGamingProvider;
  name: string;
  host: string;
  pingMs: number;
  jitterMs: number;
  status: 'FASTEST' | 'STABLE' | 'RECOMMENDED';
}

export interface DnsOptimizationTargetLog {
  id: string;
  timestamp: string;
  testedProviders: Top3DnsProviderResult[];
  fastestProvider: DnsGamingProvider;
  fastestName: string;
  fastestHost: string;
  fastestPingMs: number;
  currentActiveProvider: DnsGamingProvider;
  recommendation: string;
  potentialGainMs: number;
}

export interface NetworkBypassState {
  isActive: boolean;
  connectionType: NetworkConnectionType;
  selectedMode: FreeFireGameMode;
  targetPingMs: number; // 17ms
  currentPingMs: number;
  minPingMs: number;
  maxPingMs: number;
  avgPingMs: number;
  jitterMs: number;
  packetLossPercent: number;
  dnsLatencyMs: number;
  dnsProvider: DnsGamingProvider;
  dnsHost: string;
  wifiPowerSaveDisabled: boolean;
  mobileDataAlwaysOn: boolean;
  mtuValue: number;
  stabilityScore: number; // 0-100
  pingStatus: 'OPTIMAL_17MS' | 'GOOD' | 'FAIR' | 'HIGH_LATENCY';
  isTestingPing: boolean;
  isOptimizing: boolean;
  optimizationStep: OneTapStepId | 'IDLE';
  shizukuApplied: boolean;
  pingHistory: number[];
  lastOptimizedAt: string | null;
  lastOptimizationDelta: OptimizationDelta | null;
  lastTestResult: LatencyTestResult | null;
  routeAnalysis: RouteAnalysisData | null;
  adaptiveStats: AdaptiveStats;
  dnsBenchmarks: DnsBenchmarkResult[];
  periodicDnsMonitoring: boolean;
  dnsMonitoringIntervalSec: number;
  lastDnsAuditAt: string | null;
  potentialOptimizationTarget: DnsOptimizationTargetLog | null;
  dnsAuditLogs: DnsOptimizationTargetLog[];
}

export interface AppVersionInfo {
  version: string;
  displayVersion: string;
  updateTag: string;
  updateTitle: string;
  codename: string;
  changelogDate: string;
  features: string[];
}

export type EmulatorScanStepId =
  | 'DEVICE_SCAN'
  | 'DISPLAY_SCAN'
  | 'TOUCH_SCAN'
  | 'FPS_ANALYSIS'
  | 'NETWORK_TEST'
  | 'SENSI_CALCULATION';

export interface EmulatorExperienceState {
  isScanning: boolean;
  scanProgress: number; // 0 to 100
  currentStep: EmulatorScanStepId | 'IDLE' | 'COMPLETED';
  isReady: boolean;
  isActive: boolean;
  activatedAt: string | null;
  stepResults: Record<EmulatorScanStepId, { done: boolean; value: string; detail: string }>;
  deviceModel: string;
  dpi: number;
  displayHz: number;
  fpsTarget: number;
  touchSamplingHz: number;
  pingMs: number;
  jitterMs: number;
  packetLossPercent: number;
  statusChecks: {
    deviceReady: boolean;
    displayReady: boolean;
    touchReady: boolean;
    fpsProfileReady: boolean;
    networkCheckComplete: boolean;
    gameUnmodified: boolean;
  };
  appliedDetails: {
    maxHzEnforced: boolean;
    fpsProfileConfigured: boolean;
    dpiOptimized: boolean;
    sensiApplied: boolean;
    touchResponseTuned: boolean;
    networkDiagnosed: boolean;
  };
}

/**
 * ⚡ VOIDCORE CENTRAL PERFORMANCE ENGINE & GAME SPACE TYPES
 * Real telemetry, no spoofing, mathematically verifiable frame pacing
 */
export type PerformanceProfileLevel = 'BALANCED' | 'PERFORMANCE' | 'ULTRA' | 'EXTREME' | 'CUSTOM';
export type ThermalSeverityLevel = 'NORMAL' | 'ATENCAO' | 'CRITICO';
export type NetworkDiagnosticOrigin = 'LOCAL_NETWORK' | 'ISP_ROUTING' | 'SERVER_DISTANCE' | 'OPTIMAL';

export interface ThermalTelemetry {
  temperatureC: number;
  level: ThermalSeverityLevel;
  statusMessage: string;
  throttlingRisk: 'LOW' | 'MODERATE' | 'HIGH';
  activeMitigation: string | null;
  sensorSource: 'SURFACE_TEMPERATURE' | 'BATTERY_THERMAL' | 'ESTIMATED_PASSIVE';
}

export interface FramePacingMetrics {
  instantFps: number;
  avgFps: number;
  p90Fps: number;
  p99Fps: number;
  frameTimeMs: number;
  frameJitterMs: number;
  stutterRatePercent: number;
  fpsStatusLabel: string; // e.g. "120 FPS — ESTÁVEL" | "87 FPS — REAL"
  isAtTargetFps: boolean;
}

export interface DisplayHzTelemetry {
  currentAppliedHz: number;
  supportedModes: number[];
  is120HzSupported: boolean;
  preferredTargetHz: number; // 120 if available, else max supported (e.g. 90, 60, 144)
  statusLabel: string; // e.g. "120 Hz — ATIVO" | "90 Hz — ATIVO" | "60 Hz — PADRÃO"
  lastSwitchTimestamp: number;
  switchCount: number;
  isThrottledByManufacturer: boolean;
  thermalFallbackApplied: boolean;
}

export interface NetworkTelemetry {
  connectionType: 'WIFI' | 'MOBILE_DATA';
  realLatencyMs: number;
  minMeasuredLatencyMs: number | null;
  jitterMs: number;
  packetLossPercent: number;
  networkStability: 'PERFECT' | 'STABLE' | 'UNSTABLE';
  diagnosticOrigin: NetworkDiagnosticOrigin;
  diagnosticMessage: string;
  label: string; // e.g. "34 ms — REAL"
  wifiDetails?: {
    frequencyGhz: number;
    rssiLevel: 'EXCELLENT' | 'GOOD' | 'WEAK';
    channelCongestion: 'LOW' | 'MEDIUM' | 'HIGH';
  };
  mobileDetails?: {
    technology: '5G_SA' | '5G_NSA' | '4G_LTE' | '3G';
    carrierRoutingLatencyMs: number;
  };
}

export interface HardwareResourceTelemetry {
  cpuUsagePercent: number;
  cpuFreqGhz: number;
  gpuUsagePercent: number;
  ramUsedGb: number;
  ramTotalGb: number;
  ramUsagePercent: number;
  perCoreUsagePercent?: number[];
  perCoreFreqGhz?: number[];
  antiThrottleGuardActive?: boolean;
}

export type OverlayDisplayMode = 'compact' | 'expanded' | 'ghost' | 'focus';

export interface FloatingHudConfig {
  isVisible: boolean;
  isCollapsed: boolean;
  overlayMode?: OverlayDisplayMode;
  positionX: number;
  positionY: number;
  opacity: number;
  showCpuCores?: boolean;
  showThermal?: boolean;
  showNetwork?: boolean;
  showSensi?: boolean;
}

export interface GameSpaceSession {
  isActive: boolean;
  gameTitle: string;
  profile: PerformanceProfileLevel;
  sessionStartTime: number | null;
  elapsedSeconds: number;
  targetHz: number;
  targetFps: number;
  gameModeApiStatus: 'ENGAGED' | 'NOT_SUPPORTED' | 'USERSPACE_ONLY';
  shizukuOverrideActive: boolean;
  backgroundTasksSuspended: boolean;
}

export interface PerformanceEngineState {
  profile: PerformanceProfileLevel;
  batterySaverActive?: boolean;
  gameSpace: GameSpaceSession;
  display: DisplayHzTelemetry;
  framePacing: FramePacingMetrics;
  thermal: ThermalTelemetry;
  network: NetworkTelemetry;
  resources: HardwareResourceTelemetry;
  hud: FloatingHudConfig;
  recentFpsSamples: number[];
  recentFrameTimes: number[];
  lastOptimizationLog: string;
  historyLogs: Array<{ id: string; time: string; event: string; profile: string }>;
}

/**
 * 📱 COMMERCIAL APP SUITE TYPES (LIQUID CORE v2.0)
 */
export type ThemeMode = 'DARK' | 'LIGHT';

export interface UserProfile {
  id: string;
  nickname: string;
  email: string;
  ffId: string;
  rank: 'Bronze' | 'Prata' | 'Ouro' | 'Platina' | 'Diamante' | 'Mestre' | 'Desafiante';
  avatarSeed: string;
  isGuest: boolean;
  plan: 'FREE' | 'PRO';
  createdAt: string;
}

export type NotificationType = 'INFO' | 'SUCCESS' | 'WARNING' | 'UPDATE';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: NotificationType;
}

export type InAppUpdateStatus = 'IDLE' | 'CHECKING' | 'AVAILABLE' | 'PREPARING' | 'DOWNLOADING' | 'INSTALLING' | 'FINALIZING' | 'SUCCESS';

export interface InAppUpdateState {
  currentVersion: string;
  newVersion: string;
  hasUpdate: boolean;
  status: InAppUpdateStatus;
  progress: number;
  stepText: string;
  releaseDate: string;
  changelog: string[];
}

export type SecurityRootType = 'NO_ROOT' | 'SHIZUKU' | 'MAGISK' | 'KERNEL_SU' | 'APATCH';

export interface SecurityAudit {
  rootType: SecurityRootType;
  label: string;
  isSecure: boolean;
  tamperProof: boolean;
  description: string;
  activePermissions: string[];
}

export interface InstalledGame {
  id: string;
  title: string;
  packageName: string;
  badge: string;
  genre: string;
  targetHz: number;
  targetFps: number;
  lastPlayed: string;
  status: {
    fps: number;
    hz: number;
    pingMs: number;
    tempC: number;
  };
}

export interface BoostStepItem {
  id: string;
  title: string;
  detail: string;
  target: 'CPU' | 'GPU' | 'RAM' | 'THERMAL' | 'HZ' | 'TASKS';
  status: 'WAITING' | 'RUNNING' | 'COMPLETED';
}

/**
 * 🤖 VOIDCORE SENSI 4.0 – ULTRON CORE TYPES
 */
export interface UltronVoiceState {
  isSpeaking: boolean;
  isListening: boolean;
  lastMessage: string | null;
  volume: number;
  pitch: number;
  rate: number;
  enabled: boolean;
}

export type VoiceCommandIntent =
  | 'ACTIVATE_EXTREME'
  | 'APPLY_BEST_SENSI'
  | 'TOGGLE_OVERLAY'
  | 'OPTIMIZE_ALL'
  | 'CHECK_THERMAL'
  | 'AIM_TRAINING'
  | 'UNKNOWN';

export interface AdaptiveSensiState {
  isActive: boolean;
  currentMultiplier: number; // e.g. 1.05x when heating up
  thermalDelta: number;
  fpsDelta: number;
  lastAdjustmentReason: string;
  autoCompensateTouch: boolean;
}

export interface ThermalPredictionData {
  currentTempC: number;
  ambientEstimatedC: number;
  predictedTempIn10MinC: number;
  predictedTempIn20MinC: number;
  timeToThrottleMinutes: number | null; // null if safe
  trajectoryStatus: 'ESTÁVEL' | 'AQUECENDO' | 'CRÍTICO_EM_BREVE';
  recommendation: string;
}

export interface ProMirrorProfile {
  id: string;
  playerName: string;
  team: string;
  role: 'Capitão / Rush' | 'Suporte / Precision' | 'Flanker / 4x' | 'Sniper / AWM';
  avatarSeed: string;
  deviceUsed: string;
  dpi: number;
  screenHz: number;
  matrix: SensitivityMatrix;
  matchWinsRate: number;
  verifiedBadge: boolean;
  playstyle: GameplayProfile;
  notes: string;
}

export interface TournamentPreset {
  id: string;
  title: string;
  tournament: string; // e.g. "LBFF Season Standard", "FFWS Global Rule"
  version: string;
  isOfficialSafeMode: boolean; // 100% safe mode, no file edits
  deviceCategory: 'High-End 120Hz' | 'Mid-Range 90Hz' | 'Budget 60Hz' | 'iPhone/iOS';
  matrix: SensitivityMatrix;
  dpi: number;
  description: string;
}

export interface SessionAnalyticsData {
  sessionId: string;
  timestamp: string;
  durationMinutes: number;
  avgFps: number;
  fpsStabilityPercent: number;
  minFps: number;
  peakTempC: number;
  avgLatencyMs: number;
  jitterMs: number;
  estimatedHeadshotRatePercent: number;
  touchesPerMinute: number;
  performanceGrade: 'S+' | 'S' | 'A' | 'B';
  optimizationSummary: string;
}

export interface AimTarget {
  id: number;
  x: number; // percentage 10-90
  y: number; // percentage 15-85
  size: number;
  type: 'HEAD' | 'BODY';
  spawnTime: number;
  lifespanMs: number;
}

export interface AimTrainingStats {
  hits: number;
  misses: number;
  headshots: number;
  avgReactionTimeMs: number;
  accuracyPercent: number;
  score: number;
}



