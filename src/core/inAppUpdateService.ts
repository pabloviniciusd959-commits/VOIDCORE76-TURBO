/**
 * VOIDCORE SENSI - IN-APP UPDATE SYSTEM
 * Manages commercial OTA update verification, download simulation, and patch deployment
 */

import { InAppUpdateState } from '../types';

export class InAppUpdateService {
  private static instance: InAppUpdateService;
  private state: InAppUpdateState;
  private listeners: Array<(state: InAppUpdateState) => void> = [];

  private constructor() {
    this.state = {
      currentVersion: '2.0.0',
      newVersion: '2.1.0',
      hasUpdate: true,
      status: 'AVAILABLE',
      progress: 0,
      stepText: 'Nova versão disponível para download.',
      releaseDate: '16 de Setembro de 2026',
      changelog: [
        'Novo design Liquid Glass',
        'Novo Game Space',
        'Monitor FPS/Hz',
        'Monitor de temperatura',
        'Monitor de RAM',
        'Otimização de desempenho',
        'Novo sistema de perfis',
        'Novo painel flutuante',
        'Melhorias de estabilidade',
        'Melhorias de animação',
        'Correções de bugs'
      ]
    };
  }

  public static getInstance(): InAppUpdateService {
    if (!InAppUpdateService.instance) {
      InAppUpdateService.instance = new InAppUpdateService();
    }
    return InAppUpdateService.instance;
  }

  public getState(): InAppUpdateState {
    return { ...this.state };
  }

  public subscribe(listener: (state: InAppUpdateState) => void): () => void {
    this.listeners.push(listener);
    listener(this.getState());
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify(): void {
    const s = this.getState();
    this.listeners.forEach((l) => l(s));
  }

  /**
   * Run commercial OTA update sequence with exact steps
   */
  public async startUpdate(): Promise<void> {
    if (this.state.status === 'DOWNLOADING' || this.state.status === 'INSTALLING') return;

    // 1. Preparando
    this.state.status = 'PREPARING';
    this.state.progress = 10;
    this.state.stepText = 'Preparando atualização...';
    this.notify();
    await new Promise((r) => setTimeout(r, 900));

    // 2. Baixando
    this.state.status = 'DOWNLOADING';
    this.state.stepText = 'Baixando...';
    for (let p = 20; p <= 75; p += 15) {
      this.state.progress = p;
      this.notify();
      await new Promise((r) => setTimeout(r, 450));
    }

    // 3. Instalando
    this.state.status = 'INSTALLING';
    this.state.progress = 85;
    this.state.stepText = 'Instalando...';
    this.notify();
    await new Promise((r) => setTimeout(r, 1000));

    // 4. Finalizando
    this.state.status = 'FINALIZING';
    this.state.progress = 98;
    this.state.stepText = 'Finalizando...';
    this.notify();
    await new Promise((r) => setTimeout(r, 800));

    // 5. Sucesso
    this.state.status = 'SUCCESS';
    this.state.progress = 100;
    this.state.currentVersion = '2.1.0';
    this.state.hasUpdate = false;
    this.state.stepText = 'VOIDCORE SENSI atualizado com sucesso.';
    this.notify();
  }

  public dismissUpdate(): void {
    this.state.status = 'IDLE';
    this.notify();
  }

  public resetToAvailable(): void {
    this.state.status = 'AVAILABLE';
    this.notify();
  }
}

export const inAppUpdateService = InAppUpdateService.getInstance();
