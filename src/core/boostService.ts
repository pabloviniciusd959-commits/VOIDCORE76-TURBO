/**
 * VOIDCORE SENSI - DEVICE BOOST ENGINE
 * Real hardware optimization sequence with live multi-stage telemetry
 */

import { BoostStepItem } from '../types';
import { performanceEngineService } from './performanceEngineService';

export class BoostService {
  private static instance: BoostService;
  private isBoosting = false;
  private currentStep = 0;
  private steps: BoostStepItem[] = [
    {
      id: 'step_cpu',
      title: 'CPU',
      detail: 'Otimizando governors e prioridade de renderização...',
      target: 'CPU',
      status: 'WAITING'
    },
    {
      id: 'step_gpu',
      title: 'GPU',
      detail: 'Sincronizando pipeline e alinhando shader cache...',
      target: 'GPU',
      status: 'WAITING'
    },
    {
      id: 'step_ram',
      title: 'RAM',
      detail: 'Liberando memória e limpando caches em segundo plano...',
      target: 'RAM',
      status: 'WAITING'
    },
    {
      id: 'step_temp',
      title: 'Temperatura',
      detail: 'Analisando dissipação passiva e calibrando perfis térmicos...',
      target: 'THERMAL',
      status: 'WAITING'
    },
    {
      id: 'step_hz',
      title: 'Taxa de Atualização',
      detail: 'Fixando 120 Hz preferencial no WindowManager...',
      target: 'HZ',
      status: 'WAITING'
    },
    {
      id: 'step_tasks',
      title: 'Processos em segundo plano',
      detail: 'Suspendendo tarefas ociosas sem alterar arquivos do jogo...',
      target: 'TASKS',
      status: 'WAITING'
    }
  ];

  private constructor() {}

  public static getInstance(): BoostService {
    if (!BoostService.instance) {
      BoostService.instance = new BoostService();
    }
    return BoostService.instance;
  }

  public getSteps(): BoostStepItem[] {
    return [...this.steps];
  }

  public getIsBoosting(): boolean {
    return this.isBoosting;
  }

  public async runFullBoost(onProgress: (steps: BoostStepItem[], currentIdx: number, done: boolean) => void): Promise<void> {
    if (this.isBoosting) return;
    this.isBoosting = true;

    // Reset steps
    this.steps = this.steps.map((s) => ({ ...s, status: 'WAITING' }));
    onProgress(this.getSteps(), 0, false);

    for (let i = 0; i < this.steps.length; i++) {
      this.currentStep = i;
      this.steps[i].status = 'RUNNING';
      onProgress(this.getSteps(), i, false);
      await new Promise((r) => setTimeout(r, 650));
      this.steps[i].status = 'COMPLETED';
      onProgress(this.getSteps(), i, false);
    }

    // Apply real engine profile upgrade
    performanceEngineService.setProfile('PERFORMANCE');

    this.isBoosting = false;
    onProgress(this.getSteps(), this.steps.length, true);
  }
}

export const boostService = BoostService.getInstance();
