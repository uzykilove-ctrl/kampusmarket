/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Product, Transaction, Review, Chat, Message, Report, UserRole, AppNotification } from '../types';
import { DEFAULT_USERS, DEFAULT_PRODUCTS, DEFAULT_REVIEWS, DEFAULT_CHATS, DEFAULT_MESSAGES } from '../data';
import { db, auth } from '../lib/firebase';
import { 
  collection, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot
} from 'firebase/firestore';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
} from 'firebase/auth';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid || null,
      email: auth.currentUser?.email || null,
      emailVerified: auth.currentUser?.emailVerified || null,
      isAnonymous: auth.currentUser?.isAnonymous || null,
      tenantId: auth.currentUser?.tenantId || null,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}


interface MarketContextType {
  users: User[];
  currentUser: User | null;
  products: Product[];
  transactions: Transaction[];
  reviews: Review[];
  chats: Chat[];
  messages: Message[];
  reports: Report[];
  wishlist: string[];
  darkMode: boolean;
  notification: { message: string; type: 'success' | 'error' | 'info' } | null;
  notifications: AppNotification[];
  activeChatId: string | null;
  setActiveChatId: (id: string | null) => void;
  
  // Actions
  setDarkMode: (val: boolean) => void;
  showNotification: (message: string, type: 'success' | 'error' | 'info') => void;
  clearNotification: () => void;
  addNotification: (userId: string, title: string, message: string, type: AppNotification['type'], link?: string) => void;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  clearAllNotifications: () => void;
  
  // Auth
  registerUser: (name: string, email: string, nim: string, major: string, batch: string, password?: string) => Promise<boolean>;
  verifyNIMCode: (nim: string, code: string) => boolean;
  loginUser: (email: string, password?: string) => Promise<boolean>;
  logoutUser: () => Promise<void>;
  updateProfile: (name: string, major: string, batch: string, avatar: string) => void;
  switchUserRole: (role: UserRole) => void;
  depositBalance: (amount: number) => void;
  
  // Marketplace Actions
  addProduct: (product: Omit<Product, 'id' | 'ownerId' | 'ownerName' | 'ownerAvatar' | 'rating' | 'reviewsCount' | 'qualityRating' | 'responseRating' | 'honestyRating' | 'createdAt'>) => void;
  editProduct: (productId: string, updated: Partial<Product>) => void;
  deleteProduct: (productId: string) => void;
  toggleWishlist: (productId: string) => void;
  
  // Transactions
  createTransaction: (productId: string, options?: { rentStartDate?: string; rentEndDate?: string; notes?: string }) => boolean;
  updateTransactionStatus: (txId: string, status: Transaction['status']) => void;
  
  // Reviews
  addReview: (productId: string, txId: string, text: string, ratingOverall: number, ratingQuality: number, ratingResponse: number, ratingHonesty: number) => void;
  replyToReview: (reviewId: string, replyText: string) => Promise<void>;
  
  // Chats & Messaging
  getOrCreateChat: (productId: string) => string;
  sendMessage: (chatId: string, text: string) => void;
  
  // Admin & Reports
  createReport: (targetId: string, targetType: Report['targetType'], targetTitle: string, reason: string, details: string) => void;
  updateReportStatus: (reportId: string, status: Report['status']) => void;
  toggleUserVerification: (userId: string) => void;
  deleteProductAdmin: (productId: string) => void;
}

const MarketContext = createContext<MarketContextType | undefined>(undefined);

