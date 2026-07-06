/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Home, Package, HelpCircle, User, TrendingUp, ShoppingBag } from 'lucide-react';

interface BottomNavProps {
  onNavigate: (view: 'landing' | 'home' | 'seller' | 'admin' | 'profile' | 'faq') => void;
  currentView: string;
}

export const BottomNav: React.FC<BottomNavProps> = ({ onNavigate, currentView }) => {
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border-t border-slate-100 dark:border-zinc-800/80 flex items-center justify-around z-30 shadow-[0_-4px_20px_rgba(0,0,0,0.03)]">
      
      {/* Landing/Dashboard Intro */}
      <button
        onClick={() => onNavigate('landing')}
        className={`flex flex-col items-center gap-1 py-1 px-3 transition-all cursor-pointer ${
          currentView === 'landing' 
            ? 'text-orange-500' 
            : 'text-slate-400 dark:text-zinc-500 hover:text-orange-500'
        }`}
      >
        <TrendingUp className="w-5 h-5" />
        <span className="text-[10px] font-bold uppercase tracking-wider">Info</span>
      </button>

      {/* Marketplace Etalase */}
      <button
        onClick={() => onNavigate('home')}
        className={`flex flex-col items-center gap-1 py-1 px-3 transition-all cursor-pointer ${
          currentView === 'home' 
            ? 'text-orange-500' 
            : 'text-slate-400 dark:text-zinc-500 hover:text-orange-500'
        }`}
      >
        <ShoppingBag className="w-5 h-5" />
        <span className="text-[10px] font-bold uppercase tracking-wider">Etalase</span>
      </button>

      {/* FAQ Guide */}
      <button
        onClick={() => onNavigate('faq')}
        className={`flex flex-col items-center gap-1 py-1 px-3 transition-all cursor-pointer ${
          currentView === 'faq' 
            ? 'text-orange-500' 
            : 'text-slate-400 dark:text-zinc-500 hover:text-orange-500'
        }`}
      >
        <HelpCircle className="w-5 h-5" />
        <span className="text-[10px] font-bold uppercase tracking-wider">Pesan</span>
      </button>

      {/* Profile & History */}
      <button
        onClick={() => onNavigate('profile')}
        className={`flex flex-col items-center gap-1 py-1 px-3 transition-all cursor-pointer ${
          currentView === 'profile' 
            ? 'text-orange-500' 
            : 'text-slate-400 dark:text-zinc-500 hover:text-orange-500'
        }`}
      >
        <User className="w-5 h-5" />
        <span className="text-[10px] font-bold uppercase tracking-wider">Profil</span>
      </button>

    </div>
  );
};
