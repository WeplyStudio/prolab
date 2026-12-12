import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

type FaqCategory = 'Semua' | 'Proyek' | 'Escrow' | 'ProJob' | 'Keamanan';

interface FaqItem {
  id: string;
  category: Exclude<FaqCategory, 'Semua'>;
  question: string;
  answer: string;
}

const FAQ_CATEGORIES: FaqCategory[] = ['Semua', 'Proyek', 'Escrow', 'ProJob', 'Keamanan'];

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-01',
    category: 'Proyek',
    question: 'Bagaimana alur membuat proyek di Prolab?',
    answer:
      'Masuk dengan akun Google, buka Dashboard, lalu isi nama proyek, deskripsi, pilihan role (Frontend, Backend, Fullstack, UI/UX, Marketing, role kustom, atau 1 spesialis), tarif per jam minimal Rp 20.000, serta batas maksimal gaji bid. Setelah dikirim, Anda bisa menunggu proposal masuk atau langsung merekrut talenta aktif.',
  },
  {
    id: 'faq-02',
    category: 'Proyek',
    question: 'Apa perbedaan Open Bidding dan Rekrut Langsung?',
    answer:
      'Open Bidding membuka tender proyek agar freelancer di ProJob bisa mengajukan penawaran sesuai batas gaji per jam yang Anda tetapkan. Rekrut Langsung memungkinkan Anda langsung mengirim tawaran kerja ke freelancer yang mengaktifkan fitur freelance untuk mulai lebih cepat.',
  },
  {
    id: 'faq-03',
    category: 'Proyek',
    question: 'Bagaimana aturan batas maksimal gaji bid per jam?',
    answer:
      'Pembuat proyek menetapkan batas maksimal gaji per jam untuk setiap tender terbuka, wajib di atas Rp 30.000/jam hingga maksimal Rp 500.000/jam. Proposal freelancer yang melebihi batas tersebut otomatis ditolak oleh sistem validasi.',
  },
  {
    id: 'faq-04',
    category: 'Proyek',
    question: 'Berapa kuota pembuatan proyek bulanan di tiap paket?',
    answer:
      'Paket Starter Gratis mendapat maks. 2 proyek/bulan. Upgrade ke paket Pro (Rp 99.000/bln) untuk hingga 5 proyek/bulan, Scale (Rp 299.000/bln) hingga 15 proyek/bulan, atau Unlimited (Rp 599.000/bln) untuk proyek tanpa batas.',
  },
  {
    id: 'faq-05',
    category: 'Escrow',
    question: 'Bagaimana dana diamankan di Rekening Bersama (Escrow)?',
    answer:
      'Anggaran proyek disimpan pada Virtual Account kustodian terpisah dan dicairkan bertahap sesuai milestone hanya setelah deliverable setiap tahapan disetujui oleh pembuat proyek.',
  },
  {
    id: 'faq-06',
    category: 'Escrow',
    question: 'Berapa potongan fee Escrow dan apakah pembayaran manual gratis?',
    answer:
      'Pembayaran Manual (di luar Prolab dengan persetujuan bersama) gratis 0% fee di semua paket tanpa proteksi Escrow. Untuk pembayaran Escrow (Rekber), paket Starter dikenakan 5,0% Open Bidding atau 3,5% Rekrut Langsung, lalu turun menjadi 2,5% (Pro), 1,5% (Scale), hingga 0,75% flat (Unlimited).',
  },
  {
    id: 'faq-07',
    category: 'Escrow',
    question: 'Kapan deposit diproses dan bagaimana jadwal penarikan dana?',
    answer:
      'Deposit dana diproses secara otomatis 24/7 melalui sistem pembayaran. Penarikan dana ke rekening bank dilakukan secara manual oleh Admin setiap hari pada pukul 06:00 hingga 23:00 WIB untuk keamanan transaksi.',
  },
  {
    id: 'faq-08',
    category: 'ProJob',
    question: 'Bagaimana cara bergabung sebagai freelancer dan menerima rekrutmen?',
    answer:
      'Buka halaman ProJob, masuk dengan akun Google, lalu aktifkan sakelar Mode Freelance di Dashboard. Hanya akun yang mengaktifkan fitur freelance yang dapat tampil di direktori dan menerima tawaran rekrut langsung dari pembuat proyek.',
  },
  {
    id: 'faq-09',
    category: 'ProJob',
    question: 'Apa saja manfaat paket langganan freelancer di ProJob?',
    answer:
      'Tersedia 3 paket khusus freelancer: Rp 79K/bulan untuk tingkat peluang dapat proyek 15%, Rp 199K/bulan untuk 25%, dan Rp 399K/bulan untuk hingga 50%. Semua paket langganan freelancer membuka Badge Terverifikasi Khusus pada profil publik.',
  },
  {
    id: 'faq-10',
    category: 'ProJob',
    question: 'Bagaimana cara mendapatkan Badge PRO dan Badge VIP?',
    answer:
      'Badge diberikan otomatis berdasarkan akumulasi nilai proyek selesai yang terverifikasi: total di atas Rp 100 Juta membuka Badge PRO, dan total di atas Rp 1 Miliar membuka Badge VIP. Pembuat proyek juga dapat melihat riwayat proyek dan rating langsung di profil talenta.',
  },
  {
    id: 'faq-11',
    category: 'Keamanan',
    question: 'Bagaimana sistem moderasi untuk proyek perjudian atau pornografi?',
    answer:
      'Proyek yang terdeteksi mengandung unsur perjudian atau pornografi langsung diblokir otomatis, menampilkan peringatan pada akun, dan tetap mengurangi 1 kuota proyek bulan tersebut. Jika pelanggaran diulang pada bulan berikutnya, sistem mengirim email penghapusan akun dalam 3 hari dan mem-blacklist email secara permanen untuk semua role.',
  },
  {
    id: 'faq-12',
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
      className="max-w-[1040px] mx-auto px-6 pt-24 scroll-mt-20"
    >
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.5fr] gap-10 items-start">
        <div className="lg:sticky lg:top-24 space-y-5">
          <div>
            <h2
              id="faq-heading"
              className="font-normal text-[clamp(28px,3.6vw,38px)] leading-[1.12] tracking-[-0.03em] text-[var(--ink)]"
            >
              Pertanyaan yang sering diajukan
            </h2>
            <p className="text-[var(--mute)] mt-3 text-[15px] max-w-[380px]">
              Semua hal penting tentang alur proyek, biaya escrow, dan moderasi keamanan Prolab.
            </p>
          </div>

          <div role="group" aria-label="Filter kategori FAQ" className="flex flex-wrap gap-2">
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
                  className={`rounded-full px-3.5 py-1.5 text-[13px] font-medium border transition-colors ${
                    active
                      ? 'bg-[var(--ink)] text-[var(--bg)] border-[var(--ink)]'
                      : 'bg-[var(--surface)] text-[var(--mute)] border-[var(--line)] hover:text-[var(--ink)]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          {visibleItems.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id} className="border-b border-[var(--line)]">
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="w-full py-5 flex items-center justify-between gap-5 text-left font-medium text-[15px] text-[var(--ink)] hover:opacity-80 transition-opacity"
                  >
                    <span>{item.question}</span>
                    <span
                      aria-hidden="true"
                      className={`font-light text-[22px] leading-none text-[var(--mute)] transition-transform duration-200 ${
                        isOpen ? 'rotate-45' : ''
                      }`}
                    >
                      +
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
                      <p className="text-[var(--mute)] pr-10 pb-5 text-[14.5px] leading-relaxed">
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
    </section>
  );
};
