/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { User, Product, Review, Chat, Message, Report, FAQItem } from './types';

// Default mock users
export const DEFAULT_USERS: User[] = [
  {
    id: 'user_rustihutti',
    name: 'Rustihutti (Owner)',
    email: 'rustihutti@gmail.com',
    nim: '220209501337',
    major: 'Teknik Informatika (JTIK)',
    batch: '2022',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120',
    role: 'admin',
    rating: 5.0,
    reviewsCount: 1,
    isVerified: true,
    balance: 9999999,
    createdAt: '2026-07-06T00:00:00Z'
  },
  {
    id: 'user_1',
    name: 'Andi Pratama',
    email: 'andi.pratama@mhs.jtik.ac.id',
    nim: '220209501041',
    major: 'Teknik Informatika (JTIK)',
    batch: '2022',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=120',
    role: 'student',
    rating: 4.8,
    reviewsCount: 12,
    isVerified: true,
    balance: 250000,
    createdAt: '2024-09-01T10:00:00Z'
  },
  {
    id: 'user_2',
    name: 'Riska Wahyuni',
    email: 'riska.wahyuni@mhs.jtik.ac.id',
    nim: '210209502015',
    major: 'Pendidikan Teknik Informatika dan Komputer (PTIK)',
    batch: '2021',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120',
    role: 'seller',
    rating: 4.9,
    reviewsCount: 24,
    isVerified: true,
    balance: 1450000,
    createdAt: '2023-09-01T08:30:00Z'
  },
  {
    id: 'user_3',
    name: 'Budi Santoso',
    email: 'budi.santoso@mhs.jtik.ac.id',
    nim: '230209500022',
    major: 'Teknik Komputer',
    batch: '2023',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120',
    role: 'student',
    rating: 4.5,
    reviewsCount: 4,
    isVerified: true,
    balance: 75000,
    createdAt: '2024-10-15T11:20:00Z'
  },
  {
    id: 'user_4',
    name: 'Hendra Wijaya',
    email: 'hendra.admin@jtik.ac.id',
    nim: '190209500001',
    major: 'Laboran JTIK',
    batch: 'Alumni',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=120',
    role: 'admin',
    rating: 5.0,
    reviewsCount: 0,
    isVerified: true,
    balance: 5000000,
    createdAt: '2022-03-10T14:00:00Z'
  },
  {
    id: 'user_5',
    name: 'Siti Aminah',
    email: 'siti.aminah@mhs.jtik.ac.id',
    nim: '220209501002',
    major: 'Teknik Elektro (JTIK)',
    batch: '2022',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=120',
    role: 'seller',
    rating: 4.7,
    reviewsCount: 9,
    isVerified: true,
    balance: 420000,
    createdAt: '2024-02-18T09:15:00Z'
  }
];

