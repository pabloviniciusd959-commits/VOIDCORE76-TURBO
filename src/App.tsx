import React, { useState, useEffect } from 'react';
import {
  DeviceSpecs,
  GameplayProfile,
  ShizukuStatus,
  SensiResult,
  SensiHistoryRecord,
  SensitivityMatrix,
  Mode144State,
  NetworkBypassState
} from './types';
import { detectDeviceHardware, detectDeviceHardwareAsync } from './core/deviceDetector';
import {
  buildSensiResult,
  generateSmartVariation,
  generateVoidcoreSensitivity
} from './core/voidcoreEngine';
import { shizukuManager } from './core/shizukuService';
import { mode144Service } from './core/mode144Service';
import { networkBypassService } from './core/networkBypassService';

import { Header } from './components/Header';
import { Navigation, TabType } from './components/Navigation';
import { HomeScreen } from './components/HomeScreen';
import { SensiScreen } from './components/SensiScreen';
import { CalibrationScreen } from './components/CalibrationScreen';
import { PerformanceScreen } from './components/PerformanceScreen';
import { DeviceScreen } from './components/DeviceScreen';
import { CompareScreen } from './components/CompareScreen';
import { HistoryScreen } from './components/HistoryScreen';
import { DiagnosticsScreen } from './components/DiagnosticsScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { BeginnerTour } from './components/BeginnerTour';
import { DeviceScanModal } from './components/DeviceScanModal';
import { UltraLowLatencyScreen } from './components/UltraLowLatencyScreen';
import { EmulatorExperienceScreen } from './components/EmulatorExperienceScreen';
import { WelcomeUpdateModal } from './components/WelcomeUpdateModal';
import { FloatingGamerHud } from './components/FloatingGamerHud';
import { SplashScreen } from './components/SplashScreen';
import { BoostModal } from './components/BoostModal';
import { UpdateModal } from './components/UpdateModal';
import { NotificationCenterModal } from './components/NotificationCenterModal';
import { AuthModal } from './components/AuthModal';
import { LegalSecurityModal } from './components/LegalSecurityModal';
import { VoiceAssistantModal } from './components/VoiceAssistantModal';
import { Update40CinematicModal } from './components/Update40CinematicModal';
import { AimTrainerModal } from './components/AimTrainerModal';
import { ProMirrorModal } from './components/ProMirrorModal';
import { SessionAnalyticsModal } from './components/SessionAnalyticsModal';
import { ultronVoice } from './core/ultronVoiceService';
import { performanceEngineService } from './core/performanceEngineService';
import { versionManager } from './core/versionManager';
import { authService } from './core/authService';
import { notificationService } from './core/notificationService';
import { ThemeMode, UserProfile } from './types';

const STORAGE_KEY_HISTORY = 'voidcore_history_records';
const STORAGE_KEY_TOUR_COMPLETED = 'voidcore_tour_completed';
const STORAGE_KEY_THEME = 'voidcore_theme_mode_pref';

