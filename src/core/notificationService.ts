/**
 * VOIDCORE SENSI - COMMERCIAL NOTIFICATION SERVICE
 */

import { AppNotification } from '../types';

const STORAGE_KEY_NOTIFS = 'voidcore_notifications_v2';

export class NotificationService {
  private static instance: NotificationService;
  private notifications: AppNotification[] = [];
  private listeners: Array<(notifs: AppNotification[]) => void> = [];

  private constructor() {
    this.notifications = this.loadNotifications();
  }

  public static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  private loadNotifications(): AppNotification[] {
    if (typeof localStorage !== 'undefined') {
      try {
        const saved = localStorage.getItem(STORAGE_KEY_NOTIFS);
        if (saved) return JSON.parse(saved);
      } catch {
        // fallback
      }
    }

    return [
      {
        id: 'notif_1',
        title: 'VOIDCORE SENSI 2.0 Ativo',
        message: 'Design System Liquid Core ativado com telemetria 120 Hz e novo Game Space.',
        time: 'Hoje às 11:45',
        read: false,
        type: 'UPDATE'
      },
      {
        id: 'notif_2',
        title: 'Display Sincronizado',
        message: 'Painel fixado em 120 Hz com latência de resposta otimizada para Free Fire.',
        time: 'Hoje às 10:12',
        read: false,
        type: 'SUCCESS'
      },
      {
        id: 'notif_3',
        title: 'Network Optimizer Pronto',
        message: 'DNS Cloudflare Gaming priorizado (alvo de 17–24ms em SP).',
        time: 'Ontem às 22:30',
        read: true,
        type: 'INFO'
      }
    ];
  }

  public getNotifications(): AppNotification[] {
    return [...this.notifications];
  }

  public getUnreadCount(): number {
    return this.notifications.filter((n) => !n.read).length;
  }

  public subscribe(listener: (notifs: AppNotification[]) => void): () => void {
    this.listeners.push(listener);
    listener(this.getNotifications());
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify(): void {
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY_NOTIFS, JSON.stringify(this.notifications));
      } catch {
        // quota
      }
    }
    this.listeners.forEach((l) => l(this.getNotifications()));
  }

  public addNotification(title: string, message: string, type: AppNotification['type'] = 'INFO'): void {
    const newNotif: AppNotification = {
      id: `notif_${Date.now()}`,
      title,
      message,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false,
      type
    };
    this.notifications = [newNotif, ...this.notifications.slice(0, 19)];
    this.notify();
  }

  public markAllAsRead(): void {
    this.notifications = this.notifications.map((n) => ({ ...n, read: true }));
    this.notify();
  }

  public clearAll(): void {
    this.notifications = [];
    this.notify();
  }
}

export const notificationService = NotificationService.getInstance();
