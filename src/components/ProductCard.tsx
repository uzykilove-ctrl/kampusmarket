/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { Product } from '../types';
import { useMarket } from '../context/MarketContext';
import { Star, MapPin, Heart, Calendar, FileText, Briefcase } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onOpenDetails?: (product: Product) => void;
  onClick?: () => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onOpenDetails, onClick }) => {
  const { wishlist, toggleWishlist, currentUser } = useMarket();

  const isFavorited = wishlist.includes(product.id);

  const handleClick = () => {
    if (onOpenDetails) {
      onOpenDetails(product);
    } else if (onClick) {
      onClick();
    }
  };

  // Formatting price in Indonesian Rupiah
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(price);
  };

  return (
    <motion.div 
      onClick={handleClick}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ 
        y: -8,
        scale: 1.015,
        boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.05), 0 10px 10px -5px rgba(0, 0, 0, 0.04)"
      }}
      transition={{ 
        type: "spring", 
        stiffness: 260, 
        damping: 20 
      }}
      className="group bg-white dark:bg-zinc-900 border border-slate-150 dark:border-zinc-800 rounded-3xl p-4 flex flex-col relative hover:border-orange-200 dark:hover:border-orange-500/30 transition-colors duration-300 cursor-pointer"
    >
      {/* Product Image and Overlay badges */}
      <div className="relative aspect-square w-full rounded-2xl mb-3 overflow-hidden bg-slate-100 dark:bg-zinc-800 shrink-0">
        <img 
          src={product.image} 
          alt={product.title} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
          referrerPolicy="no-referrer"
        />

        {/* Wishlist Button (Heart) */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          className={`absolute top-2 left-2 p-2 rounded-xl backdrop-blur-md shadow-xs transition-all cursor-pointer ${
            isFavorited 
              ? 'bg-red-500 text-white border-none scale-105 shadow-md shadow-red-500/20' 
              : 'bg-black/20 border-none text-white hover:bg-black/40'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${isFavorited ? 'fill-current' : ''}`} />
        </button>

        {/* Type Badges */}
        <div className="absolute top-2 right-2">
          {product.type === 'barang' && (
            <span className="bg-white/95 dark:bg-zinc-900/95 backdrop-blur px-2 py-1 rounded-lg text-[9px] font-extrabold uppercase tracking-wider text-orange-600 dark:text-orange-400 shadow-sm">
              BARANG
            </span>
          )}
          {product.type === 'sewa' && (
            <span className="bg-white/95 dark:bg-zinc-900/95 backdrop-blur px-2 py-1 rounded-lg text-[9px] font-extrabold uppercase tracking-wider text-purple-600 dark:text-purple-400 shadow-sm">
              SEWA
            </span>
          )}
          {product.type === 'jasa' && (
            <span className="bg-white/95 dark:bg-zinc-900/95 backdrop-blur px-2 py-1 rounded-lg text-[9px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 shadow-sm">
              JASA
            </span>
          )}
        </div>

        {/* Availability Badge */}
        <div className="absolute bottom-2 left-2">
          {product.status === 'tersedia' && (
            <span className="px-2 py-0.5 rounded-md bg-emerald-500/90 text-white text-[9px] font-bold tracking-wide">
              TERSEDIA
            </span>
          )}
          {product.status === 'disewa' && (
            <span className="px-2 py-0.5 rounded-md bg-blue-500/90 text-white text-[9px] font-bold tracking-wide">
              DISEWA
            </span>
          )}
          {product.status === 'terjual' && (
            <span className="px-2 py-0.5 rounded-md bg-zinc-500/90 text-white text-[9px] font-bold tracking-wide">
              TERJUAL
            </span>
          )}
          {product.status === 'habis' && (
            <span className="px-2 py-0.5 rounded-md bg-rose-500/90 text-white text-[9px] font-bold tracking-wide">
              HABIS
            </span>
          )}
        </div>
      </div>

      {/* Product Information */}
      <div className="flex-1 flex flex-col">
        <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider mb-1 block">
          {product.category}
        </span>
        
        <h4 className="text-sm font-bold text-slate-800 dark:text-zinc-100 group-hover:text-orange-500 transition-colors line-clamp-1 leading-snug">
          {product.title}
        </h4>

        {/* Tags */}
        <div className="flex flex-wrap gap-1 mt-2 mb-3">
          {product.tags.slice(0, 2).map((tag) => (
            <span 
              key={tag} 
              className="text-[9px] font-semibold bg-slate-50 dark:bg-zinc-800/60 text-slate-500 dark:text-zinc-400 px-2 py-0.5 rounded-md border border-slate-100/50 dark:border-zinc-800/30"
            >
              #{tag}
            </span>
          ))}
          {product.tags.length > 2 && (
            <span className="text-[9px] font-bold text-slate-400 dark:text-zinc-500 self-center">
              +{product.tags.length - 2}
            </span>
          )}
        </div>

        {/* Price & Rent period if sewa */}
        <div className="mt-auto pt-2.5 border-t border-slate-100 dark:border-zinc-800/50 flex items-center justify-between">
          <div>
            <span className="text-sm font-extrabold text-orange-600 dark:text-orange-500">
              {formatPrice(product.price)}
            </span>
            {product.type === 'sewa' && product.rentPeriod && (
              <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-semibold lowercase">
                /{product.rentPeriod}
              </span>
            )}
          </div>

          {/* Rating */}
          <div className="flex items-center space-x-1 bg-amber-50 dark:bg-amber-950/20 border border-amber-100/40 px-1.5 py-0.5 rounded-md shrink-0">
            <Star className="w-3 h-3 text-amber-500 fill-current" />
            <span className="text-[10px] font-extrabold text-amber-700 dark:text-amber-500">
              {product.rating}
            </span>
          </div>
        </div>

        {/* Footer info: Location & Owner */}
        <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-slate-100 dark:border-zinc-800/30">
          <div className="flex items-center space-x-1.5 min-w-0">
            <img 
              src={product.ownerAvatar} 
              alt={product.ownerName} 
              className="w-4 h-4 rounded-full object-cover border border-slate-200" 
            />
            <span className="text-[9px] text-slate-500 dark:text-zinc-400 font-semibold truncate max-w-[70px]">
              {product.ownerName}
            </span>
          </div>

          <div className="flex items-center space-x-0.5 text-slate-400 dark:text-zinc-500 min-w-0">
            <MapPin className="w-2.5 h-2.5 shrink-0" />
            <span className="text-[9px] font-semibold truncate max-w-[70px]">
              {product.location}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
