import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Sun, Moon, X, Menu } from 'lucide-react';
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
  escrowBalance = 0,
  theme,
  onToggleTheme,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 30,
    restDelta: 0.001,
  });

  const navItems: {
    id: ActiveSectionId;
    label: string;
    href: string;
  }[] = [
    { id: 'features', label: 'Fitur', href: '#features' },
    { id: 'workflow', label: 'Alur kerja', href: '#workflow' },
    { id: 'escrow', label: 'Escrow', href: '#how-it-works' },
    { id: 'pricing', label: 'Harga', href: '#pricing' },
    { id: 'faq', label: 'FAQ', href: '#faq' },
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
      {/* Top Scroll Progress Bar */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-[3px] origin-left bg-gradient-to-r from-[#8fa5ff] to-[#ff6a3d] z-[60] pointer-events-none"
      />

      {/* Subtle Warm Announcement Strip */}
      <div className="w-full bg-[var(--soft)] text-[var(--mute)] text-[13px] text-center py-2 px-4">
        <span>Escrow Prolab mulai dari 0,75%. </span>
        <button
          type="button"
          onClick={() => onNavigate('pricing')}
          className="text-[var(--ink)] font-medium hover:underline underline-offset-4"
        >
          Lihat paket harga
        </button>
      </div>

      <header className="sticky top-0 z-40 w-full bg-[var(--bg)]/88 backdrop-blur-md border-b border-[var(--line)]/60 transition-colors">
        <div className="max-w-[1040px] mx-auto px-6 h-16 flex items-center justify-between gap-7">
          {/* Brand Logo */}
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
            className="font-semibold text-[19px] tracking-[-0.03em] text-[var(--ink)] whitespace-nowrap shrink-0"
          >
            {isProJobActive ? 'ProJob' : 'Prolab'}
          </a>

          {/* Desktop Navigation */}
          <nav
            aria-label="Menu Utama"
            className="hidden lg:flex items-center gap-6 text-[14px] text-[var(--mute)] flex-1"
          >
            {navItems.map((item) => {
              const isActive =
                !isSubRouteActive &&
                !isDashboardActive &&
                !isProJobActive &&
                activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.id);
                  }}
                  className={`relative py-1 transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-[var(--ink)] font-medium'
                      : 'text-[var(--mute)] hover:text-[var(--ink)]'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="prolab-nav-indicator"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute -bottom-1 left-0 right-0 h-[1.5px] rounded-full bg-[#ff6a3d]"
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
              className={`relative py-1 transition-colors whitespace-nowrap shrink-0 ${
                isProJobActive
                  ? 'text-[var(--ink)] font-medium'
                  : 'text-[var(--mute)] hover:text-[var(--ink)]'
              }`}
            >
              <span>ProJob</span>
              {isProJobActive && (
                <motion.span
                  layoutId="prolab-nav-indicator"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  className="absolute -bottom-1 left-0 right-0 h-[1.5px] rounded-full bg-[#ff6a3d]"
                />
              )}
            </a>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                theme === 'dark' ? 'Beralih ke tema terang' : 'Beralih ke tema gelap'
              }
              className="inline-flex items-center justify-center w-9 h-9 rounded-full text-[var(--mute)] hover:text-[var(--ink)] hover:bg-[var(--soft)] transition-colors shrink-0"
            >
              {theme === 'dark' ? (
                <Sun aria-hidden="true" className="w-4 h-4" />
              ) : (
                <Moon aria-hidden="true" className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenDashboard}
              className={`hidden md:inline-flex items-center justify-center rounded-full px-4 py-2 text-[14px] font-medium transition-all whitespace-nowrap ${
                isDashboardActive
                  ? 'bg-[var(--soft)] text-[var(--ink)]'
                  : 'text-[var(--ink)] hover:bg-[var(--soft)]'
              }`}
            >
              Dashboard
            </button>

            {authUserName ? (
              <button
                type="button"
                onClick={onOpenPostProject}
                className="hidden md:inline-flex items-center justify-center rounded-full px-[18px] py-[9px] bg-[var(--btn)] text-[var(--btnink)] hover:opacity-85 active:scale-[0.97] text-[14px] font-medium transition-all whitespace-nowrap shrink-0"
              >
                Buat Proyek
              </button>
            ) : (
              <button
                type="button"
                disabled={authLoading}
                onClick={() => (onGoogleLogin ? onGoogleLogin() : onOpenDashboard())}
                className="hidden md:inline-flex items-center justify-center rounded-full px-[18px] py-[9px] bg-[var(--btn)] text-[var(--btnink)] hover:opacity-85 active:scale-[0.97] disabled:opacity-50 text-[14px] font-medium transition-all whitespace-nowrap shrink-0"
              >
                {authLoading ? 'Masuk...' : 'Masuk dengan Google'}
              </button>
            )}

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-expanded={isMobileMenuOpen}
              aria-controls="prolab-mobile-sidemenu"
              aria-label="Buka menu"
              className="lg:hidden w-[42px] h-[42px] rounded-full border border-[var(--line)] bg-[var(--surface)] grid place-items-center text-[var(--ink)] hover:opacity-85 transition-opacity"
            >
              <Menu aria-hidden="true" className="w-[18px] h-[18px]" />
            </button>
          </div>
        </div>
      </header>

      {/* Slide-out Mobile Drawer */}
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
                  transition={{ duration: 0.25, ease: EASE_OUT }}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
                />

                <motion.aside
                  initial={{ x: '100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '100%' }}
                  transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
                  className="relative z-10 w-[min(86vw,340px)] h-dvh bg-[var(--bg)] text-[var(--ink)] border-l border-[var(--line)] p-6 flex flex-col overflow-y-auto overflow-x-hidden"
                >
                  <div className="flex items-center justify-between mb-7 shrink-0">
                    <span className="font-semibold text-[19px] tracking-[-0.03em] text-[var(--ink)]">
                      {isProJobActive ? 'ProJob' : 'Prolab'}
                    </span>

                    <button
                      type="button"
                      onClick={() => setIsMobileMenuOpen(false)}
                      aria-label="Tutup menu"
                      className="w-[42px] h-[42px] rounded-full border border-[var(--line)] bg-[var(--surface)] grid place-items-center text-[var(--ink)] hover:opacity-80 transition-opacity"
                    >
                      <X aria-hidden="true" className="w-[18px] h-[18px]" />
                    </button>
                  </div>

                  <nav aria-label="Menu Samping Mobile" className="flex flex-col flex-1">
                    {navItems.map((item) => {
                      const isActive =
                        !isSubRouteActive &&
                        !isDashboardActive &&
                        !isProJobActive &&
                        activeSection === item.id;
                      return (
                        <a
                          key={item.id}
                          href={item.href}
                          onClick={(e) => {
                            e.preventDefault();
                            handleMobileNavClick(item.id);
                          }}
                          className={`text-[24px] tracking-[-0.03em] py-3 border-b border-[var(--line)] transition-colors ${
                            isActive
                              ? 'text-[#ff6a3d] font-medium'
                              : 'text-[var(--ink)] hover:text-[var(--mute)]'
                          }`}
                        >
                          {item.label}
                        </a>
                      );
                    })}

                    <a
                      href="/freelancer"
                      onClick={(e) => {
                        e.preventDefault();
                        setIsMobileMenuOpen(false);
                        onOpenProJob();
                      }}
                      className={`text-[24px] tracking-[-0.03em] py-3 border-b border-[var(--line)] transition-colors ${
                        isProJobActive
                          ? 'text-[#ff6a3d] font-medium'
                          : 'text-[var(--ink)] hover:text-[var(--mute)]'
                      }`}
                    >
                      ProJob
                    </a>

                    {authUserName && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsMobileMenuOpen(false);
                          if (onOpenEscrowWallet) onOpenEscrowWallet();
                        }}
                        className="mt-5 w-full rounded-[16px] bg-[var(--surface)] border border-[var(--line)] px-4 py-3 flex items-center justify-between text-[13px]"
                      >
                        <span className="text-[var(--mute)] truncate max-w-[150px]">
                          {authUserName}
                        </span>
                        <span className="font-medium text-[var(--ink)] tabular-nums">
                          {formatCompactRupiah(escrowBalance)}
                        </span>
                      </button>
                    )}

                    <div className="mt-6 flex flex-col gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setIsMobileMenuOpen(false);
                          onOpenDashboard();
                        }}
                        className="w-full rounded-full py-3 px-4 bg-[var(--surface)] border border-[var(--line)] text-[var(--ink)] text-[14px] font-medium hover:opacity-85 transition-opacity"
                      >
                        Dashboard
                      </button>

                      {authUserName ? (
                        <button
                          type="button"
                          onClick={() => {
                            setIsMobileMenuOpen(false);
                            onOpenPostProject();
                          }}
                          className="w-full rounded-full py-3 px-4 bg-[var(--btn)] text-[var(--btnink)] text-[14px] font-medium hover:opacity-85 transition-opacity"
                        >
                          Buat Proyek
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setIsMobileMenuOpen(false);
                            if (onGoogleLogin) {
                              onGoogleLogin();
                            } else {
                              onOpenDashboard();
                            }
                          }}
                          className="w-full rounded-full py-3 px-4 bg-[var(--btn)] text-[var(--btnink)] text-[14px] font-medium hover:opacity-85 transition-opacity"
                        >
                          Masuk dengan Google
                        </button>
                      )}
                    </div>
                  </nav>

                  {/* Decorative Ambient Orb */}
                  <div
                    aria-hidden="true"
                    className="prolab-orb prolab-o1 prolab-orb-on w-[200px] h-[200px] absolute -right-[70px] -bottom-[60px] opacity-45 -z-10 pointer-events-none"
                  />
                </motion.aside>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
};
