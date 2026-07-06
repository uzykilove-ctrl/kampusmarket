/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useMarket } from '../context/MarketContext';
import { Product, Transaction, ProductType } from '../types';
import { 
  Plus, Edit, Trash2, DollarSign, Package, CheckCircle, 
  X, MessageSquare, Tag, MapPin, Eye, AlertCircle, ShoppingBag, Star, Upload
} from 'lucide-react';
import { CATEGORIES } from '../data';
import { uploadFile } from '../lib/firebase';

const ReplyForm: React.FC<{ reviewId: string; onReply: (reviewId: string, text: string) => Promise<void> }> = ({ reviewId, onReply }) => {
  const [replyText, setReplyText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    setIsSubmitting(true);
    await onReply(reviewId, replyText);
    setIsSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="mt-2 flex gap-2">
      <input
        type="text"
        required
        placeholder="Tulis balasan atau tanggapan Anda sebagai penjual..."
        value={replyText}
        onChange={(e) => setReplyText(e.target.value)}
        className="flex-1 text-xs p-2.5 bg-slate-50 dark:bg-zinc-950 border border-slate-100 dark:border-zinc-850 rounded-xl focus:outline-none focus:bg-white text-slate-800 dark:text-zinc-100 font-semibold"
      />
      <button
        type="submit"
        disabled={isSubmitting}
        className="text-[11px] font-extrabold bg-orange-500 hover:bg-orange-600 text-white px-4 py-2.5 rounded-xl transition-all shadow-xs cursor-pointer disabled:opacity-50 shrink-0"
      >
        {isSubmitting ? 'Mengirim...' : 'Kirim Balasan'}
      </button>
    </form>
  );
};