// Initial mock products
export const DEFAULT_PRODUCTS: Product[] = [
  // SECTION 1: BARANG (MARKETPLACE BARANG)
  {
    id: 'prod_1',
    type: 'barang',
    title: 'Buku Pemrograman Web - Full Stack Javascript',
    description: 'Buku panduan lengkap belajar Node.js, Express, React, dan Tailwind CSS. Kondisi 95% masih sangat bagus, tidak ada coretan, hanya lipatan tipis di sampul belakang. Sangat cocok untuk mata kuliah Pemrograman Web JTIK.',
    category: 'Buku Kuliah',
    price: 65000,
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600',
    ownerId: 'user_2',
    ownerName: 'Riska Wahyuni',
    ownerAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120',
    status: 'tersedia',
    location: 'Gedung Pinisi Lt. 2 / JTIK Kampus Parangtambung',
    tags: ['buku', 'web', 'javascript', 'coding', 'tugas-akhir'],
    rating: 4.8,
    reviewsCount: 3,
    qualityRating: 4.7,
    responseRating: 4.9,
    honestyRating: 4.8,
    createdAt: '2026-06-28T04:20:00Z'
  },
  {
    id: 'prod_2',
    type: 'barang',
    title: 'Modul Praktikum Sistem Digital & Gerbang Logika',
    description: 'Modul resmi edisi terbaru, lengkap dengan coretan pengerjaan lab sebagai bonus referensi. Sangat membantu untuk mempercepat laporan praktikum Sistem Digital.',
    category: 'Modul Praktikum',
    price: 20000,
    image: 'https://images.unsplash.com/photo-1588072432836-e10032774350?auto=format&fit=crop&q=80&w=600',
    ownerId: 'user_3',
    ownerName: 'Budi Santoso',
    ownerAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120',
    status: 'tersedia',
    location: 'Lab Sistem Digital JTIK',
    tags: ['modul', 'sisdig', 'praktikum', 'laporan'],
    rating: 4.3,
    reviewsCount: 1,
    qualityRating: 4.0,
    responseRating: 4.5,
    honestyRating: 4.4,
    createdAt: '2026-07-01T15:10:00Z'
  },
  {
    id: 'prod_3',
    type: 'barang',
    title: 'Arduino Uno R3 Starter Kit Lengkap + Sensor Set',
    description: 'Dijual karena proyek mikrokontroler sudah selesai. Berisi 1x Board Arduino Uno R3, breadboard, kabel jumper (30pcs), sensor jarak ultrasonic, sensor suhu DHT11, servo motor SG90, 5x LED merah/hijau/kuning, dan buzzer.',
    category: 'Alat Elektronik',
    price: 135000,
    image: 'https://images.unsplash.com/photo-1553406830-ef2513450d76?auto=format&fit=crop&q=80&w=600',
    ownerId: 'user_5',
    ownerName: 'Siti Aminah',
    ownerAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=120',
    status: 'tersedia',
    location: 'Kost sekitar Kampus Parangtambung UNM',
    tags: ['arduino', 'mikro', 'elektronika', 'iot', 'proyek'],
    rating: 4.9,
    reviewsCount: 5,
    qualityRating: 4.8,
    responseRating: 5.0,
    honestyRating: 4.9,
    createdAt: '2026-07-03T09:45:00Z'
  },
  {
    id: 'prod_4',
    type: 'barang',
    title: 'Kalkulator Ilmiah Casio fx-991EX ClassWiz',
    description: 'Kalkulator scientific original Casio, kondisi fisik mulus, solar panel berfungsi normal. Memiliki 552 fungsi rumus, sangat penting untuk kuliah Kalkulus, Statistika, dan Matematika Diskrit JTIK.',
    category: 'Perlengkapan Proyek',
    price: 240000,
    image: 'https://images.unsplash.com/photo-1629654297299-c8506221ca97?auto=format&fit=crop&q=80&w=600',
    ownerId: 'user_2',
    ownerName: 'Riska Wahyuni',
    ownerAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120',
    status: 'terjual',
    location: 'JTIK Lt. 3',
    tags: ['casio', 'kalkulator', 'kalkulus', 'matematika'],
    rating: 5.0,
    reviewsCount: 2,
    qualityRating: 5.0,
    responseRating: 5.0,
    honestyRating: 5.0,
    createdAt: '2026-05-15T02:00:00Z'
  },

  // SECTION 2: SEWA (MARKETPLACE SEWA ALAT MEKANIK JTIK)
  {
    id: 'prod_5',
    type: 'sewa',
    title: 'Digital Multimeter & Oscilloscope Portable',
    description: 'Sewa alat ukur kelistrikan untuk praktikum robotika / rangkaian listrik. Mengukur tegangan, arus, hambatan, serta melihat bentuk gelombang sinyal secara portable. Dilengkapi baterai rechargeable, kabel probe lengkap, dan tas pelindung.',
    category: 'Alat Ukur & Deteksi',
    price: 15000,
    rentPeriod: 'hari',
    image: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&q=80&w=600',
    ownerId: 'user_5',
    ownerName: 'Siti Aminah',
    ownerAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=120',
    status: 'tersedia',
    location: 'Lab Teknik Elektro JTIK',
    tags: ['multimeter', 'alat-ukur', 'elektro', 'oscilloscope', 'sewa'],
    rating: 4.7,
    reviewsCount: 3,
    qualityRating: 4.6,
    responseRating: 4.8,
    honestyRating: 4.7,
    createdAt: '2026-07-02T11:00:00Z'
  },
  {
    id: 'prod_6',
    type: 'sewa',
    title: 'Solder Station Temperature Adjustable + Penyedot Timah',
    description: 'Sewa set solder station profesional merk Dekko. Suhu panas stabil dan dapat diatur dari 200°C s.d 480°C. Cocok untuk menyolder sirkuit PCB proyek akhir / robotika agar pengerjaan rapi dan timah matang sempurna. Sewa sudah termasuk stand solder, busa pembersih, dan penyedot timah (desoldering pump).',
    category: 'Perlengkapan Mekanik',
    price: 8000,
    rentPeriod: 'hari',
    image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=600',
    ownerId: 'user_3',
    ownerName: 'Budi Santoso',
    ownerAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120',
    status: 'tersedia',
    location: 'Lab Jaringan Kampus Parangtambung',
    tags: ['solder', 'elektronik', 'alat-mekanik', 'proyek', 'sewa'],
    rating: 4.5,
    reviewsCount: 1,
    qualityRating: 4.0,
    responseRating: 5.0,
    honestyRating: 4.5,
    createdAt: '2026-07-04T03:30:00Z'
  },
  {
    id: 'prod_7',
    type: 'sewa',
    title: 'Tool Kit Set Lengkap (Obeng, Tang, Kunci Pas, Palu)',
    description: 'Sewa toolset lengkap isi 82pcs merk Kenmaster untuk perbaikan komponen casing PC, printer, atau perakitan mechanical gear proyek mahasiswa. Presisi tinggi, bahan chrome vanadium steel tahan lama.',
    category: 'Perlengkapan Mekanik',
    price: 12000,
    rentPeriod: 'hari',
    image: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&q=80&w=600',
    ownerId: 'user_5',
    ownerName: 'Siti Aminah',
    ownerAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=120',
    status: 'disewa',
    location: 'Laboratorium JTIK',
    tags: ['obeng', 'kunci-pas', 'mekanik', 'toolkit', 'perbaikan'],
    rating: 4.9,
    reviewsCount: 8,
    qualityRating: 5.0,
    responseRating: 4.9,
    honestyRating: 4.8,
    createdAt: '2026-06-12T07:15:00Z'
  },
  {
    id: 'prod_8',
    type: 'sewa',
    title: 'Laptop ASUS ROG Strix Core i7 (Editing & Rendering)',
    description: 'Sewa laptop spek dewa untuk kebutuhan mendesak: rendering video tugas akhir, kompilasi game 3D (Unity/Unreal), atau pelatihan pemrograman. Spesifikasi: Core i7, RAM 16GB, RTX 3060, SSD 512GB. Penyewaan khusus di lingkungan kampus JTIK.',
    category: 'Perlengkapan Mekanik',
    price: 50000,
    rentPeriod: 'hari',
    image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&q=80&w=600',
    ownerId: 'user_2',
    ownerName: 'Riska Wahyuni',
    ownerAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120',
    status: 'tersedia',
    location: 'Kost Riska, depan kampus JTIK',
    tags: ['laptop', 'gaming', 'rendering', 'sewa-laptop', 'proyek-akhir'],
    rating: 4.8,
    reviewsCount: 4,
    qualityRating: 4.8,
    responseRating: 4.7,
    honestyRating: 4.9,
    createdAt: '2026-06-25T13:40:00Z'
  },

  // SECTION 3: JASA (MARKETPLACE JASA MAHASISWA)
  {
    id: 'prod_9',
    type: 'jasa',
    title: 'Jasa Desain Poster Ilmiah / Banner Organisasi',
    description: 'Menerima pembuatan desain poster ilmiah (untuk PKM, lomba, seminar) dan banner kegiatan organisasi kemahasiswaan. Pengerjaan cepat (1-2 hari), gratis revisi 3 kali, format file master lengkap (PSD/AI/Figma + PDF + PNG). Dikerjakan menggunakan standar estetika tinggi.',
    category: 'Desain Grafis',
    price: 45000,
    image: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&q=80&w=600',
    ownerId: 'user_2',
    ownerName: 'Riska Wahyuni',
    ownerAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120',
    status: 'tersedia',
    location: 'Online / JTIK Kampus Parangtambung',
    tags: ['desain', 'poster', 'banner', 'figma', 'photoshop', 'organisasi'],
    rating: 4.9,
    reviewsCount: 15,
    qualityRating: 4.9,
    responseRating: 5.0,
    honestyRating: 4.8,
    createdAt: '2026-06-10T12:00:00Z'
  },
  {
    id: 'prod_10',
    type: 'jasa',
    title: 'Pembuatan Website Portofolio & Landing Page (React/Vue)',
    description: 'Membantu mahasiswa atau dosen dalam mendeploy website personal, portofolio digital, landing page UKM, atau website sederhana untuk seminar. Menggunakan React / Tailwind CSS agar modern, super cepat, dan responsive. Sudah termasuk setup hosting gratis di Vercel/Netlify.',
    category: 'Pengembangan Website',
    price: 350000,
    image: 'https://images.unsplash.com/photo-1547658719-da2b51169166?auto=format&fit=crop&q=80&w=600',
    ownerId: 'user_1',
    ownerName: 'Andi Pratama',
    ownerAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=120',
    status: 'tersedia',
    location: 'Online / Lab Programming JTIK',
    tags: ['website', 'react', 'web-programming', 'portofolio', 'landing-page'],
    rating: 5.0,
    reviewsCount: 6,
    qualityRating: 5.0,
    responseRating: 5.0,
    honestyRating: 5.0,
    createdAt: '2026-07-04T11:00:00Z'
  },
  {
    id: 'prod_11',
    type: 'jasa',
    title: 'Video Editing untuk Tugas, Reels, dan Youtube',
    description: 'Jasa edit video sinematik, vlog, tugas kuliah, reels Instagram, atau TikTok. Menggunakan Premiere Pro & After Effects. Dilengkapi color grading, audio cleaning, subtitle, dan sound effect yang pas. Durasi maksimal 10 menit.',
    category: 'Editing Video',
    price: 80000,
    image: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&q=80&w=600',
    ownerId: 'user_3',
    ownerName: 'Budi Santoso',
    ownerAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120',
    status: 'tersedia',
    location: 'Lab Multimedia JTIK',
    tags: ['editing', 'video', 'youtube', 'premiere', 'tugas', 'reels'],
    rating: 4.6,
    reviewsCount: 2,
    qualityRating: 4.5,
    responseRating: 4.7,
    honestyRating: 4.6,
    createdAt: '2026-06-30T09:00:00Z'
  }
];

