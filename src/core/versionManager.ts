/**
 * VOIDCORE SENSI - VERSION & MIGRATION MANAGER
 * Manages official update lifecycles, migrations, and welcome presentation flags.
 */

import { AppVersionInfo } from '../types';

const STORAGE_KEY_INSTALLED_VERSION = 'voidcore_installed_version';
const STORAGE_KEY_WELCOME_SEEN = 'voidcore_welcome_v2_seen';
const STORAGE_KEY_EMULATOR_NEW_BADGE = 'voidcore_emulator_new_badge_seen';
const STORAGE_KEY_UPDATE_40_SEEN = 'voidcore_update_4_0_seen';

export const CURRENT_APP_VERSION: AppVersionInfo = {
  version: '4.0',
  displayVersion: 'VOIDCORE TURBO 4.0 – Ultron Core',
  updateTag: 'NOVA VERSÃO 4.0 TURBO DISPONÍVEL',
  updateTitle: 'ATUALIZAÇÃO VOIDCORE TURBO DISPONÍVEL',
  codename: 'ULTRON TURBO CORE',
  changelogDate: '2026 Esports Edition',
  features: [
    '🤖 ULTRON VOICE ENGINE: Assistente cibernético com síntese vocal robótica fria e feedback de ações críticas.',
    '🎮 PAINEL FLUTUANTE REAL (OVERLAY): Arrastável sobre o Free Fire com modo Compacto, Expandido, Ghost e Focus.',
    '⚡ ADAPTIVE SENSI & THERMAL PREDICTION: Compensação angular automática por aquecimento e taxa de quadros.',
    '🚀 FORÇAR CPU ULTRON: Perfis Balanced, Performance, Ultra, Extreme e Custom via Shizuku com Anti-Throttle Guard.',
    '🎯 SENSI UNIVERSAL & PRO MIRROR: Escala 0-200 oficial, cálculo físico e comparação com Nobru, Two9 e Syblus.',
    '🎯 MODO TREINO DE MIRA: Treino interativo de reflexo de puxada com medição de precisão e tempo de resposta.',
    '📊 SESSION ANALYTICS: Relatório pós-partida com telemetria de FPS P90/P99, jitter e pico térmico.',
    '🔒 100% SAFE MODE: Compatibilidade oficial para campeonatos sem modificação de APK ou arquivos do jogo.'
  ]
};

class VersionManager {
  private versionInfo: AppVersionInfo = CURRENT_APP_VERSION;

  constructor() {
    this.runMigrationsIfNeeded();
  }

  public getVersionInfo(): AppVersionInfo {
    return this.versionInfo;
  }

  /**
   * Checks if the 4.0 Ultron Core entrance modal should appear on first launch
   */
  public shouldShowUpdate40Screen(): boolean {
    try {
      const seen = localStorage.getItem(STORAGE_KEY_UPDATE_40_SEEN);
      return seen !== 'true';
    } catch {
      return true;
    }
  }

  /**
   * Marks that the 4.0 entrance screen was seen/experienced
   */
  public markUpdate40Seen(): void {
    try {
      localStorage.setItem(STORAGE_KEY_UPDATE_40_SEEN, 'true');
      localStorage.setItem(STORAGE_KEY_INSTALLED_VERSION, this.versionInfo.version);
    } catch {
      // Safe fallback
    }
  }

  /**
   * Re-opens the 4.0 modal upon user request
   */
  public requestShowUpdate40Again(): void {
    try {
      localStorage.removeItem(STORAGE_KEY_UPDATE_40_SEEN);
    } catch {
      // Safe fallback
    }
  }

  /**
   * Evaluates if welcome screen should be shown.
   */
  public shouldShowWelcomeScreen(): boolean {
    try {
      const seen = localStorage.getItem(STORAGE_KEY_WELCOME_SEEN);
      return seen !== 'true';
    } catch {
      return true;
    }
  }

  /**
   * Marks that the user completed/closed the welcome screen.
   */
  public markWelcomeScreenSeen(): void {
    try {
      localStorage.setItem(STORAGE_KEY_WELCOME_SEEN, 'true');
      localStorage.setItem(STORAGE_KEY_INSTALLED_VERSION, this.versionInfo.version);
    } catch {
      // Safe fallback
    }
  }

  /**
   * Allows user to re-open the welcome flow from Settings.
   */
  public requestShowWelcomeAgain(): void {
    try {
      localStorage.removeItem(STORAGE_KEY_WELCOME_SEEN);
    } catch {
      // Safe fallback
    }
  }

  /**
   * Checks if the "NEW" badge on the EMULATOR EXPERIENCE tab should be shown.
   */
  public hasNewEmulatorBadge(): boolean {
    try {
      const seen = localStorage.getItem(STORAGE_KEY_EMULATOR_NEW_BADGE);
      return seen !== 'true';
    } catch {
      return false;
    }
  }

  /**
   * Dismisses the "NEW" badge once the user opens the tab.
   */
  public markEmulatorBadgeSeen(): void {
    try {
      localStorage.setItem(STORAGE_KEY_EMULATOR_NEW_BADGE, 'true');
    } catch {
      // Safe fallback
    }
  }

  /**
   * Handles safe non-destructive migrations across v1.x -> v2.0 -> v2.1 -> v3.0
   */
  private runMigrationsIfNeeded(): void {
    try {
      const installed = localStorage.getItem(STORAGE_KEY_INSTALLED_VERSION);
      if (!installed) {
        // First install or upgrade to v2.0: keep all history records intact!
        localStorage.setItem(STORAGE_KEY_INSTALLED_VERSION, this.versionInfo.version);
        return;
      }

      if (installed !== this.versionInfo.version) {
        // Upgrade event detected
        console.log(`[VOIDCORE] Upgrading from ${installed} to ${this.versionInfo.version}`);
        // Future migration logic can inspect installed vs current without deleting user history!
        localStorage.setItem(STORAGE_KEY_INSTALLED_VERSION, this.versionInfo.version);
      }
    } catch (err) {
      console.warn('[VOIDCORE] Version migration check non-fatal error:', err);
    }
  }
}

export const versionManager = new VersionManager();
