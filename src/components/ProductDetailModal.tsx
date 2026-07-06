/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Product, Transaction } from '../types';
import { useMarket } from '../context/MarketContext';
import { 
  X, Star, MapPin, UserCheck, ShieldAlert, Send, 
  Calendar as CalendarIcon, MessageSquare, ShoppingCart, Info, CheckCircle
} from 'lucide-react';

interface ProductDetailModalProps {
  product: Product;
  onClose: () => void;
  onOpenChat: (productId: string) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({ product, onClose, onOpenChat }) => {
  const { 
    currentUser, createTransaction, reviews, createReport, 
    showNotification, transactions 
  } = useMarket();

  // State management
  const [activeTab, setActiveTab] = useState<'details' | 'reviews'>('details');
  const [showReportForm, setShowReportForm] = useState(false);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [showPurchaseConfirm, setShowPurchaseConfirm] = useState(false);
  
  // Report Form State
  const [reportReason, setReportReason] = useState('Harga Fiktif / Manipulatif');
  const [reportDetails, setReportDetails] = useState('');

  // Booking Form State
  const [rentStart, setRentStart] = useState('2026-07-06');
  const [rentEnd, setRentEnd] = useState('2026-07-07');
  const [orderNotes, setOrderNotes] = useState('');

  // Calendar Month State & Helpers
  const [currentMonth, setCurrentMonth] = useState(() => new Date(2026, 6, 1)); // July 2026

  const monthNamesID = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const formatDateToYYYYMMDD = (date: Date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  // Filter active rental transactions for this product to find blocked dates
  const activeProductTransactions = transactions.filter(t => 
    t.productId === product.id && 
    t.status !== 'dibatal' && 
    t.rentStartDate && 
    t.rentEndDate
  );

  const isDateBlocked = (dateStr: string) => {
    const targetTime = new Date(dateStr).getTime();
    
    // Check if the date is in the past compared to local context date '2026-07-06'
    const today = new Date('2026-07-06');
    today.setHours(0, 0, 0, 0);
    if (new Date(dateStr).getTime() < today.getTime()) {
      return true;
    }

    return activeProductTransactions.some(t => {
      const start = new Date(t.rentStartDate!).getTime();
      const end = new Date(t.rentEndDate!).getTime();
      return targetTime >= start && targetTime <= end;
    });
  };

  // Find first available consecutive days
  const findAvailableDates = () => {
    const checkDate = new Date('2026-07-06');
    while (true) {
      const date1Str = formatDateToYYYYMMDD(checkDate);
      const nextDate = new Date(checkDate);
      nextDate.setDate(nextDate.getDate() + 1);
      const date2Str = formatDateToYYYYMMDD(nextDate);
      
      if (!isDateBlocked(date1Str) && !isDateBlocked(date2Str)) {
        return { start: date1Str, end: date2Str };
      }
      checkDate.setDate(checkDate.getDate() + 1);
      if (checkDate.getFullYear() > 2027) {
        return { start: '2026-07-06', end: '2026-07-07' };
      }
    }
  };

  React.useEffect(() => {
    if (product.type === 'sewa') {
      const isStartBlocked = isDateBlocked(rentStart);
      const isEndBlocked = isDateBlocked(rentEnd);
      if (isStartBlocked || isEndBlocked) {
        const avail = findAvailableDates();
        setRentStart(avail.start);
        setRentEnd(avail.end);
      }
    }
  }, [transactions, product.id]);

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  // Fetch reviews for this specific product
  const productReviews = reviews.filter(r => r.productId === product.id);

  // Formatting price in IDR
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(price);
  };

  // Get total days for rental calculation
  const getRentDays = () => {
    const start = new Date(rentStart);
    const end = new Date(rentEnd);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return 1;
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;
    return diffDays;
  };

  const handleBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      showNotification('Silakan login terlebih dahulu untuk menyewa.', 'error');
      return;
    }

    const success = createTransaction(product.id, {
      rentStartDate: rentStart,
      rentEndDate: rentEnd,
      notes: orderNotes
    });

