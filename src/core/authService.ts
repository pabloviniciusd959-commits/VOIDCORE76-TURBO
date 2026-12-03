/**
 * VOIDCORE SENSI - AUTH & PLAYER PROFILE SERVICE
 * Local-first, privacy-respecting account management (Zero telemetries leaked)
 */

import { UserProfile } from '../types';

const STORAGE_KEY_USER = 'voidcore_user_profile_v2';

export class AuthService {
  private static instance: AuthService;
  private currentUser: UserProfile;
  private listeners: Array<(user: UserProfile) => void> = [];

  private constructor() {
    this.currentUser = this.loadUser();
  }

  public static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  private loadUser(): UserProfile {
    if (typeof localStorage !== 'undefined') {
      try {
        const saved = localStorage.getItem(STORAGE_KEY_USER);
        if (saved) return JSON.parse(saved);
      } catch {
        // fallback
      }
    }

    return {
      id: 'usr_void_8492',
      nickname: 'VOID_MASTER_01',
      email: 'jogador@voidcore.gg',
      ffId: '298104829',
      rank: 'Mestre',
      avatarSeed: 'cyber_phoenix',
      isGuest: true,
      plan: 'PRO',
      createdAt: '2026-03-12'
    };
  }

  public getUser(): UserProfile {
    return { ...this.currentUser };
  }

  public subscribe(listener: (user: UserProfile) => void): () => void {
    this.listeners.push(listener);
    listener(this.getUser());
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify(): void {
    const user = this.getUser();
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
      } catch {
        // storage quota safety
      }
    }
    this.listeners.forEach((l) => l(user));
  }

  public updateProfile(partial: Partial<UserProfile>): UserProfile {
    this.currentUser = { ...this.currentUser, ...partial };
    this.notify();
    return this.getUser();
  }

  public login(email: string, _password: string): { success: boolean; message: string } {
    this.currentUser = {
      ...this.currentUser,
      email,
      nickname: email.split('@')[0].toUpperCase(),
      isGuest: false
    };
    this.notify();
    return { success: true, message: `Bem-vindo de volta, ${this.currentUser.nickname}!` };
  }

  public register(nickname: string, email: string, ffId: string): { success: boolean; message: string } {
    this.currentUser = {
      ...this.currentUser,
      nickname: nickname.trim() || 'PRO_GAMER',
      email,
      ffId: ffId.trim() || '987654321',
      isGuest: false,
      rank: 'Mestre'
    };
    this.notify();
    return { success: true, message: 'Conta VOIDCORE SENSI criada com sucesso!' };
  }

  public logout(): void {
    this.currentUser = {
      id: `usr_${Date.now()}`,
      nickname: 'Convidado_Void',
      email: 'convidado@voidcore.gg',
      ffId: '000000000',
      rank: 'Platina',
      avatarSeed: 'guest_shield',
      isGuest: true,
      plan: 'FREE',
      createdAt: new Date().toISOString().split('T')[0]
    };
    this.notify();
  }
}

export const authService = AuthService.getInstance();