export const MarketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Database States
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [chats, setChats] = useState<Chat[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [darkMode, setDarkModeState] = useState<boolean>(false);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);


  // Initialize from Firebase Firestore and Local Cache
  useEffect(() => {
    // 1. Users Subscription
    const unsubscribeUsers = onSnapshot(collection(db, 'users'), async (snapshot) => {
      if (snapshot.empty) {
        for (const u of DEFAULT_USERS) {
          await setDoc(doc(db, 'users', u.id), u);
        }
      } else {
        const list = snapshot.docs.map(doc => doc.data() as User);
        setUsers(list);
        
        // Ensure all default users exist in firestore (e.g. rustihutti owner user)
        for (const u of DEFAULT_USERS) {
          if (!list.some(existingUser => existingUser.id === u.id)) {
            await setDoc(doc(db, 'users', u.id), u);
          }
        }
        
        // Update currentUser if still logged in
        const storedCurrentUser = localStorage.getItem('km_current_user');
        if (storedCurrentUser) {
          const parsed = JSON.parse(storedCurrentUser) as User;
          const updated = list.find(u => u.id === parsed.id);
          if (updated) {
            setCurrentUser(updated);
            localStorage.setItem('km_current_user', JSON.stringify(updated));
          }
        } else {
          const defaultUser = list.find(u => u.id === 'user_1') || list[0];
          setCurrentUser(defaultUser);
          localStorage.setItem('km_current_user', JSON.stringify(defaultUser));
        }
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'users');
    });

    // 2. Products Subscription
    const unsubscribeProducts = onSnapshot(collection(db, 'products'), async (snapshot) => {
      if (snapshot.empty) {
        for (const p of DEFAULT_PRODUCTS) {
          await setDoc(doc(db, 'products', p.id), p);
        }
      } else {
        const list = snapshot.docs.map(doc => doc.data() as Product);
        // Sort by createdAt descending
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setProducts(list);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'products');
    });

    // 3. Transactions Subscription
    const unsubscribeTx = onSnapshot(collection(db, 'transactions'), async (snapshot) => {
      if (snapshot.empty) {
        const mockTx: Transaction[] = [
          {
            id: 'tx_101',
            productId: 'prod_1',
            productTitle: 'Buku Pemrograman Web - Full Stack Javascript',
            productImage: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600',
            productType: 'barang',
            price: 65000,
            total: 65000,
            buyerId: 'user_1',
            buyerName: 'Andi Pratama',
            sellerId: 'user_2',
            sellerName: 'Riska Wahyuni',
            status: 'selesai',
            ratingDone: true,
            createdAt: '2026-06-29T10:00:00Z'
          },
          {
            id: 'tx_102',
            productId: 'prod_5',
            productTitle: 'Digital Multimeter & Oscilloscope Portable',
            productImage: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&q=80&w=600',
            productType: 'sewa',
            price: 15000,
            total: 30000,
            buyerId: 'user_3',
            buyerName: 'Budi Santoso',
            sellerId: 'user_5',
            sellerName: 'Siti Aminah',
            status: 'selesai',
            rentStartDate: '2026-07-01',
            rentEndDate: '2026-07-03',
            ratingDone: true,
            createdAt: '2026-07-01T08:00:00Z'
          },
          {
            id: 'tx_103',
            productId: 'prod_9',
            productTitle: 'Jasa Desain Poster Ilmiah / Banner Organisasi',
            productImage: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&q=80&w=600',
            productType: 'jasa',
            price: 45000,
            total: 45000,
            buyerId: 'user_1',
            buyerName: 'Andi Pratama',
            sellerId: 'user_2',
            sellerName: 'Riska Wahyuni',
            status: 'selesai',
            ratingDone: true,
            createdAt: '2026-06-14T09:00:00Z'
          }
        ];
        for (const t of mockTx) {
          await setDoc(doc(db, 'transactions', t.id), t);
        }
      } else {
        const list = snapshot.docs.map(doc => doc.data() as Transaction);
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setTransactions(list);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'transactions');
    });

    // 4. Reviews Subscription
    const unsubscribeReviews = onSnapshot(collection(db, 'reviews'), async (snapshot) => {
      if (snapshot.empty) {
        for (const r of DEFAULT_REVIEWS) {
          await setDoc(doc(db, 'reviews', r.id), r);
        }
      } else {
        const list = snapshot.docs.map(doc => doc.data() as Review);
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setReviews(list);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'reviews');
    });

    // 5. Chats Subscription
    const unsubscribeChats = onSnapshot(collection(db, 'chats'), async (snapshot) => {
      if (snapshot.empty) {
        for (const c of DEFAULT_CHATS) {
          await setDoc(doc(db, 'chats', c.id), c);
        }
      } else {
        const list = snapshot.docs.map(doc => doc.data() as Chat);
        list.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
        setChats(list);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'chats');
    });

    // 6. Reports Subscription
    const unsubscribeReports = onSnapshot(collection(db, 'reports'), async (snapshot) => {
      const list = snapshot.docs.map(doc => doc.data() as Report);
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setReports(list);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'reports');
    });

    // 7. Notifications Subscription
    const unsubscribeNotifications = onSnapshot(collection(db, 'notifications'), async (snapshot) => {
      if (snapshot.empty) {
        const initialNotifs: AppNotification[] = [
          {
            id: 'notif_init_1',
            userId: 'user_1',
            title: 'Selamat Datang di KampusMarket! 🎓',
            message: 'Lengkapi profil dan lakukan verifikasi NIM agar dapat mulai menawarkan barang bekas atau memesan jasa.',
            type: 'system',
            isRead: false,
            createdAt: new Date(Date.now() - 3600000).toISOString()
          },
          {
            id: 'notif_init_2',
            userId: 'user_1',
            title: 'Simulasi Sistem Real-Time Aktif 🔔',
            message: 'Anda akan menerima notifikasi langsung di sini apabila terdapat pesan chat baru atau perubahan status order.',
            type: 'system',
            isRead: true,
            createdAt: new Date(Date.now() - 7200000).toISOString()
          }
        ];
        for (const n of initialNotifs) {
          await setDoc(doc(db, 'notifications', n.id), n);
        }
      } else {
        const list = snapshot.docs.map(doc => doc.data() as AppNotification);
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setNotifications(list);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'notifications');
    });

    // Local-only states initialization
    const storedWishlist = localStorage.getItem('km_wishlist');
    if (storedWishlist) {
      setWishlist(JSON.parse(storedWishlist));
    }

    const savedTheme = localStorage.getItem('km_dark_mode');
    const isDark = savedTheme === 'true';
    setDarkModeState(isDark);
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    return () => {
      unsubscribeUsers();
      unsubscribeProducts();
      unsubscribeTx();
      unsubscribeReviews();
      unsubscribeChats();
      unsubscribeReports();
      unsubscribeNotifications();
    };
  }, []);

  // 8. Messages Subscription (runs when activeChatId changes)
  useEffect(() => {
    if (!activeChatId) {
      setMessages([]);
      return;
    }

    const unsubscribeMessages = onSnapshot(
      collection(db, 'chats', activeChatId, 'messages'),
      async (snapshot) => {
        if (snapshot.empty) {
          // Check if default messages exist for this chat
          const defaultMsgs = DEFAULT_MESSAGES.filter(m => m.chatId === activeChatId);
          if (defaultMsgs.length > 0) {
            for (const m of defaultMsgs) {
              await setDoc(doc(db, 'chats', activeChatId, 'messages', m.id), m);
            }
          } else {
            setMessages([]);
          }
        } else {
          const list = snapshot.docs.map(doc => doc.data() as Message);
          list.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
          setMessages(list);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, `chats/${activeChatId}/messages`);
      }
    );

    return () => unsubscribeMessages();
  }, [activeChatId]);

  // Simulated real-time background notification dispatcher
  useEffect(() => {
    if (!currentUser) return;

    // Trigger a simulated rental reminder shortly after loading/login
    const timer1 = setTimeout(() => {
      const rentalTitles = [
        'Solder Adjustable Temperature',
        'Obeng Set Kenmaster',
        'Kamera DSLR Canon 1200D',
        'Arduino Uno Project Kit'
      ];
      const randomTitle = rentalTitles[Math.floor(Math.random() * rentalTitles.length)];
      
      addNotification(
        currentUser.id,
        'Masa Sewa Berakhir ⚠️',
        `Masa sewa Anda untuk alat "${randomTitle}" akan berakhir dalam 4 jam. Harap kembalikan tepat waktu ke Lab JTIK!`,
        'rent'
      );
    }, 15000); // 15s delay

    // Trigger an educational/success tip
    const timer2 = setTimeout(() => {
      addNotification(
        currentUser.id,
        'Tips Jual-Beli Kampus 💡',
        'Lakukan transaksi COD di area publik kampus seperti Koridor JTIK, Perpustakaan, atau Kantin demi kenyamanan bersama.',
        'system'
      );
    }, 45000); // 45s delay

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [currentUser?.id]);

  // Synchronizers to local storage
  const syncUsers = (newUsers: User[]) => {

    setUsers(newUsers);
    localStorage.setItem('km_users', JSON.stringify(newUsers));
  };

  const syncNotifications = (newNotifs: AppNotification[]) => {
    setNotifications(newNotifs);
    localStorage.setItem('km_notifications', JSON.stringify(newNotifs));
  };


  const syncCurrentUser = (user: User | null) => {
    setCurrentUser(user);
    if (user) {
      localStorage.setItem('km_current_user', JSON.stringify(user));
      // update user in the list of all users too
      const updatedList = users.map(u => u.id === user.id ? user : u);
      syncUsers(updatedList);
    } else {
      localStorage.removeItem('km_current_user');
    }
  };

  const syncProducts = (newProducts: Product[]) => {
    setProducts(newProducts);
    localStorage.setItem('km_products', JSON.stringify(newProducts));
  };

  const syncTransactions = (newTx: Transaction[]) => {
    setTransactions(newTx);
    localStorage.setItem('km_transactions', JSON.stringify(newTx));
  };

  const syncReviews = (newReviews: Review[]) => {
    setReviews(newReviews);
    localStorage.setItem('km_reviews', JSON.stringify(newReviews));
  };

  const syncChats = (newChats: Chat[]) => {
    setChats(newChats);
    localStorage.setItem('km_chats', JSON.stringify(newChats));
  };

  const syncMessages = (newMsgs: Message[]) => {
    setMessages(newMsgs);
    localStorage.setItem('km_messages', JSON.stringify(newMsgs));
  };

  const syncReports = (newReports: Report[]) => {
    setReports(newReports);
    localStorage.setItem('km_reports', JSON.stringify(newReports));
  };

  const syncWishlist = (newWish: string[]) => {
    setWishlist(newWish);
    localStorage.setItem('km_wishlist', JSON.stringify(newWish));
  };

  // Dark Mode Toggle
  const setDarkMode = (val: boolean) => {
    setDarkModeState(val);
    localStorage.setItem('km_dark_mode', String(val));
    if (val) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  // Toast Notification Helpers
  const showNotification = (message: string, type: 'success' | 'error' | 'info') => {
    setNotification({ message, type });
  };

  const clearNotification = () => {
    setNotification(null);
  };

  const addNotification = async (userId: string, title: string, message: string, type: AppNotification['type'], link?: string) => {
    const newNotif: AppNotification = {
      id: `notif_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      userId,
      title,
      message,
      type,
      link: link || '',
      isRead: false,
      createdAt: new Date().toISOString()
    };
    
    // We update state first and load latest notifications to prevent any closure issues
    setNotifications(prev => {
      const updated = [newNotif, ...prev];
      localStorage.setItem('km_notifications', JSON.stringify(updated));
      return updated;
    });

    // Write to Firestore
    await setDoc(doc(db, 'notifications', newNotif.id), newNotif);
    
    // If the recipient is the currently active logged-in user, we can also flash a slide-in toast!
    if (currentUser && currentUser.id === userId) {
      showNotification(`${title} - ${message}`, 'info');
    }
  };

  const markNotificationAsRead = async (id: string) => {
    setNotifications(prev => {
      const updated = prev.map(n => n.id === id ? { ...n, isRead: true } : n);
      localStorage.setItem('km_notifications', JSON.stringify(updated));
      return updated;
    });
    await updateDoc(doc(db, 'notifications', id), { isRead: true });
  };

  const markAllNotificationsAsRead = async () => {
    if (!currentUser) return;
    const userNotifs = notifications.filter(n => n.userId === currentUser.id);
    setNotifications(prev => {
      const updated = prev.map(n => n.userId === currentUser.id ? { ...n, isRead: true } : n);
      localStorage.setItem('km_notifications', JSON.stringify(updated));
      return updated;
    });
    for (const n of userNotifs) {
      await updateDoc(doc(db, 'notifications', n.id), { isRead: true });
    }
    showNotification('Semua notifikasi ditandai telah dibaca.', 'success');
  };

  const clearAllNotifications = async () => {
    if (!currentUser) return;
    const userNotifs = notifications.filter(n => n.userId === currentUser.id);
    setNotifications(prev => {
      const updated = prev.filter(n => n.userId !== currentUser.id);
      localStorage.setItem('km_notifications', JSON.stringify(updated));
      return updated;
    });
    for (const n of userNotifs) {
      await deleteDoc(doc(db, 'notifications', n.id));
    }
    showNotification('Semua riwayat notifikasi berhasil dibersihkan.', 'info');
  };


  // ==========================================
  // AUTHENTICATION SIMULATOR
  // ==========================================

  const registerUser = async (name: string, email: string, nim: string, major: string, batch: string, password?: string): Promise<boolean> => {
    // Validate NIM
    if (!/^\d{12}$/.test(nim)) {
      showNotification('Format NIM tidak valid. NIM harus berupa 12 digit angka.', 'error');
      return false;
    }
    // Check if NIM already registered locally
    const exists = users.some(u => u.nim === nim);
    if (exists) {
      showNotification('NIM sudah terdaftar!', 'error');
      return false;
    }

    try {
      let userId = `user_${Date.now()}`;
      if (password) {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        userId = userCredential.user.uid;
      }

      const newUser: User = {
        id: userId,
        name,
        email,
        nim,
        major,
        batch,
        avatar: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 900000)}?auto=format&fit=crop&q=80&w=120`,
        role: 'student',
        rating: 5.0,
        reviewsCount: 0,
        isVerified: false, // Must enter simulation OTP code
        balance: 100000, // default welcome balance Rp 100.000
        createdAt: new Date().toISOString()
      };

      // Save to Firestore
      await setDoc(doc(db, 'users', newUser.id), newUser);

      const updatedUsers = [...users, newUser];
      syncUsers(updatedUsers);
      syncCurrentUser(newUser);
      
      // Send OTP code via notification
      setTimeout(() => {
        addNotification(
          userId,
          'Verifikasi Identitas JTIK 🔑',
          'Kode verifikasi Anda adalah 8321. Masukkan kode ini atau klik tautan verifikasi instan di profil Anda untuk membuka fitur lapak penuh.',
          'system'
        );
      }, 800);

      showNotification('Pendaftaran berhasil! Akun Anda terintegrasi dengan Firebase Auth.', 'success');
      return true;
    } catch (err: any) {
      console.error(err);
      let errMsg = 'Gagal melakukan registrasi.';
      if (err.code === 'auth/email-already-in-use') {
        errMsg = 'Email tersebut sudah terdaftar!';
      } else if (err.code === 'auth/weak-password') {
        errMsg = 'Password terlalu lemah! Minimal 6 karakter.';
      } else if (err.code === 'auth/invalid-email') {
        errMsg = 'Format email tidak valid.';
      } else if (err.message) {
        errMsg = err.message;
      }
      showNotification(errMsg, 'error');
      return false;
    }
  };

  const verifyNIMCode = async (nim: string, code: string): Promise<boolean> => {
    // Any 4 digit code works for simulation, but we specify 8321 or any 4 digit code.
    if (/^\d{4}$/.test(code)) {
      const updatedUsers = await Promise.all(users.map(async (u) => {
        if (u.nim === nim) {
          const updatedUser = { ...u, isVerified: true };
          await setDoc(doc(db, 'users', u.id), updatedUser);
          return updatedUser;
        }
        return u;
      }));
      syncUsers(updatedUsers);
      
      const targetUser = users.find(u => u.nim === nim);
      if (targetUser) {
        addNotification(
          targetUser.id,
          'Verifikasi Berhasil! 🎉',
          'Selamat, akun akademik Mahasiswa Anda telah diverifikasi secara penuh. Anda kini dapat memposting produk, menyewa alat, dan memesan jasa.',
          'system'
        );
      }
      
      if (currentUser && currentUser.nim === nim) {
        syncCurrentUser({ ...currentUser, isVerified: true });
      }
      showNotification('NIM Anda berhasil diverifikasi secara akademis!', 'success');
      return true;
    } else {
      showNotification('Kode verifikasi salah! Gunakan kode 4-digit angka (contoh: 8321)', 'error');
      return false;
    }
  };


  const loginUser = async (email: string, password?: string): Promise<boolean> => {
    try {
      if (password) {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const uid = userCredential.user.uid;
        const found = users.find(u => u.id === uid);
        if (found) {
          syncCurrentUser(found);
          showNotification(`Selamat datang kembali, ${found.name}!`, 'success');
          return true;
        } else {
          // Fallback if Auth is ok but Firestore is slow or doc missing
          const emailPrefix = email.split('@')[0];
          const defaultUser: User = {
            id: uid,
            name: emailPrefix.charAt(0).toUpperCase() + emailPrefix.slice(1),
            email: email,
            nim: Math.floor(100000000000 + Math.random() * 900000000000).toString(),
            major: 'Teknik Informatika',
            batch: '2024',
            avatar: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 900000)}?auto=format&fit=crop&q=80&w=120`,
            role: 'student',
            rating: 5.0,
            reviewsCount: 0,
            isVerified: false,
            balance: 100000,
            createdAt: new Date().toISOString()
          };
          await setDoc(doc(db, 'users', uid), defaultUser);
          syncCurrentUser(defaultUser);
          showNotification(`Selamat datang kembali, ${defaultUser.name}!`, 'success');
          return true;
        }
      } else {
        // Instant login option
        const found = users.find(u => u.email.toLowerCase() === email.toLowerCase());
        if (found) {
          syncCurrentUser(found);
          showNotification(`Selamat datang kembali, ${found.name}! (Simulasi)`, 'success');
          return true;
        } else {
          showNotification('Email tidak ditemukan. Silakan registrasi dengan password.', 'error');
          return false;
        }
      }
    } catch (err: any) {
      console.error(err);
      let errMsg = 'Gagal masuk akun.';
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        errMsg = 'Email atau password salah!';
      } else if (err.message) {
        errMsg = err.message;
      }
      showNotification(errMsg, 'error');
      return false;
    }
  };

  const logoutUser = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Error signing out:', err);
    }
    syncCurrentUser(null);
    showNotification('Anda telah keluar dari aplikasi.', 'info');
  };

  const updateProfile = async (name: string, major: string, batch: string, avatar: string) => {
    if (!currentUser) return;
    const updated = { ...currentUser, name, major, batch, avatar };
    await setDoc(doc(db, 'users', currentUser.id), updated);
    syncCurrentUser(updated);
    showNotification('Profil berhasil diperbarui!', 'success');
  };

  const switchUserRole = async (role: UserRole) => {
    if (!currentUser) return;
    const updated = { ...currentUser, role };
    await setDoc(doc(db, 'users', currentUser.id), updated);
    syncCurrentUser(updated);
    showNotification(`Peran berhasil dialihkan menjadi: ${role === 'admin' ? 'Administrator' : role === 'seller' ? 'Penjual & Jasa' : 'Mahasiswa Umum'}`, 'info');
  };

  const depositBalance = async (amount: number) => {
    if (!currentUser) return;
    const updated = { ...currentUser, balance: currentUser.balance + amount };
    await setDoc(doc(db, 'users', currentUser.id), updated);
    syncCurrentUser(updated);
    showNotification(`Top-up saldo berhasil! Tambahan Rp ${amount.toLocaleString('id-ID')}`, 'success');
  };

  // ==========================================
  // MARKETPLACE ACTIONS
  // ==========================================

  const addProduct = async (productData: Omit<Product, 'id' | 'ownerId' | 'ownerName' | 'ownerAvatar' | 'rating' | 'reviewsCount' | 'qualityRating' | 'responseRating' | 'honestyRating' | 'createdAt'>) => {
    if (!currentUser) {
      showNotification('Anda harus login terlebih dahulu.', 'error');
      return;
    }

    if (!currentUser.isVerified) {
      showNotification('Lapak diblokir! Akun Anda belum terverifikasi secara akademis. Silakan selesaikan verifikasi NIM di halaman Profil terlebih dahulu.', 'error');
      return;
    }

    const newProduct: Product = {
      ...productData,
      id: `prod_${Date.now()}`,
      ownerId: currentUser.id,
      ownerName: currentUser.name,
      ownerAvatar: currentUser.avatar,
      rating: 5.0,
      reviewsCount: 0,
      qualityRating: 5.0,
      responseRating: 5.0,
      honestyRating: 5.0,
      createdAt: new Date().toISOString()
    };

    // Save to Firestore
    await setDoc(doc(db, 'products', newProduct.id), newProduct);

    const updated = [newProduct, ...products];
    syncProducts(updated);
    showNotification(`Berhasil memposting ${productData.type === 'barang' ? 'barang' : productData.type === 'sewa' ? 'alat sewa' : 'jasa'} baru!`, 'success');
  };


  const editProduct = async (productId: string, updatedFields: Partial<Product>) => {
    const updated = await Promise.all(products.map(async (p) => {
      if (p.id === productId) {
        const updatedProduct = { ...p, ...updatedFields };
        await setDoc(doc(db, 'products', productId), updatedProduct);
        return updatedProduct;
      }
      return p;
    }));
    syncProducts(updated);
    showNotification('Data produk berhasil diperbarui!', 'success');
  };

  const deleteProduct = async (productId: string) => {
    await deleteDoc(doc(db, 'products', productId));
    const updated = products.filter(p => p.id !== productId);
    syncProducts(updated);
    showNotification('Produk berhasil dihapus.', 'info');
  };

  const toggleWishlist = (productId: string) => {
    if (!currentUser) {
      showNotification('Silakan login untuk menyimpan produk favorit.', 'error');
      return;
    }
    let newWish = [...wishlist];
    if (wishlist.includes(productId)) {
      newWish = wishlist.filter(id => id !== productId);
      showNotification('Dihapus dari wishlist.', 'info');
    } else {
      newWish.push(productId);
      showNotification('Ditambahkan ke wishlist!', 'success');
    }
    syncWishlist(newWish);
  };

  // ==========================================
  // TRANSACTION ENGINE
  // ==========================================

  const createTransaction = async (productId: string, options?: { rentStartDate?: string; rentEndDate?: string; notes?: string }): Promise<boolean> => {
    if (!currentUser) {
      showNotification('Anda harus login untuk melakukan transaksi.', 'error');
      return false;
    }

    if (!currentUser.isVerified) {
      showNotification('Transaksi diblokir! Akun Anda belum terverifikasi secara akademis. Silakan selesaikan verifikasi NIM di halaman Profil terlebih dahulu.', 'error');
      return false;
    }

    const product = products.find(p => p.id === productId);
    if (!product) return false;


    if (product.ownerId === currentUser.id) {
      showNotification('Anda tidak bisa membeli/menyewa barang milik sendiri.', 'error');
      return false;
    }

    if (product.status !== 'tersedia') {
      showNotification('Barang/jasa ini sedang tidak tersedia.', 'error');
      return false;
    }

    // Calculate total cost
    let total = product.price;
    if (product.type === 'sewa' && options?.rentStartDate && options?.rentEndDate) {
      const start = new Date(options.rentStartDate);
      const end = new Date(options.rentEndDate);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;
      total = product.price * diffDays;
    }

    // Check balance
    if (currentUser.balance < total) {
      showNotification(`Saldo tidak mencukupi! Total transaksi Rp ${total.toLocaleString('id-ID')}, saldo Anda Rp ${currentUser.balance.toLocaleString('id-ID')}. Silakan top-up terlebih dahulu di halaman profil.`, 'error');
      return false;
    }

    // Proceed with transaction
    const txId = `tx_${Date.now()}`;
    const newTx: Transaction = {
      id: txId,
      productId: product.id,
      productTitle: product.title,
      productImage: product.image,
      productType: product.type,
      price: product.price,
      total,
      buyerId: currentUser.id,
      buyerName: currentUser.name,
      sellerId: product.ownerId,
      sellerName: product.ownerName,
      status: 'pending',
      ...(options?.rentStartDate && { rentStartDate: options.rentStartDate }),
      ...(options?.rentEndDate && { rentEndDate: options.rentEndDate }),
      ...(options?.notes && { notes: options.notes }),
      ratingDone: false,
      createdAt: new Date().toISOString()
    };

    // Deduct buyer balance
    const updatedBuyer = { ...currentUser, balance: currentUser.balance - total };
    await setDoc(doc(db, 'users', currentUser.id), updatedBuyer);
    syncCurrentUser(updatedBuyer);

    // Update product status (if goods/rental)
    if (product.type === 'barang') {
      await editProduct(product.id, { status: 'habis' });
    } else if (product.type === 'sewa') {
      await editProduct(product.id, { status: 'disewa' });
    }

    // Save transaction to Firestore
    await setDoc(doc(db, 'transactions', txId), newTx);

    // Add transaction to database
    syncTransactions([newTx, ...transactions]);
    
    // Create automatic chat session
    const chatId = getOrCreateChat(product.id);
    
    // Send automated greeting message
    const welcomeMsg: Message = {
      id: `msg_welcome_${Date.now()}`,
      chatId,
      senderId: 'system',
      text: `🔔 SISTEM: Transaksi baru diajukan oleh ${currentUser.name}! Status: PENDING. Total: Rp ${total.toLocaleString('id-ID')}. Silakan hubungi penjual untuk mengatur serah terima barang secara COD.`,
      createdAt: new Date().toISOString()
    };
    await setDoc(doc(db, 'chats', chatId, 'messages', welcomeMsg.id), welcomeMsg);
    syncMessages([...messages, welcomeMsg]);

    // Send Real-Time Notification to Seller
    await addNotification(
      product.ownerId,
      product.type === 'sewa' ? 'Booking Sewa Alat Masuk! 🔧' : product.type === 'jasa' ? 'Pemesanan Jasa Baru! 💼' : 'Pesanan Barang Masuk! 🛒',
      `${currentUser.name} memesan "${product.title}" senilai Rp ${total.toLocaleString('id-ID')}.`,
      product.type === 'sewa' ? 'rent' : 'order'
    );

    showNotification(`Transaksi berhasil diajukan! Menunggu persetujuan dari ${product.ownerName}`, 'success');
    return true;
  };

  const updateTransactionStatus = async (txId: string, status: Transaction['status']) => {
    const tx = transactions.find(t => t.id === txId);
    if (!tx) return;

    // Update Transaction status in Firestore
    await updateDoc(doc(db, 'transactions', txId), { status });

    const updatedTx = transactions.map(t => {
      if (t.id === txId) {
        return { ...t, status };
      }
      return t;
    });
    syncTransactions(updatedTx);

    // Update product status if transaction is cancelled
    if (status === 'dibatal') {
      // Return money to buyer
      const buyer = users.find(u => u.id === tx.buyerId);
      if (buyer) {
        const updatedUsers = await Promise.all(users.map(async (u) => {
          if (u.id === buyer.id) {
            const updatedUser = { ...u, balance: u.balance + tx.total };
            await setDoc(doc(db, 'users', u.id), updatedUser);
            return updatedUser;
          }
          return u;
        }));
        syncUsers(updatedUsers);
        if (currentUser && currentUser.id === buyer.id) {
          syncCurrentUser({ ...currentUser, balance: currentUser.balance + tx.total });
        }
      }

      // Re-enable product
      const product = products.find(p => p.id === tx.productId);
      if (product) {
        await editProduct(product.id, { status: 'tersedia' });
      }

      // Notify Buyer & Seller
      await addNotification(
        tx.buyerId,
        'Transaksi Dibatalkan ❌',
        `Transaksi untuk "${tx.productTitle}" telah dibatalkan. Saldo Rp ${tx.total.toLocaleString('id-ID')} dikembalikan ke akun Anda.`,
        'order'
      );
      await addNotification(
        tx.sellerId,
        'Transaksi Dibatalkan ❌',
        `Transaksi untuk "${tx.productTitle}" oleh ${tx.buyerName} telah dibatalkan.`,
        'order'
      );

      showNotification('Transaksi telah dibatalkan. Saldo dikembalikan ke pembeli.', 'info');
    }

    // Add money to seller if transaction completed
    if (status === 'selesai') {
      const seller = users.find(u => u.id === tx.sellerId);
      if (seller) {
        const updatedUsers = await Promise.all(users.map(async (u) => {
          if (u.id === seller.id) {
            const updatedUser = { ...u, balance: u.balance + tx.total };
            await setDoc(doc(db, 'users', u.id), updatedUser);
            return updatedUser;
          }
          return u;
        }));
        syncUsers(updatedUsers);
        if (currentUser && currentUser.id === seller.id) {
          syncCurrentUser({ ...currentUser, balance: currentUser.balance + tx.total });
        }
      }

      // Notify Buyer & Seller
      await addNotification(
        tx.buyerId,
        'Transaksi Sukses! 🎉',
        `Transaksi untuk "${tx.productTitle}" telah selesai. Silakan berikan review & ulasan bintang untuk seller!`,
        'order'
      );
      await addNotification(
        tx.sellerId,
        'Dana Diterima! 💰',
        `Transaksi untuk "${tx.productTitle}" telah selesai. Saldo sebesar Rp ${tx.total.toLocaleString('id-ID')} telah dikreditkan ke akun Anda.`,
        'order'
      );

      // If it is a rental, we can also mark the product back to 'tersedia' after completion, or leave it. 
      // Let's make it returned (tersedia) once transaction completes so they can rent it again!
      if (tx.productType === 'sewa') {
        const product = products.find(p => p.id === tx.productId);
        if (product) {
          await editProduct(product.id, { status: 'tersedia' });
        }
      } else if (tx.productType === 'barang') {
        const product = products.find(p => p.id === tx.productId);
        if (product) {
          await editProduct(product.id, { status: 'terjual' });
        }
      }

      showNotification('Transaksi selesai! Pendapatan telah diteruskan ke saldo Anda.', 'success');
    }

    if (status === 'diproses') {
      // Notify Buyer
      await addNotification(
        tx.buyerId,
        'Pesanan Disetujui! ✅',
        `Penjual telah menyetujui pesanan Anda untuk "${tx.productTitle}". Silakan hubungi penjual untuk menyepakati lokasi COD Kampus.`,
        'order'
      );
      await addNotification(
        tx.sellerId,
        'Pesanan Diproses 📦',
        `Anda menyetujui pesanan untuk "${tx.productTitle}". Hubungi ${tx.buyerName} untuk janjian COD.`,
        'order'
      );
    }

    // Post to system chat notification
    const chatId = getOrCreateChat(tx.productId);
    const notificationText = status === 'diproses' 
      ? `🔔 SISTEM: Transaksi disetujui oleh Penjual! Saat ini pesanan sedang DIPROSES.`
      : status === 'selesai'
      ? `🔔 SISTEM: Transaksi telah SELESAI. Dana diteruskan ke penjual. Terima kasih telah menggunakan KampusMarket!`
      : `❌ SISTEM: Transaksi telah DIBATALKAN. Dana dikembalikan ke saldo pembeli.`;

    const statusMsg: Message = {
      id: `msg_status_${Date.now()}`,
      chatId,
      senderId: 'system',
      text: notificationText,
      createdAt: new Date().toISOString()
    };
    await setDoc(doc(db, 'chats', chatId, 'messages', statusMsg.id), statusMsg);
    syncMessages([...messages, statusMsg]);
  };


  // ==========================================
  // REVIEW ENGINE
  // ==========================================

  const addReview = async (
    productId: string, 
    txId: string, 
    text: string, 
    ratingOverall: number, 
    ratingQuality: number, 
    ratingResponse: number, 
    ratingHonesty: number
  ) => {
    if (!currentUser) return;

    const newReview: Review = {
      id: `rev_${Date.now()}`,
      productId,
      transactionId: txId,
      reviewerId: currentUser.id,
      reviewerName: currentUser.name,
      reviewerAvatar: currentUser.avatar,
      text,
      ratingOverall,
      ratingQuality,
      ratingResponse,
      ratingHonesty,
      createdAt: new Date().toISOString()
    };

    // Save review to Firestore
    await setDoc(doc(db, 'reviews', newReview.id), newReview);

    // Update reviews database
    const updatedReviews = [newReview, ...reviews];
    syncReviews(updatedReviews);

    // Update product average rating
    const productReviews = updatedReviews.filter(r => r.productId === productId);
    const overallAvg = productReviews.reduce((sum, r) => sum + r.ratingOverall, 0) / productReviews.length;
    const qualityAvg = productReviews.reduce((sum, r) => sum + r.ratingQuality, 0) / productReviews.length;
    const responseAvg = productReviews.reduce((sum, r) => sum + r.ratingResponse, 0) / productReviews.length;
    const honestyAvg = productReviews.reduce((sum, r) => sum + r.ratingHonesty, 0) / productReviews.length;

    await editProduct(productId, {
      rating: parseFloat(overallAvg.toFixed(1)),
      reviewsCount: productReviews.length,
      qualityRating: parseFloat(qualityAvg.toFixed(1)),
      responseRating: parseFloat(responseAvg.toFixed(1)),
      honestyRating: parseFloat(honestyAvg.toFixed(1))
    });

    // Mark transaction rating as done in Firestore and state
    await updateDoc(doc(db, 'transactions', txId), { ratingDone: true });

    const updatedTx = transactions.map(t => {
      if (t.id === txId) {
        return { ...t, ratingDone: true };
      }
      return t;
    });
    syncTransactions(updatedTx);

    // Update owner user rating as well
    const product = products.find(p => p.id === productId);
    if (product) {
      const ownerId = product.ownerId;
      const ownerProducts = products.filter(p => p.ownerId === ownerId);
      const ownerProductIds = ownerProducts.map(p => p.id);
      const ownerReviews = updatedReviews.filter(r => ownerProductIds.includes(r.productId));
      const ownerAvg = ownerReviews.reduce((sum, r) => sum + r.ratingOverall, 0) / (ownerReviews.length || 1);

      const updatedUsers = await Promise.all(users.map(async (u) => {
        if (u.id === ownerId) {
          const updatedUser = {
            ...u,
            rating: parseFloat(ownerAvg.toFixed(1)),
            reviewsCount: ownerReviews.length
          };
          await setDoc(doc(db, 'users', ownerId), updatedUser);
          return updatedUser;
        }
        return u;
      }));
      syncUsers(updatedUsers);
    }

    showNotification('Ulasan Anda berhasil dikirim! Terima kasih atas feedback-nya.', 'success');
  };

  const replyToReview = async (reviewId: string, replyText: string) => {
    if (!currentUser) return;

    try {
      await updateDoc(doc(db, 'reviews', reviewId), {
        replyText,
        replyCreatedAt: new Date().toISOString()
      });

      const updatedReviews = reviews.map(r => {
        if (r.id === reviewId) {
          return {
            ...r,
            replyText,
            replyCreatedAt: new Date().toISOString()
          };
        }
        return r;
      });
      syncReviews(updatedReviews);
      showNotification('Balasan ulasan berhasil dikirim!', 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `reviews/${reviewId}`);
    }
  };

  // ==========================================
  // CHAT & MESSAGING ENGINE
  // ==========================================

  const getOrCreateChat = (productId: string): string => {
    if (!currentUser) return '';
    const product = products.find(p => p.id === productId);
    if (!product) return '';

    // Check if chat session already exists between this buyer and seller on this product
    const existing = chats.find(c => 
      c.productId === productId && 
      ((c.buyerId === currentUser.id && c.sellerId === product.ownerId) ||
       (c.buyerId === product.ownerId && c.sellerId === currentUser.id))
    );

    if (existing) {
      return existing.id;
    }

    // Create new chat
    const chatId = `chat_${Date.now()}`;
    const newChat: Chat = {
      id: chatId,
      buyerId: currentUser.id,
      buyerName: currentUser.name,
      buyerAvatar: currentUser.avatar,
      sellerId: product.ownerId,
      sellerName: product.ownerName,
      sellerAvatar: product.ownerAvatar,
      productId: product.id,
      productTitle: product.title,
      productPrice: product.price,
      productType: product.type,
      productImage: product.image,
      lastMessage: 'Memulai percakapan tentang barang ini...',
      updatedAt: new Date().toISOString()
    };

    // Save Chat in Firestore fire-and-forget
    setDoc(doc(db, 'chats', chatId), newChat);

    syncChats([newChat, ...chats]);
    return chatId;
  };

  const sendMessage = async (chatId: string, text: string) => {
    if (!currentUser) return;

    const newMessage: Message = {
      id: `m_${Date.now()}`,
      chatId,
      senderId: currentUser.id,
      text,
      createdAt: new Date().toISOString()
    };

    // Save message to subcollection in Firestore
    await setDoc(doc(db, 'chats', chatId, 'messages', newMessage.id), newMessage);

    const newMsgs = [...messages, newMessage];
    syncMessages(newMsgs);

    // Update last message in the Chat list
    const chatSession = chats.find(c => c.id === chatId);
    const updatedChats = await Promise.all(chats.map(async (c) => {
      if (c.id === chatId) {
        const updatedChat = {
          ...c,
          lastMessage: text,
          updatedAt: new Date().toISOString()
        };
        await setDoc(doc(db, 'chats', chatId), updatedChat);
        return updatedChat;
      }
      return c;
    }));
    syncChats(updatedChats);

    // SIMULATED AUTO RESPONSE FROM OTHER STUDENTS
    // If the sender is the currentUser, simulate an automatic, contextual response from the other party
    if (chatSession) {
      const recipientId = chatSession.buyerId === currentUser.id ? chatSession.sellerId : chatSession.buyerId;
      
      // Send Real-Time Notification to Recipient
      if (recipientId !== 'system') {
        await addNotification(
          recipientId,
          `Pesan Baru dari ${currentUser.name} 💬`,
          text.length > 55 ? `${text.substring(0, 55)}...` : text,
          'chat'
        );
      }

      // Don't auto-respond if recipient is a real system notifier
      if (recipientId !== 'system') {
        const recipientName = chatSession.buyerId === currentUser.id ? chatSession.sellerName : chatSession.buyerName;
        
        setTimeout(async () => {
          let replyText = `Halo! Terima kasih atas pesan Anda. Saya akan segera membalasnya setelah selesai kelas ya.`;
          
          const lowercaseText = text.toLowerCase();
          if (lowercaseText.includes('cod') || lowercaseText.includes('ketemu')) {
            replyText = `Bisa COD kok! Biasanya saya free setelah jam kuliah jam 14:00 siang di koridor JTIK atau depan Perpus Parangtambung. Kamu bisanya jam berapa?`;
          } else if (lowercaseText.includes('harga') || lowercaseText.includes('nego') || lowercaseText.includes('diskon')) {
            replyText = `Harganya sudah pas/murah banget nih kak, soalnya kondisinya masih sangat terawat. Tapi kalau ambil beberapa produk sekaligus, nanti saya kasih diskon tipis deh.`;
          } else if (lowercaseText.includes('ready') || lowercaseText.includes('masih ada')) {
            replyText = `Iya kak, masih ada dan ready siap diambil. Silakan langsung diajukan pesanan/booking lewat aplikasi ya biar aman!`;
          } else if (lowercaseText.includes('spek') || lowercaseText.includes('kondisi')) {
            replyText = `Kondisinya persis seperti di foto dan deskripsi kak. Sangat fungsional dan terawat. Nanti pas ketemu COD-an bisa kamu cek sepuasnya kok sebelum bayar.`;
          }

          const responseMessage: Message = {
            id: `m_auto_${Date.now()}`,
            chatId,
            senderId: recipientId,
            text: replyText,
            createdAt: new Date().toISOString()
          };

          // Save responseMessage to Firestore subcollection
          await setDoc(doc(db, 'chats', chatId, 'messages', responseMessage.id), responseMessage);

          setMessages(prev => {
            const list = [...prev, responseMessage];
            localStorage.setItem('km_messages', JSON.stringify(list));
            return list;
          });

          setChats(prev => {
            const list = prev.map(c => {
              if (c.id === chatId) {
                const updatedChat = {
                  ...c,
                  lastMessage: replyText,
                  updatedAt: new Date().toISOString()
                };
                setDoc(doc(db, 'chats', chatId), updatedChat);
                return updatedChat;
              }
              return c;
            });
            localStorage.setItem('km_chats', JSON.stringify(list));
            return list;
          });

          // Trigger simulated notification back to active currentUser!
          await addNotification(
            currentUser.id,
            `Pesan dari ${recipientName} 💬`,
            replyText.length > 55 ? `${replyText.substring(0, 55)}...` : replyText,
            'chat'
          );

        }, 1500);
      }
    }
  };


  // ==========================================
  // ADMIN & SYSTEM MODERATION ACTIONS
  // ==========================================

  const createReport = async (targetId: string, targetType: Report['targetType'], targetTitle: string, reason: string, details: string) => {
    if (!currentUser) return;

    const newReport: Report = {
      id: `rep_${Date.now()}`,
      reporterId: currentUser.id,
      reporterName: currentUser.name,
      targetId,
      targetType,
      targetTitle,
      reason,
      details,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    // Save report to Firestore
    await setDoc(doc(db, 'reports', newReport.id), newReport);

    syncReports([newReport, ...reports]);
    showNotification('Laporan konten berhasil diajukan. Tim Admin/Laboran akan memverifikasi dalam waktu dekat.', 'success');
  };

  const updateReportStatus = async (reportId: string, status: Report['status']) => {
    // Update Report status in Firestore
    await updateDoc(doc(db, 'reports', reportId), { status });

    const updated = reports.map(r => {
      if (r.id === reportId) {
        return { ...r, status };
      }
      return r;
    });
    syncReports(updated);
    showNotification(`Status laporan berhasil diubah menjadi: ${status.toUpperCase()}`, 'success');
  };

  const toggleUserVerification = async (userId: string) => {
    const updatedList = await Promise.all(users.map(async (u) => {
      if (u.id === userId) {
        const updatedUser = { ...u, isVerified: !u.isVerified };
        await setDoc(doc(db, 'users', userId), updatedUser);
        return updatedUser;
      }
      return u;
    }));
    syncUsers(updatedList);

    if (currentUser && currentUser.id === userId) {
      syncCurrentUser({ ...currentUser, isVerified: !currentUser.isVerified });
    }
    showNotification('Status verifikasi pengguna berhasil diubah.', 'success');
  };

  const deleteProductAdmin = async (productId: string) => {
    // Delete Product in Firestore
    await deleteDoc(doc(db, 'products', productId));

    const updated = products.filter(p => p.id !== productId);
    syncProducts(updated);
    showNotification('Produk berhasil dihapus secara paksa oleh Administrator.', 'info');
  };

  return (
    <MarketContext.Provider
      value={{
        users,
        currentUser,
        products,
        transactions,
        reviews,
        chats,
        messages,
        reports,
        wishlist,
        darkMode,
        notification,
        notifications,
        activeChatId,
        setActiveChatId,
        
        setDarkMode,
        showNotification,
        clearNotification,
        addNotification,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        clearAllNotifications,
        
        registerUser,
        verifyNIMCode,
        loginUser,
        logoutUser,
        updateProfile,
        switchUserRole,
        depositBalance,
        
        addProduct,
        editProduct,
        deleteProduct,
        toggleWishlist,
        
        createTransaction,
        updateTransactionStatus,
        
        addReview,
        replyToReview,
        
        getOrCreateChat,
        sendMessage,
        
        createReport,
        updateReportStatus,
        toggleUserVerification,
        deleteProductAdmin
      }}
    >
      {children}
    </MarketContext.Provider>
  );
};

export const useMarket = () => {
  const context = useContext(MarketContext);
  if (!context) {
    throw new Error('useMarket must be used within a MarketProvider');
  }
  return context;
};
