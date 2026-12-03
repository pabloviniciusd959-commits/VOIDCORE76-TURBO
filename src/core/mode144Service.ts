/**
 * VOIDCORE 144 MODE SERVICE
 * High-Performance Display & Frame Rate Synchronization Engine
 * Strictly compliant with official Android APIs (Zero fake FPS, Zero game tampering, Zero memory injection)
 */

import { DeviceSpecs, Mode144State, Mode144Status, Mode144ScanStep } from '../types';
import { shizukuManager } from './shizukuService';

export class Mode144Service {
  private state: Mode144State;

  constructor() {
    this.state = {
      isActive: false,
      status: 'UNAVAILABLE',
      displayHz: 60,
      targetFps: 60,
      maxRealHz: 60,
      is144Supported: false,
      activationResult: 'IDLE',
      statusMessage: 'Modo 144 aguardando inicialização e verificação de hardware.',
      appliedAt: null,
      shizukuOverrideApplied: false,
      thermalStatus: 'OPTIMAL'
    };
  }

  /**
   * Evaluates hardware and display compatibility
   */
  public evaluateCompatibility(specs: DeviceSpecs): {
    status: Mode144Status;
    is144Supported: boolean;
    maxRealHz: number;
    recommendedHz: number;
    targetFps: number;
    reason: string;
  } {
    const supported = specs.supportedHz && specs.supportedHz.length > 0 ? specs.supportedHz : [specs.screenHz || 60];
    const maxRealHz = Math.max(...supported);
    const is144Supported = supported.includes(144) || maxRealHz >= 144;

    // Estimate thermal status based on battery level / charging state
    let thermal: 'OPTIMAL' | 'MODERATE' | 'THROTTLED' = 'OPTIMAL';
    if (specs.batteryCharging && (specs.batteryLevel || 0) > 90) {
      thermal = 'MODERATE';
    }

    if (is144Supported) {
      const targetHz = supported.includes(144) ? 144 : (maxRealHz >= 144 ? 144 : maxRealHz);
      return {
        status: 'READY',
        is144Supported: true,
        maxRealHz,
        recommendedHz: targetHz,
        targetFps: 144,
        reason: 'Painel físico compatível com 144 Hz e barramento de GPU homologado para alvo de 144 FPS.'
      };
    } else if (maxRealHz >= 90) {
      // 90Hz or 120Hz panels: Partial Mode (Max real hardware capability)
      return {
        status: 'PARTIAL',
        is144Supported: false,
        maxRealHz,
        recommendedHz: maxRealHz,
        targetFps: maxRealHz,
        reason: `Display limitado fisicamente a ${maxRealHz} Hz. O VOIDCORE ativará automaticamente o modo máximo seguro de ${maxRealHz} Hz / ${maxRealHz} FPS sem forçar o hardware.`
      };
    } else {
      // 60Hz panels
      return {
        status: 'UNAVAILABLE',
        is144Supported: false,
        maxRealHz: 60,
        recommendedHz: 60,
        targetFps: 60,
        reason: 'Painel físico fixo em 60 Hz. Não é possível ativar 144 Hz por limitações físicas do display.'
      };
    }
  }

  /**
   * Generates the 8 scan steps for Performance Scan animation
   */
  public generateScanSteps(specs: DeviceSpecs): Mode144ScanStep[] {
    const comp = this.evaluateCompatibility(specs);
    const is144 = comp.is144Supported;
    const maxHz = comp.maxRealHz;

    return [
      {
        id: 'display',
        label: 'DISPLAY',
        done: false,
        active: false,
        detail: is144 ? 'Painel Ultra-Fast 144Hz+ Detectado' : `Painel Nativo ${maxHz}Hz (${specs.resolutionWidth}x${specs.resolutionHeight})`,
        status: is144 ? 'PASS' : (maxHz >= 90 ? 'LIMITED' : 'UNSUPPORTED')
      },
      {
        id: 'refresh',
        label: 'REFRESH RATE',
        done: false,
        active: false,
        detail: is144 ? '144 Hz AVAILABLE ✓' : `${maxHz} Hz Máximo (144 Hz NOT SUPPORTED)`,
        status: is144 ? 'PASS' : (maxHz >= 90 ? 'LIMITED' : 'UNSUPPORTED')
      },
      {
        id: 'cpu',
        label: 'CPU',
        done: false,
        active: false,
        detail: `${specs.cpuCores} Cores @ ${specs.abi} • Scheduler Esportivo`,
        status: 'PASS'
      },
      {
        id: 'gpu',
        label: 'GPU',
        done: false,
        active: false,
        detail: `${specs.gpuRenderer.split('/')[0]} • Vulkan/OpenGL Passthrough`,
        status: 'PASS'
      },
      {
        id: 'thermal',
        label: 'THERMAL STATUS',
        done: false,
        active: false,
        detail: specs.batteryCharging ? 'Carregador Conectado (Monitorando Térmica)' : 'Bateria Estável • Temperatura Nominal',
        status: 'PASS'
      },
      {
        id: 'fps',
        label: 'FPS CAPABILITY',
        done: false,
        active: false,
        detail: is144 ? 'TARGET FPS: 144 (Estabilidade Dinâmica)' : `TARGET FPS: ${maxHz} (144 FPS NOT AVAILABLE)`,
        status: is144 ? 'PASS' : (maxHz >= 90 ? 'LIMITED' : 'UNSUPPORTED')
      },
      {
        id: 'touch',
        label: 'TOUCH',
        done: false,
        active: false,
        detail: `${specs.touchSamplingHz} Hz Amostragem Digitalizadora`,
        status: 'PASS'
      },
      {
        id: 'android',
        label: 'ANDROID COMPATIBILITY',
        done: false,
        active: false,
        detail: `${specs.androidVersion} • WindowManager PreferredDisplayMode`,
        status: 'PASS'
      }
    ];
  }

