/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useMarket } from '../context/MarketContext';
import { 
  GraduationCap, Search, Moon, Sun, MessageSquare, HelpCircle, 
  UserCheck, ShieldAlert, ChevronDown, LogIn, UserPlus, KeyRound, Check, X, Bell,
  LineChart
} from 'lucide-react';
import { MAJORS_JTIK } from '../data';

interface NavbarProps {
  onNavigate: (view: 'landing' | 'home' | 'seller' | 'admin' | 'profile' | 'faq') => void;
  currentView: string;
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  onOpenChat: () => void;
  onOpenLogin: () => void;
  onOpenRegister: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ 
  onNavigate, currentView, searchQuery, setSearchQuery, onOpenChat, onOpenLogin, onOpenRegister
}) => {
  const { 
    currentUser, users, logoutUser, darkMode, setDarkMode, chats,
    notifications, markNotificationAsRead, markAllNotificationsAsRead, clearAllNotifications
  } = useMarket();

  // Dialog / Droplist state
  const [showUserDrop, setShowUserDrop] = useState(false);
  const [showNotifDrop, setShowNotifDrop] = useState(false);

  const unreadNotifs = notifications.filter(n => n.userId === currentUser?.id && !n.isRead);

  return (
    <nav className="sticky top-0 z-30 bg-bg-secondary/95 backdrop-blur-md border-b border-border-color-light shadow-xs px-6 py-3.5 md:py-4 transition-colors duration-300">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        
        {/* Brand Logo */}
        <div 
          onClick={() => {
            setSearchQuery('');
            onNavigate('landing');
          }}
          className="flex items-center space-x-2 shrink-0 cursor-pointer select-none group"
        >
          <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center text-white shadow-md shadow-orange-500/10 group-hover:scale-105 transition-transform duration-300">
            <GraduationCap className="w-6 h-6" />
          </div>
          <span className="font-heading font-black text-xl text-text-primary tracking-tight">
            Kampus<span className="text-orange-500">Market</span>
          </span>
        </div>

        {/* Desktop Navigation Tabs */}
        <div className="hidden lg:flex items-center space-x-1 shrink-0">
          <button
            onClick={() => onNavigate('landing')}
            className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              currentView === 'landing'
                ? 'bg-orange-500/10 text-orange-500'
                : 'text-text-secondary hover:bg-bg-tertiary'
            }`}
          >
            Dashboard & Onboarding
          </button>
          <button
            onClick={() => onNavigate('home')}
            className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              currentView === 'home'
                ? 'bg-orange-500/10 text-orange-500'
                : 'text-text-secondary hover:bg-bg-tertiary'
            }`}
          >
            Etalase Kampus
          </button>
        </div>

        {/* Global Instant Search Bar */}
        <div className="hidden md:flex items-center flex-1 max-w-md relative">
          <span className="absolute left-3.5 text-text-muted">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Cari buku, sewa obeng, multimeter, jasa figma..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (currentView !== 'home') onNavigate('home');
            }}
            className="w-full bg-bg-tertiary py-2 pl-10 pr-4 text-sm border-none rounded-full focus:ring-2 focus:ring-orange-500/20 text-text-primary transition-all outline-none"
          />
        </div>

        {/* Action Controls & Utilities */}
        <div className="flex items-center space-x-2 md:space-x-3">
          
          {/* Landing/Stats Link */}
          <button
            onClick={() => onNavigate('landing')}
            className={`p-2.5 rounded-xl border border-transparent transition-all cursor-pointer ${
              currentView === 'landing' 
                ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' 
                : 'hover:bg-bg-tertiary text-text-secondary'
            }`}
            title="Statistik & Onboarding"
          >
            <LineChart className="w-4.5 h-4.5" />
          </button>

          {/* FAQ Link */}
          <button
            onClick={() => onNavigate('faq')}
            className={`p-2.5 rounded-xl border border-transparent transition-all cursor-pointer ${
              currentView === 'faq' 
                ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' 
                : 'hover:bg-bg-tertiary text-text-secondary'
            }`}
            title="Panduan & FAQ"
          >
            <HelpCircle className="w-4.5 h-4.5" />
          </button>

          {/* Toggle Theme */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2.5 rounded-xl hover:bg-bg-tertiary text-text-secondary transition-colors cursor-pointer"
            title="Ubah Tema"
          >
            {darkMode ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
          </button>

          {/* Chat Inbox */}
          {currentUser && (
            <button
              onClick={onOpenChat}
              className="p-2.5 rounded-xl hover:bg-bg-tertiary text-text-secondary relative transition-colors cursor-pointer"
              title="Kotak Pesan"
            >
              <MessageSquare className="w-4.5 h-4.5" />
              {chats.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-orange-500 rounded-full" />
              )}
            </button>
          )}

          {/* Real-time Notifications Bell */}
          {currentUser && (
            <div className="relative">
              <button
                onClick={() => {
                  setShowNotifDrop(!showNotifDrop);
                  setShowUserDrop(false);
                }}
                className={`p-2.5 rounded-xl hover:bg-bg-tertiary text-text-secondary relative transition-colors cursor-pointer ${
                  showNotifDrop ? 'bg-orange-500/10 text-orange-500 border border-orange-500/10' : ''
                }`}
                title="Notifikasi"
              >
                <Bell className="w-4.5 h-4.5" />
                {unreadNotifs.length > 0 && (
                  <span className="absolute top-1 right-1 px-1 min-w-[14px] h-3.5 bg-orange-500 text-white text-[8px] font-black rounded-full flex items-center justify-center border border-white dark:border-zinc-900">
                    {unreadNotifs.length}
                  </span>
                )}
              </button>

              {showNotifDrop && (
                <div className="absolute right-0 mt-2.5 w-80 sm:w-96 bg-bg-secondary border border-border-color-light rounded-2xl shadow-xl z-50 p-2 space-y-1">
                  {/* Dropdown Header */}
                  <div className="px-3.5 py-2 border-b border-border-color-light flex items-center justify-between">
                    <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider">
                      Notifikasi ({unreadNotifs.length} Baru)
                    </span>
                    <div className="flex space-x-2">
                      <button 
                        onClick={markAllNotificationsAsRead}
                        className="text-[10px] text-orange-500 hover:text-orange-600 font-extrabold cursor-pointer bg-transparent border-none"
                      >
                        Baca Semua
                      </button>
                      <span className="text-slate-300 dark:text-zinc-700">|</span>
                      <button 
                        onClick={clearAllNotifications}
                        className="text-[10px] text-slate-400 hover:text-red-500 font-extrabold cursor-pointer bg-transparent border-none"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>

                  {/* Dropdown Content */}
                  <div className="max-h-80 overflow-y-auto divide-y divide-border-color-light">
                    {notifications.filter(n => n.userId === currentUser.id).length === 0 ? (
                      <div className="text-center py-8">
                        <Bell className="w-8 h-8 text-slate-300 mx-auto opacity-30 mb-1" />
                        <p className="text-[11px] text-slate-400 dark:text-zinc-500 font-medium">Kotak masuk bersih!</p>
                      </div>
                    ) : (
                      notifications
                        .filter(n => n.userId === currentUser.id)
                        .map(notif => (
                          <div
                            key={notif.id}
                            onClick={() => {
                              markNotificationAsRead(notif.id);
                              // We can also close dropdown or route accordingly
                              setShowNotifDrop(false);
                            }}
                            className={`p-3 text-left transition-colors flex items-start space-x-2.5 cursor-pointer hover:bg-bg-tertiary ${
                              !notif.isRead ? 'bg-orange-500/[0.02] font-semibold' : ''
                            }`}
                          >
                            <div className="shrink-0 mt-0.5">
                              {notif.type === 'chat' && <MessageSquare className="w-4 h-4 text-blue-500" />}
                              {notif.type === 'order' && <UserCheck className="w-4 h-4 text-orange-500" />}
                              {notif.type === 'rent' && <KeyRound className="w-4 h-4 text-amber-500" />}
                              {notif.type === 'system' && <GraduationCap className="w-4 h-4 text-emerald-500" />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between">
                                <h5 className={`text-[11px] leading-tight text-text-primary ${
                                  !notif.isRead ? 'font-black' : 'font-semibold'
                                }`}>
                                  {notif.title}
                                </h5>
                                {!notif.isRead && (
                                  <span className="w-1.5 h-1.5 bg-orange-500 rounded-full shrink-0 ml-1 mt-1" />
                                )}
                              </div>
                              <p className="text-[10px] text-text-secondary mt-0.5 leading-relaxed break-words">
                                {notif.message}
                              </p>
                              <span className="text-[8px] text-slate-400 dark:text-zinc-500 block mt-1 font-semibold">
                                {new Date(notif.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          </div>
                        ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}


          {/* User Auth Buttons or Dropdown */}
          {currentUser ? (
            <div className="relative flex items-center gap-3">
              <div className="text-right hidden sm:block select-none">
                <p className="text-xs font-semibold text-text-primary leading-tight">{currentUser.name}</p>
                <p className="text-[10px] text-text-secondary leading-tight mt-0.5">Mahasiswa JTIK</p>
              </div>
              <button
                onClick={() => setShowUserDrop(!showUserDrop)}
                className="flex items-center w-9 h-9 rounded-full bg-orange-100 border-2 border-white dark:border-zinc-800 shadow-sm flex items-center justify-center text-orange-600 font-bold text-sm cursor-pointer hover:scale-105 transition-transform shrink-0 select-none overflow-hidden"
              >
                <img 
                  src={currentUser.avatar} 
                  alt={currentUser.name} 
                  className="w-full h-full object-cover" 
                />
              </button>

              {/* User Actions Dropdown Menu */}
              {showUserDrop && (
                <div className="absolute right-0 mt-2.5 w-56 bg-bg-secondary border border-border-color-light rounded-2xl shadow-xl z-50 p-2 space-y-1">
                  
                  {/* Account Header */}
                  <div className="px-3 py-2 border-b border-border-color-light">
                    <span className="text-[9px] font-bold text-text-muted uppercase tracking-wider block">Saldo KTM</span>
                    <h5 className="text-xs font-black text-text-primary mt-0.5">
                      {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(currentUser.balance)}
                    </h5>
                  </div>

                  {/* Primary Profile view link */}
                  <button
                    onClick={() => {
                      onNavigate('profile');
                      setShowUserDrop(false);
                    }}
                    className={`w-full flex items-center space-x-2 px-3 py-2 text-xs font-bold rounded-xl transition-all ${
                      currentView === 'profile' ? 'bg-orange-500 text-white' : 'text-text-secondary hover:bg-bg-tertiary'
                    }`}
                  >
                    <span>Profil & Transaksi</span>
                  </button>

                  {/* Seller Dashboard link */}
                  <button
                    onClick={() => {
                      onNavigate('seller');
                      setShowUserDrop(false);
                    }}
                    className={`w-full flex items-center space-x-2 px-3 py-2 text-xs font-bold rounded-xl transition-all ${
                      currentView === 'seller' ? 'bg-orange-500 text-white' : 'text-text-secondary hover:bg-bg-tertiary'
                    }`}
                  >
                    <span>Dashboard Penjual</span>
                  </button>

                  {/* Administrator portal link */}
                  {currentUser.role === 'admin' && (
                    <button
                      onClick={() => {
                        onNavigate('admin');
                        setShowUserDrop(false);
                      }}
                      className={`w-full flex items-center space-x-2 px-3 py-2 text-xs font-bold rounded-xl transition-all ${
                        currentView === 'admin' ? 'bg-orange-500 text-white' : 'text-text-secondary hover:bg-bg-tertiary'
                      }`}
                    >
                      <span>Halaman Admin</span>
                    </button>
                  )}

                  {/* Log Out */}
                  <button
                    onClick={() => {
                      logoutUser();
                      onNavigate('home');
                      setShowUserDrop(false);
                    }}
                    className="w-full text-left text-red-500 hover:bg-red-500/10 px-3 py-2 text-xs font-bold rounded-xl transition-all"
                  >
                    Keluar Akun
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* No user logged in: show login / signup triggers */
            <div className="flex space-x-1">
              <button
                onClick={onOpenLogin}
                className="inline-flex items-center space-x-1 px-3 py-2 rounded-xl text-xs font-bold bg-bg-tertiary hover:bg-bg-tertiary/80 text-text-primary transition-all cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span className="hidden sm:inline-block">Masuk</span>
              </button>
              
              <button
                onClick={onOpenRegister}
                className="inline-flex items-center space-x-1 px-3.5 py-2 rounded-xl text-xs font-bold bg-orange-500 hover:bg-orange-600 text-white transition-all cursor-pointer shadow-sm shadow-orange-500/10"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline-block">Daftar</span>
              </button>
            </div>
          )}

        </div>
      </div>
    </nav>
  );
};
