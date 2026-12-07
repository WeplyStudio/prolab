import React, { useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type FaqCategory = 'Semua' | 'Proyek' | 'Escrow' | 'ProJob' | 'Keamanan';

interface FaqItem {
  id: string;
  code: string;
  category: Exclude<FaqCategory, 'Semua'>;
  question: string;
  answer: string;
}

const FAQ_CATEGORIES: FaqCategory[] = ['Semua', 'Proyek', 'Escrow', 'ProJob', 'Keamanan'];

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-01',
    code: '01',
    category: 'Proyek',
    question: 'Bagaimana alur membuat proyek di Prolab?',
    answer:
      'Masuk dengan akun Google, buka Dashboard, lalu isi nama proyek, deskripsi, pilihan role (Frontend, Backend, Fullstack, UI/UX, Marketing, role kustom, atau 1 spesialis), tarif per jam minimal Rp 20.000, serta batas maksimal gaji bid. Setelah dikirim, Anda bisa menunggu proposal masuk atau langsung merekrut talenta aktif.',
  },
  {
    id: 'faq-02',
    code: '02',
    category: 'Proyek',
    question: 'Apa perbedaan Open Bidding dan Rekrut Langsung?',
    answer:
      'Open Bidding membuka tender proyek agar freelancer di ProJob bisa mengajukan penawaran sesuai batas gaji per jam yang Anda tetapkan. Rekrut Langsung memungkinkan Anda langsung mengirim tawaran kerja ke freelancer yang mengaktifkan fitur freelance untuk mulai lebih cepat.',
  },
  {
    id: 'faq-03',
    code: '03',
    category: 'Proyek',
    question: 'Bagaimana aturan batas maksimal gaji bid per jam?',
    answer:
      'Pembuat proyek menetapkan batas maksimal gaji per jam untuk setiap tender terbuka, wajib di atas Rp 30.000/jam hingga maksimal Rp 500.000/jam. Proposal freelancer yang melebihi batas tersebut otomatis ditolak oleh sistem validasi.',
  },
  {
    id: 'faq-04',
    code: '04',
    category: 'Proyek',
    question: 'Berapa kuota pembuatan proyek bulanan di tiap paket?',
    answer:
      'Paket Starter Gratis mendapat maks. 2 proyek/bulan. Upgrade ke paket Pro (Rp 99.000/bln) untuk hingga 5 proyek/bulan, Scale (Rp 299.000/bln) hingga 15 proyek/bulan, atau Unlimited (Rp 599.000/bln) untuk proyek tanpa batas.',
  },
  {
    id: 'faq-05',
    code: '05',
    category: 'Escrow',
    question: 'Bagaimana dana diamankan di Rekening Bersama (Escrow)?',
    answer:
      'Anggaran proyek disimpan pada Virtual Account kustodian terpisah dan dicairkan bertahap sesuai milestone (30% · 45% · 25%) hanya setelah deliverable setiap tahapan disetujui oleh pembuat proyek.',
  },
  {
    id: 'faq-06',
    code: '06',
    category: 'Escrow',
    question: 'Berapa potongan fee Escrow dan apakah pembayaran manual gratis?',
    answer:
      'Pembayaran Manual (di luar Prolab dengan persetujuan bersama) gratis 0% fee di semua paket tanpa proteksi Escrow. Untuk pembayaran Escrow (Rekber), paket Starter dikenakan 5,0% Open Bidding atau 3,5% Rekrut Langsung, lalu turun menjadi 2,5% (Pro), 1,5% (Scale), hingga 0,75% flat (Unlimited).',
  },
  {
    id: 'faq-07',
    code: '07',
    category: 'Escrow',
    question: 'Kapan deposit diproses dan bagaimana jadwal penarikan dana?',
    answer:
      'Deposit dana diproses secara otomatis 24/7 melalui sistem pembayaran. Penarikan dana ke rekening bank dilakukan secara manual oleh Admin setiap hari pada pukul 06:00 hingga 23:00 WIB untuk keamanan transaksi.',
  },
  {
    id: 'faq-08',
    code: '08',
    category: 'ProJob',
    question: 'Bagaimana cara bergabung sebagai freelancer dan menerima rekrutmen?',
    answer:
      'Buka halaman ProJob, masuk dengan akun Google, lalu aktifkan sakelar Mode Freelance di Dashboard. Hanya akun yang mengaktifkan fitur freelance yang dapat tampil di direktori dan menerima tawaran rekrut langsung dari pembuat proyek.',
  },
  {
    id: 'faq-09',
    code: '09',
    category: 'ProJob',
    question: 'Apa saja manfaat paket langganan freelancer di ProJob?',
    answer:
      'Tersedia 3 paket khusus freelancer: Rp 79K/bulan untuk tingkat peluang dapat proyek 15%, Rp 199K/bulan untuk 25%, dan Rp 399K/bulan untuk hingga 50%. Semua paket langganan freelancer membuka Badge Terverifikasi Khusus pada profil publik.',
  },
  {
    id: 'faq-10',
    code: '10',
    category: 'ProJob',
    question: 'Bagaimana cara mendapatkan Badge PRO dan Badge VIP?',
    answer:
      'Badge diberikan otomatis berdasarkan akumulasi nilai proyek selesai yang terverifikasi: total di atas Rp 100 Juta membuka Badge PRO, dan total di atas Rp 1 Miliar membuka Badge VIP. Pembuat proyek juga dapat melihat riwayat proyek dan rating langsung di profil talenta.',
  },
  {
    id: 'faq-11',
    code: '11',
    category: 'Keamanan',
    question: 'Bagaimana sistem moderasi untuk proyek perjudian atau pornografi?',
    answer:
      'Proyek yang terdeteksi mengandung unsur perjudian atau pornografi langsung diblokir otomatis, menampilkan peringatan pada akun, dan tetap mengurangi 1 kuota proyek bulan tersebut. Jika pelanggaran diulang pada bulan berikutnya, sistem mengirim email penghapusan akun dalam 3 hari dan mem-blacklist email secara permanen untuk semua role.',
  },
  {
    id: 'faq-12',
    code: '12',
    category: 'Keamanan',
    question: 'Bagaimana penyelesaian sengketa dan hak milik source code?',
    answer:
      'Jika terjadi sengketa teknis pada transaksi Escrow, tim auditor Principal Engineer memeriksa riwayat commit Git dan spesifikasi awal untuk mengambil keputusan objektif dalam 48 jam. Setelah pelunasan akhir, 100% hak kekayaan intelektual atas source code berpindah penuh ke pembuat proyek.',
  },
];

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const FaqSection: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<FaqCategory>('Semua');
  const [openId, setOpenId] = useState<string | null>('faq-01');

  const visibleItems =
    selectedCategory === 'Semua'
      ? FAQ_ITEMS
      : FAQ_ITEMS.filter((item) => item.category === selectedCategory);

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="w-full scroll-mt-16 border-b border-[#E5E5E3] dark:border-white/[0.12] px-4 sm:px-8 lg:px-14"
    >
      <div className="max-w-[1160px] mx-auto border-x border-[#E5E5E3] dark:border-white/[0.12] relative">
        <span
          aria-hidden="true"
          className="hidden sm:block absolute -bottom-[9px] -left-[5px] font-mono text-xs text-neutral-400 dark:text-neutral-600 select-none pointer-events-none z-10"
        >
          +
        </span>
        <span
          aria-hidden="true"
          className="hidden sm:block absolute -bottom-[9px] -right-[5px] font-mono text-xs text-neutral-400 dark:text-neutral-600 select-none pointer-events-none z-10"
        >
          +
        </span>

        <div className="grid grid-cols-1 lg:grid-cols-12 lg:items-start divide-y lg:divide-y-0 divide-[#E5E5E3] dark:divide-white/[0.12] bg-white dark:bg-[#0A0A0A]">
          {/* Left 4 Columns: Sticky Editorial Header & Category Filter */}
          <motion.div
            initial={{ opacity: 0, y: 22, filter: 'blur(4px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.55, ease: EASE_OUT }}
            className="lg:col-span-4 lg:sticky lg:top-16 p-8 sm:p-12 bg-[#F7F7F5]/40 dark:bg-[#111111]/40 flex flex-col justify-between gap-8"
          >
            <div className="space-y-6">
              <div>
                <p className="font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-3">
                  08 / FAQ
                </p>
                <h2
                  id="faq-heading"
                  className="text-3xl sm:text-4xl font-medium tracking-[-0.035em] text-[#0A0A0A] dark:text-white leading-[1.1]"
                >
                  Pertanyaan yang Sering Diajukan
                </h2>
              </div>

              <div
                role="group"
                aria-label="Filter kategori FAQ"
                className="flex flex-wrap gap-1.5"
              >
                {FAQ_CATEGORIES.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat);
                        const firstMatch =
                          cat === 'Semua'
                            ? FAQ_ITEMS[0]
                            : FAQ_ITEMS.find((f) => f.category === cat);
                        if (firstMatch) setOpenId(firstMatch.id);
                      }}
                      className={`min-h-[34px] px-3 py-1 font-mono text-xs transition-colors border whitespace-nowrap ${
                        active
                          ? 'bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] border-[#0A0A0A] dark:border-white font-medium'
                          : 'bg-white dark:bg-[#0A0A0A] text-neutral-500 dark:text-neutral-400 hover:text-[#0A0A0A] dark:hover:text-white border-[#E5E5E3] dark:border-white/[0.12]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="font-mono text-xs text-neutral-400 dark:text-neutral-500 tabular-nums">
              {visibleItems.length} pertanyaan tersedia
            </div>
          </motion.div>

          {/* Right 8 Columns: Hairline Accordion List */}
          <div className="lg:col-span-8 lg:border-l border-[#E5E5E3] dark:border-white/[0.12] divide-y divide-[#E5E5E3] dark:divide-white/[0.12]">
            {visibleItems.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id} className="p-6 sm:px-10 sm:py-7">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenId(isOpen ? null : item.id)}
                      className="w-full min-h-[44px] flex items-start justify-between gap-6 text-left group"
                    >
                      <div className="flex items-baseline gap-4">
                        <span className="font-mono text-xs text-neutral-400 dark:text-neutral-500 shrink-0 tabular-nums">
                          {item.code}
                        </span>
                        <span className="text-sm sm:text-base font-medium tracking-[-0.015em] text-[#0A0A0A] dark:text-white group-hover:opacity-75 transition-opacity">
                          {item.question}
                        </span>
                      </div>
                      <span className="mt-1 text-[#0A0A0A] dark:text-white shrink-0">
                        {isOpen ? (
                          <Minus aria-hidden="true" className="w-4 h-4" />
                        ) : (
                          <Plus aria-hidden="true" className="w-4 h-4" />
                        )}
                      </span>
                    </button>
                  </h3>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.24, ease: EASE_OUT }}
                        className="overflow-hidden"
                      >
                        <p className="mt-3.5 pl-8 text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 leading-[1.7] max-w-2xl">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
