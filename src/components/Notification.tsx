/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useMarket } from '../context/MarketContext';

export const Notification: React.FC = () => {
  const { notification, clearNotification } = useMarket();

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        clearNotification();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [notification, clearNotification]);

  return (
    <AnimatePresence>
      {notification && (
        <motion.div
          initial={{ opacity: 0, y: -50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4 pointer-events-none"
        >
          <div className="pointer-events-auto flex items-start space-x-3 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 p-4 rounded-2xl shadow-xl shadow-slate-200/50 dark:shadow-none">
            {/* Icon based on status */}
            {notification.type === 'success' && (
              <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0 mt-0.5" />
            )}
            {notification.type === 'error' && (
              <AlertCircle className="w-6 h-6 text-rose-500 shrink-0 mt-0.5" />
            )}
            {notification.type === 'info' && (
              <Info className="w-6 h-6 text-orange-500 shrink-0 mt-0.5" />
            )}

            {/* Message Body */}
            <div className="flex-1">
              <p className="text-sm font-semibold text-slate-800 dark:text-zinc-100">
                {notification.type === 'success' ? 'Berhasil' : notification.type === 'error' ? 'Kesalahan' : 'Informasi'}
              </p>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1 font-medium leading-relaxed">
                {notification.message}
              </p>
            </div>

            {/* Close Button */}
            <button
              onClick={clearNotification}
              className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
