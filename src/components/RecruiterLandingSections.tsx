import React, { useRef } from 'react';
import { ArrowUpRight, Check, ShieldAlert, ShieldCheck, Clock, Layers, Users, Wallet, Sliders, Award } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import { SubscriptionPlanId } from '../types/prolab';
import { SUBSCRIPTION_PLANS } from '../utils/marketplaceLogic';

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface RecruiterHeroProps {
  onOpenCreateProject: () => void;
  onOpenProJob: () => void;
  onScrollToPricing: () => void;
}

export const RecruiterHeroSection: React.FC<RecruiterHeroProps> = ({
  onOpenCreateProject,
  onOpenProJob,
  onScrollToPricing,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const leftColumnY = useTransform(scrollYProgress, [0, 1], [0, -10]);

  return (
    <section
      ref={sectionRef}
      className="w-full border-b border-[#E5E5E3] dark:border-white/[0.12] px-4 sm:px-8 lg:px-14 overflow-hidden"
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

        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Column (Span 7) */}
          <motion.div
            style={{ y: leftColumnY }}
            initial={{ opacity: 0, y: 20, filter: 'blur(4px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.6, ease: EASE_OUT }}
            className="lg:col-span-7 p-6 sm:p-12 lg:p-16 flex flex-col justify-between gap-10 border-b lg:border-b-0 lg:border-r border-[#E5E5E3] dark:border-white/[0.12]"
          >
            <div>
              <div className="font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-4">
                PROLAB · PROJECT PLATFORM
              </div>

              <h1
                style={{ textWrap: 'balance' }}
                className="text-3xl sm:text-5xl lg:text-[54px] font-medium tracking-[-0.04em] text-[#0A0A0A] dark:text-white leading-[1.06] mb-6"
              >
                Bangun Proyek Lebih Cepat. Rekrut Tim Terbaik.
              </h1>

              <p className="text-sm sm:text-base text-neutral-500 dark:text-neutral-400 leading-[1.65] max-w-lg">
                Buat proyek teknologi atau desain, atur role dan batas tarif per jam hingga{' '}
                <strong className="font-medium text-[#0A0A0A] dark:text-white">
                  Rp 500K / jam
                </strong>
                , dan bayar aman lewat Escrow mulai 0,75% atau Manual 0%.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenCreateProject}
                  className="min-h-[46px] px-6 py-2.5 bg-[#0A0A0A] dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-[#0A0A0A] font-mono text-xs font-medium inline-flex items-center gap-2 transition-colors"
                >
                  <span>Buat Proyek</span>
                  <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={onScrollToPricing}
                  className="min-h-[46px] px-6 py-2.5 border border-[#0A0A0A] dark:border-white text-[#0A0A0A] dark:text-white hover:bg-[#F7F7F5] dark:hover:bg-[#161616] font-mono text-xs font-medium transition-colors"
                >
                  Lihat Harga
                </button>
              </div>
            </div>

            {/* Minimalist Bottom Key Highlights */}
            <div className="pt-8 border-t border-[#E5E5E3] dark:border-white/[0.12] grid grid-cols-3 gap-4 sm:gap-8">
              <div>
                <div className="font-mono text-lg sm:text-xl font-medium text-[#0A0A0A] dark:text-white tabular-nums">
                  Rp 20K+
                </div>
                <div className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                  Min. tarif role/jam
                </div>
              </div>
              <div>
                <div className="font-mono text-lg sm:text-xl font-medium text-[#0A0A0A] dark:text-white tabular-nums">
                  0% / 0,75%
                </div>
                <div className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                  Manual / Escrow
                </div>
              </div>
              <div>
                <div className="font-mono text-lg sm:text-xl font-medium text-[#0A0A0A] dark:text-white tabular-nums">
                  100%
                </div>
                <div className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                  Hak milik kode
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column (Span 5): 2x2 Geometric Spec Grid */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 0.5, delay: 0.04, ease: EASE_OUT }}
              className="p-8 sm:p-10 flex flex-col justify-between border-b sm:border-r border-[#E5E5E3] dark:border-white/[0.12] bg-white dark:bg-[#0A0A0A]"
            >
              <span className="font-mono text-[11px] text-neutral-400 dark:text-neutral-500">
                Batas Gaji Bid
              </span>
              <div className="font-mono text-xl xl:text-2xl font-medium tracking-[-0.03em] text-[#0A0A0A] dark:text-white tabular-nums whitespace-nowrap my-6">
                &gt;30K - 500K
              </div>
              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                Kontrol tarif per jam
              </span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 0.5, delay: 0.1, ease: EASE_OUT }}
              className="p-8 sm:p-10 flex flex-col justify-between border-b border-[#E5E5E3] dark:border-white/[0.12] bg-[#F7F7F5]/50 dark:bg-[#111111]/50"
            >
              <span className="font-mono text-[11px] text-neutral-400 dark:text-neutral-500">
                Fee Escrow / Manual
              </span>
              <div className="font-mono text-xl xl:text-2xl font-medium tracking-[-0.03em] text-[#0A0A0A] dark:text-white tabular-nums whitespace-nowrap my-6">
                0,75% / 0%
              </div>
              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                Transparan di semua paket
              </span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 0.5, delay: 0.16, ease: EASE_OUT }}
              className="p-8 sm:p-10 flex flex-col justify-between border-b sm:border-b-0 sm:border-r border-[#E5E5E3] dark:border-white/[0.12] bg-[#F7F7F5]/50 dark:bg-[#111111]/50"
            >
              <span className="font-mono text-[11px] text-neutral-400 dark:text-neutral-500">
                Verifikasi Talenta
              </span>
              <div className="font-mono text-xl xl:text-2xl font-medium tracking-[-0.03em] text-[#0A0A0A] dark:text-white whitespace-nowrap my-6">
                PRO &amp; VIP
              </div>
              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                Rekam jejak terukur
              </span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 0.5, delay: 0.22, ease: EASE_OUT }}
              className="p-8 sm:p-10 bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] flex flex-col justify-between gap-6"
            >
              <div className="text-lg sm:text-xl font-medium tracking-[-0.025em] leading-snug">
                Cari proyek sebagai freelancer?
              </div>

              <button
                type="button"
                onClick={onOpenProJob}
                className="min-h-[44px] w-full pt-4 border-t border-white/20 dark:border-black/15 flex items-center justify-between font-mono text-xs font-medium hover:opacity-80 transition-opacity"
              >
                <span>ProJob</span>
                <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
              </button>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export const FeaturesGridSection: React.FC = () => {
  const features = [
    {
      num: '01',
      icon: Users,
      title: 'Rekrut Multi-Role atau 1 Orang',
      desc: 'Susun kebutuhan Frontend, Backend, Fullstack, UI/UX, Marketing, role kustom, atau cukup rekrut 1 spesialis.',
    },
    {
      num: '02',
      icon: Sliders,
      title: 'Kontrol Tarif & Batas Gaji Bid',
      desc: 'Tentukan tarif tiap role mulai Rp 20.000/jam dan pasang batas maksimal bid antara >Rp 30.000 hingga Rp 500.000/jam.',
    },
    {
      num: '03',
      icon: Layers,
      title: 'Open Bidding & Rekrut Langsung',
      desc: 'Buka tender untuk menerima proposal terbaik atau kirim undangan langsung ke freelancer yang mengaktifkan mode freelance.',
    },
    {
      num: '04',
      icon: Wallet,
      title: 'Escrow atau Pembayaran Manual',
      desc: 'Gunakan Rekening Bersama (Escrow) untuk proteksi milestone, atau pilih pembayaran Manual 0% fee atas kesepakatan bersama.',
    },
    {
      num: '05',
      icon: Award,
      title: 'Badge Verified, PRO & VIP',
      desc: 'Nilai kualitas talenta secara instan dari riwayat proyek selesai, rating klien, serta lencana PRO (>100 Jt) dan VIP (>1 M).',
    },
    {
      num: '06',
      icon: ShieldCheck,
      title: 'Moderasi Keamanan Otomatis',
      desc: 'Setiap proyek dipindai otomatis terhadap konten perjudian dan pornografi agar ekosistem tetap profesional dan legal.',
    },
  ];

  return (
    <section
      id="features"
      aria-labelledby="features-heading"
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

        <motion.div
          initial={{ opacity: 0, y: 22, filter: 'blur(4px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: false, amount: 0.25 }}
          transition={{ duration: 0.55, ease: EASE_OUT }}
          className="grid grid-cols-1 lg:grid-cols-12 border-b border-[#E5E5E3] dark:border-white/[0.12]"
        >
          <div className="lg:col-span-7 p-8 sm:p-12 lg:border-r border-b lg:border-b-0 border-[#E5E5E3] dark:border-white/[0.12]">
            <p className="font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-3">
              01 / Features
            </p>
            <h2
              id="features-heading"
              className="text-3xl sm:text-4xl font-medium tracking-[-0.035em] text-[#0A0A0A] dark:text-white leading-[1.1]"
            >
              Dirancang untuk Eksekusi Proyek yang Terukur
            </h2>
          </div>

          <div className="lg:col-span-5 p-8 sm:p-12 flex items-center bg-[#F7F7F5]/40 dark:bg-[#111111]/40">
            <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
              Semua alat untuk menyusun anggaran, merekrut talenta aktif, mengawasi milestone, dan mengamankan dana dalam satu dashboard.
            </p>
          </div>
        </motion.div>

        <div className="bg-white dark:bg-[#0A0A0A] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 divide-y md:divide-y-0 divide-[#E5E5E3] dark:divide-white/[0.12]">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <motion.article
                key={feat.num}
                initial={{ opacity: 0, y: 20, filter: 'blur(4px)' }}
                whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                viewport={{ once: false, amount: 0.18 }}
                transition={{ duration: 0.48, delay: (idx % 3) * 0.06, ease: EASE_OUT }}
                className={`p-8 sm:p-10 flex flex-col justify-between gap-6 hover:bg-[#F7F7F5]/50 dark:hover:bg-white/[0.015] transition-colors border-[#E5E5E3] dark:border-white/[0.12] ${
                  idx % 2 === 0 ? 'md:border-r' : 'md:border-r-0'
                } ${idx < 4 ? 'md:border-b' : 'md:border-b-0'} ${
                  idx % 3 !== 2 ? 'lg:border-r' : 'lg:border-r-0'
                } ${idx < 3 ? 'lg:border-b' : 'lg:border-b-0'}`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-neutral-400 dark:text-neutral-500">
                    {feat.num}
                  </span>
                  <Icon aria-hidden="true" className="w-4 h-4 text-[#0A0A0A] dark:text-white" />
                </div>

                <div>
                  <h3 className="text-lg font-medium tracking-[-0.02em] text-[#0A0A0A] dark:text-white mb-2.5">
                    {feat.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

interface WorkflowSectionProps {
  onOpenCreateProject: () => void;
}

export const WorkflowSection: React.FC<WorkflowSectionProps> = ({ onOpenCreateProject }) => {
  const steps = [
    {
      num: '01',
      title: 'Masuk & Buat Proyek',
      desc: 'Masuk cepat dengan akun Google, tulis nama proyek, ruang lingkup, serta durasi pengerjaan di dashboard.',
    },
    {
      num: '02',
      title: 'Susun Role & Tarif',
      desc: 'Tambahkan role yang dibutuhkan beserta biaya per jam (min. Rp 20K) dan batas maks. bid (>30K sampai 500K/jam).',
    },
    {
      num: '03',
      title: 'Buka Bid atau Rekrut',
      desc: 'Tunggu proposal masuk dari freelancer ProJob atau kirim undangan rekrut langsung untuk mulai lebih cepat.',
    },
    {
      num: '04',
      title: 'Serah Terima & Rating',
      desc: 'Setujui hasil kerja, cairkan dana sesuai metode pilihan, dan berikan rating permanen pada profil talenta.',
    },
  ];

  return (
    <section
      id="workflow"
      aria-labelledby="workflow-heading"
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

        <motion.div
          initial={{ opacity: 0, y: 22, filter: 'blur(4px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: false, amount: 0.25 }}
          transition={{ duration: 0.55, ease: EASE_OUT }}
          className="p-8 sm:p-12 border-b border-[#E5E5E3] dark:border-white/[0.12] flex flex-wrap items-end justify-between gap-6"
        >
          <div>
            <p className="font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-3">
              02 / Workflow
            </p>
            <h2
              id="workflow-heading"
              className="text-3xl sm:text-4xl font-medium tracking-[-0.035em] text-[#0A0A0A] dark:text-white leading-[1.1]"
            >
              Empat Langkah dari Brief ke Produksi
            </h2>
          </div>

          <button
            type="button"
            onClick={onOpenCreateProject}
            className="min-h-[42px] px-5 py-2 border border-[#0A0A0A] dark:border-white text-[#0A0A0A] dark:text-white hover:bg-[#0A0A0A] hover:text-white dark:hover:bg-white dark:hover:text-[#0A0A0A] font-mono text-xs font-medium inline-flex items-center gap-2 transition-colors"
          >
            <span>Mulai Sekarang</span>
            <ArrowUpRight aria-hidden="true" className="w-3.5 h-3.5" />
          </button>
        </motion.div>

        <div className="bg-white dark:bg-[#0A0A0A] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 divide-[#E5E5E3] dark:divide-white/[0.12]">
          {steps.map((step, idx) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 20, filter: 'blur(4px)' }}
              whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 0.48, delay: idx * 0.06, ease: EASE_OUT }}
              className={`p-8 space-y-4 border-[#E5E5E3] dark:border-white/[0.12] ${
                idx % 2 === 0 ? 'md:border-r' : 'md:border-r-0'
              } ${idx < 2 ? 'md:border-b lg:border-b-0' : ''} ${
                idx < 3 ? 'lg:border-r' : 'lg:border-r-0'
              }`}
            >
              <div className="font-mono text-xs text-neutral-400 dark:text-neutral-500">
                {step.num}
              </div>
              <h3 className="text-base font-medium text-[#0A0A0A] dark:text-white">
                {step.title}
              </h3>
              <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
                {step.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export const UseCasesSection: React.FC = () => {
  const segments = [
    {
      label: 'Mahasiswa & Indie',
      headline: 'Validasi MVP Cepat',
      desc: 'Mulai gratis hingga 2 proyek per bulan. Cocok untuk tugas akhir, riset produk, dan prototipe awal.',
      roles: 'UI/UX · Frontend · 1 Spesialis',
    },
    {
      label: 'UMKM & Bisnis',
      headline: 'Digitalisasi Operasional',
      desc: 'Bangun web company profile, kasir POS, atau otomasi inventori tanpa biaya rekrutmen penuh waktu.',
      roles: 'Fullstack · Marketing · Integrasi API',
    },
    {
      label: 'Startup Teknologi',
      headline: 'Skalakan Tim Produk',
      desc: 'Kelola hingga 15 proyek aktif per bulan dengan fee Escrow 1,5% dan pencairan prioritas.',
      roles: 'Mobile · Backend · AI Integration',
    },
    {
      label: 'Agensi & Korporasi',
      headline: 'Eksekusi Tanpa Batas',
      desc: 'Kuota proyek tanpa batas, kontrak pembayaran fleksibel, akses multi-tim, dan fee Escrow 0,75% flat.',
      roles: 'Dedicated Squad · Multi-Role',
    },
  ];

  return (
    <section
      id="use-cases"
      aria-labelledby="usecases-heading"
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

        <motion.div
          initial={{ opacity: 0, y: 22, filter: 'blur(4px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: false, amount: 0.25 }}
          transition={{ duration: 0.55, ease: EASE_OUT }}
          className="grid grid-cols-1 lg:grid-cols-12 border-b border-[#E5E5E3] dark:border-white/[0.12]"
        >
          <div className="lg:col-span-7 p-8 sm:p-12 lg:border-r border-b lg:border-b-0 border-[#E5E5E3] dark:border-white/[0.12]">
            <p className="font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-3">
              04 / Use Cases
            </p>
            <h2
              id="usecases-heading"
              className="text-3xl sm:text-4xl font-medium tracking-[-0.035em] text-[#0A0A0A] dark:text-white leading-[1.1]"
            >
              Fleksibel untuk Setiap Skala Tim
            </h2>
          </div>

          <div className="lg:col-span-5 p-8 sm:p-12 flex items-center bg-[#F7F7F5]/40 dark:bg-[#111111]/40">
            <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
              Dari proyek perdana hingga puluhan pengembangan paralel oleh perusahaan dan agensi digital.
            </p>
          </div>
        </motion.div>

        <div className="bg-white dark:bg-[#0A0A0A] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 divide-[#E5E5E3] dark:divide-white/[0.12]">
          {segments.map((seg, idx) => (
            <motion.article
              key={seg.label}
              initial={{ opacity: 0, y: 20, filter: 'blur(4px)' }}
              whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 0.48, delay: idx * 0.06, ease: EASE_OUT }}
              className={`p-8 flex flex-col justify-between gap-8 border-[#E5E5E3] dark:border-white/[0.12] ${
                idx % 2 === 0 ? 'md:border-r' : 'md:border-r-0'
              } ${idx < 2 ? 'md:border-b lg:border-b-0' : ''} ${
                idx < 3 ? 'lg:border-r' : 'lg:border-r-0'
              }`}
            >
              <div className="space-y-3">
                <div className="font-mono text-[11px] text-neutral-400 dark:text-neutral-500">
                  {seg.label}
                </div>
                <h3 className="text-lg font-medium tracking-[-0.02em] text-[#0A0A0A] dark:text-white">
                  {seg.headline}
                </h3>
                <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
                  {seg.desc}
                </p>
              </div>

              <div className="pt-4 border-t border-[#E5E5E3] dark:border-white/[0.1] font-mono text-[11px] text-neutral-400 dark:text-neutral-500">
                {seg.roles}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};

export const SecurityGovernanceSection: React.FC = () => {
  return (
    <section
      id="security"
      aria-labelledby="security-heading"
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

        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#E5E5E3] dark:divide-white/[0.12]">
          <motion.div
            initial={{ opacity: 0, y: 22, filter: 'blur(4px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.55, ease: EASE_OUT }}
            className="lg:col-span-5 p-8 sm:p-12 bg-[#F7F7F5]/50 dark:bg-[#111111]/50 flex flex-col justify-between gap-8"
          >
            <div>
              <p className="font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-3">
                05 / Governance &amp; Security
              </p>
              <h2
                id="security-heading"
                className="text-3xl sm:text-4xl font-medium tracking-[-0.035em] text-[#0A0A0A] dark:text-white leading-[1.1] mb-4"
              >
                Transaksi Terverifikasi, Ekosistem Bersih
              </h2>
              <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
                Sistem finansial transparan dan moderasi ketat menjaga keamanan dana serta kualitas proyek di Prolab.
              </p>
            </div>

            <div className="pt-6 border-t border-[#E5E5E3] dark:border-white/[0.12] space-y-2 font-mono text-xs text-neutral-500 dark:text-neutral-400">
              <div className="flex items-center justify-between">
                <span>Deposit Otomatis</span>
                <span className="text-[#0A0A0A] dark:text-white font-medium">24/7 Instan</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Penarikan Manual Admin</span>
                <span className="text-[#0A0A0A] dark:text-white font-medium">06:00 - 23:00 WIB</span>
              </div>
            </div>
          </motion.div>

          <div className="lg:col-span-7 bg-white dark:bg-[#0A0A0A] grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 divide-[#E5E5E3] dark:divide-white/[0.12]">
            <div className="p-8 space-y-3 sm:border-r sm:border-b border-[#E5E5E3] dark:border-white/[0.12]">
              <Clock aria-hidden="true" className="w-4 h-4 text-[#0A0A0A] dark:text-white" />
              <h3 className="text-base font-medium text-[#0A0A0A] dark:text-white">
                Pencairan Terverifikasi Admin
              </h3>
              <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
                Deposit masuk otomatis setiap saat, sementara penarikan dana diverifikasi manual oleh admin setiap hari pukul 06:00 hingga 23:00 WIB.
              </p>
            </div>

            <div className="p-8 space-y-3 sm:border-b border-[#E5E5E3] dark:border-white/[0.12]">
              <ShieldCheck aria-hidden="true" className="w-4 h-4 text-[#0A0A0A] dark:text-white" />
              <h3 className="text-base font-medium text-[#0A0A0A] dark:text-white">
                Hak Milik Kode &amp; Mediasi
              </h3>
              <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
                100% hak milik source code berpindah ke pembuat proyek saat lunas. Sengketa Escrow dimediasi auditor teknis dalam 48 jam.
              </p>
            </div>

            <div className="p-8 space-y-3 sm:border-r border-[#E5E5E3] dark:border-white/[0.12]">
              <ShieldAlert aria-hidden="true" className="w-4 h-4 text-[#0A0A0A] dark:text-white" />
              <h3 className="text-base font-medium text-[#0A0A0A] dark:text-white">
                Blokir Otomatis Konten Terlarang
              </h3>
              <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
                Proyek bermuatan perjudian atau pornografi diblokir otomatis, muncul peringatan keras, dan kuota bulan tersebut berkurang 1.
              </p>
            </div>

            <div className="p-8 space-y-3">
              <ShieldAlert aria-hidden="true" className="w-4 h-4 text-[#0A0A0A] dark:text-white" />
              <h3 className="text-base font-medium text-[#0A0A0A] dark:text-white">
                Blacklist Permanen Pelanggar Berulang
              </h3>
              <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
                Pelanggaran berulang di bulan berikutnya memicu notifikasi penghapusan akun dalam 3 hari dan blacklist email di seluruh role.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

interface CreatorPricingSectionProps {
  onSelectCreatorPlan: (planId: SubscriptionPlanId) => void;
  onOpenProJob: () => void;
}

export const CreatorPricingSection: React.FC<CreatorPricingSectionProps> = ({
  onSelectCreatorPlan,
  onOpenProJob,
}) => {
  return (
    <section
      id="pricing"
      aria-labelledby="creator-pricing-heading"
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

        <motion.div
          initial={{ opacity: 0, y: 22, filter: 'blur(4px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: false, amount: 0.25 }}
          transition={{ duration: 0.55, ease: EASE_OUT }}
          className="grid grid-cols-1 lg:grid-cols-12 border-b border-[#E5E5E3] dark:border-white/[0.12]"
        >
          <div className="lg:col-span-7 p-8 sm:p-12 lg:border-r border-b lg:border-b-0 border-[#E5E5E3] dark:border-white/[0.12]">
            <p className="font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-3">
              06 / Pricing
            </p>
            <h2
              id="creator-pricing-heading"
              className="text-3xl sm:text-4xl font-medium tracking-[-0.035em] text-[#0A0A0A] dark:text-white leading-[1.1]"
            >
              Paket Pembuat Proyek
            </h2>
          </div>

          <div className="lg:col-span-5 p-8 sm:p-12 flex items-center bg-[#F7F7F5]/40 dark:bg-[#111111]/40">
            <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
              Pembayaran Manual 0% di semua paket. Escrow mulai 0,75% flat di paket Unlimited.
            </p>
          </div>
        </motion.div>

        {/* 4-Column Pricing Cards */}
        <div className="bg-white dark:bg-[#0A0A0A] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 divide-[#E5E5E3] dark:divide-white/[0.12] border-b border-[#E5E5E3] dark:border-white/[0.12]">
          {SUBSCRIPTION_PLANS.map((plan, idx) => {
            const isHighlighted = plan.id === 'growth_329k';
            return (
              <motion.article
                key={plan.id}
                initial={{ opacity: 0, y: 20, filter: 'blur(4px)' }}
                whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                viewport={{ once: false, amount: 0.2 }}
                transition={{ duration: 0.48, delay: idx * 0.05, ease: EASE_OUT }}
                className={`p-6 sm:p-8 flex flex-col justify-between gap-8 border-[#E5E5E3] dark:border-white/[0.12] ${
                  idx % 2 === 0 ? 'md:border-r' : 'md:border-r-0'
                } ${idx < 2 ? 'md:border-b lg:border-b-0' : ''} ${
                  idx < 3 ? 'lg:border-r' : 'lg:border-r-0'
                } ${
                  isHighlighted
                    ? 'bg-[#F7F7F5] dark:bg-[#141414]'
                    : 'bg-white dark:bg-[#0A0A0A]'
                }`}
              >
                <div>
                  <div className="font-mono text-xs font-semibold text-[#0A0A0A] dark:text-white mb-1">
                    {plan.name}
                  </div>
                  <div className="text-[11px] text-neutral-500 dark:text-neutral-400 mb-4">
                    {plan.targetAudience}
                  </div>

                  <div className="flex items-baseline gap-1.5 mb-2">
                    <span className="font-mono text-2xl sm:text-3xl font-medium tracking-[-0.04em] text-[#0A0A0A] dark:text-white tabular-nums">
                      {plan.priceLabel}
                    </span>
                    <span className="font-mono text-[11px] text-neutral-400">
                      {plan.priceMonthly > 0 ? '/ bulan' : '/ selamanya'}
                    </span>
                  </div>

                  <div className="font-mono text-xs font-medium text-[#0A0A0A] dark:text-white pb-4 mb-4 border-b border-[#E5E5E3] dark:border-white/[0.12]">
                    {plan.quotaLabel}
                  </div>

                  <div className="space-y-2 pb-4 mb-4 border-b border-[#E5E5E3] dark:border-white/[0.12] text-xs">
                    <div>
                      <span className="font-mono text-[10px] text-neutral-400 block">
                        FEE ESCROW (REKBER)
                      </span>
                      <span className="font-mono text-xs font-medium text-[#0A0A0A] dark:text-white">
                        {plan.escrowFeeSummary}
                      </span>
                    </div>
                    <div>
                      <span className="font-mono text-[10px] text-neutral-400 block">
                        PEMBAYARAN MANUAL
                      </span>
                      <span className="text-xs text-neutral-600 dark:text-neutral-300">
                        {plan.manualPaymentLabel}
                      </span>
                    </div>
                    <div className="pt-1.5 grid grid-cols-1 gap-1.5 border-t border-[#E5E5E3]/70 dark:border-white/[0.08]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] text-neutral-400">BOOST</span>
                        <span className="font-mono text-[11px] font-medium text-[#0A0A0A] dark:text-white">
                          {plan.boostCredits > 0 ? `${plan.boostCredits} kredit` : '-'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] text-neutral-400">TEAM</span>
                        <span className="font-mono text-[11px] font-medium text-[#0A0A0A] dark:text-white">
                          {plan.maxTeamAccounts >= 3 ? `Maks ${plan.maxTeamAccounts} akun` : 'Solo'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] text-neutral-400">AUTO CONTRACT</span>
                        <span className="font-mono text-[11px] font-medium text-[#0A0A0A] dark:text-white">
                          {plan.contractCredits > 0 ? `${plan.contractCredits} kontrak` : '-'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2.5 text-xs text-neutral-600 dark:text-neutral-300">
                    {plan.features.map((feat) => (
                      <div key={feat} className="flex items-start gap-2">
                        <Check
                          aria-hidden="true"
                          className="w-3.5 h-3.5 text-[#0A0A0A] dark:text-white shrink-0 mt-0.5"
                        />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-5 border-t border-[#E5E5E3] dark:border-white/[0.1]">
                  <button
                    type="button"
                    onClick={() => onSelectCreatorPlan(plan.id)}
                    className={`min-h-[44px] w-full px-4 py-2.5 font-mono text-xs font-medium transition-colors flex items-center justify-between ${
                      plan.priceMonthly > 0
                        ? 'bg-[#0A0A0A] dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-[#0A0A0A]'
                        : 'border border-[#0A0A0A] dark:border-white text-[#0A0A0A] dark:text-white hover:bg-[#0A0A0A] hover:text-white dark:hover:bg-white dark:hover:text-[#0A0A0A]'
                    }`}
                  >
                    <span>{plan.priceMonthly === 0 ? 'Mulai Gratis' : 'Pilih Paket'}</span>
                    <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Comparison Matrix Table */}
        <div className="overflow-x-auto bg-white dark:bg-[#0A0A0A] border-b border-[#E5E5E3] dark:border-white/[0.12]">
          <table className="w-full min-w-[780px] text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5E5E3] dark:border-white/[0.12] bg-[#F7F7F5]/60 dark:bg-[#111111]">
                <th className="py-4 px-6 font-mono text-xs font-medium text-neutral-500 w-[18%]">
                  Aspek
                </th>
                {SUBSCRIPTION_PLANS.map((plan) => (
                  <th
                    key={plan.id}
                    className="py-4 px-5 font-mono text-xs font-semibold text-[#0A0A0A] dark:text-white border-l border-[#E5E5E3] dark:border-white/[0.12] w-[20.5%]"
                  >
                    {plan.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E3] dark:divide-white/[0.12] text-xs">
              <tr>
                <td className="py-4 px-6 font-medium text-[#0A0A0A] dark:text-white align-top">
                  Harga Langganan
                </td>
                {SUBSCRIPTION_PLANS.map((plan) => (
                  <td
                    key={plan.id}
                    className="py-4 px-5 border-l border-[#E5E5E3] dark:border-white/[0.12] align-top"
                  >
                    <span className="font-mono font-semibold text-[#0A0A0A] dark:text-white">
                      {plan.priceLabel}
                    </span>{' '}
                    <span className="text-neutral-500">
                      {plan.priceMonthly > 0 ? '/ bulan' : '/ selamanya'}
                    </span>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-4 px-6 font-medium text-[#0A0A0A] dark:text-white align-top">
                  Target Utama
                </td>
                {SUBSCRIPTION_PLANS.map((plan) => (
                  <td
                    key={plan.id}
                    className="py-4 px-5 border-l border-[#E5E5E3] dark:border-white/[0.12] text-neutral-600 dark:text-neutral-300 align-top"
                  >
                    {plan.targetAudience}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-4 px-6 font-medium text-[#0A0A0A] dark:text-white align-top">
                  Kuota Proyek
                </td>
                {SUBSCRIPTION_PLANS.map((plan) => (
                  <td
                    key={plan.id}
                    className="py-4 px-5 border-l border-[#E5E5E3] dark:border-white/[0.12] font-mono text-[#0A0A0A] dark:text-white align-top"
                  >
                    {plan.quotaLabel}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-4 px-6 font-medium text-[#0A0A0A] dark:text-white align-top">
                  Fee Escrow (Rekber)
                </td>
                {SUBSCRIPTION_PLANS.map((plan) => (
                  <td
                    key={plan.id}
                    className="py-4 px-5 border-l border-[#E5E5E3] dark:border-white/[0.12] align-top text-neutral-700 dark:text-neutral-300"
                  >
                    {plan.id === 'free' ? (
                      <div className="space-y-1">
                        <div>
                          <strong className="font-mono text-[#0A0A0A] dark:text-white">5,0%</strong>{' '}
                          Open Bidding
                        </div>
                        <div>
                          <strong className="font-mono text-[#0A0A0A] dark:text-white">3,5%</strong>{' '}
                          Rekrut Langsung
                        </div>
                      </div>
                    ) : (
                      <span className="font-mono font-medium text-[#0A0A0A] dark:text-white">
                        {plan.escrowFeeSummary}
                      </span>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-4 px-6 font-medium text-[#0A0A0A] dark:text-white align-top">
                  Pembayaran Manual
                </td>
                {SUBSCRIPTION_PLANS.map((plan) => (
                  <td
                    key={plan.id}
                    className="py-4 px-5 border-l border-[#E5E5E3] dark:border-white/[0.12] text-neutral-600 dark:text-neutral-300 align-top"
                  >
                    {plan.manualPaymentLabel}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-4 px-6 font-medium text-[#0A0A0A] dark:text-white align-top">
                  Project Boost
                </td>
                {SUBSCRIPTION_PLANS.map((plan) => (
                  <td
                    key={plan.id}
                    className="py-4 px-5 border-l border-[#E5E5E3] dark:border-white/[0.12] font-mono text-[#0A0A0A] dark:text-white align-top"
                  >
                    {plan.boostLabel}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-4 px-6 font-medium text-[#0A0A0A] dark:text-white align-top">
                  Fitur Team
                </td>
                {SUBSCRIPTION_PLANS.map((plan) => (
                  <td
                    key={plan.id}
                    className="py-4 px-5 border-l border-[#E5E5E3] dark:border-white/[0.12] font-mono text-[#0A0A0A] dark:text-white align-top"
                  >
                    {plan.teamLabel}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-4 px-6 font-medium text-[#0A0A0A] dark:text-white align-top">
                  Auto Generate Contract
                </td>
                {SUBSCRIPTION_PLANS.map((plan) => (
                  <td
                    key={plan.id}
                    className="py-4 px-5 border-l border-[#E5E5E3] dark:border-white/[0.12] font-mono text-[#0A0A0A] dark:text-white align-top"
                  >
                    {plan.contractLabel}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-4 px-6 font-medium text-[#0A0A0A] dark:text-white align-top">
                  Benefit Utama
                </td>
                {SUBSCRIPTION_PLANS.map((plan) => (
                  <td
                    key={plan.id}
                    className="py-4 px-5 border-l border-[#E5E5E3] dark:border-white/[0.12] text-neutral-600 dark:text-neutral-300 align-top"
                  >
                    <ul className="space-y-2">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-1.5 leading-relaxed">
                          <span aria-hidden="true" className="text-[#0A0A0A] dark:text-white">
                            •
                          </span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        {/* Cross-Link Bar to ProJob */}
        <div className="bg-[#F7F7F5]/60 dark:bg-[#111111]/60 p-6 sm:px-12 sm:py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="font-mono text-[11px] text-neutral-400">FREELANCER</div>
            <div className="text-sm sm:text-base font-medium text-[#0A0A0A] dark:text-white mt-0.5">
              Cari proyek dan paket khusus freelancer di ProJob.
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenProJob}
            className="min-h-[44px] px-5 py-2.5 bg-[#0A0A0A] dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-[#0A0A0A] font-mono text-xs font-medium transition-colors inline-flex items-center gap-2 shrink-0"
          >
            <span>ProJob</span>
            <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};

export const TestimonialsSection: React.FC = () => {
  const stories = [
    {
      metric: '3 Hari Kickoff',
      quote:
        'Kami menyusun 3 role sekaligus untuk integrasi ERP gudang dan langsung mengunci tim lewat Escrow tanpa drama pembayaran.',
      name: 'Bagas Prakoso',
      role: 'CTO, PT Nusantara Logistik',
    },
    {
      metric: 'Fee 1,5% Flat',
      quote:
        'Paket Scale memangkas biaya proyek rutin kami secara drastis. Fitur batas maksimal gaji bid bikin anggaran selalu sesuai rencana.',
      name: 'Dina Larasati',
      role: 'Product Lead, Karsa Fintech',
    },
    {
      metric: '12 Proyek Selesai',
      quote:
        'Riwayat proyek dan lencana PRO/VIP memudahkan kami memilih engineer yang benar-benar terbukti mengeksekusi sistem produksi.',
      name: 'Hendra Gunawan',
      role: 'Founder, Studio Arah Digital',
    },
  ];

  return (
    <section
      id="stories"
      aria-labelledby="stories-heading"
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

        <motion.div
          initial={{ opacity: 0, y: 22, filter: 'blur(4px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: false, amount: 0.25 }}
          transition={{ duration: 0.55, ease: EASE_OUT }}
          className="p-8 sm:p-12 border-b border-[#E5E5E3] dark:border-white/[0.12]"
        >
          <p className="font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-3">
            07 / Client Stories
          </p>
          <h2
            id="stories-heading"
            className="text-3xl sm:text-4xl font-medium tracking-[-0.035em] text-[#0A0A0A] dark:text-white leading-[1.1]"
          >
            Dipercaya Tim Produk di Indonesia
          </h2>
        </motion.div>

        <div className="bg-white dark:bg-[#0A0A0A] grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E5E5E3] dark:divide-white/[0.12]">
          {stories.map((story, idx) => (
            <motion.blockquote
              key={story.name}
              initial={{ opacity: 0, y: 20, filter: 'blur(4px)' }}
              whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 0.48, delay: idx * 0.06, ease: EASE_OUT }}
              className="p-8 sm:p-10 flex flex-col justify-between gap-8"
            >
              <div className="space-y-4">
                <div className="font-mono text-xs font-medium text-[#0A0A0A] dark:text-white">
                  {story.metric}
                </div>
                <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                  &ldquo;{story.quote}&rdquo;
                </p>
              </div>

              <footer className="pt-4 border-t border-[#E5E5E3] dark:border-white/[0.1]">
                <div className="text-sm font-medium text-[#0A0A0A] dark:text-white">
                  {story.name}
                </div>
                <div className="font-mono text-[11px] text-neutral-400 dark:text-neutral-500 mt-0.5">
                  {story.role}
                </div>
              </footer>
            </motion.blockquote>
          ))}
        </div>
      </div>
    </section>
  );
};