// Initial reviews
export const DEFAULT_REVIEWS: Review[] = [
  {
    id: 'rev_1',
    productId: 'prod_1',
    transactionId: 'tx_101',
    reviewerId: 'user_1',
    reviewerName: 'Andi Pratama',
    reviewerAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=120',
    text: 'Bukunya sangat bagus dan mulus sekali! Tidak menyesal beli di Kak Riska. Penjual sangat ramah dan merespon cepat saat janjian COD di JTIK Parangtambung. Sangat direkomendasikan!',
    ratingOverall: 5,
    ratingQuality: 5,
    ratingResponse: 5,
    ratingHonesty: 5,
    createdAt: '2026-06-29T10:30:00Z'
  },
  {
    id: 'rev_2',
    productId: 'prod_5',
    transactionId: 'tx_102',
    reviewerId: 'user_3',
    reviewerName: 'Budi Santoso',
    reviewerAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120',
    text: 'Alat berjalan lancar untuk menguji rangkaian proyek IoT saya. Sangat membantu daripada harus beli multimeter oscilloscope baru yang harganya jutaan. Respon pemilik cepat dan serah terima mudah.',
    ratingOverall: 5,
    ratingQuality: 5,
    ratingResponse: 5,
    ratingHonesty: 5,
    createdAt: '2026-07-03T14:20:00Z'
  },
  {
    id: 'rev_3',
    productId: 'prod_9',
    transactionId: 'tx_103',
    reviewerId: 'user_1',
    reviewerName: 'Andi Pratama',
    reviewerAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=120',
    text: 'Desain poster ilmiahnya luar biasa rapi dan estetik! Dosen pembimbing saya langsung menyetujui posternya untuk dibawa ke lomba PKM. Kak Riska sangat ramah dan pengerjaannya cuma butuh waktu 1 hari saja. Top markotop!',
    ratingOverall: 5,
    ratingQuality: 5,
    ratingResponse: 5,
    ratingHonesty: 5,
    createdAt: '2026-06-15T08:00:00Z'
  }
];

