import React, { useEffect, useState } from 'react';
import { notificationService } from '../core/notificationService';
import { AppNotification } from '../types';
import {
  Bell,
  CheckCircle2,
  AlertTriangle,
  Info,
  Sparkles,
  X,
  Trash2,
  Check
} from 'lucide-react';

interface NotificationCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationCenterModal: React.FC<NotificationCenterModalProps> = ({
  isOpen,
  onClose
}) => {
  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    notificationService.getNotifications()
  );

  useEffect(() => {
    const unsub = notificationService.subscribe(setNotifications);
    return () => unsub();
  }, []);

  if (!isOpen) return null;

  const handleMarkAllRead = () => {
    notificationService.markAllAsRead();
  };

  const handleClearAll = () => {
    notificationService.clearAll();
  };

  const getIcon = (type: AppNotification['type']) => {
    switch (type) {
      case 'SUCCESS':
        return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
      case 'WARNING':
        return <AlertTriangle className="w-4 h-4 text-amber-400" />;
      case 'UPDATE':
        return <Sparkles className="w-4 h-4 text-cyan-400" />;
      default:
        return <Info className="w-4 h-4 text-violet-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl animate-fadeIn">
      <div className="relative w-full max-w-md rounded-3xl bg-zinc-950/95 border border-violet-500/40 shadow-2xl p-6 text-white overflow-hidden backdrop-blur-2xl">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-violet-400" />
            <h3 className="text-xs font-black tracking-widest uppercase text-violet-300">
              CENTRAL DE NOTIFICAÇÕES
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Action bar */}
        {notifications.length > 0 && (
          <div className="flex items-center justify-between py-2.5 text-[11px] text-zinc-400 border-b border-zinc-900">
            <button
              onClick={handleMarkAllRead}
              className="flex items-center gap-1 hover:text-cyan-400 transition-colors cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Marcar todas como lidas</span>
            </button>
            <button
              onClick={handleClearAll}
              className="flex items-center gap-1 hover:text-rose-400 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Limpar</span>
            </button>
          </div>
        )}

        {/* Notifications list */}
        <div className="py-3 max-h-80 overflow-y-auto space-y-2 pr-1">
          {notifications.length === 0 ? (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-2 text-zinc-500">
              <Bell className="w-8 h-8 opacity-40" />
              <p className="text-xs font-semibold">Nenhuma notificação no momento.</p>
              <span className="text-[10px]">Tudo em ordem com seu desempenho!</span>
            </div>
          ) : (
            notifications.map((notif) => (
              <div
                key={notif.id}
                className={`p-3.5 rounded-2xl border text-xs transition-all ${
                  notif.read
                    ? 'bg-zinc-900/40 border-zinc-800/80 text-zinc-400'
                    : 'bg-zinc-900/80 border-violet-500/40 text-zinc-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {getIcon(notif.type)}
                    <span className="font-bold text-white text-xs">{notif.title}</span>
                  </div>
                  <span className="text-[10px] text-zinc-500 font-mono shrink-0">{notif.time}</span>
                </div>
                <p className="text-[11px] text-zinc-300 mt-1 pl-6 leading-relaxed">
                  {notif.message}
                </p>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-zinc-800 text-center">
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-xs font-bold text-zinc-300 cursor-pointer transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
