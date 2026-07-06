/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { MarketProvider, useMarket } from './context/MarketContext';
import { SplashScreen } from './components/SplashScreen';
import { Navbar } from './components/Navbar';
import { BottomNav } from './components/BottomNav';
import { HomePage } from './pages/HomePage';
import { LandingPage } from './pages/LandingPage';
import { SellerDashboard } from './components/SellerDashboard';
import { AdminPanel } from './components/AdminPanel';
import { ProfileView } from './components/ProfileView';
import { FAQGuide } from './components/FAQGuide';
import { ChatBox } from './components/ChatBox';
import { Notification } from './components/Notification';
import { X } from 'lucide-react';
import { MAJORS_JTIK } from './data';

function AppContent() {
  const { darkMode, currentUser, activeChatId, setActiveChatId, users, loginUser, registerUser } = useMarket();
  const [showSplash, setShowSplash] = useState(true);
  const [currentView, setCurrentView] = useState<'landing' | 'home' | 'seller' | 'admin' | 'profile' | 'faq'>('landing');
  const [searchQuery, setSearchQuery] = useState('');
  const [isChatOpen, setIsChatOpen] = useState(false);

  // Registration and Login Modal states (delegated from Navbar)
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showRegModal, setShowRegModal] = useState(false);
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regNim, setRegNim] = useState('');
  const [regMajor, setRegMajor] = useState(MAJORS_JTIK[0]);
  const [regBatch, setRegBatch] = useState('2024');
  const [regPassword, setRegPassword] = useState('');

  const handleLoginSubmit = (email: string) => {
    const success = loginUser(email);
    if (success) {
      setShowLoginModal(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await registerUser(regName, regEmail, regNim, regMajor, regBatch, regPassword);
    if (success) {
      setShowRegModal(false);
      // Reset registration form
      setRegName('');
      setRegEmail('');
      setRegNim('');
      setRegPassword('');
    }
  };

  // Auto-terminate splash screen after 2.4 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2400);
    return () => clearTimeout(timer);
  }, []);

  // Listen to external triggers for chat openings
  useEffect(() => {
    if (activeChatId) {
      setIsChatOpen(true);
    }
  }, [activeChatId]);

  const handleCloseChat = () => {
    setIsChatOpen(false);
    setActiveChatId(null);
  };

  const handleNavigate = (view: 'landing' | 'home' | 'seller' | 'admin' | 'profile' | 'faq') => {
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setCurrentView(view);
  };

  if (showSplash) {
    return <SplashScreen onComplete={() => setShowSplash(false)} />;
  }

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 bg-slate-50/40 dark:bg-zinc-950 pb-20 md:pb-6 ${darkMode ? 'dark text-zinc-100' : 'text-slate-800'}`}>
      
      {/* 1. Global Notification Toast Center */}
      <Notification />

      {/* 2. Floating Chat Drawer */}
      {isChatOpen && (
        <ChatBox 
          onClose={handleCloseChat} 
          initialChatId={activeChatId} 
        />
      )}

      {/* 3. Sticky Header Bar */}
      <Navbar 
        onNavigate={handleNavigate}
        currentView={currentView}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onOpenChat={() => setIsChatOpen(true)}
        onOpenLogin={() => setShowLoginModal(true)}
        onOpenRegister={() => setShowRegModal(true)}
      />

      {/* 4. Core Active Workspaces */}
      <main className="max-w-7xl mx-auto px-4 py-6 md:py-8">
        {currentView === 'landing' && (
          <LandingPage onEnterApp={() => handleNavigate('home')} />
        )}

        {currentView === 'home' && (
          <HomePage 
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
          />
        )}

        {currentView === 'seller' && (
          currentUser ? (
            <SellerDashboard />
          ) : (
            <div className="text-center py-24 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-850 rounded-3xl max-w-lg mx-auto space-y-4">
              <h3 className="font-heading font-black text-sm text-slate-800 dark:text-zinc-200 uppercase tracking-wider">Silakan Masuk Akun</h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400 max-w-xs mx-auto">
                Anda wajib masuk menggunakan NIM & email akademis JTIK terdaftar untuk dapat menawarkan barang bekas atau mempublikasikan jasa.
              </p>
              <p className="text-[10px] text-orange-500 font-bold">
                *Gunakan tombol Masuk/Daftar di bagian kanan atas navbar.
              </p>
            </div>
          )
        )}

        {currentView === 'admin' && (
          currentUser?.role === 'admin' ? (
            <AdminPanel />
          ) : (
            <div className="text-center py-24 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-850 rounded-3xl max-w-lg mx-auto space-y-3">
              <h3 className="font-heading font-black text-sm text-red-500 uppercase tracking-wider">Akses Terbatas Administrator</h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400 max-w-xs mx-auto leading-relaxed">
                Halaman ini dilindungi oleh kredensial tim moderator JTIK. Gunakan fitur Sandbox di menu Saya/Profil untuk beralih ke peran 'admin'.
              </p>
            </div>
          )
        )}

        {currentView === 'profile' && (
          <ProfileView />
        )}

        {currentView === 'faq' && (
          <FAQGuide />
        )}
      </main>

      {/* 5. Mobile Bottom Tab-Bar Navigation */}
      <BottomNav 
        onNavigate={handleNavigate}
        currentView={currentView}
      />

      {/* LOGIN OVERLAY MODAL */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 dark:bg-black/80 backdrop-blur-xs" onClick={() => setShowLoginModal(false)} />
          <div className="bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 p-6 rounded-3xl w-full max-w-sm relative z-10 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-50 dark:border-zinc-800">
              <h4 className="font-heading font-extrabold text-sm text-slate-800 dark:text-zinc-100 uppercase tracking-wider">Simulasi Login Mahasiswa</h4>
              <button onClick={() => setShowLoginModal(false)} className="p-1 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-full text-slate-400 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-zinc-400 font-medium leading-relaxed">
              Pilih salah satu profil mahasiswa aktif JTIK di bawah untuk login secara instan:
            </p>

            <div className="space-y-2">
              {users.map(u => (
                <button
                  key={u.id}
                  onClick={() => handleLoginSubmit(u.email)}
                  className="w-full flex items-center space-x-3 p-2.5 bg-slate-50 dark:bg-zinc-950/60 hover:bg-orange-500/10 dark:hover:bg-orange-950/20 hover:border-orange-500/30 border border-slate-100 dark:border-zinc-850 rounded-xl text-left transition-all cursor-pointer"
                >
                  <img src={u.avatar} alt={u.name} className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0" />
                  <div className="min-w-0">
                    <h5 className="text-xs font-bold text-slate-800 dark:text-zinc-100 truncate">{u.name}</h5>
                    <p className="text-[9px] text-slate-400 dark:text-zinc-500 uppercase tracking-wider font-bold">NIM. {u.nim} &bull; {u.role}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* REGISTRATION OVERLAY MODAL */}
      {showRegModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 dark:bg-black/80 backdrop-blur-xs" onClick={() => setShowRegModal(false)} />
          <form 
            onSubmit={handleRegisterSubmit}
            className="bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 p-6 rounded-3xl w-full max-w-md relative z-10 shadow-2xl space-y-4"
          >
            <div className="flex justify-between items-center pb-2 border-b border-slate-50 dark:border-zinc-800">
              <h4 className="font-heading font-extrabold text-sm text-slate-800 dark:text-zinc-100 uppercase tracking-wider">Registrasi Mahasiswa Baru</h4>
              <button type="button" onClick={() => setShowRegModal(false)} className="p-1 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-full text-slate-400 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>

            <div className="space-y-3.5 text-xs text-slate-700 dark:text-zinc-300">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Muhammad Fajrin"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full text-xs p-3 bg-slate-50 dark:bg-zinc-950 border border-slate-100 dark:border-zinc-850 rounded-xl focus:outline-none focus:bg-white text-slate-800 dark:text-zinc-100 font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Email Mahasiswa</label>
                  <input
                    type="email"
                    required
                    placeholder="fajrin@mhs.jtik.ac.id"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="w-full text-xs p-3 bg-slate-50 dark:bg-zinc-950 border border-slate-100 dark:border-zinc-850 rounded-xl focus:outline-none focus:bg-white text-slate-800 dark:text-zinc-100 font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">NIM JTIK (12 Digit)</label>
                  <input
                    type="text"
                    required
                    maxLength={12}
                    placeholder="220209501041"
                    value={regNim}
                    onChange={(e) => setRegNim(e.target.value)}
                    className="w-full text-xs p-3 bg-slate-50 dark:bg-zinc-950 border border-slate-100 dark:border-zinc-850 rounded-xl focus:outline-none focus:bg-white text-slate-800 dark:text-zinc-100 font-semibold font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Program Studi</label>
                  <select
                    value={regMajor}
                    onChange={(e) => setRegMajor(e.target.value)}
                    className="w-full text-xs p-3 bg-slate-50 dark:bg-zinc-950 border border-slate-100 dark:border-zinc-850 rounded-xl focus:outline-none focus:bg-white text-slate-800 dark:text-zinc-100 font-bold"
                  >
                    {MAJORS_JTIK.map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Tahun Angkatan</label>
                  <select
                    value={regBatch}
                    onChange={(e) => setRegBatch(e.target.value)}
                    className="w-full text-xs p-3 bg-slate-50 dark:bg-zinc-950 border border-slate-100 dark:border-zinc-850 rounded-xl focus:outline-none focus:bg-white text-slate-800 dark:text-zinc-100 font-bold"
                  >
                    {['2025', '2024', '2023', '2022', '2021'].map(yr => (
                      <option key={yr} value={yr}>{yr}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Password (Min. 6 karakter)</label>
                <input
                  type="password"
                  required
                  placeholder="Masukkan password akun baru"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  className="w-full text-xs p-3 bg-slate-50 dark:bg-zinc-950 border border-slate-100 dark:border-zinc-850 rounded-xl focus:outline-none focus:bg-white text-slate-800 dark:text-zinc-100 font-semibold"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="w-full bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold py-3 rounded-xl shadow-md shadow-orange-500/10 cursor-pointer transition-colors"
              >
                Daftar Akun Baru
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}

export default function App() {
  return (
    <MarketProvider>
      <AppContent />
    </MarketProvider>
  );
}
