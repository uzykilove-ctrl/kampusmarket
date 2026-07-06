/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GraduationCap, Wrench, Settings, BookOpen, Layers } from 'lucide-react';

interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    // Stage 1: Logo introduction
    const timer1 = setTimeout(() => setStep(1), 800);
    // Stage 2: Sub-element animations
    const timer2 = setTimeout(() => setStep(2), 2200);
    // Finish: Transition to home
    const timer3 = setTimeout(() => onFinish(), 3500);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [onFinish]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-radial from-slate-50 to-slate-100 text-slate-800 dark:from-slate-900 dark:to-zinc-950 transition-colors duration-500 overflow-hidden">
      {/* Decorative JTIK Technical & Academic Icons floating around */}
      <div className="absolute inset-0 pointer-events-none opacity-20 dark:opacity-10">
        <motion.div 
          initial={{ x: -100, y: -100, opacity: 0 }}
          animate={{ x: 100, y: 120, opacity: 1, rotate: 360 }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
          className="absolute left-10 top-1/4"
        >
          <BookOpen className="w-12 h-12 text-orange-500" />
        </motion.div>
        
        <motion.div 
          initial={{ x: 200, y: 100, opacity: 0 }}
          animate={{ x: -80, y: 300, opacity: 1, rotate: -360 }}
          transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
          className="absolute right-12 top-1/3"
        >
          <Wrench className="w-16 h-16 text-orange-500" />
        </motion.div>

        <motion.div 
          initial={{ rotate: 0 }}
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute right-1/4 bottom-16"
        >
          <Settings className="w-24 h-24 text-slate-400 dark:text-zinc-600" />
        </motion.div>

        <motion.div 
          initial={{ y: 200, opacity: 0 }}
          animate={{ y: -50, opacity: 0.8 }}
          transition={{ duration: 6, repeat: Infinity, repeatType: "reverse" }}
          className="absolute left-1/5 bottom-20"
        >
          <Layers className="w-10 h-10 text-orange-400" />
        </motion.div>
      </div>

      <div className="relative flex flex-col items-center">
        {/* Animated Graduation Cap & Main Accent */}
        <div className="relative mb-6">
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', damping: 12, stiffness: 80, delay: 0.2 }}
            className="w-28 h-28 rounded-3xl bg-orange-500 flex items-center justify-center shadow-xl shadow-orange-500/20 text-white"
          >
            <GraduationCap className="w-16 h-16 animate-float" />
          </motion.div>
          
          {/* Outer Ring Spinning */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1.15 }}
            transition={{ delay: 0.5, duration: 1 }}
            className="absolute -inset-2 border border-dashed border-orange-500/40 rounded-full animate-spin-slow pointer-events-none"
          />
        </div>

        {/* Brand Name Animation */}
        <AnimatePresence mode="wait">
          {step >= 1 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center"
            >
              <h1 className="font-heading font-extrabold text-4xl md:text-5xl tracking-tight text-slate-900 dark:text-white">
                Kampus<span className="text-orange-500">Market</span>
              </h1>
              
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="mt-2 text-sm text-slate-500 dark:text-zinc-400 font-sans tracking-wide font-medium"
              >
                Tempat Mahasiswa Jual, Beli, dan Berkarya
              </motion.p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Subtitle Transition */}
        {step === 2 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute -bottom-16 text-center text-xs text-orange-500/80 font-mono font-semibold"
          >
            Memuat Dashboard Mahasiswa JTIK...
          </motion.div>
        )}
      </div>

      {/* Modern Wave Loading Dots */}
      <div className="absolute bottom-16 flex space-x-2">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            initial={{ y: 0 }}
            animate={{ y: [-5, 5, -5] }}
            transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
            className="w-3 h-3 bg-orange-500 rounded-full"
          />
        ))}
      </div>

      <button
        onClick={onFinish}
        className="absolute bottom-6 text-xs text-slate-400 hover:text-orange-500 dark:text-zinc-600 dark:hover:text-orange-500 font-medium cursor-pointer transition-colors"
      >
        Lewati Animasi &rarr;
      </button>
    </div>
  );
};
