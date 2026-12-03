import React from 'react';
import {
  IconCoreHome,
  IconCoreDevice,
  IconCoreCompare,
  IconCoreNetwork,
  IconDpiTarget,
  IconGaming,
  IconMaxPower,
  IconPerformance,
  IconHistory,
  IconTechSettings
} from './VoidcoreIcons';
import { ThemeMode } from '../types';

export type TabType =
  | 'home'
  | 'sensi'
  | 'calibration'
  | 'emulator'
  | 'performance'
  | 'device'
  | 'network'
  | 'history'
  | 'compare'
  | 'diagnostics'
  | 'settings';

interface NavigationProps {
  activeTab: TabType;
  onSelectTab: (tab: TabType) => void;
  hasSensi: boolean;
  hasNewEmulatorBadge?: boolean;
  theme?: ThemeMode;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  onSelectTab,
  hasSensi,
  hasNewEmulatorBadge = false,
  theme = 'DARK'
}) => {
  const isDark = theme === 'DARK';

  const tabs = [
    { id: 'home' as TabType, label: 'HOME', icon: IconCoreHome },
    { id: 'sensi' as TabType, label: 'SENSI', icon: IconDpiTarget, badge: hasSensi ? 'PRO' : undefined },
    { id: 'calibration' as TabType, label: 'CALIBRAÇÃO', icon: IconDpiTarget },
    {
      id: 'emulator' as TabType,
      label: 'EMULATOR EXP',
      icon: IconGaming,
      badge: hasNewEmulatorBadge ? 'NEW' : undefined,
      isHighlight: true
    },
    {
      id: 'performance' as TabType,
      label: 'PERFORMANCE',
      icon: IconMaxPower,
      badge: '120 HZ'
    },
    { id: 'device' as TabType, label: 'DISPOSITIVO', icon: IconCoreDevice },
    { id: 'network' as TabType, label: 'ULTRA LATÊNCIA', icon: IconCoreNetwork, badge: 'ENGINE' },
    { id: 'history' as TabType, label: 'HISTÓRICO', icon: IconHistory },
    { id: 'compare' as TabType, label: 'COMPARAR', icon: IconCoreCompare },
    { id: 'diagnostics' as TabType, label: 'DIAGNÓSTICO', icon: IconPerformance },
    { id: 'settings' as TabType, label: 'AJUSTES', icon: IconTechSettings }
  ];

  return (
    <>
      {/* Top Liquid Glass Pill Tab Bar (All screens) */}
      <nav
        className={`sticky top-[53px] z-30 px-3 py-2 transition-colors border-b backdrop-blur-2xl overflow-x-auto no-scrollbar ${
          isDark
            ? 'bg-[#090710]/75 border-white/[0.06] text-zinc-300'
            : 'bg-white/80 border-black/[0.06] text-zinc-700 shadow-sm'
        }`}
      >
        <div className="max-w-7xl mx-auto flex items-center gap-1.5 min-w-max">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => onSelectTab(tab.id)}
                className={`relative flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold tracking-wider transition-all duration-200 select-none cursor-pointer ${
                  isActive
                    ? isDark
                      ? 'bg-gradient-to-r from-violet-600/30 to-cyan-500/20 text-white border border-cyan-400/40 shadow-lg shadow-violet-950/40 backdrop-blur-xl'
                      : 'bg-violet-600 text-white shadow-md shadow-violet-500/30'
                    : isDark
                    ? 'hover:bg-white/[0.05] hover:text-white text-zinc-400 border border-transparent'
                    : 'hover:bg-zinc-100 hover:text-zinc-900 text-zinc-600 border border-transparent'
                }`}
              >
                <Icon
                  size={14}
                  active={isActive}
                  className={`transition-transform ${
                    isActive ? (isDark ? 'text-cyan-400 scale-110' : 'text-white') : 'text-zinc-400'
                  }`}
                />
                <span>{tab.label}</span>

                {tab.badge && (
                  <span
                    className={`px-1.5 py-0.2 rounded text-[9px] font-black uppercase tracking-wider ${
                      tab.badge === 'NEW'
                        ? 'bg-gradient-to-r from-emerald-500 to-cyan-400 text-black shadow-sm animate-pulse'
                        : tab.badge === '120 HZ'
                        ? 'bg-cyan-500 text-black font-extrabold'
                        : 'bg-violet-500 text-white'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Mobile Bottom Native Navigation Dock (Liquid Glass) */}
      <div
        className={`fixed bottom-0 left-0 right-0 z-40 sm:hidden px-4 py-2 border-t backdrop-blur-2xl transition-all ${
          isDark
            ? 'bg-[#090710]/90 border-white/[0.08] text-zinc-400 shadow-2xl shadow-black'
            : 'bg-white/90 border-black/[0.08] text-zinc-600 shadow-xl'
        }`}
      >
        <div className="flex items-center justify-around">
          {[
            { id: 'home' as TabType, label: 'Home', icon: IconCoreHome },
            { id: 'sensi' as TabType, label: 'Sensi', icon: IconDpiTarget },
            { id: 'performance' as TabType, label: '120 FPS', icon: IconMaxPower },
            { id: 'network' as TabType, label: 'Ping', icon: IconCoreNetwork },
            { id: 'settings' as TabType, label: 'Ajustes', icon: IconTechSettings }
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-2xl transition-all cursor-pointer ${
                  isActive
                    ? isDark
                      ? 'text-cyan-400 font-bold scale-105'
                      : 'text-violet-600 font-bold scale-105'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <div
                  className={`p-1 rounded-xl transition-colors ${
                    isActive ? (isDark ? 'bg-cyan-500/20' : 'bg-violet-100') : ''
                  }`}
                >
                  <Icon size={16} active={isActive} />
                </div>
                <span className="text-[10px] tracking-tight">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
};

