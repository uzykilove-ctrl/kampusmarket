/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useMarket } from '../context/MarketContext';
import { Report, User } from '../types';
import { 
  Users, AlertTriangle, ShieldCheck, FileText, Check, 
  Trash2, Eye, CircleAlert, CheckCircle, BarChart3, Database 
} from 'lucide-react';

export const AdminPanel: React.FC = () => {
  const { 
    users, products, transactions, reports, toggleUserVerification, 
    updateReportStatus, deleteProductAdmin, showNotification 
  } = useMarket();

  const [activeTab, setActiveTab] = useState<'reports' | 'users' | 'stats'>('reports');

  // Stats
  const totalUsers = users.length;
  const totalProducts = products.length;
  const totalTransactions = transactions.length;
  const totalVolume = transactions.reduce((sum, t) => sum + t.total, 0);
  
  const pendingReports = reports.filter(r => r.status === 'pending');
  const reviewedReports = reports.filter(r => r.status === 'ditinjau');
  const resolvedReports = reports.filter(r => r.status === 'diselesaikan');

  const handleResolveReport = (report: Report, action: 'ignore' | 'delete') => {
    if (action === 'delete') {
      deleteProductAdmin(report.targetId);
    }
    updateReportStatus(report.id, 'diselesaikan');
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(price);
  };

  return (
    <div className="space-y-8">
      {/* Header bar */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-xl shadow-slate-900/10">
        <div className="absolute right-0 top-0 p-8 opacity-10 pointer-events-none">
          <Database className="w-44 h-44 text-orange-500" />
        </div>
        <div className="max-w-2xl relative">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-orange-500/20 text-orange-400 text-xs font-semibold mb-4 border border-orange-500/30">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Moderasi Keamanan JTIK</span>
          </div>
          <h2 className="font-heading font-extrabold text-2xl md:text-3xl tracking-tight leading-tight">
            Portal Administrasi & Kontrol Konten
          </h2>
          <p className="text-xs text-slate-300 font-medium leading-relaxed mt-2">
            Verifikasi kredensial mahasiswa, awasi transaksi barang/sewa yang dilaporkan, 
            dan pantau statistik pertukaran ekonomi KampusMarket secara sehat.
          </p>
        </div>
      </div>

      {/* Admin stats widgets */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800/80 p-4 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between">
            <Users className="w-5 h-5 text-indigo-500" />
            <span className="text-[10px] bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 font-bold px-2 py-0.5 rounded-full uppercase">User</span>
          </div>
          <h4 className="text-xl font-black text-slate-800 dark:text-white mt-3">{totalUsers}</h4>
          <span className="text-[9px] text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider block mt-1">Mahasiswa Terdaftar</span>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800/80 p-4 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between">
            <FileText className="w-5 h-5 text-orange-500" />
            <span className="text-[10px] bg-orange-50 dark:bg-orange-950/20 text-orange-600 dark:text-orange-400 font-bold px-2 py-0.5 rounded-full uppercase">Lapak</span>
          </div>
          <h4 className="text-xl font-black text-slate-800 dark:text-white mt-3">{totalProducts}</h4>
          <span className="text-[9px] text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider block mt-1">Barang/Jasa Aktif</span>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800/80 p-4 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between">
            <BarChart3 className="w-5 h-5 text-emerald-500" />
            <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 font-bold px-2 py-0.5 rounded-full uppercase">Ekon</span>
          </div>
          <h4 className="text-lg font-black text-slate-800 dark:text-white mt-3.5">{formatPrice(totalVolume)}</h4>
          <span className="text-[9px] text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider block mt-1">Volume Transaksi</span>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800/80 p-4 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            <span className="text-[10px] bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 font-bold px-2 py-0.5 rounded-full uppercase">Aduan</span>
          </div>
          <h4 className="text-xl font-black text-slate-800 dark:text-white mt-3">{pendingReports.length}</h4>
          <span className="text-[9px] text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider block mt-1">Laporan Belum Selesai</span>
        </div>
      </div>

      {/* Navigation Subtabs */}
      <div className="flex space-x-4 border-b border-slate-100 dark:border-zinc-800">
        <button
          onClick={() => setActiveTab('reports')}
          className={`pb-3 text-sm font-extrabold relative cursor-pointer ${
            activeTab === 'reports' 
              ? 'text-orange-500 border-b-2 border-orange-500' 
              : 'text-slate-400 dark:text-zinc-500 hover:text-slate-600'
          }`}
        >
          Laporan Konten ({pendingReports.length})
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`pb-3 text-sm font-extrabold relative cursor-pointer ${
            activeTab === 'users' 
              ? 'text-orange-500 border-b-2 border-orange-500' 
              : 'text-slate-400 dark:text-zinc-500 hover:text-slate-600'
          }`}
        >
          Daftar Mahasiswa ({users.length})
        </button>
        <button
          onClick={() => setActiveTab('stats')}
          className={`pb-3 text-sm font-extrabold relative cursor-pointer ${
            activeTab === 'stats' 
              ? 'text-orange-500 border-b-2 border-orange-500' 
              : 'text-slate-400 dark:text-zinc-500 hover:text-slate-600'
          }`}
        >
          Log Transaksi Kampus
        </button>
      </div>

      {/* Main Workspace content */}
      <div>
        
        {/* REPORTED CONTENTS TAB */}
        {activeTab === 'reports' && (
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Aduan Konten Mahasiswa</h3>
            
            {reports.length === 0 ? (
              <div className="text-center py-16 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-3xl">
                <ShieldCheck className="w-12 h-12 text-slate-300 mx-auto mb-2 opacity-30" />
                <p className="text-xs font-semibold text-slate-500 dark:text-zinc-400">Belum ada aduan masuk.</p>
                <p className="text-[10px] text-slate-400 dark:text-zinc-500 mt-0.5">Platform berjalan secara sehat dan aman.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {reports.map(rep => (
                  <div 
                    key={rep.id}
                    className="bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 p-5 rounded-3xl space-y-4"
                  >
                    <div className="flex justify-between items-center pb-3 border-b border-slate-50 dark:border-zinc-850/50 flex-wrap gap-2">
                      <div className="flex items-center space-x-2">
                        <span className="text-[10px] text-red-500 bg-red-500/10 px-2.5 py-1 rounded-full font-bold uppercase tracking-wide">
                          FLAGGED: {rep.reason}
                        </span>
                        <span className="text-slate-300">&bull;</span>
                        <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-bold uppercase">
                          Pelapor: {rep.reporterName}
                        </span>
                      </div>

                      {/* Status indicator */}
                      <div>
                        {rep.status === 'pending' && (
                          <span className="px-2 py-0.5 rounded-full bg-red-500/10 text-red-500 text-[9px] font-bold uppercase tracking-wider">
                            Pending Verifikasi
                          </span>
                        )}
                        {rep.status === 'ditinjau' && (
                          <span className="px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-500 text-[9px] font-bold uppercase tracking-wider">
                            Dalam Peninjauan
                          </span>
                        )}
                        {rep.status === 'diselesaikan' && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 text-[9px] font-bold uppercase tracking-wider">
                            Terselesaikan
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <h4 className="text-xs font-bold text-slate-800 dark:text-zinc-200">
                        Target Konten: <span className="text-orange-500">"{rep.targetTitle}"</span> ({rep.targetType})
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-zinc-400 font-medium leading-relaxed bg-slate-50 dark:bg-zinc-950 p-3.5 rounded-2xl border border-slate-100/50 dark:border-zinc-850/40">
                        <strong>Keterangan Kronologi:</strong> "{rep.details}"
                      </p>
                    </div>

                    {rep.status !== 'diselesaikan' && (
                      <div className="flex space-x-2 pt-2 border-t border-slate-50 dark:border-zinc-850/50">
                        <button
                          onClick={() => handleResolveReport(rep, 'delete')}
                          className="flex-1 inline-flex items-center justify-center space-x-1.5 bg-red-500 hover:bg-red-600 text-white text-xs font-bold py-2 rounded-xl cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Hapus Konten Lapak</span>
                        </button>
                        
                        <button
                          onClick={() => updateReportStatus(rep.id, 'ditinjau')}
                          className="px-4 bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 text-xs font-bold py-2 rounded-xl cursor-pointer"
                        >
                          Tandai Ditinjau
                        </button>

                        <button
                          onClick={() => handleResolveReport(rep, 'ignore')}
                          className="px-4 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold py-2 rounded-xl cursor-pointer"
                        >
                          Abaikan Laporan
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* REGISTERED USERS TAB */}
        {activeTab === 'users' && (
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Database Mahasiswa</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {users.map(u => (
                <div 
                  key={u.id}
                  className="bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 p-4 rounded-3xl flex items-center justify-between"
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <img src={u.avatar} alt={u.name} className="w-10 h-10 rounded-full object-cover border border-slate-100" />
                    <div className="min-w-0">
                      <div className="flex items-center space-x-1">
                        <h4 className="text-xs font-bold text-slate-800 dark:text-zinc-200 truncate">{u.name}</h4>
                        {u.isVerified && <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />}
                      </div>
                      <p className="text-[10px] text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider">NIM. {u.nim}</p>
                      <p className="text-[10px] text-slate-500 dark:text-zinc-400 font-medium truncate max-w-[180px]">{u.major}</p>
                    </div>
                  </div>

                  <div className="shrink-0 pl-2">
                    <button
                      onClick={() => toggleUserVerification(u.id)}
                      className={`px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase transition-all cursor-pointer ${
                        u.isVerified 
                          ? 'bg-red-500/10 text-red-500 hover:bg-red-500/20' 
                          : 'bg-emerald-500 text-white hover:bg-emerald-600 shadow-md shadow-emerald-500/10'
                      }`}
                    >
                      {u.isVerified ? 'Cabut Verif' : 'Verifikasi'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* LOG TRANSAKSI TAB */}
        {activeTab === 'stats' && (
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Log Riwayat Transaksi JTIK</h3>
            
            {transactions.length === 0 ? (
              <div className="text-center py-16 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-850 rounded-3xl">
                <Database className="w-12 h-12 text-slate-300 mx-auto opacity-30 mb-2" />
                <p className="text-xs font-semibold text-slate-500">Belum ada catatan aktivitas finansial.</p>
              </div>
            ) : (
              <div className="bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-semibold">
                    <thead className="bg-slate-50 dark:bg-zinc-950/60 border-b border-slate-100 dark:border-zinc-850 text-slate-500 dark:text-zinc-400 uppercase tracking-wider text-[9px] font-bold">
                      <tr>
                        <th className="p-4">ID Transaksi</th>
                        <th className="p-4">Barang / Jasa</th>
                        <th className="p-4">Pembeli</th>
                        <th className="p-4">Penjual</th>
                        <th className="p-4 text-right">Nilai</th>
                        <th className="p-4 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 dark:divide-zinc-850/50 text-slate-700 dark:text-zinc-300">
                      {transactions.map(tx => (
                        <tr key={tx.id} className="hover:bg-slate-50/50 dark:hover:bg-zinc-950/20">
                          <td className="p-4 font-mono font-bold text-[10px] text-slate-400">{tx.id}</td>
                          <td className="p-4 font-bold">{tx.productTitle}</td>
                          <td className="p-4 text-slate-500 dark:text-zinc-400">{tx.buyerName}</td>
                          <td className="p-4 text-slate-500 dark:text-zinc-400">{tx.sellerName}</td>
                          <td className="p-4 text-right font-extrabold text-slate-900 dark:text-white">{formatPrice(tx.total)}</td>
                          <td className="p-4 text-center">
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                              tx.status === 'selesai' 
                                ? 'bg-emerald-500/10 text-emerald-600' 
                                : tx.status === 'pending'
                                ? 'bg-amber-500/10 text-amber-600'
                                : tx.status === 'diproses'
                                ? 'bg-blue-500/10 text-blue-600'
                                : 'bg-red-500/10 text-red-600'
                            }`}>
                              {tx.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