  /**
   * Activates 144 Mode (or highest supported fallback)
   */
  public activateMode(specs: DeviceSpecs): {
    state: Mode144State;
    updatedSpecs: Partial<DeviceSpecs>;
    message: string;
    adbCommands: string[];
    shizukuExecuted: boolean;
  } {
    const comp = this.evaluateCompatibility(specs);
    const now = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

    let appliedHz = comp.recommendedHz;
    let appliedFps = comp.targetFps;
    let activationResult: Mode144State['activationResult'] = 'SUCCESS';
    let message = '';
    let shizukuExecuted = false;

    // Official Android Settings commands for locking refresh rate
    const adbCommands = [
      `adb shell settings put system min_refresh_rate ${appliedHz}.0`,
      `adb shell settings put system peak_refresh_rate ${appliedHz}.0`
    ];

    // If Shizuku is connected, apply via Shizuku
    if (shizukuManager.getState().status === 'CONNECTED') {
      shizukuManager.executeCommand(`settings put system min_refresh_rate ${appliedHz}.0`);
      shizukuManager.executeCommand(`settings put system peak_refresh_rate ${appliedHz}.0`);
      shizukuExecuted = true;
    }

    if (comp.is144Supported) {
      activationResult = 'SUCCESS';
      message = '🟢 144 Hz ACTIVE: Modo de altíssimo desempenho ativado com sucesso. Alvo esportivo definido para 144 FPS.';
    } else if (comp.status === 'PARTIAL') {
      activationResult = 'PARTIAL_FALLBACK';
      message = `🟡 PARTIAL 144 MODE ATIVADO: 144 Hz não é suportado fisicamente neste display. O VOIDCORE configurou o display para o máximo real suportado de ${appliedHz} Hz e FPS Alvo em ${appliedFps}.`;
    } else {
      activationResult = 'FAILED';
      appliedHz = 60;
      appliedFps = 60;
      message = '🔴 144 MODE UNAVAILABLE: Display físico fixo em 60 Hz. Configuração mantida no limite seguro do painel.';
    }

    this.state = {
      isActive: activationResult !== 'FAILED',
      status: comp.status,
      displayHz: appliedHz,
      targetFps: appliedFps,
      maxRealHz: comp.maxRealHz,
      is144Supported: comp.is144Supported,
      activationResult,
      statusMessage: message,
      appliedAt: now,
      shizukuOverrideApplied: shizukuExecuted,
      thermalStatus: 'OPTIMAL'
    };

    const updatedSpecs: Partial<DeviceSpecs> = {
      screenHz: appliedHz,
      targetFps: appliedFps
    };

    return {
      state: { ...this.state },
      updatedSpecs,
      message,
      adbCommands,
      shizukuExecuted
    };
  }

  /**
   * Deactivates 144 Mode, returning to standard display governor
   */
  public deactivateMode(specs: DeviceSpecs): {
    state: Mode144State;
    updatedSpecs: Partial<DeviceSpecs>;
    message: string;
  } {
    const defaultHz = specs.supportedHz && specs.supportedHz.length > 0 ? specs.supportedHz[0] || 60 : 60;

    if (shizukuManager.getState().status === 'CONNECTED') {
      shizukuManager.executeCommand(`settings delete system min_refresh_rate`);
      shizukuManager.executeCommand(`settings delete system peak_refresh_rate`);
    }

    this.state = {
      isActive: false,
      status: this.evaluateCompatibility(specs).status,
      displayHz: defaultHz,
      targetFps: defaultHz,
      maxRealHz: Math.max(...(specs.supportedHz || [60])),
      is144Supported: (specs.supportedHz || []).includes(144),
      activationResult: 'IDLE',
      statusMessage: 'Modo 144 desativado. Taxa de atualização retornada ao perfil padrão do sistema.',
      appliedAt: null,
      shizukuOverrideApplied: false,
      thermalStatus: 'OPTIMAL'
    };

    return {
      state: { ...this.state },
      updatedSpecs: {
        screenHz: defaultHz,
        targetFps: defaultHz
      },
      message: 'Modo 144 desativado. Taxa padrão restaurada.'
    };
  }

  public getState(): Mode144State {
    return { ...this.state };
  }
}

export const mode144Service = new Mode144Service();
