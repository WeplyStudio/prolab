import {
  DigitalProduct,
  EscrowTransaction,
  Project,
  TalentProfile,
} from '../types/prolab';

export const AVAILABLE_TECH_STACKS = [
  'Node.js',
  'React',
  'Next.js',
  'TypeScript',
  'PHP',
  'Laravel',
  'Python',
  'Go',
  'Flutter',
  'PostgreSQL',
  'Figma',
  'Tailwind CSS',
];

// Dump projects removed: Prolab displays live Firestore projects only.
export const INITIAL_PROJECTS: Project[] = [];

export const DIGITAL_PRODUCTS: DigitalProduct[] = [
  {
    id: 'prd-1',
    code: 'SRC-401',
    title: 'IndoSaaS Starter Kit: Next.js 15, Midtrans/Xendit, Faktur PPN 11% & RBAC',
    category: 'Web Dev',
    summary:
      'Boilerplate SaaS B2B siap pakai khusus pasar Indonesia. Sudah terintegrasi pembayaran QRIS, Virtual Account semua bank lokal, langganan berulang, dan cetak invoice pajak otomatis.',
    techStack: ['Next.js', 'TypeScript', 'PostgreSQL', 'Tailwind CSS'],
    price: 1_450_000,
    salesCount: 142,
    rating: 4.9,
    authorName: 'Arif Budiman',
    authorRole: 'Full-Stack Indie Maker',
    lastUpdated: 'Minggu ini',
    highlights: [
      'Integrasi penuh webhook Midtrans Snap & Xendit Invoice',
      'Multi-workspace organisasi dengan manajemen izin granular',
      'Generator PDF Invoice resmi dengan kalkulasi PPN 11% & PPh 23',
      'Gratis update seumur hidup + akses repositori GitHub privat',
    ],
    liveDemoUrl: 'https://indosaas-demo.prolab.id',
  },
  {
    id: 'prd-2',
    code: 'SRC-402',
    title: 'POS Kasir Restoran & F&B Offline-First (Flutter Tablet + Kitchen Display)',
    category: 'Mobile Apps',
    summary:
      'Source code lengkap aplikasi kasir tablet F&B dengan manajemen meja, split bill, cetak struk Bluetooth ESC/POS, dan layar monitor dapur (KDS) real-time.',
    techStack: ['Flutter', 'Node.js', 'PostgreSQL'],
    price: 2_850_000,
    salesCount: 87,
    rating: 5.0,
    authorName: 'Studio Koda Bali',
    authorRole: 'Verified Agency Partner',
    lastUpdated: '3 hari lalu',
    highlights: [
      'Tetap berjalan 100% saat internet mati dengan sinkronisasi otomatis',
      'Mendukung printer thermal Bluetooth/LAN 58mm & 80mm multi-dapur',
      'Manajemen resep bahan baku (HPP) & potongan komisi ojek online',
      'Termasuk dokumentasi setup backend Docker satu perintah',
    ],
    liveDemoUrl: 'https://pos-fnb.prolab.id',
  },
  {
    id: 'prd-3',
    code: 'SRC-403',
    title: 'Nusantara Fintech & Neobank Figma UI Kit (160+ Layar Dark & Light Mode)',
    category: 'UI/UX',
    summary:
      'Sistem desain standar industri finansial Indonesia: alur e-KYC KTP, transfer BI-FAST, top-up e-wallet, portofolio reksa dana, dan dashboard merchant QRIS.',
    techStack: ['Figma', 'Tailwind CSS'],
    price: 690_000,
    salesCount: 219,
    rating: 4.9,
    authorName: 'Sinta Maharani',
    authorRole: 'Principal Product Designer',
    lastUpdated: 'Kemarin',
    highlights: [
      '160+ layar mobile & web dashboard berstandar WCAG AA',
      '800+ komponen varian dengan Figma Variables & Auto-Layout',
      'Kepatuhan visual alur verifikasi wajah OJK & BI-SNAP',
      'Siap diekspor ke token CSS Tailwind v4',
    ],
    liveDemoUrl: 'https://figma-fintech.prolab.id',
  },
  {
    id: 'prd-4',
    code: 'SRC-404',
    title: 'Engine Rekonsiliasi Mutasi Bank Lokal & Webhook WhatsApp Notifier',
    category: 'Automation/API',
    summary:
      'Layanan microservice ringan untuk mencocokkan pembayaran transfer unik (3 digit terakhir) dan mengirim notifikasi pelunasan otomatis beserta resi ke WhatsApp pelanggan.',
    techStack: ['Go', 'PostgreSQL', 'Node.js'],
    price: 1_150_000,
    salesCount: 94,
    rating: 4.8,
    authorName: 'Bagus Setiawan',
    authorRole: 'Backend & Automation Engineer',
    lastUpdated: '5 hari lalu',
    highlights: [
      'Parser CSV/API mutasi perbankan korporat dengan pencocokan < 2 detik',
      'Webhook anti-blokir dengan penjadwalan jeda pesan pintar',
      'REST API bersih untuk dihubungkan ke WooCommerce, Shopify, atau Laravel',
      'Konsumsi RAM sangat hemat (< 45 MB di VPS kecil)',
    ],
    liveDemoUrl: 'https://mutasi-engine.prolab.id',
  },
];

// Dump talents removed: Prolab displays live Firestore publicProfiles only.
export const TOP_TALENTS: TalentProfile[] = [];

// Dump escrow transactions removed: live wallet transactions are loaded per account.
export const INITIAL_ESCROW_TRANSACTIONS: EscrowTransaction[] = [];