// Initial chats and messages
export const DEFAULT_CHATS: Chat[] = [
  {
    id: 'chat_1',
    buyerId: 'user_1',
    buyerName: 'Andi Pratama',
    buyerAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=120',
    sellerId: 'user_2',
    sellerName: 'Riska Wahyuni',
    sellerAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120',
    productId: 'prod_1',
    productTitle: 'Buku Pemrograman Web - Full Stack Javascript',
    productPrice: 65000,
    productType: 'barang',
    productImage: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600',
    lastMessage: 'Halo Kak, apakah besok siang bisa COD di JTIK Lt. 2?',
    updatedAt: '2026-07-05T12:00:00Z'
  },
  {
    id: 'chat_2',
    buyerId: 'user_3',
    buyerName: 'Budi Santoso',
    buyerAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120',
    sellerId: 'user_5',
    sellerName: 'Siti Aminah',
    sellerAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=120',
    productId: 'prod_5',
    productTitle: 'Digital Multimeter & Oscilloscope Portable',
    productPrice: 15000,
    productType: 'sewa',
    productImage: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&q=80&w=600',
    lastMessage: 'Baik Budi, silakan ajukan booking di aplikasi agar kalendernya terkunci ya.',
    updatedAt: '2026-07-05T10:30:00Z'
  }
];

