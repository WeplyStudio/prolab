import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Sun, Moon, X, ArrowUpRight } from 'lucide-react';
import { motion, AnimatePresence, useScroll, useSpring } from 'motion/react';
import { formatCompactRupiah } from '../utils/marketplaceLogic';

export type ActiveSectionId =
  | 'projects'
  | 'products'
  | 'talents'
  | 'escrow'
  | 'pricing'
  | 'faq';

interface NavbarProps {
  activeSection: ActiveSectionId;
  onNavigate: (section: ActiveSectionId) => void;
  onOpenSearch?: () => void;
  onOpenPostProject: () => void;
  onOpenEscrowWallet?: () => void;
  escrowBalance?: number;
  userBidsCount?: number;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  onNavigate,
  onOpenPostProject,
  onOpenEscrowWallet,
  escrowBalance = 32_700_000,
  theme,
  onToggleTheme,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Scroll-linked architectural progress hairline along the bottom of the navbar
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 28,
    restDelta: 0.001,
  });

  const navItems: {
    id: ActiveSectionId;
    code: string;
    label: string;
    sublabel: string;
    href: string;
  }[] = [
    {
      id: 'projects',
      code: '01',
      label: 'Projects',
      sublabel: 'Open Engineering Tenders',
      href: '#explore-projects',
    },
    {
      id: 'escrow',
      code: '02',
      label: 'Escrow',
      sublabel: 'Safety & Milestone System',
      href: '#how-it-works',
    },
    {
      id: 'products',
      code: '03',
      label: 'Products',
      sublabel: 'Ready-Made Source Code',
      href: '#ready-made-products',
    },
    {
      id: 'talents',
      code: '04',
      label: 'Talents',
      sublabel: 'Verified Engineers & Designers',
      href: '#top-talents',
    },
    {
      id: 'pricing',
      code: '05',
      label: 'Pricing',
      sublabel: 'Zero Posting Fee · 5% Escrow',
      href: '#pricing',
    },
    {
      id: 'faq',
      code: '06',
      label: 'FAQ',
      sublabel: 'Panduan & Arbitrase Teknis',
      href: '#faq',
    },
  ];

  // Close mobile drawer on Escape key or when resizing to desktop
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
      }
    };
    const handleResize = () => {
      if (window.innerWidth >= 768 && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [isMobileMenuOpen]);

  // Lock body scroll when mobile side menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  const handleMobileNavClick = (sectionId: ActiveSectionId) => {
    setIsMobileMenuOpen(false);
    onNavigate(sectionId);
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-white/90 dark:bg-[#0A0A0A]/90 border-b border-[#E5E5E3] dark:border-white/[0.12] px-4 sm:px-8 lg:px-14 relative">
        <div className="max-w-[1160px] mx-auto border-x border-[#E5E5E3] dark:border-white/[0.12] px-6 sm:px-10 h-16 flex items-center justify-between gap-6">
          {/* Left: Minimalist Monochrome Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('projects');
            }}
            className="min-h-[44px] flex items-center text-[#0A0A0A] dark:text-white font-semibold text-base tracking-[-0.04em] whitespace-nowrap shrink-0"
          >
            <span>Prolab</span>
          </a>

          {/* Center: Clean Editorial Navigation Links (Desktop) */}
          <nav
            aria-label="Menu Utama"
            className="hidden md:flex items-center gap-8 text-[13px] font-medium"
          >
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.id);
                  }}
                  className={`relative min-h-[44px] inline-flex items-center px-0.5 transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-[#0A0A0A] dark:text-white font-semibold'
                      : 'text-neutral-500 dark:text-neutral-400 hover:text-[#0A0A0A] dark:hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="prolab-nav-indicator"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#0A0A0A] dark:bg-white"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Right: Desktop Actions + Mobile Side Menu Trigger */}
          <div className="flex items-center gap-2.5 shrink-0">
            {onOpenEscrowWallet && (
              <button
                type="button"
                onClick={onOpenEscrowWallet}
                className="hidden md:inline-flex items-center min-h-[40px] px-3 py-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-300 hover:text-[#0A0A0A] dark:hover:text-white transition-colors whitespace-nowrap"
              >
                Dompet Escrow
              </button>
            )}

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                theme === 'dark' ? 'Beralih ke tema terang' : 'Beralih ke tema gelap'
              }
              className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] p-2 text-neutral-500 dark:text-neutral-400 hover:text-[#0A0A0A] dark:hover:text-white transition-colors shrink-0"
            >
              {theme === 'dark' ? (
                <Sun aria-hidden="true" className="w-4 h-4" />
              ) : (
                <Moon aria-hidden="true" className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenPostProject}
              className="hidden md:inline-flex items-center justify-center min-h-[38px] px-4 py-1.5 rounded-none bg-[#0A0A0A] dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-[#0A0A0A] text-xs font-mono font-medium transition-colors whitespace-nowrap shrink-0"
            >
              Post a Project
            </button>

            {/* Mobile Geometric Side-Menu Trigger Button */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-expanded={isMobileMenuOpen}
              aria-controls="prolab-mobile-sidemenu"
              aria-label="Buka menu navigasi samping"
              className="md:hidden inline-flex items-center gap-2 min-h-[40px] px-3.5 py-1.5 border border-[#E5E5E3] dark:border-white/[0.16] bg-[#F7F7F5]/70 dark:bg-[#141414] text-[#0A0A0A] dark:text-white font-mono text-xs font-medium"
            >
              <span aria-hidden="true" className="flex flex-col gap-[4px] w-3.5">
                <span className="w-full h-[1.5px] bg-[#0A0A0A] dark:bg-white block" />
                <span className="w-2.5 h-[1.5px] bg-[#0A0A0A] dark:bg-white block" />
              </span>
              <span>Menu</span>
            </button>
          </div>
        </div>

        {/* Scroll-Linked Architectural Progress Line */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX }}
          className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#0A0A0A] dark:bg-white origin-left pointer-events-none"
        />
      </header>

      {/* Architectural Geometric Mobile Side Menu (Rendered via Portal to cover full viewport) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {isMobileMenuOpen && (
              <div
                id="prolab-mobile-sidemenu"
                role="dialog"
                aria-modal="true"
                aria-label="Menu Navigasi Prolab"
                className="fixed inset-0 z-50 md:hidden flex justify-end"
              >
                {/* Backdrop */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25, ease: EASE_OUT }}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="fixed inset-0 bg-black/45 dark:bg-black/75 backdrop-blur-xs"
                />

                {/* Slide-Over Geometric Grid Panel */}
                <motion.aside
                  initial={{ x: '100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '100%' }}
                  transition={{ duration: 0.34, ease: EASE_OUT }}
                  className="relative z-10 w-full max-w-[340px] h-dvh bg-white dark:bg-[#0A0A0A] text-[#0A0A0A] dark:text-white border-l border-[#E5E5E3] dark:border-white/[0.14] flex flex-col justify-between overflow-y-auto"
                >
                  <div>
                    {/* 1. Side Menu Top Header Bar */}
                    <div className="h-16 px-6 border-b border-[#E5E5E3] dark:border-white/[0.12] flex items-center justify-between">
                      <div className="flex items-center gap-2 font-semibold text-sm tracking-[-0.035em]">
                        <span>Prolab</span>
                        <span className="font-mono text-[10px] text-neutral-400 dark:text-neutral-500">
                          / NAVIGATION
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setIsMobileMenuOpen(false)}
                        aria-label="Tutup menu navigasi samping"
                        className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center border border-[#E5E5E3] dark:border-white/[0.14] text-neutral-600 dark:text-neutral-300 hover:text-[#0A0A0A] dark:hover:text-white"
                      >
                        <X aria-hidden="true" className="w-4 h-4" />
                      </button>
                    </div>

                    {/* 2. Numbered Architectural Grid Navigation List */}
                    <nav
                      aria-label="Menu Samping Mobile"
                      className="divide-y divide-[#E5E5E3] dark:divide-white/[0.12] border-b border-[#E5E5E3] dark:border-white/[0.12]"
                    >
                      {navItems.map((item, idx) => {
                        const isActive = activeSection === item.id;
                        return (
                          <motion.a
                            key={item.id}
                            href={item.href}
                            initial={{ opacity: 0, x: 14 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{
                              duration: 0.28,
                              delay: 0.04 * idx,
                              ease: EASE_OUT,
                            }}
                            onClick={(e) => {
                              e.preventDefault();
                              handleMobileNavClick(item.id);
                            }}
                            className={`px-6 py-4 flex items-center justify-between gap-4 transition-colors group ${
                              isActive
                                ? 'bg-[#F7F7F5] dark:bg-[#141414]'
                                : 'hover:bg-[#F7F7F5]/60 dark:hover:bg-white/[0.02]'
                            }`}
                          >
                            <div className="flex items-baseline gap-4">
                              <span className="font-mono text-xs text-neutral-400 dark:text-neutral-500">
                                {item.code}
                              </span>
                              <div>
                                <div className="text-lg font-medium tracking-[-0.025em] text-[#0A0A0A] dark:text-white">
                                  {item.label}
                                </div>
                                <div className="font-mono text-[11px] text-neutral-400 dark:text-neutral-500 mt-0.5">
                                  {item.sublabel}
                                </div>
                              </div>
                            </div>

                            <ArrowUpRight
                              aria-hidden="true"
                              className={`w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                                isActive
                                  ? 'text-[#0A0A0A] dark:text-white'
                                  : 'text-neutral-400 dark:text-neutral-500'
                              }`}
                            />
                          </motion.a>
                        );
                      })}
                    </nav>
                  </div>

                  {/* 3. Bottom Geometric Utility & Action Cells */}
                  <div>
                    {/* 2-Column Utility Sub-Grid */}
                    <div className="grid grid-cols-2 divide-x divide-[#E5E5E3] dark:divide-white/[0.12] border-t border-b border-[#E5E5E3] dark:border-white/[0.12] bg-[#F7F7F5]/60 dark:bg-[#111111]/60">
                      <button
                        type="button"
                        onClick={() => {
                          setIsMobileMenuOpen(false);
                          if (onOpenEscrowWallet) onOpenEscrowWallet();
                        }}
                        className="p-5 text-left hover:bg-[#F7F7F5] dark:hover:bg-[#161616] transition-colors"
                      >
                        <div className="font-mono text-[10px] text-neutral-400 dark:text-neutral-500 mb-1">
                          Dompet Escrow
                        </div>
                        <div className="font-mono text-sm font-semibold text-[#0A0A0A] dark:text-white tabular-nums">
                          {formatCompactRupiah(escrowBalance)}
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={onToggleTheme}
                        className="p-5 text-left hover:bg-[#F7F7F5] dark:hover:bg-[#161616] transition-colors"
                      >
                        <div className="font-mono text-[10px] text-neutral-400 dark:text-neutral-500 mb-1">
                          Appearance
                        </div>
                        <div className="font-mono text-sm font-semibold text-[#0A0A0A] dark:text-white inline-flex items-center gap-1.5">
                          {theme === 'dark' ? (
                            <>
                              <Sun aria-hidden="true" className="w-3.5 h-3.5" />
                              <span>Light</span>
                            </>
                          ) : (
                            <>
                              <Moon aria-hidden="true" className="w-3.5 h-3.5" />
                              <span>Dark</span>
                            </>
                          )}
                        </div>
                      </button>
                    </div>

                    {/* Primary CTA Cell */}
                    <div className="p-6">
                      <button
                        type="button"
                        onClick={() => {
                          setIsMobileMenuOpen(false);
                          onOpenPostProject();
                        }}
                        className="min-h-[48px] w-full px-5 py-3 bg-[#0A0A0A] dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-[#0A0A0A] font-mono text-xs font-medium transition-colors flex items-center justify-between"
                      >
                        <span>Post a Project</span>
                        <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </motion.aside>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
};