export const SellerDashboard: React.FC = () => {
  const { 
    currentUser, products, transactions, reviews, addProduct, editProduct, 
    deleteProduct, updateTransactionStatus, showNotification, verifyNIMCode, replyToReview
  } = useMarket();

  // Navigation states inside Seller Area
  const [activeTab, setActiveTab] = useState<'listings' | 'orders' | 'reviews'>('listings');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [quickCode, setQuickCode] = useState('');


  // Listing creation state
  const [type, setType] = useState<ProductType>('barang');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Buku Kuliah');
  const [price, setPrice] = useState('');
  const [rentPeriod, setRentPeriod] = useState<'hari' | 'minggu'>('hari');
  const [image, setImage] = useState('');
  const [uploading, setUploading] = useState(false);
  const [location, setLocation] = useState('Gedung JTIK Kampus Parangtambung');
  const [tagsInput, setTagsInput] = useState('');
  const [status, setStatus] = useState<Product['status']>('tersedia');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const downloadUrl = await uploadFile(file, 'products');
      setImage(downloadUrl);
      showNotification('Foto produk berhasil diunggah ke Firebase Storage!', 'success');
    } catch (error) {
      console.error(error);
      showNotification('Gagal mengunggah foto produk.', 'error');
    } finally {
      setUploading(false);
    }
  };

  if (!currentUser) return null;

  // Filter products and transactions relevant to the active user
  const sellerProducts = products.filter(p => p.ownerId === currentUser.id);
  const sellerTx = transactions.filter(t => t.sellerId === currentUser.id);
  const sellerProductIds = sellerProducts.map(p => p.id);
  const sellerReviews = reviews.filter(r => sellerProductIds.includes(r.productId));

  // Earnings calculations (only from Completed transactions 'selesai')
  const totalEarnings = sellerTx
    .filter(t => t.status === 'selesai')
    .reduce((sum, t) => sum + t.total, 0);

  const activeListingsCount = sellerProducts.filter(p => p.status === 'tersedia').length;
  const pendingOrdersCount = sellerTx.filter(t => t.status === 'pending').length;

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !price || !location.trim()) {
      showNotification('Harap lengkapi semua kolom wajib.', 'error');
      return;
    }

    const priceNum = parseFloat(price);
    if (isNaN(priceNum) || priceNum <= 0) {
      showNotification('Harga harus berupa angka positif.', 'error');
      return;
    }

    // Split tags
    const tags = tagsInput
      .split(',')
      .map(t => t.trim().toLowerCase())
      .filter(t => t.length > 0);

    // Default placeholder images matching type if none specified
    let imgUrl = image.trim();
    if (!imgUrl) {
      if (type === 'barang') {
        imgUrl = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600';
      } else if (type === 'sewa') {
        imgUrl = 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&q=80&w=600';
      } else {
        imgUrl = 'https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&q=80&w=600';
      }
    }

    if (editingProduct) {
      // Edit mode
      editProduct(editingProduct.id, {
        type,
        title,
        description,
        category,
        price: priceNum,
        rentPeriod: type === 'sewa' ? rentPeriod : undefined,
        image: imgUrl,
        location,
        tags,
        status
      });
      setEditingProduct(null);
    } else {
      // Create mode
      addProduct({
        type,
        title,
        description,
        category,
        price: priceNum,
        rentPeriod: type === 'sewa' ? rentPeriod : undefined,
        image: imgUrl,
        location,
        tags,
        status: 'tersedia'
      });
    }

    // Reset Form
    resetForm();
  };

  const startEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    setType(prod.type);
    setTitle(prod.title);
    setDescription(prod.description);
    setCategory(prod.category);
    setPrice(String(prod.price));
    setRentPeriod(prod.rentPeriod || 'hari');
    setImage(prod.image);
    setLocation(prod.location);
    setTagsInput(prod.tags.join(', '));
    setStatus(prod.status);
    setShowAddForm(true);
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setCategory('Buku Kuliah');
    setPrice('');
    setTagsInput('');
    setImage('');
    setLocation('Gedung JTIK Kampus Parangtambung');
    setShowAddForm(false);
    setEditingProduct(null);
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

      {/* NIM verification box */}
      {!currentUser.isVerified && (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-3xl p-6 text-amber-850 dark:text-amber-200 space-y-4">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
            <div className="space-y-1">
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">Verifikasi NIM Akademik JTIK Diperlukan</h4>
              <p className="text-xs leading-relaxed opacity-95">
                Fitur memposting barang/jasa dan merespon pesanan masuk dibatasi hingga akun Anda terverifikasi secara akademis. Silakan masukkan 4-digit kode verifikasi Anda yang tertera di log notifikasi (contoh: <strong>8321</strong>).
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3 max-w-xs sm:max-w-sm">
            <input
              type="text"
              maxLength={4}
              placeholder="Kode 4-digit"
              value={quickCode}
              onChange={(e) => setQuickCode(e.target.value.replace(/\D/g, ''))}
              className="flex-1 text-xs px-4 py-2.5 bg-white dark:bg-zinc-950 border border-amber-500/30 rounded-xl focus:outline-none focus:border-amber-500 font-bold tracking-widest text-center text-slate-800 dark:text-zinc-100"
            />
            <button
              onClick={() => {
                if (verifyNIMCode(currentUser.nim, quickCode)) {
                  setQuickCode('');
                }
              }}
              className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl shadow-md shadow-amber-500/20 cursor-pointer transition-all shrink-0"
            >
              Verifikasi NIM
            </button>
          </div>
        </div>
      )}
      
      {/* Stats Summary Rows */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Earnings Card */}
        <div className="bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 p-6 rounded-3xl flex items-center space-x-4 shadow-xs">
          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-2xl">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Pendapatan COD Sukses</span>
            <h4 className="text-lg font-black text-slate-900 dark:text-white mt-0.5">
              {formatPrice(totalEarnings)}
            </h4>
          </div>
        </div>

        {/* Active Listings Card */}
        <div className="bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 p-6 rounded-3xl flex items-center space-x-4 shadow-xs">
          <div className="p-4 bg-orange-50 dark:bg-orange-950/20 text-orange-500 dark:text-orange-400 rounded-2xl">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Produk Aktif Ditawarkan</span>
            <h4 className="text-lg font-black text-slate-900 dark:text-white mt-0.5">
              {activeListingsCount} / {sellerProducts.length} Item
            </h4>
          </div>
        </div>

        {/* Pending Orders Card */}
        <div className="bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 p-6 rounded-3xl flex items-center space-x-4 shadow-xs">
          <div className="p-4 bg-amber-50 dark:bg-amber-950/20 text-amber-500 dark:text-amber-400 rounded-2xl">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Pesanan Masuk Pending</span>
            <h4 className="text-lg font-black text-slate-900 dark:text-white mt-0.5">
              {pendingOrdersCount} Pesanan
            </h4>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex space-x-4 border-b border-slate-100 dark:border-zinc-800">
        <button
          onClick={() => setActiveTab('listings')}
          className={`pb-3 text-sm font-extrabold relative cursor-pointer ${
            activeTab === 'listings' 
              ? 'text-orange-500 border-b-2 border-orange-500' 
              : 'text-slate-400 dark:text-zinc-500 hover:text-slate-600'
          }`}
        >
          Kelola Dagangan & Jasa ({sellerProducts.length})
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`pb-3 text-sm font-extrabold relative cursor-pointer ${
            activeTab === 'orders' 
              ? 'text-orange-500 border-b-2 border-orange-500' 
              : 'text-slate-400 dark:text-zinc-500 hover:text-slate-600'
          }`}
        >
          Permintaan & Order Masuk ({sellerTx.length})
        </button>
        <button
          onClick={() => setActiveTab('reviews')}
          className={`pb-3 text-sm font-extrabold relative cursor-pointer ${
            activeTab === 'reviews' 
              ? 'text-orange-500 border-b-2 border-orange-500' 
              : 'text-slate-400 dark:text-zinc-500 hover:text-slate-600'
          }`}
        >
          Ulasan & Feedback ({sellerReviews.length})
        </button>
      </div>

      {/* Main workspace */}
      <div>
        {activeTab === 'listings' && (
          <div className="space-y-6">
            {/* Header with add button */}
            {!showAddForm && (
              <div className="flex justify-between items-center bg-white dark:bg-zinc-900 p-4 border border-slate-100 dark:border-zinc-800 rounded-3xl">
                <div className="text-left">
                  <h4 className="text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wider">Ingin Jual Sesuatu?</h4>
                  <p className="text-[11px] text-slate-400 dark:text-zinc-500">Mulai berkontribusi dalam ekosistem akademis JTIK sekarang.</p>
                </div>
                <button
                  onClick={() => setShowAddForm(true)}
                  className="inline-flex items-center space-x-1.5 px-4 py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl shadow-md shadow-orange-500/10 cursor-pointer transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Posting Barang / Sewa / Jasa</span>
                </button>
              </div>
            )}

            {/* FORM: ADD OR EDIT PRODUCT */}
            {showAddForm && (
              <form onSubmit={handleCreateProduct} className="bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 p-6 md:p-8 rounded-3xl space-y-6 shadow-sm">
                <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-zinc-800">
                  <h4 className="font-heading font-extrabold text-sm text-slate-800 dark:text-zinc-200 uppercase tracking-wider">
                    {editingProduct ? 'Edit Postingan Dagangan' : 'Posting Dagangan Baru'}
                  </h4>
                  <button 
                    type="button" 
                    onClick={resetForm}
                    className="p-1.5 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-full text-slate-400 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Listing Type Radio */}
                <div className="space-y-2">
                  <label className="block text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Tipe Layanan Marketplace</label>
                  <div className="grid grid-cols-3 gap-3">
                    {(['barang', 'sewa', 'jasa'] as ProductType[]).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => {
                          setType(t);
                          // Default categories accordingly
                          if (t === 'barang') setCategory('Buku Kuliah');
                          else if (t === 'sewa') setCategory('Perlengkapan Mekanik');
                          else setCategory('Desain Grafis');
                        }}
                        className={`py-3 px-4 rounded-xl text-xs font-bold uppercase border transition-all cursor-pointer ${
                          type === t 
                            ? 'bg-orange-500 text-white border-orange-500 shadow-md shadow-orange-500/10'
                            : 'bg-slate-50 dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 border-slate-100 dark:border-zinc-800 hover:border-orange-200'
                        }`}
                      >
                        {t === 'barang' ? 'Jual Barang' : t === 'sewa' ? 'Sewa Alat' : 'Tawarkan Jasa'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Form fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider mb-1">Judul Postingan (Wajib)</label>
                    <input
                      type="text"
                      required
                      placeholder={type === 'barang' ? 'Contoh: Buku Ajar Fisika Jilid II' : type === 'sewa' ? 'Contoh: Solder Dekko Adjustable Temp' : 'Contoh: Jasa Pembuatan Figma UI/UX'}
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full text-xs p-3 bg-slate-50 dark:bg-zinc-950 border border-slate-100 dark:border-zinc-850 rounded-xl focus:outline-none focus:bg-white text-slate-800 dark:text-zinc-100 font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider mb-1">Kategori (Wajib)</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full text-xs p-3 bg-slate-50 dark:bg-zinc-950 border border-slate-100 dark:border-zinc-850 rounded-xl focus:outline-none focus:bg-white text-slate-800 dark:text-zinc-100 font-bold"
                    >
                      {CATEGORIES[type].filter(c => c !== 'Semua').map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Price and rent period */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider mb-1">
                      Harga {type === 'sewa' ? 'Sewa' : type === 'barang' ? 'Jual' : 'Jasa'} (Rupiah - Wajib)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-3.5 text-xs text-slate-400 dark:text-zinc-500 font-bold">Rp</span>
                      <input
                        type="number"
                        required
                        placeholder="Contoh: 35000"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        className="w-full text-xs p-3 pl-9 bg-slate-50 dark:bg-zinc-950 border border-slate-100 dark:border-zinc-850 rounded-xl focus:outline-none focus:bg-white text-slate-800 dark:text-zinc-100 font-extrabold"
                      />
                    </div>
                  </div>

                  {type === 'sewa' ? (
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider mb-1">Rentang Satuan Sewa</label>
                      <select
                        value={rentPeriod}
                        onChange={(e) => setRentPeriod(e.target.value as 'hari' | 'minggu')}
                        className="w-full text-xs p-3 bg-slate-50 dark:bg-zinc-950 border border-slate-100 dark:border-zinc-850 rounded-xl focus:outline-none focus:bg-white text-slate-800 dark:text-zinc-100 font-bold"
                      >
                        <option value="hari">Per Hari</option>
                        <option value="minggu">Per Minggu</option>
                      </select>
                    </div>
                  ) : editingProduct ? (
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider mb-1">Status Ketersediaan</label>
                      <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value as Product['status'])}
                        className="w-full text-xs p-3 bg-slate-50 dark:bg-zinc-950 border border-slate-100 dark:border-zinc-850 rounded-xl focus:outline-none focus:bg-white text-slate-800 dark:text-zinc-100 font-bold"
                      >
                        <option value="tersedia">Tersedia</option>
                        <option value="habis">Habis / Kosong</option>
                        <option value="terjual">Sudah Terjual</option>
                      </select>
                    </div>
                  ) : (
                    <div />
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider mb-1">Lokasi COD Kampus JTIK (Wajib)</label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Gedung JTIK Lt. 2 / Parangtambung"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full text-xs p-3 bg-slate-50 dark:bg-zinc-950 border border-slate-100 dark:border-zinc-850 rounded-xl focus:outline-none focus:bg-white text-slate-800 dark:text-zinc-100 font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider mb-1">Tags (Pisahkan dengan Koma)</label>
                    <input
                      type="text"
                      placeholder="Contoh: buku, kalkulus, praktikum, mipa"
                      value={tagsInput}
                      onChange={(e) => setTagsInput(e.target.value)}
                      className="w-full text-xs p-3 bg-slate-50 dark:bg-zinc-950 border border-slate-100 dark:border-zinc-850 rounded-xl focus:outline-none focus:bg-white text-slate-800 dark:text-zinc-100 font-semibold"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider mb-1">Foto Produk / Banner Jasa</label>
                  <div className="flex flex-col sm:flex-row gap-4 items-center">
                    {image && (
                      <img
                        src={image}
                        alt="Preview Produk"
                        className="w-16 h-16 rounded-xl object-cover border border-slate-100 dark:border-zinc-850 shrink-0 shadow-xs"
                      />
                    )}
                    <div className="w-full space-y-2 min-w-0">
                      <div className="relative">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          disabled={uploading}
                          id="product-upload"
                          className="hidden"
                        />
                        <label
                          htmlFor="product-upload"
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
                          placeholder="Kosongkan jika ingin memakai ilustrasi default..."
                          value={image}
                          onChange={(e) => setImage(e.target.value)}
                          className="w-full text-[10px] p-2 bg-slate-50 dark:bg-zinc-950 border border-slate-100 dark:border-zinc-850 rounded-lg focus:outline-none focus:bg-white text-slate-800 dark:text-zinc-100 font-mono truncate"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider mb-1">Deskripsi Detail (Wajib)</label>
                  <textarea
                    required
                    placeholder="Jelaskan spesifikasi, kondisi, atau rincian layanan jasa yang kamu tawarkan selengkap-lengkapnya..."
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full text-xs p-4 bg-slate-50 dark:bg-zinc-950 border border-slate-100 dark:border-zinc-850 rounded-xl focus:outline-none focus:bg-white text-slate-800 dark:text-zinc-100 font-medium leading-relaxed"
                  />
                </div>

                <div className="flex space-x-3 pt-2">
                  <button
                    type="submit"
                    className="flex-1 text-xs font-bold bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-xl transition-all shadow-md shadow-orange-500/10 cursor-pointer"
                  >
                    {editingProduct ? 'Simpan Perubahan' : 'Posting Ke Lapak Sekarang'}
                  </button>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-6 text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 py-3 rounded-xl transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              </form>
            )}

            {/* MY ACTIVE ITEMS GRID LIST */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Lapak Anda Saat Ini</h4>
              
              {sellerProducts.length === 0 ? (
                <div className="text-center py-16 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-3xl">
                  <Package className="w-12 h-12 text-slate-300 mx-auto mb-2 opacity-30" />
                  <p className="text-xs font-semibold text-slate-500 dark:text-zinc-400">Belum ada barang atau jasa yang diposting.</p>
                  <p className="text-[10px] text-slate-400 dark:text-zinc-500 mt-0.5">Mulai tawarkan barang bekas kuliahmu atau keahlian jasamu!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {sellerProducts.map(prod => (
                    <div 
                      key={prod.id}
                      className="bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 p-4 rounded-3xl flex space-x-4 items-center justify-between"
                    >
                      <div className="flex items-center space-x-3 min-w-0 flex-1">
                        <img src={prod.image} alt={prod.title} className="w-14 h-14 rounded-2xl object-cover border border-slate-100 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <h5 className="text-xs font-extrabold text-slate-800 dark:text-zinc-200 truncate">{prod.title}</h5>
                          <span className="text-[9px] font-bold text-orange-500 bg-orange-50 dark:bg-orange-950/20 px-2 py-0.5 rounded mt-1.5 inline-block uppercase tracking-wide">
                            {prod.type}
                          </span>
                          <span className="text-xs font-black text-slate-900 dark:text-white block mt-1">
                            {formatPrice(prod.price)}
                          </span>
                        </div>
                      </div>

                      <div className="flex space-x-2 shrink-0">
                        <button
                          onClick={() => startEditProduct(prod)}
                          className="p-2 bg-slate-50 hover:bg-slate-100 dark:bg-zinc-800 dark:hover:bg-zinc-800 border border-slate-100 dark:border-zinc-850 text-slate-500 hover:text-orange-500 rounded-xl transition-colors cursor-pointer"
                          title="Edit postingan"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => deleteProduct(prod.id)}
                          className="p-2 bg-slate-50 hover:bg-red-500/10 dark:bg-zinc-800 dark:hover:bg-red-500/10 border border-slate-100 dark:border-zinc-850 text-slate-400 hover:text-red-500 rounded-xl transition-colors cursor-pointer"
                          title="Hapus postingan"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          /* INCOMING REQUESTS / INBOX ORDERS */
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">Permintaan Pesanan / Booking Masuk</h4>
            
            {sellerTx.length === 0 ? (
              <div className="text-center py-16 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-3xl">
                <DollarSign className="w-12 h-12 text-slate-300 mx-auto mb-2 opacity-30" />
                <p className="text-xs font-semibold text-slate-500 dark:text-zinc-400">Belum ada pesanan masuk.</p>
                <p className="text-[10px] text-slate-400 dark:text-zinc-500 mt-0.5">Saat mahasiswa lain membeli produk atau menyewa alatmu, request-nya akan muncul di sini.</p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {sellerTx.map(tx => {
                  const hasRentInfo = tx.rentStartDate && tx.rentEndDate;
                  
                  return (
                    <div 
                      key={tx.id}
                      className="bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-3xl p-5 shadow-xs space-y-4"
                    >
                      <div className="flex justify-between items-center pb-3 border-b border-slate-50 dark:border-zinc-850/50 flex-wrap gap-2">
                        <div className="flex items-center space-x-2">
                          <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-bold uppercase">TRXID: {tx.id}</span>
                          <span className="text-slate-300">&bull;</span>
                          <span className="text-[10px] text-slate-500 dark:text-zinc-400 font-bold uppercase">Pembeli: {tx.buyerName}</span>
                        </div>

                        {/* Status Label */}
                        <div>
                          {tx.status === 'pending' && (
                            <span className="px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-500 text-[10px] font-bold uppercase tracking-wide">
                              MENUNGGU PERSETUJUAN
                            </span>
                          )}
                          {tx.status === 'diproses' && (
                            <span className="px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-500 text-[10px] font-bold uppercase tracking-wide">
                              SEDANG DIPROSES / COD
                            </span>
                          )}
                          {tx.status === 'selesai' && (
                            <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-500 text-[10px] font-bold uppercase tracking-wide">
                              SUKSES (SELESAI)
                            </span>
                          )}
                          {tx.status === 'dibatal' && (
                            <span className="px-2.5 py-1 rounded-full bg-red-500/10 text-red-600 dark:text-red-500 text-[10px] font-bold uppercase tracking-wide">
                              BATAL
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex space-x-4">
                        <img src={tx.productImage} alt={tx.productTitle} className="w-14 h-14 rounded-2xl object-cover border border-slate-100 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <h5 className="text-xs font-bold text-slate-800 dark:text-zinc-200 truncate">{tx.productTitle}</h5>
                          <span className="text-[9px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wide block">
                            Tipe: {tx.productType}
                          </span>
                          
                          {hasRentInfo && (
                            <p className="text-[10px] text-orange-500 dark:text-orange-400 font-bold mt-1.5">
                              Periode Sewa: {tx.rentStartDate} s.d {tx.rentEndDate}
                            </p>
                          )}

                          {tx.notes && (
                            <p className="text-[10px] text-slate-500 dark:text-zinc-400 font-semibold italic mt-1 leading-relaxed">
                              Catatan COD pembeli: "{tx.notes}"
                            </p>
                          )}
                        </div>

                        <div className="text-right shrink-0">
                          <span className="text-[9px] text-slate-400 dark:text-zinc-500 font-semibold block">Total Pendapatan</span>
                          <span className="text-sm font-extrabold text-slate-900 dark:text-white">{formatPrice(tx.total)}</span>
                        </div>
                      </div>

                      {/* Transaction Workflow Action buttons (Only for seller view) */}
                      {tx.status === 'pending' && (
                        <div className="flex space-x-2 pt-2 border-t border-slate-50 dark:border-zinc-850/50">
                          <button
                            onClick={() => updateTransactionStatus(tx.id, 'diproses')}
                            className="flex-1 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold py-2 rounded-xl transition-all cursor-pointer text-center"
                          >
                            Terima Pesanan (Mulai COD)
                          </button>
                          <button
                            onClick={() => updateTransactionStatus(tx.id, 'dibatal')}
                            className="bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-800 text-slate-500 dark:text-zinc-400 text-xs font-bold py-2 px-4 rounded-xl transition-colors cursor-pointer text-center"
                          >
                            Tolak
                          </button>
                        </div>
                      )}

                      {tx.status === 'diproses' && (
                        <div className="flex space-x-2 pt-2 border-t border-slate-50 dark:border-zinc-850/50">
                          <button
                            onClick={() => updateTransactionStatus(tx.id, 'selesai')}
                            className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold py-2 rounded-xl transition-all cursor-pointer text-center"
                          >
                            Konfirmasi Transaksi COD Selesai (Terima Dana)
                          </button>
                          <button
                            onClick={() => updateTransactionStatus(tx.id, 'dibatal')}
                            className="bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-800 text-slate-500 dark:text-zinc-400 text-xs font-bold py-2 px-4 rounded-xl transition-colors cursor-pointer text-center"
                          >
                            Batalkan
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider font-mono">Ulasan &amp; Feedback Pembeli</h4>
            
            {sellerReviews.length === 0 ? (
              <div className="text-center py-16 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-3xl">
                <Star className="w-12 h-12 text-slate-300 mx-auto mb-2 opacity-30 animate-pulse" />
                <p className="text-xs font-bold text-slate-500 dark:text-zinc-400">Belum ada ulasan yang masuk.</p>
                <p className="text-[10px] text-slate-400 dark:text-zinc-500 mt-0.5 font-medium">Ulasan dari pembeli setelah transaksi selesai akan muncul di sini.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Aggregate Summary Header for Seller */}
                <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-zinc-900/40 dark:to-zinc-900/20 border border-slate-100 dark:border-zinc-800 rounded-3xl p-5 flex flex-col sm:flex-row items-center sm:justify-between gap-4">
                  <div className="flex items-center space-x-4">
                    <div className="bg-white dark:bg-zinc-800 p-4 rounded-2xl shadow-xs text-center border border-slate-100 dark:border-zinc-700 shrink-0">
                      <span className="text-3xl font-black text-slate-800 dark:text-white block">{currentUser.rating}</span>
                      <div className="flex items-center justify-center space-x-0.5 text-amber-500 mt-1">
                        {Array.from({ length: 5 }, (_, i) => (
                          <Star key={i} className={`w-3 h-3 ${i < Math.round(currentUser.rating) ? 'fill-current' : 'text-slate-200 dark:text-zinc-700'}`} />
                        ))}
                      </div>
                      <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-bold block mt-1 uppercase">{sellerReviews.length} Ulasan</span>
                    </div>
                    <div>
                      <h4 className="text-sm font-extrabold text-slate-800 dark:text-zinc-200">Reputasi Lapak Anda</h4>
                      <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5 leading-relaxed font-medium">
                        Ulasan ini diberikan secara langsung oleh mahasiswa JTIK setelah melakukan transaksi COD dengan Anda. Tetap jaga kualitas, respon, dan kejujuran deskripsi Anda!
                      </p>
                    </div>
                  </div>
                </div>

                {/* Individual Review List */}
                <div className="space-y-4">
                  {sellerReviews.map(rev => {
                    const prod = products.find(p => p.id === rev.productId);
                    return (
                      <div key={rev.id} className="bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-3xl p-5 shadow-xs space-y-4">
                        <div className="flex justify-between items-start flex-wrap gap-2 pb-3 border-b border-slate-50 dark:border-zinc-850/50">
                          {/* Reviewer and Date */}
                          <div className="flex items-center space-x-3">
                            <img src={rev.reviewerAvatar} alt={rev.reviewerName} className="w-10 h-10 rounded-full object-cover border border-slate-100 shrink-0" />
                            <div>
                              <div className="flex items-center space-x-1.5">
                                <h5 className="text-xs font-bold text-slate-800 dark:text-zinc-200">{rev.reviewerName}</h5>
                                <span className="text-[9px] text-slate-400 dark:text-zinc-500 font-bold">
                                  &bull; {new Date(rev.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                                </span>
                              </div>
                              <p className="text-[10px] text-slate-400 dark:text-zinc-500 font-semibold">
                                Produk: {prod ? prod.title : 'Produk tidak ditemukan'}
                              </p>
                            </div>
                          </div>

                          {/* Ratings breakdown */}
                          <div className="flex flex-col items-end gap-1 shrink-0">
                            <div className="flex items-center space-x-1 text-amber-500">
                              {Array.from({ length: 5 }, (_, i) => (
                                <Star key={i} className={`w-3.5 h-3.5 ${i < rev.ratingOverall ? 'fill-current' : 'text-slate-100 dark:text-zinc-700'}`} />
                              ))}
                              <span className="text-xs font-black text-slate-800 dark:text-zinc-200 ml-1">{rev.ratingOverall}</span>
                            </div>
                            <div className="flex gap-2 text-[9px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider font-mono">
                              <span>Kualitas: {rev.ratingQuality}/5</span>
                              <span>Respon: {rev.ratingResponse}/5</span>
                              <span>Kejujuran: {rev.ratingHonesty}/5</span>
                            </div>
                          </div>
                        </div>

                        {/* Review text */}
                        <div className="bg-slate-50/50 dark:bg-zinc-950/40 p-3.5 rounded-2xl border border-slate-100/50 dark:border-zinc-850/50">
                          <p className="text-xs text-slate-600 dark:text-zinc-300 font-medium leading-relaxed italic">
                            "{rev.text}"
                          </p>
                        </div>

                        {/* Seller Reply Section */}
                        {rev.replyText ? (
                          <div className="pl-4 border-l-2 border-orange-500/30 ml-2 space-y-1 bg-orange-50/10 dark:bg-orange-950/5 p-3 rounded-2xl">
                            <div className="flex justify-between items-center">
                              <span className="text-[10px] font-bold text-orange-500 uppercase tracking-wider">Tanggapan Anda (Penjual)</span>
                              {rev.replyCreatedAt && (
                                <span className="text-[9px] text-slate-400 dark:text-zinc-500 font-bold">
                                  {new Date(rev.replyCreatedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-600 dark:text-zinc-300 font-medium leading-relaxed italic">
                              "{rev.replyText}"
                            </p>
                          </div>
                        ) : (
                          <ReplyForm reviewId={rev.id} onReply={replyToReview} />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

    </div>
  );
};