export const DEFAULT_MESSAGES: Message[] = [
  // CHAT 1
  {
    id: 'm1',
    chatId: 'chat_1',
    senderId: 'user_1',
    text: 'Halo Kak Riska, buku pemrograman web-nya masih ada?',
    createdAt: '2026-07-05T11:45:00Z'
  },
  {
    id: 'm2',
    chatId: 'chat_1',
    senderId: 'user_2',
    text: 'Halo Andi! Iya, bukunya masih tersedia kok.',
    createdAt: '2026-07-05T11:50:00Z'
  },
  {
    id: 'm3',
    chatId: 'chat_1',
    senderId: 'user_1',
    text: 'Kondisinya beneran mulus ya kak? Tidak ada halaman yang robek?',
    createdAt: '2026-07-05T11:52:00Z'
  },
  {
    id: 'm4',
    chatId: 'chat_1',
    senderId: 'user_2',
    text: 'Betul, dijamin mulus. Cuma ada bekas lipatan dikit di sampul belakang. Kertas di dalamnya bersih tanpa coretan stabilo atau bolpoin.',
    createdAt: '2026-07-05T11:55:00Z'
  },
  {
    id: 'm5',
    chatId: 'chat_1',
    senderId: 'user_1',
    text: 'Halo Kak, apakah besok siang bisa COD di JTIK Lt. 2?',
    createdAt: '2026-07-05T12:00:00Z'
  },

  // CHAT 2
  {
    id: 'm6',
    chatId: 'chat_2',
    senderId: 'user_3',
    text: 'Sore Kak Siti, mau nanya sewa multimeter osciloscope portable-nya masih ada slot kosong minggu ini?',
    createdAt: '2026-07-05T10:15:00Z'
  },
  {
    id: 'm7',
    chatId: 'chat_2',
    senderId: 'user_5',
    text: 'Sore Budi! Untuk minggu ini masih kosong dari hari Senin sampai Kamis. Hari Jumat sampai Minggu sudah di-booking orang lain.',
    createdAt: '2026-07-05T10:20:00Z'
  },
  {
    id: 'm8',
    chatId: 'chat_2',
    senderId: 'user_3',
    text: 'Oh bagus deh, saya butuh hari Selasa sama Rabu besok kak buat praktikum rangkaian.',
    createdAt: '2026-07-05T10:25:00Z'
  },
  {
    id: 'm9',
    chatId: 'chat_2',
    senderId: 'user_5',
    text: 'Baik Budi, silakan ajukan booking di aplikasi agar kalendernya terkunci ya.',
    createdAt: '2026-07-05T10:30:00Z'
  }
];

