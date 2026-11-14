import React, { useRef } from 'react';
import { Search, X, ArrowUpRight } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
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
  onOpenPostProject: () => void;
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
  onOpenPostProject,
  onJumpToExplorer,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  // Subtle architectural scroll parallax between left editorial block and right 2x2 grid
  const leftColumnY = useTransform(scrollYProgress, [0, 1], [0, -18]);
  const rightGridY = useTransform(scrollYProgress, [0, 1], [0, 22]);

  return (
    <section
      ref={sectionRef}
      className="w-full border-b border-[#E5E5E3] dark:border-white/[0.12] px-4 sm:px-8 lg:px-14 overflow-hidden"
    >
      <div className="max-w-[1160px] mx-auto border-x border-[#E5E5E3] dark:border-white/[0.12] relative">
        {/* Geometric Crosshair Intersection Markers */}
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

        {/* Main 2-Column Side-by-Side Geometric Grid Split with Generous Breathing Room */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Column (Span 7): Spacious Editorial Headline & Search */}
          <motion.div
            style={{ y: leftColumnY }}
            initial={{ opacity: 0, y: 20, filter: 'blur(4px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.6, ease: EASE_OUT }}
            className="lg:col-span-7 p-8 sm:p-12 lg:p-16 flex flex-col justify-between gap-12 border-b lg:border-b-0 lg:border-r border-[#E5E5E3] dark:border-white/[0.12]"
          >
            <div>
              <h1
                style={{ textWrap: 'balance' }}
                className="text-4xl sm:text-5xl lg:text-[54px] font-medium tracking-[-0.04em] text-[#0A0A0A] dark:text-white leading-[1.06] mb-6"
              >
                Build Faster. Hire Smarter. Ship Projects on Prolab.
              </h1>

              <p className="text-sm sm:text-base text-neutral-500 dark:text-neutral-400 leading-[1.65] max-w-lg">
                Marketplace proyek teknologi dan produk digital dengan proteksi{' '}
                <strong className="font-medium text-[#0A0A0A] dark:text-white">
                  Rekening Bersama (Escrow)
                </strong>{' '}
                otomatis di setiap tahapan milestone.
              </p>
            </div>

            {/* Clean, Spacious Search & Category Strip */}
            <div>
              <label
                htmlFor="hero-project-search"
                className="block font-mono text-[11px] text-neutral-400 dark:text-neutral-500 mb-2.5"
              >
                Cari Proyek atau Tech Stack
              </label>

              <div className="flex flex-col sm:flex-row items-stretch border border-[#E5E5E3] dark:border-white/[0.18] focus-within:border-[#0A0A0A] dark:focus-within:border-white bg-white dark:bg-[#0A0A0A] transition-colors">
                <div className="relative flex-1 flex items-center">
                  <Search
                    aria-hidden="true"
                    className="w-4 h-4 text-neutral-400 absolute left-4 pointer-events-none"
                  />
                  <input
                    id="hero-project-search"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="ERP Gudang, Flutter, QRIS, Next.js..."
                    className="w-full min-h-[48px] pl-11 pr-10 py-3 bg-transparent text-sm text-[#0A0A0A] dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => onSearchChange('')}
                      aria-label="Bersihkan kata kunci pencarian"
                      className="absolute right-1.5 min-h-[40px] min-w-[40px] inline-flex items-center justify-center text-neutral-400 hover:text-[#0A0A0A] dark:hover:text-white"
                    >
                      <X aria-hidden="true" className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onJumpToExplorer}
                  className="min-h-[48px] px-6 py-3 bg-[#0A0A0A] dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-[#0A0A0A] text-xs font-mono font-medium transition-colors whitespace-nowrap shrink-0"
                >
                  Jelajahi ({activeProjectsCount})
                </button>
              </div>

              {/* Minimalist Category Tabs */}
              <div
                role="group"
                aria-label="Filter kategori proyek cepat"
                className="mt-4 flex items-center gap-2 flex-wrap"
              >
                {CATEGORIES.map((category) => {
                  const isActive = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => onSelectCategory(category)}
                      className={`min-h-[36px] px-3.5 py-1.5 text-xs font-mono transition-colors whitespace-nowrap shrink-0 border ${
                        isActive
                          ? 'bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] border-[#0A0A0A] dark:border-white font-medium'
                          : 'bg-transparent text-neutral-500 dark:text-neutral-400 hover:text-[#0A0A0A] dark:hover:text-white border-[#E5E5E3] dark:border-white/[0.12]'
                      }`}
                    >
                      {category === 'All' ? 'Semua' : category}
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* Right Column (Span 5): Airy 2x2 Geometric Grid Beside Hero with Staggered Scroll Choreography */}
          <motion.div
            style={{ y: rightGridY }}
            className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2"
          >
            {/* Cell 1 (Top-Left): Active Tenders */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 0.5, delay: 0.04, ease: EASE_OUT }}
              className="p-8 sm:p-10 flex flex-col justify-between border-b sm:border-r border-[#E5E5E3] dark:border-white/[0.12] bg-white dark:bg-[#0A0A0A]"
            >
              <span className="font-mono text-[11px] text-neutral-400 dark:text-neutral-500">
                Active Tenders
              </span>
              <div className="text-5xl font-medium tracking-[-0.04em] text-[#0A0A0A] dark:text-white tabular-nums my-6">
                0{totalProjectsCount}
              </div>
              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                {activeProjectsCount} terbuka saat ini
              </span>
            </motion.div>

            {/* Cell 2 (Top-Right): Verified Talents */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 0.5, delay: 0.1, ease: EASE_OUT }}
              className="p-8 sm:p-10 flex flex-col justify-between border-b border-[#E5E5E3] dark:border-white/[0.12] bg-[#F7F7F5]/50 dark:bg-[#111111]/50"
            >
              <span className="font-mono text-[11px] text-neutral-400 dark:text-neutral-500">
                Verified Talents
              </span>
              <div className="text-5xl font-medium tracking-[-0.04em] text-[#0A0A0A] dark:text-white tabular-nums my-6">
                0{talentsCount}
              </div>
              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                Engineer &amp; Desainer
              </span>
            </motion.div>

            {/* Cell 3 (Bottom-Left): Escrow Custody Value */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 0.5, delay: 0.16, ease: EASE_OUT }}
              className="p-8 sm:p-10 flex flex-col justify-between border-b sm:border-b-0 sm:border-r border-[#E5E5E3] dark:border-white/[0.12] bg-[#F7F7F5]/50 dark:bg-[#111111]/50"
            >
              <span className="font-mono text-[11px] text-neutral-400 dark:text-neutral-500">
                Escrow Custody
              </span>
              <div className="font-mono text-2xl xl:text-3xl font-medium tracking-[-0.03em] text-[#0A0A0A] dark:text-white tabular-nums whitespace-nowrap my-6">
                {formatCompactRupiah(totalEscrowProtected)}
              </div>
              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                3 Tahap Milestone
              </span>
            </motion.div>

            {/* Cell 4 (Bottom-Right): High-Contrast Monochrome Statement Tile */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 0.5, delay: 0.22, ease: EASE_OUT }}
              className="p-8 sm:p-10 bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] flex flex-col justify-between gap-6"
            >
              <div className="text-lg sm:text-xl font-medium tracking-[-0.025em] leading-snug">
                Quit chasing invoices. Start shipping.
              </div>

              <button
                type="button"
                onClick={onOpenPostProject}
                className="min-h-[44px] w-full pt-4 border-t border-white/20 dark:border-black/15 flex items-center justify-between font-mono text-xs font-medium hover:opacity-80 transition-opacity"
              >
                <span>Post a Project</span>
                <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
              </button>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
