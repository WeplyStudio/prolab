import React from 'react';
import { Search, X, ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { ProjectCategory } from '../types/prolab';
import { formatCompactRupiah } from '../utils/marketplaceLogic';

interface HeroSectionProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  selectedCategory: ProjectCategory;
  onSelectCategory: (cat: ProjectCategory) => void;
  activeProjectsCount: number;
  totalProjectsCount: number;
  totalEscrowProtected: number;
  talentsCount: number;
  onOpenProlabMake: () => void;
  onOpenFreelanceMode: () => void;
  onJumpToExplorer: () => void;
}

const CATEGORIES: ProjectCategory[] = [
  'All',
  'Web Dev',
  'Mobile Apps',
  'UI/UX',
  'Automation/API',
  'AI Integration',
];

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const HeroSection: React.FC<HeroSectionProps> = ({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onSelectCategory,
  activeProjectsCount,
  totalProjectsCount,
  totalEscrowProtected,
  talentsCount,
  onOpenProlabMake,
  onOpenFreelanceMode,
  onJumpToExplorer,
}) => {
  return (
    <section className="max-w-[1040px] mx-auto px-6 pt-10">
      {/* Asymmetric Editorial Hero */}
      <div className="grid grid-cols-1 md:grid-cols-[1.25fr_1fr] gap-8 items-end pb-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: EASE_OUT }}
        >
          <span className="inline-block text-[13px] font-medium text-[#ff6a3d] mb-3">
            ProJob Freelancer Hub
          </span>
          <h1 className="font-normal text-[clamp(34px,5vw,52px)] leading-[1.06] tracking-[-0.035em] text-[var(--ink)]">
            Menangkan proyek lebih cepat. Bangun reputasi PRO &amp; VIP.
          </h1>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT }}
        >
          <p className="text-[var(--mute)] text-[15px] max-w-[380px]">
            Ajukan proposal dengan tarif hingga{' '}
            <strong className="font-medium text-[var(--ink)]">Rp 500K / jam</strong>, terima pembayaran lewat Escrow aman, dan tampil di direktori talenta.
          </p>
          <div className="flex flex-wrap gap-2.5 mt-5">
            <button
              type="button"
              onClick={onOpenFreelanceMode}
              className="inline-flex items-center gap-2 rounded-full px-[18px] py-[9px] text-[14px] font-medium bg-[var(--btn)] text-[var(--btnink)] hover:opacity-85 active:scale-[0.97] transition-all"
            >
              <span>Mode Freelance</span>
              <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onOpenProlabMake}
              className="inline-flex items-center gap-2 rounded-full px-[18px] py-[9px] text-[14px] font-medium bg-[var(--surface)] border border-[var(--line)] text-[var(--ink)] hover:opacity-85 active:scale-[0.97] transition-all"
            >
              <span>Buat Proyek</span>
            </button>
          </div>
        </motion.div>
      </div>

      {/* Rounded Stage Card: Search + Category Chips + 4-Stat Strip */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, delay: 0.12, ease: EASE_OUT }}
        className="bg-[var(--surface)] border border-[var(--line)] rounded-[24px] overflow-hidden"
      >
        <div className="p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch">
            <div className="relative flex-1 flex items-center bg-[var(--bg)] border border-[var(--line)] rounded-full focus-within:border-[var(--ink)] transition-colors">
              <Search
                aria-hidden="true"
                className="w-4 h-4 text-[var(--mute)] absolute left-4 pointer-events-none"
              />
              <input
                id="hero-project-search"
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Cari tender: ERP Gudang, Flutter, QRIS, Next.js..."
                className="w-full min-h-[46px] pl-11 pr-10 py-2.5 bg-transparent text-[14px] text-[var(--ink)] placeholder:text-[var(--mute)] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Bersihkan kata kunci pencarian"
                  className="absolute right-2 w-8 h-8 rounded-full inline-flex items-center justify-center text-[var(--mute)] hover:text-[var(--ink)] hover:bg-[var(--soft)]"
                >
                  <X aria-hidden="true" className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onJumpToExplorer}
              className="min-h-[46px] px-6 py-2.5 rounded-full bg-[var(--btn)] text-[var(--btnink)] hover:opacity-85 active:scale-[0.97] text-[14px] font-medium transition-all whitespace-nowrap shrink-0"
            >
              Jelajahi ({activeProjectsCount})
            </button>
          </div>

          <div
            role="group"
            aria-label="Filter kategori proyek cepat"
            className="flex items-center gap-2 flex-wrap"
          >
            {CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => onSelectCategory(category)}
                  className={`rounded-full px-4 py-1.5 text-[13px] font-medium border transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[var(--ink)] text-[var(--bg)] border-[var(--ink)]'
                      : 'bg-[var(--bg)] text-[var(--mute)] border-[var(--line)] hover:text-[var(--ink)]'
                  }`}
                >
                  {category === 'All' ? 'Semua' : category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Clean 4-Column Trust Metrics Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 border-t border-[var(--line)] bg-[var(--bg)]/50">
          <div className="py-5 px-6 border-r border-b md:border-b-0 border-[var(--line)]">
            <b className="block font-normal text-[26px] tracking-[-0.03em] text-[var(--ink)] tabular-nums">
              {String(totalProjectsCount).padStart(2, '0')}
            </b>
            <span className="text-[13px] text-[var(--mute)]">{activeProjectsCount} tender terbuka</span>
          </div>
          <div className="py-5 px-6 md:border-r border-b md:border-b-0 border-[var(--line)]">
            <b className="block font-normal text-[26px] tracking-[-0.03em] text-[var(--ink)] tabular-nums">
              50%
            </b>
            <span className="text-[13px] text-[var(--mute)]">Peluang dengan Verified</span>
          </div>
          <div className="py-5 px-6 border-r border-[var(--line)]">
            <b className="block font-normal text-[26px] tracking-[-0.03em] text-[var(--ink)] tabular-nums">
              {formatCompactRupiah(totalEscrowProtected)}
            </b>
            <span className="text-[13px] text-[var(--mute)]">Saldo Escrow aktif</span>
          </div>
          <div className="py-5 px-6">
            <b className="block font-normal text-[26px] tracking-[-0.03em] text-[var(--ink)] tabular-nums">
              {talentsCount}
            </b>
            <span className="text-[13px] text-[var(--mute)]">Talenta di direktori</span>
          </div>
        </div>
      </motion.div>
    </section>
  );
};
