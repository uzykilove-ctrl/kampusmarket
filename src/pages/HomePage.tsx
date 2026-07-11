/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useMarket } from '../context/MarketContext';
import { Product, ProductType } from '../types';
import { ProductCard } from '../components/ProductCard';
import { ProductDetailModal } from '../components/ProductDetailModal';
import { 
  BookOpen, Hammer, Palette, Sparkles, Filter, 
  ArrowUpDown, ShieldAlert, HeartHandshake, MapPin, School 
} from 'lucide-react';

interface HomePageProps {
  searchQuery: string;
  setSearchQuery: (val: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ searchQuery, setSearchQuery }) => {
  const { products, getOrCreateChat, setActiveChatId } = useMarket();

  // Active filters and views
  const [selectedType, setSelectedType] = useState<ProductType | 'semua'>('semua');
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [sortBy, setSortBy] = useState<'terbaru' | 'harga-rendah' | 'harga-tinggi' | 'rating'>('terbaru');
  
  // Selected product to view in detail modal
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Group categories dynamically
  const categoriesForCurrentType = useMemo(() => {
    if (selectedType === 'semua') return ['Semua'];
    
    // Hardcoded unique categories to make it clean
    if (selectedType === 'barang') {
      return ['Semua', 'Buku Kuliah', 'Alat Tulis', 'Elektro & IoT', 'Kebutuhan Kamar Kost'];
    } else if (selectedType === 'sewa') {
      return ['Semua', 'Perlengkapan Mekanik', 'Alat Ukur JTIK', 'Elektronika Lap'];
    } else {
      return ['Semua', 'Desain Grafis', 'Penulisan & Editing', 'Web Dev & Coding', 'Servis Komputer & Instalasi'];
    }
  }, [selectedType]);

  // Handle resetting categories if selectedType change
  const handleTypeChange = (type: ProductType | 'semua') => {
    setSelectedType(type);
    setSelectedCategory('Semua');
  };

  // Filtered and Sorted products
  const filteredProducts = useMemo(() => {
    let list = [...products];

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(p => 
        p.title.toLowerCase().includes(q) || 
        p.description.toLowerCase().includes(q) ||
        p.tags.some(t => t.toLowerCase().includes(q)) ||
        p.category.toLowerCase().includes(q)
      );
    }

    // Type filter
    if (selectedType !== 'semua') {
      list = list.filter(p => p.type === selectedType);
    }

    // Category filter
    if (selectedCategory !== 'Semua') {
      list = list.filter(p => p.category === selectedCategory);
    }

    // Sort order
    if (sortBy === 'terbaru') {
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (sortBy === 'harga-rendah') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'harga-tinggi') {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      list.sort((a, b) => b.rating - a.rating);
    }

    return list;
  }, [products, searchQuery, selectedType, selectedCategory, sortBy]);

  return (
    <div className="space-y-12">
      
      {/* 1. HERO SECTION WITH FLAT ILLUSTRATIVE CARDS */}
      <div className="bg-orange-500 rounded-[32px] p-8 md:p-12 flex flex-col md:flex-row items-center justify-between relative overflow-hidden h-auto md:h-72 text-left shadow-lg shadow-orange-500/10">
        <div className="relative z-10 max-w-xl space-y-4">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 bg-white/20 text-white text-[10px] font-extrabold uppercase tracking-widest rounded-full border border-white/10 backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5" />
            <span>KOPERASI MAHASISWA JTIK DIGITAL</span>
          </div>
          
          <h1 className="font-heading font-black text-2xl md:text-4xl text-white tracking-tight leading-tight">
            Tempat Mahasiswa Jual, Beli, dan Berkarya
          </h1>
          
          <p className="text-xs md:text-sm text-orange-50 font-medium leading-relaxed max-w-lg">
            Ekosistem digital terpusat khusus mahasiswa JTIK. Jual buku bekas, sewa peralatan proyek, atau tawarkan keahlian hebatmu dengan aman dan tepercaya!
          </p>

          <div className="pt-2 flex flex-wrap gap-3">
            <button 
              onClick={() => handleTypeChange('barang')}
              className="bg-white text-orange-600 px-5 py-2.5 rounded-full font-bold shadow-lg hover:bg-orange-50 transition-colors text-xs cursor-pointer"
            >
              Mulai Belanja
            </button>
            <button 
              onClick={() => handleTypeChange('jasa')}
              className="bg-orange-600/30 text-white border border-white/20 backdrop-blur-md px-5 py-2.5 rounded-full font-bold hover:bg-orange-600/50 transition-colors text-xs cursor-pointer"
            >
              Eksplorasi Jasa
            </button>
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="absolute right-12 top-1/2 -translate-y-1/2 hidden lg:flex items-center gap-4 select-none pointer-events-none">
          <div className="w-40 h-40 bg-white/10 rounded-full blur-3xl" />
          <div className="grid grid-cols-2 gap-4">
            <div className="w-24 h-24 bg-white/15 rounded-2xl rotate-12 flex items-center justify-center text-white border border-white/10 backdrop-blur-sm shadow-md animate-float">
               <BookOpen className="w-10 h-10" />
            </div>
            <div className="w-24 h-24 bg-white/15 rounded-2xl -rotate-12 flex items-center justify-center text-white mt-8 border border-white/10 backdrop-blur-sm shadow-md">
               <Palette className="w-10 h-10" />
            </div>
          </div>
        </div>
      </div>

      {/* 2. THE THREE MAIN SERVICES MODULES */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Marketplace Barang */}
        <div 
          onClick={() => handleTypeChange('barang')}
          className={`bg-white dark:bg-zinc-900 p-6 rounded-3xl shadow-sm border flex items-center gap-5 cursor-pointer group transition-all duration-300 ${
            selectedType === 'barang' 
              ? 'border-orange-500 ring-4 ring-orange-500/5 dark:ring-orange-500/10' 
              : 'border-slate-100 dark:border-zinc-800 hover:border-orange-200'
          }`}
        >
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${
            selectedType === 'barang'
              ? 'bg-orange-500 text-white'
              : 'bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 group-hover:bg-blue-600 group-hover:text-white'
          }`}>
            <BookOpen className="w-7 h-7" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-heading font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">Lapak Barang</h3>
            <p className="text-[11px] text-slate-500 dark:text-zinc-400 font-semibold leading-tight mt-0.5 truncate">
              Buku, Modul & Komponen IoT
            </p>
          </div>
        </div>

        {/* Marketplace Sewa */}
        <div 
          onClick={() => handleTypeChange('sewa')}
          className={`bg-white dark:bg-zinc-900 p-6 rounded-3xl shadow-sm border flex items-center gap-5 cursor-pointer group transition-all duration-300 ${
            selectedType === 'sewa' 
              ? 'border-orange-500 ring-4 ring-orange-500/5 dark:ring-orange-500/10' 
              : 'border-slate-100 dark:border-zinc-800 hover:border-orange-200'
          }`}
        >
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${
            selectedType === 'sewa'
              ? 'bg-orange-500 text-white'
              : 'bg-purple-50 dark:bg-purple-950/30 text-purple-600 dark:text-purple-400 group-hover:bg-purple-600 group-hover:text-white'
          }`}>
            <Hammer className="w-7 h-7" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-heading font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">Sewa Alat Proyek</h3>
            <p className="text-[11px] text-slate-500 dark:text-zinc-400 font-semibold leading-tight mt-0.5 truncate">
              Alat Ukur JTIK & Perlengkapan Lab
            </p>
          </div>
        </div>

        {/* Marketplace Jasa */}
        <div 
          onClick={() => handleTypeChange('jasa')}
          className={`bg-white dark:bg-zinc-900 p-6 rounded-3xl shadow-sm border flex items-center gap-5 cursor-pointer group transition-all duration-300 ${
            selectedType === 'jasa' 
              ? 'border-orange-500 ring-4 ring-orange-500/5 dark:ring-orange-500/10' 
              : 'border-slate-100 dark:border-zinc-800 hover:border-orange-200'
          }`}
        >
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${
            selectedType === 'jasa'
              ? 'bg-orange-500 text-white'
              : 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 group-hover:bg-emerald-600 group-hover:text-white'
          }`}>
            <Palette className="w-7 h-7" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-heading font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">Jasa Mahasiswa</h3>
            <p className="text-[11px] text-slate-500 dark:text-zinc-400 font-semibold leading-tight mt-0.5 truncate">
              Desain, Web Dev & Edukasi
            </p>
          </div>
        </div>
      </div>

      {/* 3. DYNAMIC SEARCH & FILTER PANEL */}
      <div className="space-y-6 pt-2">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100 dark:border-zinc-800">
          <div>
            <h2 className="font-heading font-extrabold text-lg text-slate-900 dark:text-white">Jelajahi Etalase Kampus</h2>
            <p className="text-[11px] text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider mt-0.5">
              Menampilkan {filteredProducts.length} penawaran aktif mahasiswa
            </p>
          </div>

          {/* Sort selection dropdown */}
          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <span className="text-slate-400 dark:text-zinc-500 shrink-0">
              <ArrowUpDown className="w-4 h-4" />
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-xl p-2.5 text-xs font-bold text-slate-700 dark:text-zinc-300 focus:outline-none focus:border-orange-500 cursor-pointer w-full sm:w-auto"
            >
              <option value="terbaru">Terbaru Diposting</option>
              <option value="harga-rendah">Harga Terendah</option>
              <option value="harga-tinggi">Harga Tertinggi</option>
              <option value="rating">Rating Penjual Terbaik</option>
            </select>
          </div>
        </div>

        {/* Categories Carousel */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-thin">
          <span className="text-slate-400 dark:text-zinc-500 shrink-0 pr-1 text-[10px] font-bold uppercase tracking-wider">Kategori:</span>
          {categoriesForCurrentType.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-full text-xs font-bold shrink-0 transition-all border cursor-pointer ${
                  isSelected 
                    ? 'bg-orange-500 text-white border-orange-500 shadow-md shadow-orange-500/10' 
                    : 'bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 border-slate-100 dark:border-zinc-800 hover:border-orange-200'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* 4. MAIN ITEMS DISPLAY GRID */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-3xl">
            <Filter className="w-12 h-12 text-slate-300 mx-auto mb-2 opacity-30 animate-pulse" />
            <p className="text-xs font-semibold text-slate-500 dark:text-zinc-400">Tidak ada produk atau jasa yang cocok.</p>
            <p className="text-[10px] text-slate-400 dark:text-zinc-500 mt-1">Coba sesuaikan kata kunci pencarian atau ganti kategori penyaringan.</p>
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="mt-4 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl transition-all shadow-sm cursor-pointer"
              >
                Bersihkan Pencarian
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map((prod) => (
              <ProductCard
                key={prod.id}
                product={prod}
                onClick={() => setSelectedProduct(prod)}
              />
            ))}
          </div>
        )}
      </div>

      {/* 5. CAMPUS COD MEET-UP SAFETY TIPS BANNER */}
      <div className="bg-amber-50 dark:bg-amber-950/10 border border-amber-200/50 dark:border-amber-950/30 p-6 rounded-3xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start space-x-4">
            <div className="p-3 bg-amber-500/10 text-amber-600 dark:text-amber-500 rounded-2xl shrink-0">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-heading font-extrabold text-sm text-amber-800 dark:text-amber-500 uppercase tracking-wide">
                Himbauan Keamanan COD Kampus JTIK
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400 font-medium leading-relaxed max-w-xl mt-1">
                Lakukan janjian transaksi (serah terima barang & pengetesan alat) hanya di area kampus yang ramai, seperti
                Pelataran Gedung JTIK, Gazebo Jurusan, Selasar Laboratorium, atau Kantin Kampus demi keamanan bersama.
              </p>
            </div>
          </div>

          <span className="text-[10px] font-extrabold bg-amber-500/10 text-amber-600 dark:text-amber-500 px-3.5 py-1.5 rounded-xl uppercase tracking-wider block shrink-0 text-center w-full md:w-auto">
            UTAMAKAN COD & CEK ALAT
          </span>
        </div>
      </div>

      {/* 6. TESTIMONIALS SECTION */}
      <div className="space-y-6">
        <div className="text-center max-w-lg mx-auto">
          <h2 className="font-heading font-extrabold text-base text-slate-900 dark:text-white uppercase tracking-wider">Testimoni Mahasiswa JTIK</h2>
          <p className="text-xs text-slate-400 dark:text-zinc-500 font-medium mt-1">Simak pengalaman nyata teman-teman kampus yang terbantu oleh platform ini.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-zinc-900 border border-slate-50 dark:border-zinc-800/80 p-5 rounded-3xl space-y-4">
            <p className="text-xs text-slate-600 dark:text-zinc-300 font-medium leading-relaxed italic">
              "Sangat terbantu pas butuh Solder dan Multimeter digital buat kelarin tugas akhir praktikum IoT. Daripada beli mahal cuma dipakai sekali, mending sewa harian dari anak seangkatan di KampusMarket. Hemat banget!"
            </p>
            <div className="flex items-center space-x-3">
              <img 
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100" 
                alt="Andi Pratama" 
                className="w-8 h-8 rounded-full object-cover" 
              />
              <div>
                <h4 className="text-[11px] font-extrabold text-slate-800 dark:text-zinc-200">Andi Pratama</h4>
                <p className="text-[9px] text-slate-400 dark:text-zinc-500 font-bold uppercase">Mhs JTIK &bull; Teknik Komputer</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900 border border-slate-50 dark:border-zinc-800/80 p-5 rounded-3xl space-y-4">
            <p className="text-xs text-slate-600 dark:text-zinc-300 font-medium leading-relaxed italic">
              "Lapak Buku Kalkulus dan Elektro sisa semester 1 saya laku keras di sini. Lumayan uangnya buat nambah saldo KTM dan bayar sewa obeng mekanik untuk proyek tugas semester ini. Recommended platform!"
            </p>
            <div className="flex items-center space-x-3">
              <img 
                src="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=100" 
                alt="Siti Rahma" 
                className="w-8 h-8 rounded-full object-cover" 
              />
              <div>
                <h4 className="text-[11px] font-extrabold text-slate-800 dark:text-zinc-200">Siti Rahma</h4>
                <p className="text-[9px] text-slate-400 dark:text-zinc-500 font-bold uppercase">Mhs JTIK &bull; Pendidikan TIK</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 7. CAMPUS PLATFORM FOOTER */}
      <footer className="pt-8 pb-4 border-t border-slate-100 dark:border-zinc-850/60 text-center text-slate-400 dark:text-zinc-500 font-semibold space-y-3">
        <p className="text-xs">
          KampusMarket &bull; Dikelola oleh Himpunan & Organisasi Mahasiswa JTIK.
        </p>
        <p className="text-[10px] leading-relaxed max-w-xl mx-auto">
          Seluruh konten barang, alat sewa, dan jasa yang dipromosikan di platform ini sepenuhnya merupakan tanggung jawab masing-masing mahasiswa pemilik akun.
          Utamakan kejujuran akademis dan keamanan berkendara saat bertransaksi COD di lingkungan Parangtambung.
        </p>
        <p className="text-[9px] text-orange-500 font-bold uppercase tracking-wider">
          Crafted with care &bull; JTIK Developers Group 2026
        </p>
      </footer>

      {/* PRODUCT DETAIL OVERLAY MODAL */}
      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onOpenChat={(productId) => {
            const chatId = getOrCreateChat(productId);
            setActiveChatId(chatId);
          }}
        />
      )}

    </div>
  );
};
