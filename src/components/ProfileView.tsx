/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useMarket } from '../context/MarketContext';
import { Transaction, UserRole } from '../types';
import { 
  UserCheck, ShieldAlert, CreditCard, Clock, CheckCircle2, XCircle, 
  Star, Settings, RefreshCw, KeyRound, Save, Plus, HelpCircle, Upload
} from 'lucide-react';
import { MAJORS_JTIK } from '../data';
import { uploadFile } from '../lib/firebase';

export const ProfileView: React.FC = () => {
  const { 
    currentUser, transactions, logoutUser, updateProfile, 
    switchUserRole, depositBalance, verifyNIMCode, showNotification, addReview 
  } = useMarket();

  // State
  const [name, setName] = useState(currentUser?.name || '');
  const [major, setMajor] = useState(currentUser?.major || '');
  const [batch, setBatch] = useState(currentUser?.batch || '');
  const [avatar, setAvatar] = useState(currentUser?.avatar || '');
  const [uploading, setUploading] = useState(false);
  const [nimCode, setNimCode] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const downloadUrl = await uploadFile(file, 'avatars');
      setAvatar(downloadUrl);
      showNotification('Foto profil berhasil diunggah ke Firebase Storage!', 'success');
    } catch (error) {
      console.error(error);
      showNotification('Gagal mengunggah foto profil.', 'error');
    } finally {
      setUploading(false);
    }
  };
  
  // Rating states for order feedback
  const [selectedTxId, setSelectedTxId] = useState<string | null>(null);
  const [reviewText, setReviewText] = useState('');
  const [ratingOverall, setRatingOverall] = useState(5);
  const [ratingQuality, setRatingQuality] = useState(5);
  const [ratingResponse, setRatingResponse] = useState(5);
  const [ratingHonesty, setRatingHonesty] = useState(5);

  const [activeTab, setActiveTab] = useState<'orders' | 'settings'>('orders');

  if (!currentUser) {
    return (
      <div className="text-center py-20 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-850 rounded-3xl">
        <HelpCircle className="w-12 h-12 text-slate-300 mx-auto" />
        <p className="text-sm font-semibold text-slate-500 mt-2">Silakan Login Terlebih Dahulu</p>
      </div>
    );
  }

  // Filter transactions where current user is the buyer
  const buyerTx = transactions.filter(t => t.buyerId === currentUser.id);

  // Form handlers
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    updateProfile(name, major, batch, avatar);
  };

  const handleVerifyNIM = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nimCode.trim()) return;
    verifyNIMCode(currentUser.nim, nimCode);
    setNimCode('');
  };

  const handlePresetDeposit = (amount: number) => {
    depositBalance(amount);
  };

  const handleOpenRating = (txId: string) => {
    setSelectedTxId(txId);
    setReviewText('');
    setRatingOverall(5);
    setRatingQuality(5);
    setRatingResponse(5);
    setRatingHonesty(5);
  };

  const handleSubmitRating = (e: React.FormEvent, tx: Transaction) => {
    e.preventDefault();
    if (!reviewText.trim()) {
      showNotification('Ulasan tidak boleh kosong.', 'error');
      return;
    }

    addReview(
      tx.productId,
      tx.id,
      reviewText.trim(),
      ratingOverall,
      ratingQuality,
      ratingResponse,
      ratingHonesty
    );
    setSelectedTxId(null);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(price);
  };

  const presetAmounts = [25000, 50000, 100000, 200000, 500000];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      
      {/* Left Column: Student Card, Wallet, verification, and role switchers */}
      <div className="space-y-6">
        
        {/* Profile Card Summary */}
        <div className="bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 p-6 rounded-3xl shadow-xs">
          <div className="flex flex-col items-center text-center">
            <div className="relative">
              <img 
                src={currentUser.avatar} 
                alt={currentUser.name} 
                className="w-24 h-24 rounded-full object-cover border-4 border-orange-500/10 shadow-lg" 
              />
              {currentUser.isVerified && (
                <span className="absolute bottom-0 right-0 p-1.5 bg-emerald-500 text-white rounded-full shadow-md" title="NIM Terverifikasi">
                  <UserCheck className="w-4 h-4" />
                </span>
              )}
            </div>

            <h3 className="font-heading font-extrabold text-lg text-slate-900 dark:text-white mt-4 flex items-center justify-center space-x-1">
              <span>{currentUser.name}</span>
            </h3>
            <p className="text-[10px] text-orange-500 bg-orange-50 dark:bg-orange-950/20 px-2.5 py-0.5 rounded-full mt-1.5 font-bold tracking-wider uppercase">
              {currentUser.role === 'admin' ? 'Administrator' : currentUser.role === 'seller' ? 'Sellers & Jasa' : 'Mahasiswa JTIK'}
            </p>
            
            <p className="text-xs text-slate-400 dark:text-zinc-500 font-semibold mt-2">
              NIM. {currentUser.nim}
            </p>
            <p className="text-xs text-slate-500 dark:text-zinc-400 font-medium leading-relaxed max-w-xs mt-1">
              {currentUser.major} &bull; Angkatan {currentUser.batch}
            </p>

            <div className="flex items-center space-x-1.5 text-amber-500 mt-3.5">
              <Star className="w-4 h-4 fill-current" />
              <span className="text-sm font-extrabold text-slate-800 dark:text-zinc-200">{currentUser.rating}</span>
              <span className="text-xs text-slate-400 dark:text-zinc-500 font-medium">({currentUser.reviewsCount} review)</span>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-50 dark:border-zinc-800/60 flex justify-between text-xs text-slate-500 dark:text-zinc-400 font-bold uppercase tracking-wider">
            <span>Peran Saat Ini:</span>
            <span className="text-slate-800 dark:text-zinc-200">{currentUser.role.toUpperCase()}</span>
          </div>
        </div>

        {/* NIM Academic Verification Code Input */}
        {!currentUser.isVerified && (
          <div className="bg-red-50 dark:bg-red-950/10 border border-red-200/50 dark:border-red-950/30 p-5 rounded-3xl">
            <div className="flex items-start space-x-3">
              <ShieldAlert className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-red-800 dark:text-red-400 uppercase tracking-wide">PENTING: Verifikasi NIM Akademik</h4>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400 font-medium leading-relaxed mt-1">
                  NIM Anda belum terverifikasi secara resmi. Silakan verifikasi untuk memposting produk atau bertransaksi secara aman.
                </p>
              </div>
            </div>
            
            <form onSubmit={handleVerifyNIM} className="mt-4 flex space-x-2">
              <input 
                type="text" 
                maxLength={4}
                required
                placeholder="Kode OTP (Contoh: 1234)"
                value={nimCode}
                onChange={(e) => setNimCode(e.target.value)}
                className="flex-1 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl px-3 text-xs font-bold focus:outline-none focus:border-red-400 text-slate-800 dark:text-zinc-100"
              />
              <button 
                type="submit"
                className="bg-red-500 hover:bg-red-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer shadow-md shadow-red-500/10 transition-colors"
              >
                Verifikasi
              </button>
            </form>
            <p className="text-[9px] text-slate-400 dark:text-zinc-500 mt-2 font-medium text-center">
              *Masukkan kode 4-digit angka bebas apa saja (misalnya 1234) untuk demonstrasi.
            </p>
          </div>
        )}

        {/* Wallet & Balance Top up panel */}
        <div className="bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 p-6 rounded-3xl shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CreditCard className="w-4 h-4 text-orange-500" />
              <h4 className="text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wider">Simulasi Saldo KTM</h4>
            </div>
            <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
              Aman
            </span>
          </div>

          <div className="text-center py-2 bg-slate-50 dark:bg-zinc-950 rounded-2xl border border-slate-100 dark:border-zinc-850">
            <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Saldo Terkini</span>
            <h3 className="text-xl font-black text-slate-900 dark:text-white mt-0.5">
              {formatPrice(currentUser.balance)}
            </h3>
          </div>

          <div>
            <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider block mb-2">Isi Cepat Saldo (Simulasi Topup)</span>
            <div className="flex flex-wrap gap-1.5 justify-center">
              {presetAmounts.map(amt => (
                <button
                  key={amt}
                  onClick={() => handlePresetDeposit(amt)}
                  className="px-2.5 py-1.5 bg-slate-100 hover:bg-orange-500 dark:bg-zinc-800 dark:hover:bg-orange-500 text-slate-700 dark:text-zinc-300 dark:hover:text-white hover:text-white rounded-xl text-[10px] font-bold transition-all cursor-pointer border border-transparent hover:border-orange-500"
                >
                  +{amt === 25000 ? '25k' : amt === 50000 ? '50k' : amt === 100000 ? '100k' : amt === 200000 ? '200k' : '500k'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Role switcher panel for prototyping flexibility */}
        <div className="bg-slate-50 dark:bg-zinc-900/40 p-5 rounded-3xl border border-dashed border-slate-200 dark:border-zinc-800 space-y-3">
          <h4 className="text-xs font-extrabold text-slate-700 dark:text-zinc-300 flex items-center space-x-1.5 uppercase tracking-wide">
            <RefreshCw className="w-3.5 h-3.5 text-orange-500 animate-spin-slow" />
            <span>Developer Sandbox Peran</span>
          </h4>
          <p className="text-[10px] text-slate-500 dark:text-zinc-400 leading-relaxed font-semibold">
            Gunakan tombol di bawah untuk berganti peran secara instan guna melihat halaman Admin atau Dashboard Penjual.
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            {(['student', 'seller', 'admin'] as UserRole[]).map(role => (
              <button
                key={role}
                onClick={() => switchUserRole(role)}
                className={`py-1.5 px-2 rounded-xl text-[9px] font-bold uppercase transition-all border cursor-pointer truncate ${
                  currentUser.role === role
                    ? 'bg-orange-500 text-white border-orange-500 shadow-md shadow-orange-500/10'
                    : 'bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 border-slate-100 dark:border-zinc-800/80 hover:border-orange-200'
                }`}
              >
                {role === 'student' ? 'Mhs' : role === 'seller' ? 'Penjual' : 'Admin'}
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* Right Area: Main Tabs (Orders/Transactions List vs Edit Profile) */}
      <div className="lg:col-span-2 space-y-6">
        
        {/* Navigation Tabs */}
        <div className="flex space-x-4 border-b border-slate-100 dark:border-zinc-800">
          <button
            onClick={() => setActiveTab('orders')}
            className={`pb-3 text-sm font-extrabold relative cursor-pointer ${
              activeTab === 'orders' 
                ? 'text-orange-500 border-b-2 border-orange-500' 
                : 'text-slate-400 dark:text-zinc-500 hover:text-slate-600'
            }`}
          >
            Riwayat Pembelian & Sewa
          </button>
          
          <button
            onClick={() => {
              setActiveTab('settings');
              // reset profile state from latest context
              setName(currentUser.name);
              setMajor(currentUser.major);
              setBatch(currentUser.batch);
              setAvatar(currentUser.avatar);
            }}
            className={`pb-3 text-sm font-extrabold relative cursor-pointer ${
              activeTab === 'settings' 
                ? 'text-orange-500 border-b-2 border-orange-500' 
                : 'text-slate-400 dark:text-zinc-500 hover:text-slate-600'
            }`}
          >
            Edit Profil Akademis
          </button>

          <button
            onClick={logoutUser}
            className="pb-3 text-sm font-extrabold text-red-500 hover:text-red-600 ml-auto cursor-pointer"
          >
            Keluar Akun
          </button>
        </div>

        {/* Tab content */}
        <div>
          {activeTab === 'orders' ? (
            <div className="space-y-4">
              
              {/* Order Lists */}
              {buyerTx.length === 0 ? (
                <div className="text-center py-16 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-3xl">
                  <Clock className="w-12 h-12 text-slate-300 mx-auto mb-2 opacity-30" />
                  <p className="text-xs font-semibold text-slate-500 dark:text-zinc-400">Belum ada riwayat transaksi.</p>
                  <p className="text-[10px] text-slate-400 dark:text-zinc-500 mt-0.5">
                    Gunakan saldo KTM Anda untuk melakukan pembelian barang atau sewa alat mekanik.
                  </p>
                </div>
              ) : (
                buyerTx.map(tx => {
                  const hasRentInfo = tx.rentStartDate && tx.rentEndDate;
                  const canRate = tx.status === 'selesai' && !tx.ratingDone;

                  return (
                    <div 
                      key={tx.id}
                      className="bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-3xl p-5 shadow-xs space-y-4"
                    >
                      {/* Top bar */}
                      <div className="flex flex-wrap justify-between items-center gap-2 pb-3 border-b border-slate-50 dark:border-zinc-850/50">
                        <div className="flex items-center space-x-2">
                          <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider">
                            TRXID: {tx.id}
                          </span>
                          <span className="text-slate-300 dark:text-zinc-700">&bull;</span>
                          <span className="text-[10px] text-slate-500 dark:text-zinc-400 font-bold uppercase tracking-wider">
                            Seller: {tx.sellerName}
                          </span>
                        </div>

                        {/* Status badge */}
                        <div>
                          {tx.status === 'pending' && (
                            <span className="px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-500 text-[10px] font-bold tracking-wide uppercase">
                              PENDING (MENUNGGU)
                            </span>
                          )}
                          {tx.status === 'diproses' && (
                            <span className="px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-500 text-[10px] font-bold tracking-wide uppercase">
                              DIPROSES (Janjian COD)
                            </span>
                          )}
                          {tx.status === 'selesai' && (
                            <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-500 text-[10px] font-bold tracking-wide uppercase">
                              SELESAI (SUKSES)
                            </span>
                          )}
                          {tx.status === 'dibatal' && (
                            <span className="px-2.5 py-1 rounded-full bg-red-500/10 text-red-600 dark:text-red-500 text-[10px] font-bold tracking-wide uppercase">
                              BATAL / CANCEL
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Item and description */}
                      <div className="flex space-x-4">
                        <img 
                          src={tx.productImage} 
                          alt={tx.productTitle} 
                          className="w-16 h-16 rounded-2xl object-cover border border-slate-100 shrink-0" 
                        />
                        <div className="min-w-0 flex-1">
                          <h4 className="text-xs font-bold text-slate-800 dark:text-zinc-200 truncate">
                            {tx.productTitle}
                          </h4>
                          <span className="text-[9px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider block mt-0.5">
                            Kategori: {tx.productType}
                          </span>
                          
                          {/* Rent Info */}
                          {hasRentInfo && (
                            <p className="text-[10px] text-orange-500 dark:text-orange-400 font-bold mt-1.5 flex items-center space-x-1">
                              <Clock className="w-3.5 h-3.5" />
                              <span>Sewa: {tx.rentStartDate} s.d {tx.rentEndDate}</span>
                            </p>
                          )}

                          {tx.notes && (
                            <p className="text-[10px] text-slate-500 dark:text-zinc-400 font-medium leading-relaxed mt-1 italic">
                              Catatan: "{tx.notes}"
                            </p>
                          )}
                        </div>

                        <div className="text-right shrink-0">
                          <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-semibold block">Total Bayar</span>
                          <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                            {formatPrice(tx.total)}
                          </span>
                        </div>
                      </div>

                      {/* Interactive Rating sub-form toggled inside order */}
                      {selectedTxId === tx.id ? (
                        <form onSubmit={(e) => handleSubmitRating(e, tx)} className="mt-4 p-4 bg-amber-50/50 dark:bg-amber-950/10 border border-amber-100/30 rounded-2xl space-y-4">
                          <h5 className="text-xs font-bold text-amber-600 dark:text-amber-500">Berikan Penilaian & Ulasan Transaksi</h5>
                          
                          {/* Star grades */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[11px] font-bold text-slate-600 dark:text-zinc-400">
                            <div className="space-y-1.5">
                              <label className="block uppercase tracking-wide text-[10px] text-slate-400">Nilai Keseluruhan (Overall)</label>
                              <div className="flex space-x-1">
                                {[1, 2, 3, 4, 5].map(val => (
                                  <button
                                    key={val}
                                    type="button"
                                    onClick={() => setRatingOverall(val)}
                                    className="p-1 text-amber-500 cursor-pointer"
                                  >
                                    <Star className={`w-5 h-5 ${val <= ratingOverall ? 'fill-current' : 'text-slate-200 dark:text-zinc-800'}`} />
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              <label className="block uppercase tracking-wide text-[10px] text-slate-400">Kualitas Produk / Jasa</label>
                              <div className="flex space-x-1">
                                {[1, 2, 3, 4, 5].map(val => (
                                  <button
                                    key={val}
                                    type="button"
                                    onClick={() => setRatingQuality(val)}
                                    className="p-1 text-amber-500 cursor-pointer"
                                  >
                                    <Star className={`w-4 h-4 ${val <= ratingQuality ? 'fill-current' : 'text-slate-200 dark:text-zinc-800'}`} />
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              <label className="block uppercase tracking-wide text-[10px] text-slate-400">Kecepatan Respon Seller</label>
                              <div className="flex space-x-1">
                                {[1, 2, 3, 4, 5].map(val => (
                                  <button
                                    key={val}
                                    type="button"
                                    onClick={() => setRatingResponse(val)}
                                    className="p-1 text-amber-500 cursor-pointer"
                                  >
                                    <Star className={`w-4 h-4 ${val <= ratingResponse ? 'fill-current' : 'text-slate-200 dark:text-zinc-800'}`} />
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              <label className="block uppercase tracking-wide text-[10px] text-slate-400">Kejujuran Deskripsi Alat</label>
                              <div className="flex space-x-1">
                                {[1, 2, 3, 4, 5].map(val => (
                                  <button
                                    key={val}
                                    type="button"
                                    onClick={() => setRatingHonesty(val)}
                                    className="p-1 text-amber-500 cursor-pointer"
                                  >
                                    <Star className={`w-4 h-4 ${val <= ratingHonesty ? 'fill-current' : 'text-slate-200 dark:text-zinc-800'}`} />
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Komentar / Testimoni</label>
                            <textarea
                              required
                              placeholder="Tuliskan pengalaman bertransaksi COD Anda..."
                              rows={2}
                              value={reviewText}
                              onChange={(e) => setReviewText(e.target.value)}
                              className="w-full text-xs p-3 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl focus:outline-none"
                            />
                          </div>

                          <div className="flex space-x-2 pt-1">
                            <button
                              type="submit"
                              className="flex-1 text-[11px] font-bold bg-amber-500 hover:bg-amber-600 text-white py-2 rounded-xl transition-colors cursor-pointer"
                            >
                              Kirim Ulasan Bintang
                            </button>
                            <button
                              type="button"
                              onClick={() => setSelectedTxId(null)}
                              className="px-4 text-[11px] font-bold bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 py-2 rounded-xl transition-colors cursor-pointer"
                            >
                              Batal
                            </button>
                          </div>
                        </form>
                      ) : (
                        canRate && (
                          <div className="flex justify-end pt-2 border-t border-slate-50 dark:border-zinc-850/50">
                            <button
                              onClick={() => handleOpenRating(tx.id)}
                              className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
                            >
                              <Star className="w-3.5 h-3.5 fill-current" />
                              <span>Beri Penilaian & Review (Ulasan)</span>
                            </button>
                          </div>
                        )
                      )}
                    </div>
                  );
                })
              )}
            </div>
          ) : (
            /* EDIT PROFILE SETTINGS */
            <form onSubmit={handleSaveProfile} className="bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 p-6 rounded-3xl space-y-4">
              <h3 className="font-heading font-extrabold text-sm text-slate-700 dark:text-zinc-300 uppercase tracking-wider">
                Pengaturan Informasi Akademis
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider mb-1">Nama Mahasiswa</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full text-xs p-3 bg-slate-50 dark:bg-zinc-950 border border-slate-100 dark:border-zinc-850 rounded-xl focus:outline-none focus:bg-white text-slate-800 dark:text-zinc-100 font-bold"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider mb-1">NIM Mahasiswa JTIK</label>
                  <input
                    type="text"
                    disabled
                    value={currentUser.nim}
                    className="w-full text-xs p-3 bg-zinc-100 dark:bg-zinc-950/40 border border-slate-100 dark:border-zinc-850 rounded-xl text-slate-400 dark:text-zinc-600 font-mono font-bold cursor-not-allowed"
                    title="NIM tidak dapat dirubah setelah registrasi demi validitas"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider mb-1">Program Studi / Jurusan</label>
                  <select
                    value={major}
                    onChange={(e) => setMajor(e.target.value)}
                    className="w-full text-xs p-3 bg-slate-50 dark:bg-zinc-950 border border-slate-100 dark:border-zinc-850 rounded-xl focus:outline-none focus:bg-white text-slate-800 dark:text-zinc-100 font-bold"
                  >
                    {MAJORS_JTIK.map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider mb-1">Tahun Angkatan</label>
                  <select
                    value={batch}
                    onChange={(e) => setBatch(e.target.value)}
                    className="w-full text-xs p-3 bg-slate-50 dark:bg-zinc-950 border border-slate-100 dark:border-zinc-850 rounded-xl focus:outline-none focus:bg-white text-slate-800 dark:text-zinc-100 font-bold"
                  >
                    {['2025', '2024', '2023', '2022', '2021', 'Alumni'].map(yr => (
                      <option key={yr} value={yr}>{yr}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider mb-1">Foto Profil</label>
                
                <div className="flex flex-col sm:flex-row gap-4 items-center">
                  <img
                    src={avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120'}
                    alt="Preview Avatar"
                    className="w-16 h-16 rounded-full object-cover border-2 border-orange-500 shrink-0 shadow-sm"
                  />
                  <div className="w-full space-y-2 min-w-0">
                    <div className="relative">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        disabled={uploading}
                        id="avatar-upload"
                        className="hidden"
                      />
                      <label
                        htmlFor="avatar-upload"
                        className={`w-full flex items-center justify-center space-x-2 border-2 border-dashed border-slate-200 dark:border-zinc-800 hover:border-orange-500 dark:hover:border-orange-500 rounded-xl p-3 text-xs font-bold cursor-pointer transition-colors ${
                          uploading ? 'bg-slate-50 dark:bg-zinc-950 opacity-60 pointer-events-none' : 'bg-white dark:bg-zinc-900'
                        }`}
                      >
                        <Upload className="w-4 h-4 text-slate-400" />
                        <span className="text-slate-600 dark:text-zinc-300">
                          {uploading ? 'Mengunggah...' : 'Pilih Berkas / Unggah Foto'}
                        </span>
                      </label>
                    </div>
                    
                    <div className="flex gap-2 items-center">
                      <span className="text-[9px] font-bold text-slate-400 dark:text-zinc-500 uppercase shrink-0">Atau URL:</span>
                      <input
                        type="url"
                        placeholder="https://..."
                        value={avatar}
                        onChange={(e) => setAvatar(e.target.value)}
                        className="w-full text-[10px] p-2 bg-slate-50 dark:bg-zinc-950 border border-slate-100 dark:border-zinc-850 rounded-lg focus:outline-none focus:bg-white text-slate-800 dark:text-zinc-100 font-mono truncate"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="inline-flex items-center space-x-2 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-md shadow-orange-500/10 cursor-pointer transition-colors"
                >
                  <Save className="w-4 h-4" />
                  <span>Simpan Informasi</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

    </div>
  );
};
