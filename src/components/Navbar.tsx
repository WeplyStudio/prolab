import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Sun, Moon, X, ArrowUpRight } from 'lucide-react';
import { motion, AnimatePresence, useScroll, useSpring } from 'motion/react';
import { formatCompactRupiah } from '../utils/marketplaceLogic';

export type ActiveSectionId =
  | 'features'
  | 'workflow'
  | 'escrow'
  | 'security'
  | 'pricing'
  | 'faq';

interface NavbarProps {
  activeSection: ActiveSectionId;
  isDashboardActive?: boolean;
  isProJobActive?: boolean;
  isSubRouteActive?: boolean;
  onNavigate: (section: ActiveSectionId) => void;
  onGoHome?: () => void;
  onOpenProJob: () => void;
  onOpenDashboard: () => void;
  onGoogleLogin?: () => void;
  authUserName?: string | null;
  authLoading?: boolean;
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
  isDashboardActive = false,
  isProJobActive = false,
  isSubRouteActive = false,
  onNavigate,
  onGoHome,
  onOpenProJob,
  onOpenDashboard,
  onGoogleLogin,
  authUserName,
  authLoading = false,
  onOpenPostProject,
  onOpenEscrowWallet,
  escrowBalance = 32_700_000,
  theme,
  onToggleTheme,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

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
    href: string;
  }[] = [
    { id: 'features', code: '01', label: 'Features', href: '#features' },
    { id: 'workflow', code: '02', label: 'Workflow', href: '#workflow' },
    { id: 'escrow', code: '03', label: 'Escrow', href: '#how-it-works' },
    { id: 'security', code: '04', label: 'Security', href: '#security' },
    { id: 'pricing', code: '05', label: 'Pricing', href: '#pricing' },
    { id: 'faq', code: '06', label: 'FAQ', href: '#faq' },
  ];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
      }
    };
    const handleResize = () => {
      if (window.innerWidth >= 1024 && isMobileMenuOpen) {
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
      <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-white/90 dark:bg-[#0A0A0A]/90 border-b border-[#E5E5E3] dark:border-white/[0.12] px-4 sm:px-8 lg:px-14">
        <div className="max-w-[1160px] mx-auto border-x border-[#E5E5E3] dark:border-white/[0.12] px-4 sm:px-8 lg:px-10 h-16 flex items-center justify-between gap-4">
          {/* Left: Clean Monochrome Brand Wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              if (onGoHome) {
                onGoHome();
              } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            className="min-h-[44px] flex items-center text-[#0A0A0A] dark:text-white font-semibold text-base tracking-[-0.04em] whitespace-nowrap shrink-0"
          >
            <span>{isProJobActive ? 'ProJob' : 'Prolab'}</span>
          </a>

          {/* Center: Editorial Navigation Links (Desktop) */}
          <nav
            aria-label="Menu Utama"
            className="hidden lg:flex items-center gap-6 text-[13px] font-medium"
          >
            {navItems.map((item) => {
              const isActive =
                !isSubRouteActive && !isDashboardActive && !isProJobActive && activeSection === item.id;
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

            <a
              href="/freelancer"
              onClick={(e) => {
                e.preventDefault();
                onOpenProJob();
              }}
              className={`relative min-h-[44px] inline-flex items-center px-0.5 font-mono text-xs transition-colors whitespace-nowrap shrink-0 ${
                isProJobActive
                  ? 'text-[#0A0A0A] dark:text-white font-semibold'
                  : 'text-neutral-500 dark:text-neutral-400 hover:text-[#0A0A0A] dark:hover:text-white'
              }`}
            >
              <span>ProJob</span>
              {isProJobActive && (
                <motion.span
                  layoutId="prolab-nav-indicator"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#0A0A0A] dark:bg-white"
                />
              )}
            </a>
          </nav>

          {/* Right: Desktop Actions + Mobile Side Menu Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenDashboard}
              className={`hidden md:inline-flex items-center min-h-[38px] px-3 py-1.5 font-mono text-xs transition-colors whitespace-nowrap border ${
                isDashboardActive
                  ? 'border-[#0A0A0A] dark:border-white bg-[#F7F7F5] dark:bg-[#161616] text-[#0A0A0A] dark:text-white font-semibold'
                  : 'border-[#E5E5E3] dark:border-white/[0.16] text-neutral-600 dark:text-neutral-300 hover:border-[#0A0A0A] dark:hover:border-white hover:text-[#0A0A0A] dark:hover:text-white'
              }`}
            >
              Dashboard
            </button>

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

            {authUserName ? (
              <button
                type="button"
                onClick={onOpenPostProject}
                className="hidden md:inline-flex items-center justify-center min-h-[38px] px-4 py-1.5 rounded-none bg-[#0A0A0A] dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-[#0A0A0A] text-xs font-mono font-medium transition-colors whitespace-nowrap shrink-0"
              >
                Buat Proyek
              </button>
            ) : (
              <button
                type="button"
                disabled={authLoading}
                onClick={() => (onGoogleLogin ? onGoogleLogin() : onOpenDashboard())}
                className="hidden md:inline-flex items-center justify-center min-h-[38px] px-4 py-1.5 rounded-none bg-[#0A0A0A] dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 disabled:opacity-50 text-white dark:text-[#0A0A0A] text-xs font-mono font-medium transition-colors whitespace-nowrap shrink-0"
              >
                {authLoading ? 'Masuk...' : 'Masuk Google'}
              </button>
            )}

            {/* Mobile & Tablet Geometric Side-Menu Trigger */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-expanded={isMobileMenuOpen}
              aria-controls="prolab-mobile-sidemenu"
              aria-label="Buka menu navigasi samping"
              className="lg:hidden inline-flex items-center gap-2 min-h-[40px] px-3.5 py-1.5 border border-[#E5E5E3] dark:border-white/[0.16] bg-[#F7F7F5]/70 dark:bg-[#141414] text-[#0A0A0A] dark:text-white font-mono text-xs font-medium"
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

      {/* Minimalist Architectural Mobile Side Menu */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {isMobileMenuOpen && (
              <div
                id="prolab-mobile-sidemenu"
                role="dialog"
                aria-modal="true"
                aria-label="Menu Navigasi Prolab"
                className="fixed inset-0 z-50 lg:hidden flex justify-end"
              >
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22, ease: EASE_OUT }}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="fixed inset-0 bg-black/50 dark:bg-black/75 backdrop-blur-xs"
                />

                <motion.aside
                  initial={{ x: '100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '100%' }}
                  transition={{ duration: 0.3, ease: EASE_OUT }}
                  className="relative z-10 w-[84vw] max-w-[310px] h-dvh bg-white dark:bg-[#0A0A0A] text-[#0A0A0A] dark:text-white border-l border-[#E5E5E3] dark:border-white/[0.14] flex flex-col overflow-hidden"
                >
                  {/* Pinned Drawer Header */}
                  <div className="shrink-0 h-16 px-6 border-b border-[#E5E5E3] dark:border-white/[0.12] flex items-center justify-between">
                    <span className="font-semibold text-base tracking-[-0.04em] text-[#0A0A0A] dark:text-white">
                      {isProJobActive ? 'ProJob' : 'Prolab'}
                    </span>

                    <button
                      type="button"
                      onClick={() => setIsMobileMenuOpen(false)}
                      aria-label="Tutup menu navigasi samping"
                      className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center border border-[#E5E5E3] dark:border-white/[0.16] text-neutral-600 dark:text-neutral-300 hover:border-[#0A0A0A] dark:hover:border-white hover:text-[#0A0A0A] dark:hover:text-white transition-colors"
                    >
                      <X aria-hidden="true" className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Scrollable Minimalist Single-Line Navigation */}
                  <nav
                    aria-label="Menu Samping Mobile"
                    className="flex-1 overflow-y-auto overscroll-contain divide-y divide-[#E5E5E3] dark:divide-white/[0.12]"
                  >
                    {navItems.map((item, idx) => {
                      const isActive =
                        !isSubRouteActive && !isDashboardActive && !isProJobActive && activeSection === item.id;
                      return (
                        <motion.a
                          key={item.id}
                          href={item.href}
                          initial={{ opacity: 0, x: 12 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{
                            duration: 0.24,
                            delay: 0.03 * idx,
                            ease: EASE_OUT,
                          }}
                          onClick={(e) => {
                            e.preventDefault();
                            handleMobileNavClick(item.id);
                          }}
                          className={`min-h-[52px] px-6 py-3.5 flex items-center justify-between gap-4 transition-colors group ${
                            isActive
                              ? 'bg-[#F7F7F5] dark:bg-[#141414] text-[#0A0A0A] dark:text-white font-semibold'
                              : 'text-neutral-600 dark:text-neutral-300 hover:bg-[#F7F7F5]/60 dark:hover:bg-white/[0.03] hover:text-[#0A0A0A] dark:hover:text-white'
                          }`}
                        >
                          <div className="flex items-center gap-4">
                            <span className="font-mono text-[11px] text-neutral-400 dark:text-neutral-500 tabular-nums w-5">
                              {item.code}
                            </span>
                            <span className="text-[15px] tracking-[-0.02em]">
                              {item.label}
                            </span>
                          </div>

                          <ArrowUpRight
                            aria-hidden="true"
                            className={`w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                              isActive
                                ? 'text-[#0A0A0A] dark:text-white'
                                : 'text-neutral-300 dark:text-neutral-600 group-hover:text-[#0A0A0A] dark:group-hover:text-white'
                            }`}
                          />
                        </motion.a>
                      );
                    })}

                    <motion.a
                      href="/freelancer"
                      initial={{ opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.24,
                        delay: 0.03 * navItems.length,
                        ease: EASE_OUT,
                      }}
                      onClick={(e) => {
                        e.preventDefault();
                        setIsMobileMenuOpen(false);
                        onOpenProJob();
                      }}
                      className={`min-h-[52px] px-6 py-3.5 flex items-center justify-between gap-4 border-b border-[#E5E5E3] dark:border-white/[0.12] transition-colors group ${
                        isProJobActive
                          ? 'bg-[#F7F7F5] dark:bg-[#141414] text-[#0A0A0A] dark:text-white font-semibold'
                          : 'text-neutral-600 dark:text-neutral-300 hover:bg-[#F7F7F5]/60 dark:hover:bg-white/[0.03] hover:text-[#0A0A0A] dark:hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <span className="font-mono text-[11px] text-neutral-400 dark:text-neutral-500 tabular-nums w-5">
                          07
                        </span>
                        <span className="text-[15px] tracking-[-0.02em]">
                          ProJob
                        </span>
                      </div>

                      <ArrowUpRight
                        aria-hidden="true"
                        className={`w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                          isProJobActive
                            ? 'text-[#0A0A0A] dark:text-white'
                            : 'text-neutral-300 dark:text-neutral-600 group-hover:text-[#0A0A0A] dark:group-hover:text-white'
                        }`}
                      />
                    </motion.a>
                  </nav>

                  {/* Pinned Minimalist Footer Actions */}
                  <div className="shrink-0 border-t border-[#E5E5E3] dark:border-white/[0.12] bg-[#F7F7F5]/40 dark:bg-[#111111]/60">
                    {authUserName && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsMobileMenuOpen(false);
                          if (onOpenEscrowWallet) onOpenEscrowWallet();
                        }}
                        className="w-full min-h-[44px] px-6 py-2.5 border-b border-[#E5E5E3] dark:border-white/[0.12] flex items-center justify-between text-xs font-mono hover:bg-[#F7F7F5] dark:hover:bg-[#161616] transition-colors"
                      >
                        <span className="text-neutral-500 dark:text-neutral-400 truncate max-w-[140px]">
                          {authUserName}
                        </span>
                        <span className="font-semibold text-[#0A0A0A] dark:text-white tabular-nums">
                          {formatCompactRupiah(escrowBalance)}
                        </span>
                      </button>
                    )}

                    <div className="p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setIsMobileMenuOpen(false);
                          if (!authUserName && onGoogleLogin) {
                            onGoogleLogin();
                          } else {
                            onOpenDashboard();
                          }
                        }}
                        className="min-h-[46px] w-full px-5 py-2.5 bg-[#0A0A0A] dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-[#0A0A0A] font-mono text-xs font-medium transition-colors flex items-center justify-between"
                      >
                        <span>{authUserName ? 'Dashboard' : 'Masuk Google'}</span>
                        <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setIsMobileMenuOpen(false);
                          onOpenPostProject();
                        }}
                        className="min-h-[44px] w-full px-5 py-2.5 border border-[#0A0A0A] dark:border-white text-[#0A0A0A] dark:text-white hover:bg-[#0A0A0A] hover:text-white dark:hover:bg-white dark:hover:text-[#0A0A0A] font-mono text-xs font-medium transition-colors flex items-center justify-between"
                      >
                        <span>Buat Proyek</span>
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
