/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useMarket } from '../context/MarketContext';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TrendingUp, Users, ShoppingBag, ArrowRight, UserPlus, LogIn, 
  ChevronRight, Activity, Sparkles, LineChart, BarChart3, 
  CheckCircle2, Coins, UserCheck, RefreshCw, Layers
} from 'lucide-react';
import { MAJORS_JTIK } from '../data';

// Smooth cubic bezier path generator for Area Chart
const getBezierPath = (points: { x: number; y: number }[]) => {
  if (points.length === 0) return '';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cpX1 = p0.x + (p1.x - p0.x) / 2;
    const cpY1 = p0.y;
    const cpX2 = p0.x + (p1.x - p0.x) / 2;
    const cpY2 = p1.y;
    d += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${p1.x} ${p1.y}`;
  }
  return d;
};

interface LandingPageProps {
  onEnterApp: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onEnterApp }) => {
  const { 
    currentUser, users, loginUser, registerUser, products, transactions, showNotification 
  } = useMarket();

  // Selected Graph Tab
  const [activeTab, setActiveTab] = useState<'transaksi' | 'pengguna' | 'kategori'>('transaksi');
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null);

  // Simulation feedback state
  const [floatingBubbles, setFloatingBubbles] = useState<{ id: number; text: string; x: number; y: number; color: string }[]>([]);

  // Local Form states for manual registration
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regNim, setRegNim] = useState('');
  const [regMajor, setRegMajor] = useState(MAJORS_JTIK[0]);
  const [regBatch, setRegBatch] = useState('2024');
  const [regPassword, setRegPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

  // Email/Password Login state
  const [authMode, setAuthMode] = useState<'signup' | 'signin'>('signup');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Dynamic simulation graph data states
  const [txGraphData, setTxGraphData] = useState<number[]>([15, 28, 42, 35, 58, 72, 65]);
  const [userGraphData, setUserGraphData] = useState<number[]>([10, 18, 25, 34, 48, 62, 80]);

  // Constant names for days or timeline
  const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

  // Static Categories for the Bar chart representation
  const categoryStats = [
    { name: 'Buku Kuliah', count: products.filter(p => p.category === 'Buku Kuliah').length || 12 },
    { name: 'Alat Ukur JTIK', count: products.filter(p => p.category === 'Alat Ukur JTIK' || p.type === 'sewa').length || 8 },
    { name: 'Desain Grafis', count: products.filter(p => p.category === 'Desain Grafis' || p.type === 'jasa').length || 15 },
    { name: 'Coding & Web Dev', count: products.filter(p => p.category === 'Web Dev & Coding').length || 19 },
    { name: 'Lain-lain', count: 6 }
  ];

  // Map and compute points for SVG Area Charts
  const width = 500;
  const height = 220;
  const paddingX = 40;
  const paddingY = 30;

  const computeGraphPoints = (data: number[]) => {
    return data.map((val, index) => {
      const x = paddingX + (index * (width - paddingX * 2)) / (data.length - 1);
      const maxVal = Math.max(...data, 10);
      const y = height - paddingY - (val / (maxVal * 1.15)) * (height - paddingY * 2);
      return { x, y, value: val };
    });
  };

  const txPoints = computeGraphPoints(txGraphData);
  const userPoints = computeGraphPoints(userGraphData);

  const txBezierPath = getBezierPath(txPoints);
  const userBezierPath = getBezierPath(userPoints);

  const txAreaPath = txPoints.length > 0 
    ? `${txBezierPath} L ${txPoints[txPoints.length - 1].x} ${height - paddingY} L ${txPoints[0].x} ${height - paddingY} Z`
    : '';
  
  const userAreaPath = userPoints.length > 0 
    ? `${userBezierPath} L ${userPoints[userPoints.length - 1].x} ${height - paddingY} L ${userPoints[0].x} ${height - paddingY} Z`
    : '';

  // Trigger floating text animation for simulation events
  const addFloatingBubble = (text: string, color: string = 'text-orange-500 bg-orange-100/85') => {
    const id = Date.now() + Math.random();
    const x = Math.random() * 200 + 50; // bounds
    const y = Math.random() * 100 + 50;
    setFloatingBubbles(prev => [...prev, { id, text, x, y, color }]);
    setTimeout(() => {
      setFloatingBubbles(prev => prev.filter(b => b.id !== id));
    }, 1800);
  };

  // 1. Live Simulator for activity updates
  const simulateNewTransaction = () => {
    // Increment the last elements in our transaction array with random boosts
    setTxGraphData(prev => {
      const copy = [...prev];
      copy[copy.length - 1] += Math.floor(Math.random() * 4) + 1;
      return copy;
    });
    addFloatingBubble('+1 Transaksi Terdaftar!', 'text-emerald-600 bg-emerald-100 dark:bg-emerald-950/40 border border-emerald-500/20');
    showNotification('Sistem Mensimulasikan Transaksi COD Sukses!', 'success');
  };

  const simulateNewUserRegistered = () => {
    setUserGraphData(prev => {
      const copy = [...prev];
      copy[copy.length - 1] += Math.floor(Math.random() * 3) + 1;
      return copy;
    });
    addFloatingBubble('+1 Anggota JTIK Baru!', 'text-blue-600 bg-blue-100 dark:bg-blue-950/40 border border-blue-500/20');
    showNotification('Simulasi: Mahasiswa JTIK Baru Berhasil Bergabung!', 'info');
  };

  const handleInstantLogin = async (email: string) => {
    const success = await loginUser(email);
    if (success) {
      showNotification('Simulasi Login Instan Berhasil!', 'success');
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      showNotification('Lengkapi email dan password Anda.', 'error');
      return;
    }
    setIsLoggingIn(true);
    try {
      const success = await loginUser(loginEmail, loginPassword);
      if (success) {
        addFloatingBubble('Masuk Berhasil!', 'text-emerald-600 bg-emerald-100 dark:bg-emerald-950/40');
        setLoginEmail('');
        setLoginPassword('');
      }
    } catch (err) {
      showNotification('Gagal masuk akun. Periksa kredensial Anda.', 'error');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName || !regEmail || !regNim || !regPassword) {
      showNotification('Lengkapi seluruh formulir pendaftaran, termasuk password.', 'error');
      return;
    }
    setIsRegistering(true);
    try {
      const success = await registerUser(regName, regEmail, regNim, regMajor, regBatch, regPassword);
      if (success) {
        addFloatingBubble('Registrasi Sukses!', 'text-orange-600 bg-orange-100 dark:bg-orange-950/40');
        // Reset Form
        setRegName('');
        setRegEmail('');
        setRegNim('');
        setRegPassword('');
      }
    } catch (err) {
      showNotification('Gagal melakukan pendaftaran akun.', 'error');
    } finally {
      setIsRegistering(false);
    }
  };

  return (
    <div className="space-y-16 py-6 md:py-10 max-w-7xl mx-auto px-1">
      
      {/* SECTION 1: HERO CONTAINER WITH GLOWING DESIGN */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        
        {/* Left: Beautiful Marketing Text */}
        <div className="lg:col-span-7 space-y-6 text-left">
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center space-x-2 px-3.5 py-1.5 bg-orange-500/10 dark:bg-orange-500/15 border border-orange-500/20 rounded-full text-orange-600 dark:text-orange-500 text-[10px] font-black uppercase tracking-wider"
          >
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            <span>KOPERASI MAHASISWA JTIK DIGITAL &bull; COD AMAN</span>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="font-heading font-black text-3xl md:text-5xl lg:text-6xl text-slate-900 dark:text-white tracking-tight leading-tight"
          >
            Platform Transaksi <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-500">
              Mahasiswa JTIK
            </span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xs md:text-sm text-slate-500 dark:text-zinc-400 font-medium leading-relaxed max-w-xl"
          >
            Sewa peralatan laboratorium, tawarkan jasa pengerjaan proyek / desain poster, serta jual-beli buku referensi kuliah secara COD di lingkungan Gedung JTIK Parangtambung. Semuanya dijamin aman menggunakan integrasi database Kampus JTIK!
          </motion.p>

          {/* Quick Stats Grid */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="grid grid-cols-3 gap-4 max-w-md pt-4"
          >
            <div className="bg-white dark:bg-zinc-900/60 p-3.5 rounded-2xl border border-slate-100 dark:border-zinc-800/80">
              <span className="text-lg font-black text-slate-900 dark:text-white block">
                {products.length}+
              </span>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Etalase Aktif</span>
            </div>
            <div className="bg-white dark:bg-zinc-900/60 p-3.5 rounded-2xl border border-slate-100 dark:border-zinc-800/80">
              <span className="text-lg font-black text-slate-900 dark:text-white block">
                {users.length}+
              </span>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Anggota Aktif</span>
            </div>
            <div className="bg-white dark:bg-zinc-900/60 p-3.5 rounded-2xl border border-slate-100 dark:border-zinc-800/80">
              <span className="text-lg font-black text-slate-900 dark:text-white block">
                {transactions.length}+
              </span>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">COD Selesai</span>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="pt-4 flex flex-wrap gap-4"
          >
            <button
              onClick={onEnterApp}
              className="px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-orange-500/15 cursor-pointer transition-all inline-flex items-center space-x-2"
            >
              <span>Mulai Masuk Etalase</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href="#onboarding-auth"
              className="px-6 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-slate-700 dark:text-zinc-200 font-bold text-xs uppercase tracking-wider rounded-xl cursor-pointer transition-all"
            >
              Konfigurasi Akun
            </a>
          </motion.div>
        </div>

        {/* Right: Interactive Live Motion Graph Component */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="lg:col-span-5 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-850 rounded-[32px] p-6 shadow-xl shadow-slate-100/50 dark:shadow-none space-y-6 relative overflow-hidden"
        >
          {/* Animated floating simulation feedback */}
          <div className="absolute inset-0 pointer-events-none z-20">
            <AnimatePresence>
              {floatingBubbles.map((bubble) => (
                <motion.div
                  key={bubble.id}
                  initial={{ opacity: 0, y: bubble.y + 40, x: bubble.x }}
                  animate={{ opacity: 1, y: bubble.y - 100 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                  className={`absolute px-2.5 py-1 text-[10px] font-black rounded-lg shadow-md ${bubble.color}`}
                >
                  {bubble.text}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-heading font-black text-sm text-slate-800 dark:text-zinc-100 uppercase tracking-wider">Aktivitas Platform JTIK</h3>
              <p className="text-[10px] text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider mt-0.5">Sistem Grafik Beranimasi Real-Time</p>
            </div>
            
            <span className="p-2 bg-orange-500/10 text-orange-500 rounded-xl">
              <Activity className="w-4 h-4 animate-pulse" />
            </span>
          </div>

          {/* Graph Category Select Tab */}
          <div className="flex bg-slate-50 dark:bg-zinc-950/60 p-1 rounded-xl">
            <button
              onClick={() => { setActiveTab('transaksi'); setHoveredPoint(null); }}
              className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg cursor-pointer transition-all uppercase tracking-wider ${
                activeTab === 'transaksi' 
                  ? 'bg-white dark:bg-zinc-850 text-orange-500 shadow-xs' 
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-zinc-300'
              }`}
            >
              Transaksi
            </button>
            <button
              onClick={() => { setActiveTab('pengguna'); setHoveredPoint(null); }}
              className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg cursor-pointer transition-all uppercase tracking-wider ${
                activeTab === 'pengguna' 
                  ? 'bg-white dark:bg-zinc-850 text-orange-500 shadow-xs' 
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-zinc-300'
              }`}
            >
              Anggota JTIK
            </button>
            <button
              onClick={() => { setActiveTab('kategori'); setHoveredPoint(null); }}
              className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg cursor-pointer transition-all uppercase tracking-wider ${
                activeTab === 'kategori' 
                  ? 'bg-white dark:bg-zinc-850 text-orange-500 shadow-xs' 
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-zinc-300'
              }`}
            >
              Kategori
            </button>
          </div>

          {/* Core SVG Stage for Charts */}
          <div className="h-48 flex items-center justify-center relative">
            <AnimatePresence mode="wait">
              {activeTab === 'transaksi' && (
                <motion.div 
                  key="transaksi-graph"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="w-full h-full"
                >
                  <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
                    <defs>
                      <linearGradient id="area-grad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#f97316" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="#f97316" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>

                    {/* Chart Grid Lines */}
                    {[0, 1, 2, 3].map((g, i) => (
                      <line 
                        key={i}
                        x1={paddingX}
                        y1={paddingY + (i * (height - paddingY * 2)) / 3}
                        x2={width - paddingX}
                        y2={paddingY + (i * (height - paddingY * 2)) / 3}
                        stroke="currentColor"
                        className="text-slate-100 dark:text-zinc-800/50"
                        strokeDasharray="4,4"
                      />
                    ))}

                    {/* Gradient Area Path */}
                    <motion.path 
                      key="area-tx"
                      d={txAreaPath}
                      fill="url(#area-grad)"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 1 }}
                    />

                    {/* Main Curved Line Path */}
                    <motion.path 
                      key="line-tx"
                      d={txBezierPath}
                      fill="none"
                      stroke="#f97316"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 1.2, ease: "easeOut" }}
                    />

                    {/* Interactive dots and hovers */}
                    {txPoints.map((pt, i) => (
                      <g key={i}>
                        <motion.circle
                          cx={pt.x}
                          cy={pt.y}
                          r={hoveredPoint === i ? "6" : "4.5"}
                          fill={hoveredPoint === i ? "#ffffff" : "#f97316"}
                          stroke="#f97316"
                          strokeWidth="2.5"
                          className="transition-all duration-150 cursor-pointer"
                          onMouseEnter={() => setHoveredPoint(i)}
                          onMouseLeave={() => setHoveredPoint(null)}
                        />
                        {/* Invisible large hover area to make hovering super easy */}
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r="18"
                          fill="transparent"
                          className="cursor-pointer"
                          onMouseEnter={() => setHoveredPoint(i)}
                          onMouseLeave={() => setHoveredPoint(null)}
                        />
                      </g>
                    ))}
                  </svg>

                  {/* Absolute Tooltip Overlay inside container */}
                  {hoveredPoint !== null && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="absolute bottom-1 bg-slate-950/95 dark:bg-zinc-800/95 text-white px-2.5 py-1 text-[9px] font-bold rounded-lg shadow-md border border-white/10 z-30 flex flex-col items-center"
                      style={{ 
                        left: `${(hoveredPoint * 14.5) + 12}%`,
                      }}
                    >
                      <span>{days[hoveredPoint]}</span>
                      <span className="text-orange-400 font-black">{txGraphData[hoveredPoint]} COD Sukses</span>
                    </motion.div>
                  )}
                </motion.div>
              )}

              {activeTab === 'pengguna' && (
                <motion.div 
                  key="user-graph"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="w-full h-full"
                >
                  <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
                    <defs>
                      <linearGradient id="user-grad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>

                    {/* Chart Grid Lines */}
                    {[0, 1, 2, 3].map((g, i) => (
                      <line 
                        key={i}
                        x1={paddingX}
                        y1={paddingY + (i * (height - paddingY * 2)) / 3}
                        x2={width - paddingX}
                        y2={paddingY + (i * (height - paddingY * 2)) / 3}
                        stroke="currentColor"
                        className="text-slate-100 dark:text-zinc-800/50"
                        strokeDasharray="4,4"
                      />
                    ))}

                    {/* Gradient Area Path */}
                    <motion.path 
                      key="area-user"
                      d={userAreaPath}
                      fill="url(#user-grad)"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 1 }}
                    />

                    {/* Main Curved Line Path */}
                    <motion.path 
                      key="line-user"
                      d={userBezierPath}
                      fill="none"
                      stroke="#3b82f6"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 1.2, ease: "easeOut" }}
                    />

                    {/* Interactive dots and hovers */}
                    {userPoints.map((pt, i) => (
                      <g key={i}>
                        <motion.circle
                          cx={pt.x}
                          cy={pt.y}
                          r={hoveredPoint === i ? "6" : "4.5"}
                          fill={hoveredPoint === i ? "#ffffff" : "#3b82f6"}
                          stroke="#3b82f6"
                          strokeWidth="2.5"
                          className="transition-all duration-150 cursor-pointer"
                          onMouseEnter={() => setHoveredPoint(i)}
                          onMouseLeave={() => setHoveredPoint(null)}
                        />
                        {/* Invisible large hover area */}
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r="18"
                          fill="transparent"
                          className="cursor-pointer"
                          onMouseEnter={() => setHoveredPoint(i)}
                          onMouseLeave={() => setHoveredPoint(null)}
                        />
                      </g>
                    ))}
                  </svg>

                  {/* Absolute Tooltip Overlay inside container */}
                  {hoveredPoint !== null && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="absolute bottom-1 bg-slate-950/95 dark:bg-zinc-800/95 text-white px-2.5 py-1 text-[9px] font-bold rounded-lg shadow-md border border-white/10 z-30 flex flex-col items-center"
                      style={{ 
                        left: `${(hoveredPoint * 14.5) + 12}%`,
                      }}
                    >
                      <span>{days[hoveredPoint]}</span>
                      <span className="text-blue-400 font-black">{userGraphData[hoveredPoint]} Anggota</span>
                    </motion.div>
                  )}
                </motion.div>
              )}

              {activeTab === 'kategori' && (
                <motion.div 
                  key="kategori-bars"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="w-full h-full flex flex-col justify-center space-y-2.5 pt-2"
                >
                  {categoryStats.map((stat, i) => {
                    const total = categoryStats.reduce((acc, curr) => acc + curr.count, 0);
                    const percentage = Math.round((stat.count / total) * 100);
                    return (
                      <div key={stat.name} className="space-y-1">
                        <div className="flex justify-between text-[10px] font-bold text-slate-600 dark:text-zinc-300">
                          <span className="truncate">{stat.name}</span>
                          <span className="font-mono text-orange-500 font-black">{stat.count} Produk ({percentage}%)</span>
                        </div>
                        <div className="h-2 w-full bg-slate-100 dark:bg-zinc-950 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${percentage}%` }}
                            transition={{ duration: 1.2, delay: i * 0.1, ease: "easeOut" }}
                            className="h-full bg-gradient-to-r from-orange-500 to-amber-400 rounded-full"
                          />
                        </div>
                      </div>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Graph Timeline X-Labels */}
          {activeTab !== 'kategori' && (
            <div className="flex justify-between text-[10px] text-slate-400 dark:text-zinc-500 font-extrabold px-6">
              {days.map(d => <span key={d}>{d.substring(0, 3)}</span>)}
            </div>
          )}

          {/* Live Graph Simulation Panel (Simulasi Controller) */}
          <div className="pt-2 border-t border-slate-50 dark:border-zinc-850/60 flex items-center justify-between gap-3">
            <span className="text-[9px] font-black text-slate-400 dark:text-zinc-500 uppercase tracking-widest flex items-center gap-1">
              <RefreshCw className="w-3 h-3 animate-spin-slow" />
              Simulasi Aktivitas
            </span>
            <div className="flex space-x-2">
              <button
                onClick={simulateNewTransaction}
                className="px-2.5 py-1.5 bg-slate-55 dark:bg-zinc-800 hover:bg-orange-500 hover:text-white dark:hover:bg-orange-600 dark:hover:text-white rounded-lg text-[9px] font-black uppercase tracking-wider text-slate-700 dark:text-zinc-300 transition-colors cursor-pointer"
              >
                + Transaksi
              </button>
              <button
                onClick={simulateNewUserRegistered}
                className="px-2.5 py-1.5 bg-slate-55 dark:bg-zinc-800 hover:bg-blue-500 hover:text-white dark:hover:bg-blue-600 dark:hover:text-white rounded-lg text-[9px] font-black uppercase tracking-wider text-slate-700 dark:text-zinc-300 transition-colors cursor-pointer"
              >
                + Anggota
              </button>
            </div>
          </div>

        </motion.div>

      </div>

      {/* SECTION 2: REGISTRATION & LOGIN CONFIGURATION (THE ANCHOR) */}
      <div id="onboarding-auth" className="scroll-mt-24 border-t border-slate-100 dark:border-zinc-850/60 pt-16">
        
        <div className="text-center max-w-xl mx-auto space-y-3 mb-10">
          <div className="inline-flex items-center space-x-1 px-2.5 py-1 bg-amber-500/10 dark:bg-amber-500/15 text-amber-600 dark:text-amber-500 text-[10px] font-extrabold uppercase tracking-widest rounded-full">
            <Coins className="w-3.5 h-3.5" />
            <span>KTM DIGITAL KREDENSIAL</span>
          </div>
          <h2 className="font-heading font-black text-2xl md:text-3xl text-slate-900 dark:text-white tracking-tight">
            Konfigurasi Akses Mahasiswa
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400 font-medium leading-relaxed">
            Pilih simulasi login profil mahasiswa aktif JTIK yang sudah terdaftar, atau daftarkan profil Anda sendiri langsung ke database Firestore!
          </p>
        </div>

        {/* Auth Interface */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          {/* Left panel: List active profiles to log in instantly (simulated database) */}
          <div className="md:col-span-5 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-850 rounded-3xl p-6 shadow-xs space-y-4">
            <div>
              <span className="text-[10px] font-extrabold text-slate-400 dark:text-zinc-500 uppercase tracking-widest">Opsi 1</span>
              <h3 className="font-heading font-black text-sm text-slate-800 dark:text-zinc-200 uppercase tracking-wide mt-0.5">
                Pilih Profil Aktif (Login Instan)
              </h3>
            </div>

            <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
              {users.map((u) => {
                const isActive = currentUser?.id === u.id;
                return (
                  <div
                    key={u.id}
                    onClick={() => handleInstantLogin(u.email)}
                    className={`w-full flex items-center justify-between p-3 rounded-2xl text-left border cursor-pointer transition-all ${
                      isActive 
                        ? 'bg-orange-500/10 dark:bg-orange-950/20 border-orange-500 ring-2 ring-orange-500/10' 
                        : 'bg-slate-50/60 dark:bg-zinc-950/40 hover:bg-slate-50 dark:hover:bg-zinc-800 border-slate-100 dark:border-zinc-850'
                    }`}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <img 
                        src={u.avatar} 
                        alt={u.name} 
                        className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-zinc-800 shrink-0" 
                      />
                      <div className="min-w-0">
                        <div className="flex items-center space-x-1.5">
                          <h4 className="text-xs font-bold text-slate-800 dark:text-zinc-100 truncate">{u.name}</h4>
                          {u.isVerified && <UserCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
                        </div>
                        <p className="text-[9px] text-slate-400 dark:text-zinc-500 uppercase tracking-wider font-bold">NIM. {u.nim} &bull; {u.major}</p>
                      </div>
                    </div>

                    <div className="shrink-0 pl-2">
                      {isActive ? (
                        <span className="inline-flex items-center space-x-1 px-2 py-1 bg-orange-500 text-white rounded-lg text-[9px] font-bold">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Aktif</span>
                        </span>
                      ) : (
                        <span className="text-[10px] font-black text-slate-400 group-hover:text-orange-500 select-none">
                          Masuk &rarr;
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {currentUser && (
              <div className="p-3.5 bg-orange-500/5 border border-orange-500/10 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[9px] text-orange-500 font-extrabold uppercase tracking-widest block">KTM Terhubung</span>
                  <p className="text-xs font-bold text-slate-800 dark:text-zinc-200 mt-0.5">{currentUser.name}</p>
                </div>
                <button
                  onClick={onEnterApp}
                  className="px-3.5 py-2 bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-[10px] uppercase tracking-wider rounded-xl cursor-pointer shadow-md transition-colors"
                >
                  Lanjut ke Etalase &rarr;
                </button>
              </div>
            )}
          </div>

          {/* Right panel: Custom registration form to persist new user to Firestore */}
          <div className="md:col-span-7 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-850 rounded-3xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-zinc-850/60 pb-3">
              <div>
                <span className="text-[10px] font-extrabold text-slate-400 dark:text-zinc-500 uppercase tracking-widest">Opsi 2</span>
                <h3 className="font-heading font-black text-sm text-slate-800 dark:text-zinc-200 uppercase tracking-wide mt-0.5">
                  {authMode === 'signup' ? 'Daftar Akun Baru (Firebase Auth)' : 'Masuk Akun (Firebase Auth)'}
                </h3>
              </div>
              <div className="flex bg-slate-100 dark:bg-zinc-950 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setAuthMode('signup')}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    authMode === 'signup'
                      ? 'bg-orange-500 text-white shadow-sm'
                      : 'text-slate-500 dark:text-zinc-400 hover:text-slate-850 dark:hover:text-zinc-250'
                  }`}
                >
                  Daftar
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('signin')}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    authMode === 'signin'
                      ? 'bg-orange-500 text-white shadow-sm'
                      : 'text-slate-500 dark:text-zinc-400 hover:text-slate-850 dark:hover:text-zinc-250'
                  }`}
                >
                  Masuk
                </button>
              </div>
            </div>

            {authMode === 'signup' ? (
              <form onSubmit={handleRegisterSubmit} className="space-y-4 text-xs">
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider mb-1.5">Nama Lengkap</label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Muhammad Fajrin"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      className="w-full text-xs p-3 bg-slate-50 dark:bg-zinc-950 border border-slate-100 dark:border-zinc-850 rounded-xl focus:outline-none focus:bg-white text-slate-800 dark:text-zinc-100 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider mb-1.5">Email Mahasiswa</label>
                    <input
                      type="email"
                      required
                      placeholder="fajrin@mhs.jtik.ac.id"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      className="w-full text-xs p-3 bg-slate-50 dark:bg-zinc-950 border border-slate-100 dark:border-zinc-850 rounded-xl focus:outline-none focus:bg-white text-slate-800 dark:text-zinc-100 font-semibold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider mb-1.5">NIM JTIK (12 Digit)</label>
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
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider mb-1.5">Angkatan</label>
                    <select
                      value={regBatch}
                      onChange={(e) => setRegBatch(e.target.value)}
                      className="w-full text-xs p-3.5 bg-slate-50 dark:bg-zinc-950 border border-slate-100 dark:border-zinc-850 rounded-xl focus:outline-none focus:bg-white text-slate-800 dark:text-zinc-100 font-bold"
                    >
                      {['2025', '2024', '2023', '2022', '2021'].map(yr => (
                        <option key={yr} value={yr}>{yr}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider mb-1.5">Program Studi</label>
                    <select
                      value={regMajor}
                      onChange={(e) => setRegMajor(e.target.value)}
                      className="w-full text-xs p-3.5 bg-slate-50 dark:bg-zinc-950 border border-slate-100 dark:border-zinc-850 rounded-xl focus:outline-none focus:bg-white text-slate-800 dark:text-zinc-100 font-bold"
                    >
                      {MAJORS_JTIK.map(m => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider mb-1.5">Password</label>
                    <input
                      type="password"
                      required
                      placeholder="Min. 6 karakter"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      className="w-full text-xs p-3 bg-slate-50 dark:bg-zinc-950 border border-slate-100 dark:border-zinc-850 rounded-xl focus:outline-none focus:bg-white text-slate-800 dark:text-zinc-100 font-semibold"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isRegistering}
                    className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black text-xs uppercase tracking-wider py-3.5 rounded-xl shadow-lg shadow-orange-500/10 cursor-pointer transition-colors flex items-center justify-center space-x-2"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>{isRegistering ? 'Memproses Pendaftaran...' : 'Daftarkan Akun Baru'}</span>
                  </button>
                </div>

              </form>
            ) : (
              <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider mb-1.5">Email Mahasiswa</label>
                  <input
                    type="email"
                    required
                    placeholder="fajrin@mhs.jtik.ac.id"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full text-xs p-3 bg-slate-50 dark:bg-zinc-950 border border-slate-100 dark:border-zinc-850 rounded-xl focus:outline-none focus:bg-white text-slate-800 dark:text-zinc-100 font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider mb-1.5">Password</label>
                  <input
                    type="password"
                    required
                    placeholder="Masukkan password Anda"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full text-xs p-3 bg-slate-50 dark:bg-zinc-950 border border-slate-100 dark:border-zinc-850 rounded-xl focus:outline-none focus:bg-white text-slate-800 dark:text-zinc-100 font-semibold"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isLoggingIn}
                    className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black text-xs uppercase tracking-wider py-3.5 rounded-xl shadow-lg shadow-orange-500/10 cursor-pointer transition-colors flex items-center justify-center space-x-2"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>{isLoggingIn ? 'Memproses Masuk...' : 'Masuk ke Akun'}</span>
                  </button>
                </div>
              </form>
            )}

            <div className="p-3.5 bg-slate-50 dark:bg-zinc-950/40 border border-slate-100 dark:border-zinc-850 rounded-2xl text-[11px] text-slate-500 dark:text-zinc-400 flex items-start space-x-2.5">
              <span className="text-orange-500 font-black shrink-0 mt-0.5">*</span>
              <p className="leading-relaxed">
                Pendaftaran & Masuk Akun langsung terintegrasi dengan Firebase Auth. NIM 12 digit ini bisa diverifikasi menggunakan kode simulasi instan <strong>8321</strong> di panel profil Anda agar mendapatkan tanda verifikasi mahasiswa asli.
              </p>
            </div>
          </div>

        </div>

      </div>

      {/* SECTION 3: CORE BENIFITS / SERVICE EXPLANATION GRID */}
      <div className="space-y-6">
        <div className="text-center max-w-lg mx-auto">
          <h2 className="font-heading font-black text-sm text-slate-400 dark:text-zinc-500 uppercase tracking-widest">Keuntungan Platform</h2>
          <h3 className="font-heading font-black text-xl text-slate-950 dark:text-white tracking-tight mt-1">Sederhana, Transparan, & Kolaboratif</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-zinc-900 border border-slate-50 dark:border-zinc-850 p-6 rounded-3xl space-y-3.5">
            <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <h4 className="font-heading font-black text-sm text-slate-850 dark:text-zinc-200 uppercase tracking-wide">3 Tipe Etalase Utama</h4>
            <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed font-semibold">
              Kategorisasi yang rapi antara <strong>Barang Bekas</strong>, <strong>Alat Sewa Proyek</strong>, dan <strong>Penawaran Jasa</strong> khusus buatan mahasiswa JTIK.
            </p>
          </div>

          <div className="bg-white dark:bg-zinc-900 border border-slate-50 dark:border-zinc-850 p-6 rounded-3xl space-y-3.5">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
              <Activity className="w-5 h-5" />
            </div>
            <h4 className="font-heading font-black text-sm text-slate-850 dark:text-zinc-200 uppercase tracking-wide">Lacak Status Pesanan</h4>
            <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed font-semibold">
              Sistem status order terpadu mulai dari pengajuan <strong>Pending</strong>, disetujui <strong>Diproses</strong>, hingga diselesaikan <strong>Selesai</strong> pasca COD.
            </p>
          </div>

          <div className="bg-white dark:bg-zinc-900 border border-slate-50 dark:border-zinc-850 p-6 rounded-3xl space-y-3.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <Coins className="w-5 h-5" />
            </div>
            <h4 className="font-heading font-black text-sm text-slate-850 dark:text-zinc-200 uppercase tracking-wide">Dompet KTM Terintegrasi</h4>
            <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed font-semibold">
              Gunakan Saldo KTM simulasi untuk bertransaksi dengan aman. Dana ditahan sistem dan dilepas saat Anda mengonfirmasi COD selesai!
            </p>
          </div>
        </div>
      </div>

    </div>
  );
};
