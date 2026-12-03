import React, { useState, useEffect } from 'react';
import { authService } from '../core/authService';
import { UserProfile } from '../types';
import {
  User,
  Shield,
  Award,
  Crown,
  Edit3,
  X,
  Check,
  LogOut,
  LogIn,
  UserPlus,
  KeyRound
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const [user, setUser] = useState<UserProfile>(() => authService.getUser());
  const [activeTab, setActiveTab] = useState<'PROFILE' | 'LOGIN' | 'REGISTER'>('PROFILE');

  // Form states
  const [nicknameInput, setNicknameInput] = useState('');
  const [ffIdInput, setFfIdInput] = useState('');
  const [rankInput, setRankInput] = useState<UserProfile['rank']>('Mestre');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    const unsub = authService.subscribe((fresh) => {
      setUser(fresh);
      setNicknameInput(fresh.nickname);
      setFfIdInput(fresh.ffId);
      setRankInput(fresh.rank);
      setEmailInput(fresh.email);
    });
    return () => unsub();
  }, []);

  if (!isOpen) return null;

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleSaveProfile = () => {
    authService.updateProfile({
      nickname: nicknameInput.trim() || user.nickname,
      ffId: ffIdInput.trim() || user.ffId,
      rank: rankInput
    });
    showToast('Perfil salvo com sucesso!');
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput) return;
    const res = authService.login(emailInput, passwordInput);
    showToast(res.message);
    setActiveTab('PROFILE');
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput || !nicknameInput) return;
    const res = authService.register(nicknameInput, emailInput, ffIdInput);
    showToast(res.message);
    setActiveTab('PROFILE');
  };

  const handleLogout = () => {
    authService.logout();
    showToast('Sessão encerrada (Modo Convidado).');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl animate-fadeIn">
      <div className="relative w-full max-w-md rounded-3xl bg-zinc-950/95 border border-violet-500/40 shadow-2xl p-6 sm:p-7 text-white overflow-hidden backdrop-blur-2xl">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-cyan-400" />
            <h3 className="text-xs font-black tracking-widest uppercase text-cyan-300">
              PERFIL DO JOGADOR VOIDCORE TURBO
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Feedback message */}
        {toastMsg && (
          <div className="mt-3 p-2.5 rounded-xl bg-emerald-950/80 border border-emerald-500/50 text-xs font-bold text-emerald-300 animate-fadeIn text-center">
            {toastMsg}
          </div>
        )}

        {/* Tab Switcher */}
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-zinc-900 my-4 border border-zinc-800">
          <button
            onClick={() => setActiveTab('PROFILE')}
            className={`py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'PROFILE' ? 'bg-violet-600 text-white shadow-md' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Perfil
          </button>
          <button
            onClick={() => setActiveTab('LOGIN')}
            className={`py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'LOGIN' ? 'bg-violet-600 text-white shadow-md' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Entrar
          </button>
          <button
            onClick={() => setActiveTab('REGISTER')}
            className={`py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'REGISTER' ? 'bg-violet-600 text-white shadow-md' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Cadastrar
          </button>
        </div>

        {/* TAB 1: PROFILE */}
        {activeTab === 'PROFILE' && (
          <div className="space-y-4">
            {/* Player Card Showcase */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-violet-950/60 via-zinc-900/80 to-cyan-950/40 border border-violet-500/40 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-violet-600 to-cyan-500 p-0.5 shadow-lg">
                    <div className="w-full h-full rounded-[14px] bg-zinc-950 flex items-center justify-center font-black text-cyan-400 text-lg">
                      {user.nickname.charAt(0)}
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h4 className="text-base font-black text-white">{user.nickname}</h4>
                      <Crown className="w-3.5 h-3.5 text-amber-400" />
                    </div>
                    <span className="text-[11px] text-zinc-400 font-mono block">
                      ID: {user.ffId}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase bg-violet-600 text-white">
                    {user.plan}
                  </span>
                  <span className="text-[10px] text-amber-400 font-bold block mt-1">
                    Patente: {user.rank}
                  </span>
                </div>
              </div>
            </div>

            {/* Edit Fields */}
            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-bold text-zinc-400 uppercase block mb-1">
                  Nickname Free Fire
                </label>
                <input
                  type="text"
                  value={nicknameInput}
                  onChange={(e) => setNicknameInput(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-zinc-400 uppercase block mb-1">
                  ID do Jogador Free Fire
                </label>
                <input
                  type="text"
                  value={ffIdInput}
                  onChange={(e) => setFfIdInput(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-mono text-white focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-zinc-400 uppercase block mb-1">
                  Patente Atual
                </label>
                <select
                  value={rankInput}
                  onChange={(e) => setRankInput(e.target.value as UserProfile['rank'])}
                  className="w-full px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white focus:outline-none focus:border-violet-500"
                >
                  <option value="Bronze">Bronze</option>
                  <option value="Prata">Prata</option>
                  <option value="Ouro">Ouro</option>
                  <option value="Platina">Platina</option>
                  <option value="Diamante">Diamante</option>
                  <option value="Mestre">Mestre</option>
                  <option value="Desafiante">Desafiante</option>
                </select>
              </div>
            </div>

            <div className="pt-2 flex items-center gap-2">
              <button
                onClick={handleSaveProfile}
                className="flex-1 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-black uppercase tracking-wider cursor-pointer shadow-lg shadow-violet-950/60 transition-all"
              >
                Salvar Alterações
              </button>
              {!user.isGuest && (
                <button
                  onClick={handleLogout}
                  className="px-3.5 py-2.5 rounded-xl bg-zinc-900 hover:bg-rose-950/60 hover:text-rose-400 text-zinc-400 text-xs font-bold cursor-pointer transition-colors"
                  title="Sair da conta"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: LOGIN */}
        {activeTab === 'LOGIN' && (
          <form onSubmit={handleLogin} className="space-y-3">
            <div>
              <label className="text-[11px] font-bold text-zinc-400 uppercase block mb-1">E-mail</label>
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="jogador@voidcore.gg"
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white focus:outline-none focus:border-violet-500"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-zinc-400 uppercase block mb-1">Senha</label>
              <input
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white focus:outline-none focus:border-violet-500"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-black uppercase tracking-wider cursor-pointer shadow-lg shadow-cyan-950/50 transition-all mt-3"
            >
              Entrar na Conta VOIDCORE
            </button>
          </form>
        )}

        {/* TAB 3: REGISTER */}
        {activeTab === 'REGISTER' && (
          <form onSubmit={handleRegister} className="space-y-3">
            <div>
              <label className="text-[11px] font-bold text-zinc-400 uppercase block mb-1">Nickname</label>
              <input
                type="text"
                required
                value={nicknameInput}
                onChange={(e) => setNicknameInput(e.target.value)}
                placeholder="Ex: VOID_SNIPER"
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white focus:outline-none focus:border-violet-500"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-zinc-400 uppercase block mb-1">E-mail</label>
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="seu-email@dominio.com"
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white focus:outline-none focus:border-violet-500"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-zinc-400 uppercase block mb-1">ID Free Fire (Opcional)</label>
              <input
                type="text"
                value={ffIdInput}
                onChange={(e) => setFfIdInput(e.target.value)}
                placeholder="Ex: 83920194"
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-mono text-white focus:outline-none focus:border-violet-500"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white text-xs font-black uppercase tracking-wider cursor-pointer shadow-xl shadow-violet-950/60 transition-all mt-3"
            >
              Criar Conta Gratuita
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
