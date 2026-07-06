/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FAQ_DATA } from '../data';
import { ChevronDown, ShieldAlert, CheckCircle, HelpCircle, MessageSquareWarning } from 'lucide-react';

export const FAQGuide: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<string>('Semua');
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const categories = ['Semua', 'Umum', 'Keamanan', 'Registrasi & Verifikasi', 'Sewa Alat', 'Penyedia Jasa'];

  const filteredFaqs = activeCategory === 'Semua' 
    ? FAQ_DATA 
    : FAQ_DATA.filter(f => f.category === activeCategory || (activeCategory === 'Registrasi & Verifikasi' && f.category === 'Registrasi & Verifikasi'));

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="space-y-12">
      {/* Safety Section Header */}
      <div className="bg-gradient-to-br from-orange-50 to-orange-100/50 dark:from-orange-950/10 dark:to-orange-950/5 border border-orange-200/50 dark:border-orange-900/30 rounded-3xl p-6 md:p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-6 opacity-10 pointer-events-none">
          <ShieldAlert className="w-40 h-40 text-orange-500" />
        </div>
        
        <div className="max-w-3xl">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-orange-100 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 text-xs font-semibold mb-4">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Panduan Keamanan Bertransaksi</span>
          </div>
          <h2 className="font-heading font-bold text-2xl md:text-3xl text-slate-900 dark:text-white leading-tight">
            Prioritaskan Transaksi Sehat & Aman di Kampus
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400 font-medium leading-relaxed">
            KampusMarket didirikan untuk mempermudah transaksi antar mahasiswa secara terpercaya. 
            Ikuti anjuran praktis ini demi keamanan bersama:
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            <div className="flex items-start space-x-3 bg-white dark:bg-zinc-900 p-4 rounded-2xl shadow-xs border border-slate-100 dark:border-zinc-800">
              <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-semibold text-slate-800 dark:text-zinc-200">COD di Area Ramai Kampus</h4>
                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5 leading-relaxed">
                  Lakukan serah terima di Perpus, Lab JTIK, atau Selasar Pinisi. Hindari COD di tempat sunyi atau di luar kampus malam hari.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3 bg-white dark:bg-zinc-900 p-4 rounded-2xl shadow-xs border border-slate-100 dark:border-zinc-800">
              <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-semibold text-slate-800 dark:text-zinc-200">Periksa Kualitas Barang / Alat</h4>
                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5 leading-relaxed">
                  Untuk alat sewa (seperti obeng, solder, multimeter), nyalakan dan uji fungsinya terlebih dahulu sebelum mengonfirmasi transaksi selesai.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3 bg-white dark:bg-zinc-900 p-4 rounded-2xl shadow-xs border border-slate-100 dark:border-zinc-800">
              <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-semibold text-slate-800 dark:text-zinc-200">Simulasikan KTM sebagai Jaminan</h4>
                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5 leading-relaxed">
                  Saat menyewa alat, serahkan foto KTM atau jaminan fisik ringan yang disepakati secara langsung untuk komitmen pengembalian tepat waktu.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3 bg-white dark:bg-zinc-900 p-4 rounded-2xl shadow-xs border border-slate-100 dark:border-zinc-800">
              <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-semibold text-slate-800 dark:text-zinc-200">Laporkan Konten Mencurigakan</h4>
                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5 leading-relaxed">
                  Gunakan tombol "Laporkan" pada kartu produk jika menemukan harga fiktif, deskripsi menipu, atau jasa yang melanggar kode etik akademik.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* FAQ Section */}
      <div>
        <div className="text-center max-w-xl mx-auto mb-8">
          <HelpCircle className="w-10 h-10 text-orange-500 mx-auto mb-2" />
          <h3 className="font-heading font-bold text-2xl text-slate-900 dark:text-white">Halaman FAQ</h3>
          <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1 font-medium">
            Temukan jawaban cepat atas pertanyaan yang sering diajukan mengenai sistem sewa, jual beli, dan moderasi.
          </p>
        </div>

        {/* Filter Categories */}
        <div className="flex flex-wrap gap-2 justify-center mb-8">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => {
                setActiveCategory(cat);
                setOpenIndex(null);
              }}
              className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                activeCategory === cat
                  ? 'bg-orange-500 border-orange-500 text-white shadow-md shadow-orange-500/15'
                  : 'bg-white dark:bg-zinc-900 border-slate-100 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:border-orange-300 dark:hover:border-orange-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* FAQ List Accordions */}
        <div className="max-w-2xl mx-auto space-y-3">
          {filteredFaqs.length === 0 ? (
            <div className="text-center py-10 bg-white dark:bg-zinc-900 rounded-3xl border border-slate-100 dark:border-zinc-800">
              <MessageSquareWarning className="w-12 h-12 text-slate-300 mx-auto" />
              <p className="text-sm text-slate-500 dark:text-zinc-400 mt-2 font-medium">Belum ada FAQ untuk kategori ini.</p>
            </div>
          ) : (
            filteredFaqs.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div 
                  key={idx}
                  className="bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-xs hover:border-orange-200 dark:hover:border-orange-950 transition-colors"
                >
                  <button
                    onClick={() => toggleAccordion(idx)}
                    className="w-full flex items-center justify-between p-5 text-left cursor-pointer"
                  >
                    <div>
                      <span className="text-[10px] font-bold text-orange-500 bg-orange-50 dark:bg-orange-950/20 px-2 py-0.5 rounded-full mb-2 inline-block uppercase tracking-wider">
                        {faq.category}
                      </span>
                      <h4 className="text-sm font-bold text-slate-800 dark:text-zinc-100">
                        {faq.question}
                      </h4>
                    </div>
                    <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform duration-300 shrink-0 ${isOpen ? 'rotate-180 text-orange-500' : ''}`} />
                  </button>
                  
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <div className="px-5 pb-5 pt-1 border-t border-slate-50 dark:border-zinc-900 text-xs text-slate-500 dark:text-zinc-400 font-medium leading-relaxed">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
