import React, { useState } from 'react';
import { SensiHistoryRecord, SensitivityMatrix } from '../types';
import {
  Award,
  Play,
  Copy,
  Trash2,
  Star,
  Download,
  Upload,
  Search
} from 'lucide-react';
import {
  IconHistory,
  IconLuminousCheck,
  IconDpiTarget
} from './VoidcoreIcons';

interface HistoryScreenProps {
  history: SensiHistoryRecord[];
  onUseRecord: (record: SensiHistoryRecord) => void;
  onDeleteRecord: (id: string) => void;
  onDuplicateRecord: (record: SensiHistoryRecord) => void;
  onToggleBest: (id: string) => void;
}

export const HistoryScreen: React.FC<HistoryScreenProps> = ({
  history,
  onUseRecord,
  onDeleteRecord,
  onDuplicateRecord,
  onToggleBest
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = history.filter((h) =>
    h.profile.toLowerCase().includes(searchTerm.toLowerCase()) ||
    h.device.toLowerCase().includes(searchTerm.toLowerCase()) ||
    h.dpi.toString().includes(searchTerm)
  );

  const bestRecord = history.find((h) => h.isBest) || history[0];

  const handleCopy = (h: SensiHistoryRecord) => {
    const text = `=== VOIDCORE SENSI (0–200) ===
Perfil: ${h.profile} | DPI: ${h.dpi} | ${h.screenHz}Hz
Geral: ${h.matrix.geral} | Red Dot: ${h.matrix.pontoVermelho} | 2X: ${h.matrix.mira2x} | 4X: ${h.matrix.mira4x} | AWM: ${h.matrix.miraAWM} | Olhadinha: ${h.matrix.olhadinha} | Botão: ${h.matrix.botaoAtirar}%`;
    navigator.clipboard.writeText(text);
    setCopiedId(h.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(history, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `voidcore_sensi_backup_${new Date().toISOString().slice(0,10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-[#141026] to-[#0c0916] border border-violet-800/40 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <IconHistory size={18} className="text-violet-400" active={true} />
            <span className="text-xs font-black tracking-widest text-violet-400 uppercase">
              LOCAL STORAGE ARCHITECTURE
            </span>
          </div>
          <h2 className="text-2xl font-black text-white mt-1">
            SENSI HISTORY & PERFIS
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Gerenciador offline de perfis e histórico de calibração persistido no dispositivo.
          </p>
        </div>

        <button
          onClick={handleExportJson}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-xs font-bold text-zinc-300 border border-zinc-700 transition-colors"
        >
          <Download className="w-3.5 h-3.5 text-violet-400" />
          <span>Exportar JSON</span>
        </button>
      </div>

      {/* MY BEST SENSI Spotlight */}
      {bestRecord && (
        <div className="p-6 rounded-2xl bg-gradient-to-br from-[#1c162f] via-[#120e22] to-[#0a0814] border border-amber-500/50 shadow-2xl relative overflow-hidden">
          <div className="flex items-center justify-between pb-3 border-b border-amber-500/20">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-400" />
              <span className="text-xs font-black tracking-widest text-amber-400 uppercase">
                MY BEST SENSI (DESTAQUE FAVORITO)
              </span>
            </div>
            <span className="text-xs text-zinc-400">{bestRecord.timestamp}</span>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-black text-white">
                {bestRecord.profile} • {bestRecord.dpi} DPI ({bestRecord.screenHz}Hz)
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">{bestRecord.device}</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => onUseRecord(bestRecord)}
                className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-md shadow-violet-900/40"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>ATIVAR ESTA SENSI</span>
              </button>
            </div>
          </div>

          {/* Mini matrix cards */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-4">
            <div className="p-2 rounded-lg bg-zinc-900/80 text-center">
              <span className="text-[10px] text-zinc-400 uppercase block">Geral</span>
              <span className="text-base font-black text-white">{bestRecord.matrix.geral}</span>
            </div>
            <div className="p-2 rounded-lg bg-zinc-900/80 text-center">
              <span className="text-[10px] text-zinc-400 uppercase block">Red Dot</span>
              <span className="text-base font-black text-violet-300">{bestRecord.matrix.pontoVermelho}</span>
            </div>
            <div className="p-2 rounded-lg bg-zinc-900/80 text-center">
              <span className="text-[10px] text-zinc-400 uppercase block">2X</span>
              <span className="text-base font-black text-white">{bestRecord.matrix.mira2x}</span>
            </div>
            <div className="p-2 rounded-lg bg-zinc-900/80 text-center">
              <span className="text-[10px] text-zinc-400 uppercase block">4X</span>
              <span className="text-base font-black text-white">{bestRecord.matrix.mira4x}</span>
            </div>
            <div className="p-2 rounded-lg bg-zinc-900/80 text-center">
              <span className="text-[10px] text-zinc-400 uppercase block">AWM</span>
              <span className="text-base font-black text-amber-300">{bestRecord.matrix.miraAWM}</span>
            </div>
            <div className="p-2 rounded-lg bg-zinc-900/80 text-center">
              <span className="text-[10px] text-zinc-400 uppercase block">Olhadinha</span>
              <span className="text-base font-black text-cyan-300">{bestRecord.matrix.olhadinha}</span>
            </div>
          </div>
        </div>
      )}

      {/* Filter / Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
        <input
          type="text"
          placeholder="Buscar no histórico por perfil, aparelho ou DPI..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-900/90 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500"
        />
      </div>

      {/* Records List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="p-8 text-center rounded-2xl bg-zinc-900/40 border border-zinc-800 text-zinc-500 text-xs">
            Nenhum perfil encontrado no histórico.
          </div>
        ) : (
          filtered.map((record) => (
            <div
              key={record.id}
              className="p-4 rounded-xl bg-[#0f0d19] border border-violet-900/30 hover:border-violet-700/50 transition-all space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-zinc-800">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-violet-950 text-violet-300 border border-violet-700/40">
                    {record.profile}
                  </span>
                  <span className="text-xs font-black text-white">{record.device}</span>
                  <span className="text-xs text-zinc-400">• {record.dpi} DPI ({record.screenHz}Hz)</span>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                  <button
                    onClick={() => onToggleBest(record.id)}
                    className={`p-1.5 rounded-lg transition-colors ${
                      record.isBest ? 'text-amber-400 bg-amber-950/40' : 'text-zinc-600 hover:text-amber-400'
                    }`}
                    title="Marcar como Melhor Configuração"
                  >
                    <Star className="w-3.5 h-3.5 fill-current" />
                  </button>

                  <span>{record.timestamp}</span>
                </div>
              </div>

              {/* Sensi Values preview inline */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-zinc-400 font-bold">Geral: <strong className="text-white">{record.matrix.geral}</strong></span>
                <span className="text-zinc-600">|</span>
                <span className="text-zinc-400 font-bold">Red Dot: <strong className="text-violet-300">{record.matrix.pontoVermelho}</strong></span>
                <span className="text-zinc-600">|</span>
                <span className="text-zinc-400 font-bold">2X: <strong className="text-white">{record.matrix.mira2x}</strong></span>
                <span className="text-zinc-600">|</span>
                <span className="text-zinc-400 font-bold">4X: <strong className="text-white">{record.matrix.mira4x}</strong></span>
                <span className="text-zinc-600">|</span>
                <span className="text-zinc-400 font-bold">AWM: <strong className="text-amber-300">{record.matrix.miraAWM}</strong></span>
                <span className="text-zinc-600">|</span>
                <span className="text-zinc-400 font-bold">Botão: <strong className="text-cyan-300">{record.matrix.botaoAtirar}%</strong></span>
              </div>

              {/* Action Buttons: USE, DUPLICATE, COPY, DELETE */}
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  onClick={() => onUseRecord(record)}
                  className="px-3 py-1 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold flex items-center gap-1 transition-colors"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>USE</span>
                </button>

                <button
                  onClick={() => onDuplicateRecord(record)}
                  className="px-3 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-bold border border-zinc-700/80 transition-colors"
                >
                  DUPLICATE
                </button>

                <button
                  onClick={() => handleCopy(record)}
                  className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white border border-zinc-700/80 transition-colors"
                  title="Copiar Configuração"
                >
                  {copiedId === record.id ? <IconLuminousCheck size={14} className="text-emerald-400" active={true} /> : <Copy className="w-3.5 h-3.5" />}
                </button>

                <button
                  onClick={() => onDeleteRecord(record.id)}
                  className="p-1.5 rounded-lg bg-zinc-900 hover:bg-rose-950/40 text-zinc-500 hover:text-rose-400 border border-zinc-700/80 transition-colors"
                  title="Apagar Registro"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
