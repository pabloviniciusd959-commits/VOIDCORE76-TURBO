import React from 'react';
import { ShizukuStatus, ThemeMode } from '../types';
import {
  Bell,
  Sun,
  Moon,
  User,
  Download,
  Wifi
} from 'lucide-react';
import {
  IconAiAssistant,
  IconVoiceControl,
  IconTechShield
} from './VoidcoreIcons';

interface HeaderProps {
  shizukuStatus: ShizukuStatus;
  onToggleShizuku: () => void;
  screenHz: number;
  currentDpi: number;
  theme: ThemeMode;
  onToggleTheme: () => void;
  unreadNotifsCount: number;
  onOpenNotifications: () => void;
  onOpenProfile: () => void;
  onOpenUpdate: () => void;
  onOpenVoiceAssistant?: () => void;
  hasUpdateAvailable?: boolean;
  playerNickname?: string;
}

export const Header: React.FC<HeaderProps> = ({
  shizukuStatus,
  onToggleShizuku,
  screenHz,
  currentDpi,
  theme,
  onToggleTheme,
  unreadNotifsCount,
  onOpenNotifications,
  onOpenProfile,
  onOpenUpdate,
  onOpenVoiceAssistant,
  hasUpdateAvailable = true,
  playerNickname = 'PRO'
}) => {
  const isDark = theme === 'DARK';

  return (
    <header className={`sticky top-0 z-40 px-3 sm:px-4 py-2.5 transition-colors border-b ${
      isDark
        ? 'bg-[#090710]/85 backdrop-blur-2xl border-white/[0.08] text-white shadow-2xl shadow-black/80'
        : 'bg-white/85 backdrop-blur-2xl border-black/[0.08] text-zinc-900 shadow-lg shadow-zinc-200/50'
    }`}>
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand & Assistant VOIDEX */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Logo Liquid Glass App Icon */}
          <div className="relative flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-tr from-violet-600 via-indigo-600 to-cyan-500 p-0.5 shadow-md shadow-violet-950/40 group cursor-pointer overflow-hidden">
            <div className={`w-full h-full rounded-[14px] overflow-hidden flex items-center justify-center ${
              isDark ? 'bg-zinc-950/90' : 'bg-white/90'
            }`}>
              <img
                src="/assets/aistudio/Logo_futurista_VOIDCORE_TURBO_em_neon_azul_52418f3b.png"
                alt="VOIDCORE TURBO"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              />
            </div>
            <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
            </span>
          </div>

          <div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="text-sm sm:text-base font-black tracking-wider bg-gradient-to-r from-white via-cyan-200 to-cyan-400 bg-clip-text text-transparent">
                VOIDCORE<span className="text-cyan-400 ml-1 font-extrabold drop-shadow-[0_0_10px_rgba(34,211,238,0.7)]">TURBO</span>
              </span>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase bg-cyan-950/80 text-cyan-300 border border-cyan-500/40 shadow-[0_0_8px_rgba(6,182,212,0.3)]">
                v4.0
              </span>

              {/* Assistente IA: Robô Futurista & Controle de Voz */}
              <button
                onClick={onOpenVoiceAssistant}
                className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-[9px] font-extrabold tracking-wider uppercase bg-cyan-950/70 hover:bg-cyan-900/80 text-cyan-300 border border-cyan-500/40 shadow-sm transition-all cursor-pointer group"
                title="Abrir Assistente IA e Controle de Voz Ultron"
              >
                <IconAiAssistant size={13} className="text-cyan-400 group-hover:scale-110" active={true} />
                <span>ULTRON IA</span>
                <IconVoiceControl size={12} className="text-violet-400 hidden sm:inline" />
              </button>
            </div>
            <p className={`text-[10px] font-medium tracking-wider uppercase flex items-center gap-1.5 ${
              isDark ? 'text-zinc-400' : 'text-zinc-500'
            }`}>
              <span>TURBO ENGINE</span>
              <span className="text-zinc-600">•</span>
              <span className="text-emerald-400 flex items-center gap-1">
                <IconTechShield size={12} className="inline text-emerald-400" active={true} /> 100% Anti-Ban
              </span>
            </p>
          </div>
        </div>

        {/* Action Controls: Update, Notifications, Theme, Profile */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Voice Command Quick Action Button */}
          <button
            onClick={onOpenVoiceAssistant}
            className={`p-2 rounded-xl transition-all border cursor-pointer ${
              isDark
                ? 'bg-zinc-900/80 text-cyan-400 border-cyan-500/30 hover:bg-cyan-950/40 hover:border-cyan-400'
                : 'bg-zinc-100 text-cyan-600 border-cyan-300 hover:bg-cyan-50'
            }`}
            title="Controle de Voz"
          >
            <IconVoiceControl size={16} />
          </button>
          {/* OTA Update Badge Button */}
          {hasUpdateAvailable && (
            <button
              onClick={onOpenUpdate}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-violet-600/20 hover:bg-violet-600/30 border border-violet-500/40 text-violet-300 text-[11px] font-bold transition-all cursor-pointer"
              title="Nova versão VOIDCORE disponível"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400 animate-bounce" />
              <span className="hidden sm:inline">ATUALIZAÇÃO</span>
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
            </button>
          )}

          {/* Shizuku Protocol Chip */}
          <button
            onClick={onToggleShizuku}
            className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-all border cursor-pointer ${
              shizukuStatus === 'CONNECTED'
                ? 'bg-emerald-950/40 text-emerald-300 border-emerald-500/40 hover:bg-emerald-900/40'
                : isDark
                ? 'bg-zinc-900/80 text-zinc-400 border-zinc-800 hover:border-zinc-700'
                : 'bg-zinc-100 text-zinc-600 border-zinc-200 hover:bg-zinc-200'
            }`}
            title="Protocolo Shizuku / Wireless ADB"
          >
            <span
              className={`w-2 h-2 rounded-full ${
                shizukuStatus === 'CONNECTED' ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'
              }`}
            />
            <span className="text-[10px] tracking-wider">SHIZUKU</span>
          </button>

          {/* Notifications Bell */}
          <button
            onClick={onOpenNotifications}
            className={`relative p-2 rounded-xl transition-all cursor-pointer ${
              isDark
                ? 'bg-zinc-900/70 hover:bg-zinc-800 text-zinc-300 border border-zinc-800/80'
                : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-700 border border-zinc-200'
            }`}
            title="Notificações"
          >
            <Bell className="w-4 h-4" />
            {unreadNotifsCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-black text-white shadow-sm">
                {unreadNotifsCount}
              </span>
            )}
          </button>

          {/* Theme Toggle (Dark / Light) */}
          <button
            onClick={onToggleTheme}
            className={`p-2 rounded-xl transition-all cursor-pointer ${
              isDark
                ? 'bg-zinc-900/70 hover:bg-zinc-800 text-amber-300 border border-zinc-800/80'
                : 'bg-zinc-100 hover:bg-zinc-200 text-indigo-600 border border-zinc-200'
            }`}
            title={isDark ? 'Mudar para Modo Claro (Liquid Frost)' : 'Mudar para Modo Escuro (Liquid Core)'}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Player Profile Avatar Button */}
          <button
            onClick={onOpenProfile}
            className="flex items-center gap-1.5 pl-1.5 pr-2.5 py-1 rounded-xl bg-gradient-to-r from-violet-600/20 to-cyan-600/20 hover:from-violet-600/30 hover:to-cyan-600/30 border border-cyan-500/30 text-white text-xs font-bold transition-all cursor-pointer"
            title="Perfil do Jogador"
          >
            <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-violet-600 to-cyan-500 flex items-center justify-center font-black text-[10px] text-white shadow-sm">
              {playerNickname.charAt(0)}
            </div>
            <span className="hidden sm:inline text-[11px] font-mono text-cyan-300">
              {playerNickname.slice(0, 10)}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