// FAQS and Safety Guides
export const FAQ_DATA: FAQItem[] = [
  {
    category: 'Umum',
    question: 'Apa itu KampusMarket?',
    answer: 'KampusMarket adalah platform marketplace akademis dan jasa yang dirancang khusus untuk mahasiswa JTIK. Di sini Anda dapat melakukan jual-beli barang akademis, menyewa alat praktikum mekanik/elektronika, serta mempromosikan atau menggunakan jasa buatan mahasiswa sendiri.'
  },
  {
    category: 'Keamanan',
    question: 'Bagaimana cara aman melakukan transaksi di KampusMarket?',
    answer: 'Untuk menghindari penipuan, kami sangat menyarankan sistem COD (Cash on Delivery) di lingkungan kampus (misalnya di perpustakaan, lobi gedung, koridor JTIK, atau dekat laboratorium). Pastikan Anda memeriksa kondisi fisik barang atau alat sewa secara mendalam sebelum melakukan pembayaran.'
  },
  {
    category: 'Registrasi & Verifikasi',
    question: 'Mengapa saya harus mendaftar menggunakan NIM JTIK?',
    answer: 'Demi menjaga ekosistem yang aman, terpercaya, dan eksklusif untuk kalangan mahasiswa, pendaftaran memerlukan validasi Nomor Induk Mahasiswa (NIM) serta email mahasiswa JTIK yang valid. Pengguna yang tidak terverifikasi tidak diperbolehkan memposting produk atau melakukan penawaran.'
  },
  {
    category: 'Sewa Alat',
    question: 'Bagaimana jika alat yang disewa rusak atau hilang?',
    answer: 'Setiap transaksi penyewaan alat disarankan didukung oleh persetujuan tertulis atau jaminan kartu identitas mahasiswa (KTM) saat COD. Kerusakan atau kehilangan barang sepenuhnya menjadi tanggung jawab penyewa, dan wajib diselesaikan secara kekeluargaan atau ganti rugi sesuai kesepakatan tertulis.'
  },
  {
    category: 'Penyedia Jasa',
    question: 'Apakah ada potongan biaya untuk penyedia jasa mahasiswa?',
    answer: 'Tidak ada! KampusMarket adalah platform nirlaba yang dibuat oleh mahasiswa untuk mahasiswa. 100% pendapatan dari hasil penjualan barang, sewa, ataupun jasa langsung masuk ke kantong mahasiswa penyedia tanpa potongan komisi sepeser pun.'
  }
];

// Category metadata
export const CATEGORIES = {
  barang: ['Semua', 'Buku Kuliah', 'Modul Praktikum', 'Alat Elektronik', 'Alat Proyek', 'Lainnya'],
  sewa: ['Semua', 'Perlengkapan Mekanik', 'Alat Ukur & Deteksi', 'Perangkat Lab', 'Laptop & PC', 'Lainnya'],
  jasa: ['Semua', 'Desain Grafis', 'Pengembangan Website', 'Editing Video', 'Pemrograman & Tugas', 'Penerjemahan & Ketik', 'Lainnya']
};

export const MAJORS_JTIK = [
  'Teknik Informatika (JTIK)',
  'Pendidikan Teknik Informatika dan Komputer (PTIK)',
  'Teknik Komputer',
  'Teknik Elektro (JTIK)',
  'Pendidikan Teknologi Pertanian (PTIK)',
];