export const App: React.FC = () => {
  // 1. Device and Telemetry State
  const [specs, setSpecs] = useState<DeviceSpecs>(() => detectDeviceHardware());
  const [selectedProfile, setSelectedProfile] = useState<GameplayProfile>('BALANCED');
  const [shizukuStatus, setShizukuStatus] = useState<ShizukuStatus>(() => shizukuManager.getState().status);
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showTour, setShowTour] = useState(false);
  const [showScanModal, setShowScanModal] = useState(false);
  const [showWelcomeModal, setShowWelcomeModal] = useState<boolean>(false);
  const [showUpdate40Modal, setShowUpdate40Modal] = useState<boolean>(() =>
    versionManager.shouldShowUpdate40Screen()
  );
  const [showAimTrainerModal, setShowAimTrainerModal] = useState(false);
  const [showProMirrorModal, setShowProMirrorModal] = useState(false);
  const [showSessionAnalyticsModal, setShowSessionAnalyticsModal] = useState(false);
  const [hasNewEmulatorBadge, setHasNewEmulatorBadge] = useState<boolean>(() =>
    versionManager.hasNewEmulatorBadge()
  );
  const [mode144State, setMode144State] = useState<Mode144State>(() => mode144Service.getState());
  const [networkState, setNetworkState] = useState<NetworkBypassState>(() => networkBypassService.getState());
  const [engineState, setEngineState] = useState(() => performanceEngineService.getState());

  // Commercial App States
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_THEME);
      return saved === 'LIGHT' ? 'LIGHT' : 'DARK';
    } catch {
      return 'DARK';
    }
  });
  const [showSplash, setShowSplash] = useState(true);
  const [showBoostModal, setShowBoostModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showLegalModal, setShowLegalModal] = useState(false);
  const [showVoiceModal, setShowVoiceModal] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserProfile>(() => authService.getUser());
  const [unreadNotifsCount, setUnreadNotifsCount] = useState<number>(() =>
    notificationService.getUnreadCount()
  );

  // Toggle Theme
  const handleToggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'DARK' ? 'LIGHT' : 'DARK';
      try {
        localStorage.setItem(STORAGE_KEY_THEME, next);
      } catch {
        // ignore
      }
      return next;
    });
  };

  // Subscribe to auth and notifications
  useEffect(() => {
    const unsubAuth = authService.subscribe(setCurrentUser);
    const unsubNotifs = notificationService.subscribe((n) => {
      setUnreadNotifsCount(n.filter((x) => !x.read).length);
    });
    return () => {
      unsubAuth();
      unsubNotifs();
    };
  }, []);

  // 2. Sensitivity Result State
  const [latestResult, setLatestResult] = useState<SensiResult | null>(() => {
    // initialize with a calibrated result on first load
    const initialSpecs = detectDeviceHardware();
    return buildSensiResult(initialSpecs, 'BALANCED');
  });

  // 3. History & Saved Profiles
  const [history, setHistory] = useState<SensiHistoryRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_HISTORY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // fallback
    }

    // Default seeded records
    return [
      {
        id: 'rec_rush_seed',
        timestamp: 'Ontem às 21:40',
        device: 'Samsung Galaxy S24 Ultra',
        dpi: 596,
        screenHz: 120,
        fps: 120,
        profile: 'HEADSHOT',
        matrix: {
          geral: 194,
          pontoVermelho: 188,
          mira2x: 178,
          mira4x: 164,
          miraAWM: 118,
          olhadinha: 195,
          botaoAtirar: 46
        },
        score: 96,
        userRating: 5,
        isBest: true,
        notes: 'Calibração perfeita para campeonato 4v4.'
      },
      {
        id: 'rec_control_seed',
        timestamp: '3 dias atrás',
        device: 'POCO X6 Pro',
        dpi: 580,
        screenHz: 120,
        fps: 120,
        profile: 'PRECISION',
        matrix: {
          geral: 178,
          pontoVermelho: 172,
          mira2x: 165,
          mira4x: 152,
          miraAWM: 104,
          olhadinha: 176,
          botaoAtirar: 50
        },
        score: 94,
        userRating: 4,
        isBest: false,
        notes: 'Firme para trocações de longe com M4A1 e Scar.'
      }
    ];
  });

  // Check Onboarding Tour status on mount
  useEffect(() => {
    try {
      const tourDone = localStorage.getItem(STORAGE_KEY_TOUR_COMPLETED);
      if (!tourDone) {
        setShowTour(true);
      }
    } catch {
      // ignore
    }

    // Automatically refine device specs asynchronously (WebGL, Hz, Battery)
    detectDeviceHardwareAsync().then((fresh) => {
      setSpecs(fresh);
      setLatestResult((prev) => (prev ? buildSensiResult(fresh, selectedProfile) : prev));
    });
  }, []);

  // Dynamic Detection: Listen to viewport, screen or DPI density changes
  useEffect(() => {
    const handleDynamicScreenChange = () => {
      const fresh = detectDeviceHardware();
      setSpecs((prev) => ({
        ...prev,
        resolutionWidth: fresh.resolutionWidth,
        resolutionHeight: fresh.resolutionHeight,
        aspectRatio: fresh.aspectRatio,
        currentDpi: fresh.currentDpi,
        densityCategory: fresh.densityCategory,
        devicePixelRatio: fresh.devicePixelRatio
      }));
    };

    window.addEventListener('resize', handleDynamicScreenChange);
    window.addEventListener('orientationchange', handleDynamicScreenChange);

    return () => {
      window.removeEventListener('resize', handleDynamicScreenChange);
      window.removeEventListener('orientationchange', handleDynamicScreenChange);
    };
  }, []);

  // Save history on changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(history));
    } catch {
      // ignore
    }
  }, [history]);

  // Subscribe to real-time network updates from Ultra Low Latency engine
  useEffect(() => {
    const unsubscribe = networkBypassService.subscribe((freshState) => {
      setNetworkState(freshState);
    });
    return () => unsubscribe();
  }, []);

  // Subscribe to central Performance Engine & Game Space state
  useEffect(() => {
    const unsubscribe = performanceEngineService.subscribe((fresh) => {
      setEngineState(fresh);
    });
    return () => unsubscribe();
  }, []);

  // Handlers
  const handleRescanDevice = async () => {
    setShowScanModal(true);
    const fresh = await detectDeviceHardwareAsync();
    setSpecs(fresh);
    const updated = buildSensiResult(fresh, selectedProfile);
    setLatestResult(updated);
  };

  const handleToggleShizuku = () => {
    const newStatus = shizukuManager.toggleConnection();
    setShizukuStatus(newStatus);
  };

  const handleToggleNetworkBypass = () => {
    if (networkState.isActive) {
      networkBypassService.deactivateBypass();
    } else {
      networkBypassService.activateBypass();
    }
    setNetworkState(networkBypassService.getState());
  };

  const handleActivateAllInOne = () => {
    // 1. Generate optimal sensi
    const freshResult = buildSensiResult(specs, selectedProfile);
    setLatestResult(freshResult);

    // 2. Activate 144 mode if supported
    if (!mode144State.isActive) {
      const res144 = mode144Service.activateMode(specs);
      setMode144State(res144.state);
      if (res144.updatedSpecs) {
        setSpecs((prev) => ({ ...prev, ...res144.updatedSpecs }));
      }
    }

    // 3. Activate Network Bypass (17ms ping target)
    if (!networkState.isActive) {
      networkBypassService.activateBypass();
      setNetworkState(networkBypassService.getState());
    }
  };

  const handleActivate144Mode = () => {
    const result = mode144Service.activateMode(specs);
    setMode144State(result.state);
    const updatedSpecs = { ...specs, ...result.updatedSpecs };
    setSpecs(updatedSpecs);
    const freshResult = buildSensiResult(updatedSpecs, selectedProfile);
    setLatestResult(freshResult);
  };

  const handleDeactivate144Mode = () => {
    const result = mode144Service.deactivateMode(specs);
    setMode144State(result.state);
    const updatedSpecs = { ...specs, ...result.updatedSpecs };
    setSpecs(updatedSpecs);
    const freshResult = buildSensiResult(updatedSpecs, selectedProfile);
    setLatestResult(freshResult);
  };

  const handleUpdateSpecs = (newSpecs: Partial<DeviceSpecs>) => {
    setSpecs((prev) => ({ ...prev, ...newSpecs }));
  };

  const handleGenerateSensi = (
    overrideDpi?: number,
    overrideProfile?: GameplayProfile,
    isEmulatorMode?: boolean
  ) => {
    setIsGenerating(true);
    const targetProfile = overrideProfile || selectedProfile;
    const targetDpi = overrideDpi || specs.currentDpi;
    const isEmu = isEmulatorMode ?? false;

    setTimeout(() => {
      const result = buildSensiResult(specs, targetProfile, targetDpi, isEmu);
      setLatestResult(result);
      if (overrideDpi) {
        setSpecs((prev) => ({ ...prev, currentDpi: overrideDpi }));
      }
      if (overrideProfile) {
        setSelectedProfile(overrideProfile);
      }
      shizukuManager.saveOriginalDensity(targetDpi);
      setIsGenerating(false);

      if (targetProfile === 'XITADA') {
        ultronVoice.announceXitadaMode();
      } else if (isEmu) {
        ultronVoice.announceEmulatorMode(true);
      } else {
        ultronVoice.announceSensiApplied();
      }
      setActiveTab('sensi');
    }, 500);
  };

  const handleGenerateVariation = () => {
    if (!latestResult) return;
    const variationMatrix = generateSmartVariation(latestResult.matrix);
    setLatestResult({
      ...latestResult,
      matrix: variationMatrix
    });
  };

  const handleUpdateMatrix = (matrix: SensitivityMatrix) => {
    if (!latestResult) return;
    setLatestResult({
      ...latestResult,
      matrix
    });
  };

  const handleSaveProfile = (result: SensiResult) => {
    const newRecord: SensiHistoryRecord = {
      id: `rec_${Date.now()}`,
      timestamp: 'Agora mesmo',
      device: result.device,
      dpi: result.dpi,
      screenHz: result.screenHz,
      fps: result.targetFps,
      profile: result.profile,
      matrix: { ...result.matrix },
      score: result.score.score,
      userRating: 5,
      isBest: false
    };

    setHistory((prev) => [newRecord, ...prev]);
  };

  const handleCalibrationFinished = (finalMatrix: SensitivityMatrix) => {
    if (latestResult) {
      const updated: SensiResult = {
        ...latestResult,
        matrix: finalMatrix
      };
      setLatestResult(updated);
      handleSaveProfile(updated);
    }
    setActiveTab('sensi');
  };

  const handleUseRecord = (record: SensiHistoryRecord) => {
    setSpecs((prev) => ({
      ...prev,
      currentDpi: record.dpi,
      screenHz: record.screenHz
    }));
    setSelectedProfile(record.profile);
    if (latestResult) {
      setLatestResult({
        ...latestResult,
        device: record.device,
        dpi: record.dpi,
        screenHz: record.screenHz,
        profile: record.profile,
        matrix: { ...record.matrix }
      });
    }
    setActiveTab('sensi');
  };

  const handleDeleteRecord = (id: string) => {
    setHistory((prev) => prev.filter((r) => r.id !== id));
  };

  const handleDuplicateRecord = (record: SensiHistoryRecord) => {
    const duplicate: SensiHistoryRecord = {
      ...record,
      id: `rec_${Date.now()}`,
      timestamp: 'Cópia recente',
      isBest: false
    };
    setHistory((prev) => [duplicate, ...prev]);
  };

  const handleToggleBest = (id: string) => {
    setHistory((prev) =>
      prev.map((r) => ({
        ...r,
        isBest: r.id === id ? !r.isBest : false
      }))
    );
  };

  const handleUpdateDpi = (dpi: number) => {
    setSpecs((prev) => ({ ...prev, currentDpi: dpi }));
    if (latestResult) {
      setLatestResult({ ...latestResult, dpi });
    }
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(STORAGE_KEY_HISTORY);
    } catch {
      // safe
    }
  };

  const handleResetAllData = () => {
    try {
      localStorage.clear();
    } catch {
      // safe
    }
    setHistory([]);
    const freshSpecs = detectDeviceHardware();
    setSpecs(freshSpecs);
    setLatestResult(buildSensiResult(freshSpecs, 'BALANCED'));
    setActiveTab('home');
  };

  const handleRestoreDpi = () => {
    const res = shizukuManager.restoreDensity();
    handleUpdateDpi(res.restoredDpi);
  };

  const handleTourComplete = () => {
    try {
      localStorage.setItem(STORAGE_KEY_TOUR_COMPLETED, 'true');
    } catch {
      // safe
    }
  };

  const handleSelectTab = (tab: TabType) => {
    setActiveTab(tab);
    if (tab === 'emulator' && hasNewEmulatorBadge) {
      versionManager.markEmulatorBadgeSeen();
      setHasNewEmulatorBadge(false);
    }
  };

  const isDark = theme === 'DARK';
  const isThermalCritical = (engineState?.thermal?.temperatureC || 36) >= 42;

  return (
    <div
      className={`min-h-screen flex flex-col font-sans selection:bg-cyan-500 selection:text-black transition-colors ${
        isDark
          ? isThermalCritical
            ? 'bg-gradient-to-b from-[#1c0a0c] via-[#0d0714] to-[#07050e] text-zinc-100'
            : 'bg-[#07050e] text-zinc-100'
          : 'bg-[#f4f5fa] text-zinc-900'
      }`}
    >
      {/* Native Startup Splash Screen */}
      {showSplash && <SplashScreen onDismiss={() => setShowSplash(false)} />}

      {/* Top Liquid Glass Commercial Header */}
      <Header
        shizukuStatus={shizukuStatus}
        onToggleShizuku={handleToggleShizuku}
        screenHz={specs.screenHz}
        currentDpi={specs.currentDpi}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        unreadNotifsCount={unreadNotifsCount}
        onOpenNotifications={() => setShowNotificationModal(true)}
        onOpenProfile={() => setShowAuthModal(true)}
        onOpenUpdate={() => setShowUpdateModal(true)}
        onOpenVoiceAssistant={() => setShowVoiceModal(true)}
        playerNickname={currentUser.nickname}
      />

      {/* Navigation Bar & Mobile Native Dock */}
      <Navigation
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        hasSensi={latestResult !== null}
        hasNewEmulatorBadge={hasNewEmulatorBadge}
        theme={theme}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-4 md:p-6 pb-20 sm:pb-8">
        {activeTab === 'home' && (
          <HomeScreen
            specs={specs}
            onUpdateSpecs={handleUpdateSpecs}
            selectedProfile={selectedProfile}
            onSelectProfile={setSelectedProfile}
            shizukuStatus={shizukuStatus}
            onGenerate={handleGenerateSensi}
            isGenerating={isGenerating}
            latestResult={latestResult}
            onNavigateTab={handleSelectTab}
            onRescanDevice={handleRescanDevice}
            mode144State={mode144State}
            networkState={networkState}
            onToggleNetworkBypass={handleToggleNetworkBypass}
            onActivateAllInOne={handleActivateAllInOne}
            engineState={engineState}
            onOpenBoostModal={() => setShowBoostModal(true)}
            onOpenProMirror={() => setShowProMirrorModal(true)}
            onOpenAimTrainer={() => setShowAimTrainerModal(true)}
            onOpenSessionAnalytics={() => setShowSessionAnalyticsModal(true)}
            onOpenVoiceModal={() => setShowVoiceModal(true)}
            theme={theme}
          />
        )}

        {activeTab === 'emulator' && (
          <EmulatorExperienceScreen
            specs={specs}
            shizukuStatus={shizukuStatus}
            latestResult={latestResult}
            onApplySensi={handleGenerateSensi}
            onNavigateTab={handleSelectTab}
          />
        )}

        {activeTab === 'network' && (
          <UltraLowLatencyScreen
            shizukuStatus={shizukuStatus}
            networkState={networkState}
            onUpdateNetworkState={setNetworkState}
          />
        )}

        {activeTab === 'sensi' && (
          <SensiScreen
            result={latestResult}
            specs={specs}
            selectedProfile={selectedProfile}
            onSelectProfile={setSelectedProfile}
            onGenerateAgain={handleGenerateSensi}
            onGenerateVariation={handleGenerateVariation}
            onSaveProfile={handleSaveProfile}
            onStartCalibration={() => setActiveTab('calibration')}
            onUpdateMatrix={handleUpdateMatrix}
            onOpenAimTrainer={() => setShowAimTrainerModal(true)}
            theme={theme}
          />
        )}

        {activeTab === 'calibration' && (
          <CalibrationScreen
            specs={specs}
            currentMatrix={latestResult ? latestResult.matrix : generateVoidcoreSensitivity(specs, selectedProfile)}
            profile={selectedProfile}
            onCalibrationFinished={handleCalibrationFinished}
          />
        )}

        {activeTab === 'performance' && (
          <PerformanceScreen
            specs={specs}
            shizukuStatus={shizukuStatus}
            onToggleShizuku={handleToggleShizuku}
            onUpdateDpi={handleUpdateDpi}
            mode144State={mode144State}
            onActivate144Mode={handleActivate144Mode}
            onDeactivate144Mode={handleDeactivate144Mode}
            onUpdateSpecs={handleUpdateSpecs}
          />
        )}

        {activeTab === 'device' && (
          <DeviceScreen
            specs={specs}
            onUpdateSpecs={handleUpdateSpecs}
            onRescanDevice={handleRescanDevice}
          />
        )}

        {activeTab === 'compare' && (
          <CompareScreen
            currentMatrix={latestResult ? latestResult.matrix : generateVoidcoreSensitivity(specs, selectedProfile)}
            currentProfile={selectedProfile}
            currentDpi={specs.currentDpi}
            currentHz={specs.screenHz}
          />
        )}

        {activeTab === 'history' && (
          <HistoryScreen
            history={history}
            onUseRecord={handleUseRecord}
            onDeleteRecord={handleDeleteRecord}
            onDuplicateRecord={handleDuplicateRecord}
            onToggleBest={handleToggleBest}
          />
        )}

        {activeTab === 'diagnostics' && (
          <DiagnosticsScreen
            specs={specs}
            networkState={networkState}
            onUpdateNetworkState={setNetworkState}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsScreen
            onClearHistory={handleClearHistory}
            onResetAllData={handleResetAllData}
            onRestoreDpi={handleRestoreDpi}
            onShowWelcomeAgain={() => setShowWelcomeModal(true)}
            onOpenUpdateModal={() => setShowUpdateModal(true)}
            onOpenLegalSecurityModal={() => setShowLegalModal(true)}
            onOpenAuthModal={() => setShowAuthModal(true)}
          />
        )}
      </main>

      {/* VOIDCORE Floating Gamer Space HUD */}
      <FloatingGamerHud engineState={engineState} />

      {/* Welcome Update Modal (v2.0 EMULATOR EXPERIENCE) */}
      <WelcomeUpdateModal
        isOpen={showWelcomeModal}
        onClose={() => {
          versionManager.markWelcomeScreenSeen();
          setShowWelcomeModal(false);
        }}
        onNavigateToEmulatorExperience={() => {
          versionManager.markWelcomeScreenSeen();
          setShowWelcomeModal(false);
          handleSelectTab('emulator');
        }}
      />

      {/* Onboarding Tour Modal */}
      <BeginnerTour
        isOpen={showTour}
        onClose={() => setShowTour(false)}
        specs={specs}
        onCompleteTour={handleTourComplete}
      />

      {/* VOIDCORE DEVICE SCAN Modal */}
      <DeviceScanModal
        isOpen={showScanModal}
        onClose={() => setShowScanModal(false)}
        specs={specs}
      />

      {/* 🚀 COMMERCIAL MODALS SUITE (LIQUID CORE v2.0) */}
      <BoostModal
        isOpen={showBoostModal}
        onClose={() => setShowBoostModal(false)}
      />

      <UpdateModal
        isOpen={showUpdateModal}
        onClose={() => setShowUpdateModal(false)}
      />

      <NotificationCenterModal
        isOpen={showNotificationModal}
        onClose={() => setShowNotificationModal(false)}
      />

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />

      <LegalSecurityModal
        isOpen={showLegalModal}
        onClose={() => setShowLegalModal(false)}
      />

      {/* VOIDEX AI & Voice Assistant Modal */}
      <VoiceAssistantModal
        isOpen={showVoiceModal}
        onClose={() => setShowVoiceModal(false)}
        onExecuteCommand={(cmd) => {
          if (cmd === 'TURBO' || cmd === 'TURBO_120FPS') {
            setShowBoostModal(true);
          } else if (cmd === 'SENSI') {
            handleSelectTab('sensi');
          } else if (cmd === 'GAME') {
            handleSelectTab('home');
          }
        }}
      />

      {/* 🤖 ATUALIZAÇÃO 4.0 DISPONÍVEL - ULTRON CORE CINEMATIC MODAL */}
      <Update40CinematicModal
        isOpen={showUpdate40Modal}
        onClose={() => setShowUpdate40Modal(false)}
        onExperienceNow={() => {
          setShowUpdate40Modal(false);
          performanceEngineService.setHudVisibility(true);
          ultronVoice.announceExtremeMode();
        }}
      />

      {/* 🎯 Treino de Mira (Aim Trainer) Modal */}
      <AimTrainerModal
        isOpen={showAimTrainerModal}
        onClose={() => setShowAimTrainerModal(false)}
        dpi={specs.currentDpi || specs.targetDpi || 580}
      />

      {/* 🏆 Pro Mirror & Tournament Presets Modal */}
      <ProMirrorModal
        isOpen={showProMirrorModal}
        onClose={() => setShowProMirrorModal(false)}
        onApplyMatrix={(matrix, sourceName) => {
          if (latestResult) {
            setLatestResult({
              ...latestResult,
              matrix,
              proTips: [
                `Configuração espelhada de ${sourceName} aplicada na escala oficial 0-200.`,
                ...latestResult.proTips
              ]
            });
          }
          setShowProMirrorModal(false);
        }}
      />

      {/* 📊 Session Analytics Modal */}
      <SessionAnalyticsModal
        isOpen={showSessionAnalyticsModal}
        onClose={() => setShowSessionAnalyticsModal(false)}
        avgFps={engineState?.framePacing?.instantFps || 120}
        tempC={engineState?.thermal?.temperatureC || 38}
        pingMs={engineState?.network?.realLatencyMs || 24}
      />
    </div>
  );
};

export default App;
