/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'student' | 'seller' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  nim: string;
  major: string;
  batch: string; // Angkatan
  avatar: string;
  role: UserRole;
  rating: number;
  reviewsCount: number;
  isVerified: boolean;
  balance: number;
  createdAt: string;
}

export type ProductType = 'barang' | 'sewa' | 'jasa';

export interface Product {
  id: string;
  type: ProductType;
  title: string;
  description: string;
  category: string;
  price: number;
  rentPeriod?: 'hari' | 'minggu'; // khusus 'sewa'
  image: string;
  ownerId: string;
  ownerName: string;
  ownerAvatar: string;
  status: 'tersedia' | 'disewa' | 'terjual' | 'habis';
  location: string;
  tags: string[];
  rating: number;
  reviewsCount: number;
  qualityRating: number;
  responseRating: number;
  honestyRating: number;
  createdAt: string;
}

export interface Transaction {
  id: string;
  productId: string;
  productTitle: string;
  productImage: string;
  productType: ProductType;
  price: number;
  total: number;
  buyerId: string;
  buyerName: string;
  sellerId: string;
  sellerName: string;
  status: 'pending' | 'diproses' | 'selesai' | 'dibatal';
  rentStartDate?: string; // Khusus sewa
  rentEndDate?: string;   // Khusus sewa
  notes?: string;
  ratingDone?: boolean;
  createdAt: string;
}

export interface Review {
  id: string;
  productId: string;
  transactionId: string;
  reviewerId: string;
  reviewerName: string;
  reviewerAvatar: string;
  text: string;
  ratingOverall: number;
  ratingQuality: number;
  ratingResponse: number;
  ratingHonesty: number;
  createdAt: string;
  replyText?: string;
  replyCreatedAt?: string;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  text: string;
  image?: string;
  createdAt: string;
}

export interface Chat {
  id: string;
  buyerId: string;
  buyerName: string;
  buyerAvatar: string;
  sellerId: string;
  sellerName: string;
  sellerAvatar: string;
  productId?: string;
  productTitle?: string;
  productPrice?: number;
  productType?: ProductType;
  productImage?: string;
  lastMessage?: string;
  updatedAt: string;
}

export interface Report {
  id: string;
  reporterId: string;
  reporterName: string;
  targetId: string;
  targetType: 'produk' | 'sewa' | 'jasa' | 'pengguna';
  targetTitle: string;
  reason: string;
  details: string;
  status: 'pending' | 'ditinjau' | 'diselesaikan';
  createdAt: string;
}

export interface FAQItem {
  question: string;
  answer: string;
  category: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'chat' | 'order' | 'rent' | 'system';
  link?: string;
  isRead: boolean;
  createdAt: string;
}