    if (success) {
      setShowBookingForm(false);
      onClose();
    }
  };

  const handlePurchase = () => {
    if (!currentUser) {
      showNotification('Silakan login terlebih dahulu untuk membeli.', 'error');
      return;
    }

    const success = createTransaction(product.id, {
      notes: orderNotes
    });

    if (success) {
      setShowPurchaseConfirm(false);
      onClose();
    }
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      showNotification('Silakan login untuk melaporkan.', 'error');
      return;
    }
    if (!reportDetails.trim()) {
      showNotification('Harap masukkan rincian laporan.', 'error');
      return;
    }

    createReport(product.id, product.type, product.title, reportReason, reportDetails);
    setShowReportForm(false);
    setReportDetails('');
  };

  // Dynamic Calendar helpers
  const firstDayOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
  const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
  const startDayOffset = firstDayOfMonth.getDay();

  const handleSelectCalendarDate = (day: number) => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const dayStr = String(day).padStart(2, '0');
    const monthStr = String(month + 1).padStart(2, '0');
    const selectedDateStr = `${year}-${monthStr}-${dayStr}`;

    if (isDateBlocked(selectedDateStr)) return;

    if (rentStart && !rentEnd) {
      const startTime = new Date(rentStart).getTime();
      const selectedTime = new Date(selectedDateStr).getTime();

      if (selectedTime >= startTime) {
        // Check if any date in between is blocked
        let hasBlockedInBetween = false;
        const checkDate = new Date(rentStart);
        while (checkDate.getTime() < selectedTime) {
          checkDate.setDate(checkDate.getDate() + 1);
          const checkDateStr = formatDateToYYYYMMDD(checkDate);
          if (isDateBlocked(checkDateStr)) {
            hasBlockedInBetween = true;
            break;
          }
        }

        if (hasBlockedInBetween) {
          showNotification('Rentang tanggal melewati tanggal yang sudah dibooking.', 'error');
          setRentStart(selectedDateStr);
          setRentEnd('');
        } else {
          setRentEnd(selectedDateStr);
        }
      } else {
        setRentStart(selectedDateStr);
        setRentEnd('');
      }
    } else {
      setRentStart(selectedDateStr);
      setRentEnd('');
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
      {/* Dark Overlay background */}
      <div 
        className="absolute inset-0 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm cursor-pointer" 
        onClick={onClose}
      />

      {/* Main Modal Box */}
      <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-slate-100 dark:border-zinc-800 w-full max-w-4xl max-h-[90vh] overflow-y-auto relative z-10 shadow-2xl flex flex-col md:flex-row">
        {/* Left Hand: Product Media Showcase */}
        <div className="w-full md:w-1/2 bg-slate-50 dark:bg-zinc-950 p-6 flex flex-col justify-between border-r border-slate-50 dark:border-zinc-800/40">
          <div>
            {/* Header action back */}
            <button 
              onClick={onClose}
              className="md:hidden absolute top-4 right-4 p-2 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md rounded-full shadow-xs cursor-pointer border border-slate-100 dark:border-zinc-800"
            >
              <X className="w-4 h-4 text-slate-800 dark:text-zinc-100" />
            </button>

            {/* Main Visual Image */}
            <div className="rounded-2xl overflow-hidden aspect-video shadow-xs border border-slate-100 dark:border-zinc-800">
              <img 
                src={product.image} 
                alt={product.title} 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>

            {/* Owner Profile Panel */}
            <div className="mt-6 bg-white dark:bg-zinc-900/60 p-4 rounded-2xl border border-slate-100 dark:border-zinc-800/50">
              <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">
                Diposting Oleh Mahasiswa JTIK
              </span>
              
              <div className="flex items-center space-x-3 mt-2">
                <img 
                  src={product.ownerAvatar} 
                  alt={product.ownerName} 
                  className="w-10 h-10 rounded-full object-cover border border-slate-200"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center space-x-1.5">
                    <h5 className="text-sm font-bold text-slate-800 dark:text-zinc-200 truncate">
                      {product.ownerName}
                    </h5>
                    <UserCheck className="w-4 h-4 text-emerald-500 shrink-0" title="Mahasiswa Terverifikasi" />
                  </div>
                  <p className="text-[11px] text-slate-400 dark:text-zinc-500 truncate font-semibold">
                    Studi JTIK Kampus Parangtambung
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <div className="flex items-center space-x-1 text-amber-500">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    <span className="text-xs font-bold text-slate-800 dark:text-zinc-200">{product.rating}</span>
                  </div>
                  <span className="text-[9px] text-slate-400 dark:text-zinc-500 font-semibold">{product.reviewsCount} review</span>
                </div>
              </div>

              {/* Direct Quick Action button to seller */}
              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => onOpenChat(product.id)}
                  className="flex-1 inline-flex items-center justify-center space-x-2 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold py-2.5 px-4 rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Kirim Pesan (Tanya Seller)</span>
                </button>
                
                <button
                  onClick={() => setShowReportForm(!showReportForm)}
                  className="p-2.5 bg-slate-50 hover:bg-slate-100 dark:bg-zinc-800/50 dark:hover:bg-zinc-800 border border-slate-100 dark:border-zinc-800 text-slate-400 hover:text-red-500 dark:hover:text-red-400 rounded-xl transition-all cursor-pointer"
                  title="Laporkan konten mencurigakan"
                >
                  <ShieldAlert className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Quick FAQ Safety Tip */}
          <div className="hidden md:flex items-start space-x-2.5 mt-4 p-3.5 bg-amber-50/50 dark:bg-amber-950/10 border border-amber-100/30 dark:border-amber-900/20 rounded-xl text-slate-500 dark:text-zinc-400 text-[11px] font-medium leading-relaxed">
            <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <span>
              <strong>Pemberitahuan:</strong> COD dilakukan di area kampus JTIK (Perpustakaan, Selasar, Lab). Selalu periksa fisik dan fungsi barang/alat sebelum menyerahkan uang.
            </span>
          </div>
        </div>

        {/* Right Hand: Product Specs & Ordering */}
        <div className="w-full md:w-1/2 p-6 md:p-8 flex flex-col justify-between h-full max-h-[85vh] overflow-y-auto">
          {/* Header Action Back Desktop */}
          <div className="hidden md:flex items-center justify-between mb-4 pb-2 border-b border-slate-50 dark:border-zinc-800/40">
            <span className="text-xs text-slate-400 dark:text-zinc-500 font-semibold uppercase tracking-wider">
              {product.type === 'barang' ? 'Marketplace Barang' : product.type === 'sewa' ? 'Marketplace Sewa Alat' : 'Marketplace Jasa'}
            </span>
            <button 
              onClick={onClose}
              className="p-1.5 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div>
            <h3 className="font-heading font-extrabold text-xl md:text-2xl text-slate-900 dark:text-white leading-tight">
              {product.title}
            </h3>

            {/* Price section */}
            <div className="mt-3 flex items-baseline space-x-1">
              <span className="text-2xl font-black text-slate-900 dark:text-white">
                {formatPrice(product.price)}
              </span>
              {product.type === 'sewa' && product.rentPeriod && (
                <span className="text-xs text-slate-400 dark:text-zinc-500 font-bold">
                  / {product.rentPeriod}
                </span>
              )}
            </div>

            {/* Location tag */}
            <div className="flex items-center space-x-1 text-slate-500 dark:text-zinc-400 text-xs font-semibold mt-2">
              <MapPin className="w-3.5 h-3.5 text-orange-500" />
              <span>COD: {product.location}</span>
            </div>

            {/* Tabs (Details vs Reviews) */}
            <div className="flex space-x-4 border-b border-slate-50 dark:border-zinc-800/40 mt-6 mb-4">
              <button
                onClick={() => setActiveTab('details')}
                className={`pb-2.5 text-xs font-bold tracking-wide relative cursor-pointer ${
                  activeTab === 'details' 
                    ? 'text-orange-500 border-b-2 border-orange-500' 
                    : 'text-slate-400 dark:text-zinc-500'
                }`}
              >
                Detail Produk
              </button>
              <button
                onClick={() => setActiveTab('reviews')}
                className={`pb-2.5 text-xs font-bold tracking-wide relative cursor-pointer ${
                  activeTab === 'reviews' 
                    ? 'text-orange-500 border-b-2 border-orange-500' 
                    : 'text-slate-400 dark:text-zinc-500'
                }`}
              >
                Ulasan Mahasiswa ({productReviews.length})
              </button>
            </div>

            {/* Tabs Content */}
            <div className="min-h-[160px]">
              {activeTab === 'details' ? (
                <div className="space-y-4">
                  <p className="text-xs text-slate-600 dark:text-zinc-300 font-medium leading-relaxed whitespace-pre-line">
                    {product.description}
                  </p>

                  {/* Rating breakdown */}
                  <div className="bg-slate-50 dark:bg-zinc-900/40 p-4 rounded-2xl border border-slate-100/50 dark:border-zinc-800/30 space-y-2.5">
                    <h5 className="text-xs font-extrabold text-slate-700 dark:text-zinc-300">Aspek Reputasi Penjual & Produk</h5>
                    <div className="space-y-2 text-[11px] font-semibold text-slate-500 dark:text-zinc-400">
                      <div>
                        <div className="flex justify-between mb-1">
                          <span>Kualitas Produk / Jasa</span>
                          <span className="text-amber-500">{product.qualityRating} / 5.0</span>
                        </div>
                        <div className="w-full bg-slate-200 dark:bg-zinc-800 rounded-full h-1.5">
                          <div className="bg-amber-500 h-1.5 rounded-full" style={{ width: `${(product.qualityRating/5)*100}%` }} />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between mb-1">
                          <span>Kecepatan Respon</span>
                          <span className="text-amber-500">{product.responseRating} / 5.0</span>
                        </div>
                        <div className="w-full bg-slate-200 dark:bg-zinc-800 rounded-full h-1.5">
                          <div className="bg-amber-500 h-1.5 rounded-full" style={{ width: `${(product.responseRating/5)*100}%` }} />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between mb-1">
                          <span>Kejujuran Deskripsi</span>
                          <span className="text-amber-500">{product.honestyRating} / 5.0</span>
                        </div>
                        <div className="w-full bg-slate-200 dark:bg-zinc-800 rounded-full h-1.5">
                          <div className="bg-amber-500 h-1.5 rounded-full" style={{ width: `${(product.honestyRating/5)*100}%` }} />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1.5">
                    {product.tags.map(tag => (
                      <span 
                        key={tag}
                        className="text-[10px] font-bold text-orange-500 bg-orange-500/10 px-2.5 py-1 rounded-lg"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {productReviews.length === 0 ? (
                    <div className="text-center py-8 text-slate-400 dark:text-zinc-500">
                      <Star className="w-8 h-8 mx-auto mb-2 opacity-30" />
                      <p className="text-xs font-semibold">Belum ada ulasan untuk barang/jasa ini.</p>
                      <p className="text-[10px] mt-0.5">Jadilah mahasiswa pertama yang melakukan transaksi dan memberikan review!</p>
                    </div>
                  ) : (
                    productReviews.map(rev => (
                      <div 
                        key={rev.id}
                        className="p-4 bg-slate-50/50 dark:bg-zinc-900/20 border border-slate-100 dark:border-zinc-800/40 rounded-2xl"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <img src={rev.reviewerAvatar} alt={rev.reviewerName} className="w-6 h-6 rounded-full object-cover border border-slate-100" />
                            <span className="text-xs font-bold text-slate-800 dark:text-zinc-200">{rev.reviewerName}</span>
                          </div>
                          <div className="flex items-center space-x-0.5 text-amber-500">
                            {Array.from({ length: 5 }, (_, i) => (
                              <Star 
                                key={i} 
                                className={`w-3 h-3 ${i < rev.ratingOverall ? 'fill-current' : 'text-slate-200 dark:text-zinc-700'}`} 
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-zinc-400 font-medium leading-relaxed">
                          {rev.text}
                        </p>
                        <span className="text-[9px] text-slate-400 dark:text-zinc-600 block mt-1.5 font-bold">
                          {new Date(rev.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </span>

                        {rev.replyText && (
                          <div className="mt-3 pl-4 border-l-2 border-orange-500/30 ml-2 space-y-1">
                            <div className="flex items-center space-x-1.5">
                              <span className="text-[10px] font-bold text-orange-500 uppercase tracking-wider">Tanggapan Penjual</span>
                              {rev.replyCreatedAt && (
                                <span className="text-[9px] text-slate-400 dark:text-zinc-500 font-bold">
                                  &bull; {new Date(rev.replyCreatedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-600 dark:text-zinc-300 font-medium leading-relaxed italic bg-orange-50/20 dark:bg-orange-950/10 p-2.5 rounded-xl border border-orange-50/30 dark:border-orange-950/10">
                              "{rev.replyText}"
                            </p>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Sub-form overlays inside details box */}

            {/* REPORT FORM */}
            {showReportForm && (
              <form onSubmit={handleReportSubmit} className="mt-6 p-4 bg-red-50 dark:bg-red-950/10 border border-red-100 dark:border-red-950/30 rounded-2xl space-y-3">
                <h5 className="text-xs font-bold text-red-600 dark:text-red-400 flex items-center space-x-1.5">
                  <ShieldAlert className="w-4 h-4" />
                  <span>Moderasi: Laporkan Konten Ini</span>
                </h5>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 dark:text-zinc-400 uppercase mb-1">Alasan Melaporkan</label>
                  <select 
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    className="w-full text-xs p-2 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl font-medium focus:outline-none"
                  >
                    <option>Harga Fiktif / Manipulatif</option>
                    <option>Penipuan / Barang Palsu</option>
                    <option>Melanggar Etika Akademis</option>
                    <option>Sewa Alat Rusak / Tidak Berfungsi</option>
                    <option>Akun Spam / Kloning</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 dark:text-zinc-400 uppercase mb-1">Rincian Laporan</label>
                  <textarea
                    required
                    placeholder="Tuliskan bukti pendukung secara logis dan jujur..."
                    rows={3}
                    value={reportDetails}
                    onChange={(e) => setReportDetails(e.target.value)}
                    className="w-full text-xs p-3 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl font-medium focus:outline-none focus:border-red-500"
                  />
                </div>
                <div className="flex space-x-2 pt-1">
                  <button
                    type="submit"
                    className="flex-1 text-[11px] font-bold bg-red-500 text-white py-2 rounded-xl hover:bg-red-600 transition-colors cursor-pointer"
                  >
                    Kirim Aduan
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowReportForm(false)}
                    className="px-4 text-[11px] font-bold bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 py-2 rounded-xl transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              </form>
            )}

            {/* SEWA BOOKING FORM (WITH CALENDAR) */}
            {showBookingForm && (
              <form onSubmit={handleBooking} className="mt-6 p-4 bg-orange-50/50 dark:bg-orange-950/10 border border-orange-100 dark:border-orange-900/20 rounded-2xl space-y-4">
                <h5 className="text-xs font-bold text-orange-500 flex items-center space-x-1.5">
                  <CalendarIcon className="w-4 h-4" />
                  <span>Booking Sewa Alat JTIK</span>
                </h5>

                {/* Simulated Interactive Calendar Grid */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-[10px] font-bold text-slate-500 dark:text-zinc-400 uppercase">
                      Kalender Ketersediaan Alat ({monthNamesID[currentMonth.getMonth()]} {currentMonth.getFullYear()})
                    </label>
                    <div className="flex space-x-1">
                      <button
                        type="button"
                        onClick={handlePrevMonth}
                        className="p-1 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded text-slate-500 cursor-pointer text-xs font-bold leading-none border border-slate-200 dark:border-zinc-800"
                        title="Bulan Sebelumnya"
                      >
                        &lt;
                      </button>
                      <button
                        type="button"
                        onClick={handleNextMonth}
                        className="p-1 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded text-slate-500 cursor-pointer text-xs font-bold leading-none border border-slate-200 dark:border-zinc-800"
                        title="Bulan Berikutnya"
                      >
                        &gt;
                      </button>
                    </div>
                  </div>
                  
                  {/* Calendar Grid Header */}
                  <div className="grid grid-cols-7 gap-1 text-[9px] font-bold text-center text-slate-400 dark:text-zinc-600 mb-1">
                    <span>M</span><span>S</span><span>S</span><span>R</span><span>K</span><span>J</span><span>S</span>
                  </div>

                  {/* Calendar Grid Days */}
                  <div className="grid grid-cols-7 gap-1 bg-white dark:bg-zinc-950 p-2.5 rounded-xl border border-slate-100 dark:border-zinc-850">
                    {/* Offsets */}
                    {Array.from({ length: startDayOffset }).map((_, idx) => (
                      <span key={`offset-${idx}`} className="h-6 w-full" />
                    ))}
                    
                    {/* Actual Days */}
                    {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
                      const dayStr = String(day).padStart(2, '0');
                      const monthStr = String(currentMonth.getMonth() + 1).padStart(2, '0');
                      const thisDate = `${currentMonth.getFullYear()}-${monthStr}-${dayStr}`;
                      
                      const isBlocked = isDateBlocked(thisDate);
                      const isStart = rentStart === thisDate;
                      const isEnd = rentEnd === thisDate;
                      
                      // Check if falls inside range
                      let isInRange = false;
                      if (rentStart && rentEnd) {
                        const start = new Date(rentStart).getTime();
                        const end = new Date(rentEnd).getTime();
                        const current = new Date(thisDate).getTime();
                        isInRange = current >= start && current <= end;
                      }

                      return (
                        <button
                          key={`day-${day}`}
                          type="button"
                          disabled={isBlocked}
                          onClick={() => handleSelectCalendarDate(day)}
                          className={`h-6 w-full flex items-center justify-center text-[10px] font-bold rounded-md transition-all cursor-pointer ${
                            isBlocked 
                              ? 'bg-zinc-100 text-zinc-300 dark:bg-zinc-900 dark:text-zinc-800 line-through cursor-not-allowed opacity-50'
                              : isStart || isEnd
                              ? 'bg-orange-500 text-white'
                              : isInRange
                              ? 'bg-orange-100 text-orange-600 dark:bg-orange-950/40 dark:text-orange-400'
                              : 'hover:bg-slate-100 dark:hover:bg-zinc-900 text-slate-700 dark:text-zinc-300'
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex space-x-3 items-center mt-2.5 text-[9px] font-semibold text-slate-400 dark:text-zinc-500 justify-center">
                    <span className="flex items-center space-x-1">
                      <span className="w-2.5 h-2.5 rounded bg-orange-500" />
                      <span>Dipilih</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <span className="w-2.5 h-2.5 rounded bg-orange-100 dark:bg-orange-950/40" />
                      <span>Rentang Sewa</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <span className="w-2.5 h-2.5 rounded bg-zinc-100 dark:bg-zinc-900" />
                      <span>Rented (Disewa Lain)</span>
                    </span>
                  </div>
                </div>

                {/* Date Inputs */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 dark:text-zinc-400 uppercase mb-1">Mulai Sewa</label>
                    <input
                      type="date"
                      required
                      min="2026-07-06"
                      value={rentStart}
                      onChange={(e) => setRentStart(e.target.value)}
                      className="w-full text-xs p-2 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 dark:text-zinc-400 uppercase mb-1">Selesai Sewa</label>
                    <input
                      type="date"
                      required
                      min={rentStart || "2026-07-06"}
                      value={rentEnd}
                      onChange={(e) => setRentEnd(e.target.value)}
                      className="w-full text-xs p-2 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 dark:text-zinc-400 uppercase mb-1">Catatan Tambahan</label>
                  <input
                    type="text"
                    placeholder="Contoh: Ambil di lab pas asisten selesai praktikum..."
                    value={orderNotes}
                    onChange={(e) => setOrderNotes(e.target.value)}
                    className="w-full text-xs p-2.5 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl focus:outline-none"
                  />
                </div>

                {/* Live Rental Price Estimate */}
                <div className="bg-white dark:bg-zinc-950 p-3 rounded-xl border border-slate-100 dark:border-zinc-900 flex justify-between items-center">
                  <div className="text-[10px] font-semibold text-slate-500 dark:text-zinc-400">
                    Estimasi Sewa ({getRentDays()} Hari)
                  </div>
                  <div className="text-sm font-black text-slate-800 dark:text-white">
                    {formatPrice(product.price * getRentDays())}
                  </div>
                </div>

                <div className="flex space-x-2 pt-1">
                  <button
                    type="submit"
                    className="flex-1 text-[11px] font-bold bg-orange-500 text-white py-2.5 rounded-xl hover:bg-orange-600 transition-colors cursor-pointer"
                  >
                    Ajukan Sewa & Pinjam Alat
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowBookingForm(false)}
                    className="px-4 text-[11px] font-bold bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 py-2.5 rounded-xl transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              </form>
            )}

            {/* ORDER JASA FORM */}
            {product.type === 'jasa' && showBookingForm && (
              <form onSubmit={handleBooking} className="mt-6 p-4 bg-orange-50/50 dark:bg-orange-950/10 border border-orange-100 dark:border-orange-900/20 rounded-2xl space-y-4">
                <h5 className="text-xs font-bold text-orange-500 flex items-center space-x-1.5">
                  <ShoppingCart className="w-4 h-4" />
                  <span>Pesan Jasa Mahasiswa</span>
                </h5>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 dark:text-zinc-400 uppercase mb-1">Deskripsi Kebutuhan Tugas / Projek</label>
                  <textarea
                    required
                    placeholder="Jelaskan kebutuhan desain/web/editing kamu sedetail mungkin agar pengerjaan maksimal..."
                    rows={4}
                    value={orderNotes}
                    onChange={(e) => setOrderNotes(e.target.value)}
                    className="w-full text-xs p-3 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl font-medium focus:outline-none"
                  />
                </div>

                <div className="bg-white dark:bg-zinc-950 p-3 rounded-xl border border-slate-100 dark:border-zinc-900 flex justify-between items-center">
                  <div className="text-[10px] font-semibold text-slate-500 dark:text-zinc-400">
                    Harga Jasa (Fixed)
                  </div>
                  <div className="text-sm font-black text-slate-800 dark:text-white">
                    {formatPrice(product.price)}
                  </div>
                </div>

                <div className="flex space-x-2 pt-1">
                  <button
                    type="submit"
                    className="flex-1 text-[11px] font-bold bg-orange-500 text-white py-2.5 rounded-xl hover:bg-orange-600 transition-colors cursor-pointer"
                  >
                    Pesan & Buat Transaksi Jasa
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowBookingForm(false)}
                    className="px-4 text-[11px] font-bold bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 py-2.5 rounded-xl transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              </form>
            )}

            {/* GOODS PURCHASE CONFIRMATION */}
            {showPurchaseConfirm && (
              <div className="mt-6 p-4 bg-orange-50/50 dark:bg-orange-950/10 border border-orange-100 dark:border-orange-900/20 rounded-2xl space-y-4">
                <h5 className="text-xs font-bold text-orange-500 flex items-center space-x-1.5">
                  <ShoppingCart className="w-4 h-4" />
                  <span>Konfirmasi Pembelian Barang</span>
                </h5>
                <p className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400">
                  Anda akan membeli produk <strong>{product.title}</strong> seharga <strong>{formatPrice(product.price)}</strong>. 
                  Sistem kami akan menampung saldo Anda untuk sementara secara aman. 
                  Setelah menyetujui COD dan menerima barang secara fisik, konfirmasi transaksi selesai di profil Anda untuk meneruskan dana ke penjual.
                </p>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 dark:text-zinc-400 uppercase mb-1">Catatan COD</label>
                  <input
                    type="text"
                    placeholder="Contoh: Ketemu besok siang jam 1 di depan perpus ya kak..."
                    value={orderNotes}
                    onChange={(e) => setOrderNotes(e.target.value)}
                    className="w-full text-xs p-2.5 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl focus:outline-none"
                  />
                </div>

                <div className="flex space-x-2 pt-1">
                  <button
                    onClick={handlePurchase}
                    className="flex-1 text-[11px] font-bold bg-orange-500 text-white py-2.5 rounded-xl hover:bg-orange-600 transition-colors cursor-pointer"
                  >
                    Setuju & Beli Sekarang
                  </button>
                  <button
                    onClick={() => setShowPurchaseConfirm(false)}
                    className="px-4 text-[11px] font-bold bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 py-2.5 rounded-xl transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* MAIN TRANSACTION CTA BUTTON (ONLY IF NO OVERLAY FORM ACTIVE) */}
          {!showBookingForm && !showReportForm && !showPurchaseConfirm && (
            <div className="mt-8 pt-4 border-t border-slate-50 dark:border-zinc-800/40">
              {product.status !== 'tersedia' && product.type !== 'sewa' ? (
                <button
                  disabled
                  className="w-full text-center bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-600 text-xs font-bold py-3 px-4 rounded-xl cursor-not-allowed uppercase"
                >
                  {product.status === 'disewa' ? 'Sedang Disewa' : product.status === 'terjual' ? 'Telah Terjual' : 'Stok Habis'}
                </button>
              ) : currentUser && product.ownerId === currentUser.id ? (
                <div className="text-center p-3.5 bg-slate-50 dark:bg-zinc-950 border border-slate-100 dark:border-zinc-900 rounded-xl text-slate-500 dark:text-zinc-400 text-xs font-bold uppercase">
                  Barang Milik Anda Sendiri
                </div>
              ) : (
                <button
                  onClick={() => {
                    if (product.type === 'barang') {
                      setShowPurchaseConfirm(true);
                    } else {
                      setShowBookingForm(true);
                    }
                  }}
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3.5 px-4 rounded-2xl shadow-lg shadow-orange-500/10 hover:shadow-orange-500/20 text-xs uppercase tracking-wider transition-all duration-300 flex items-center justify-center space-x-2.5 cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>
                    {product.type === 'barang' ? 'Beli Sekarang (COD)' : product.type === 'sewa' ? 'Booking / Sewa Alat' : 'Order Jasa Sekarang'}
                  </span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
