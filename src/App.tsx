import React, { useState, useMemo, useEffect } from 'react';
import {
  DIGITAL_PRODUCTS,
  INITIAL_ESCROW_TRANSACTIONS,
  INITIAL_PROJECTS,
  TOP_TALENTS,
} from './data/seedData';
import {
  BidFormInput,
  DigitalProduct,
  EscrowTransaction,
  FilterState,
  NewProjectFormInput,
  Project,
  TalentProfile,
} from './types/prolab';
import { filterProjects, formatRupiah } from './utils/marketplaceLogic';
import { ActiveSectionId, Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { InfiniteTextTicker } from './components/InfiniteTextTicker';
import { ProjectExplorer } from './components/ProjectExplorer';
import { ProjectDetailPage } from './components/ProjectDetailPage';
import { BentoEscrowSection } from './components/BentoEscrowSection';
import { ProductsMarketplace } from './components/ProductsMarketplace';
import { TopTalentsSection } from './components/TopTalentsSection';
import { PricingSection } from './components/PricingSection';
import { FaqSection } from './components/FaqSection';
import { CreateProjectModal } from './components/CreateProjectModal';
import { CommandPaletteModal } from './components/CommandPaletteModal';
import { EscrowWalletModal } from './components/EscrowWalletModal';
import { CheckCircle2, X, ArrowUpRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const DEFAULT_FILTERS: FilterState = {
  searchQuery: '',
  category: 'All',
  budgetRange: 'all',
  status: 'All',
  techStack: [],
  sortBy: 'newest',
};

function parseRouteProjectSlug(pathname: string): string | null {
  const match = pathname.match(/^\/project\/([^/]+)\/?$/i);
  return match ? decodeURIComponent(match[1]).toLowerCase() : null;
}

/**
 * Architectural Grid Spacer Band:
 * Adds generous vertical breathing room between sections while drawing
 * an animated 1px structural hairline and rotating corner crosshairs on scroll.
 */
const GridSpacer: React.FC = () => (
  <div
    aria-hidden="true"
    className="w-full border-b border-[#E5E5E3] dark:border-white/[0.12] px-4 sm:px-8 lg:px-14"
  >
    <div className="max-w-[1160px] mx-auto border-x border-[#E5E5E3] dark:border-white/[0.12] h-12 sm:h-20 relative overflow-hidden">
      <motion.span
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: false, amount: 0.4 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="absolute bottom-0 left-0 right-0 h-[1px] bg-[#0A0A0A]/25 dark:bg-white/25 origin-left block"
      />
    </div>
  </div>
);

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('light');
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [activeSection, setActiveSection] = useState<ActiveSectionId>('projects');

  // Dedicated Page Route State (/project/:projectId instead of overlay!)
  const [activeProjectSlug, setActiveProjectSlug] = useState<string | null>(() =>
    parseRouteProjectSlug(window.location.pathname)
  );

  // Remaining Optional Modals
  const [isPostModalOpen, setIsPostModalOpen] = useState<boolean>(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState<boolean>(false);
  const [isEscrowModalOpen, setIsEscrowModalOpen] = useState<boolean>(false);
  const [activeLegalDoc, setActiveLegalDoc] = useState<'terms' | 'privacy' | null>(null);

  // User Session Activity State
  const [userBidProjectIds, setUserBidProjectIds] = useState<string[]>([]);
  const [purchasedProductIds, setPurchasedProductIds] = useState<string[]>([]);
  const [invitedTalentIds, setInvitedTalentIds] = useState<string[]>([]);
  const [escrowBalance, setEscrowBalance] = useState<number>(32_700_000);
  const [escrowTransactions, setEscrowTransactions] = useState<EscrowTransaction[]>(
    INITIAL_ESCROW_TRANSACTIONS
  );
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  // Sync theme with <html class="dark">
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Listen to browser Back/Forward navigation for /project/:id
  useEffect(() => {
    const handlePopState = () => {
      setActiveProjectSlug(parseRouteProjectSlug(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Global Cmd+K shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchModalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Scroll-Spy Observer: Automatically updates the active navbar link on scroll
  useEffect(() => {
    if (activeProjectSlug) return;
    const sectionMap: { id: string; key: ActiveSectionId }[] = [
      { id: 'explore-projects', key: 'projects' },
      { id: 'how-it-works', key: 'escrow' },
      { id: 'ready-made-products', key: 'products' },
      { id: 'top-talents', key: 'talents' },
      { id: 'pricing', key: 'pricing' },
      { id: 'faq', key: 'faq' },
    ];

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const match = sectionMap.find((s) => s.id === entry.target.id);
            if (match) {
              setActiveSection(match.key);
            }
          }
        }
      },
      { rootMargin: '-28% 0px -55% 0px', threshold: 0.05 }
    );

    sectionMap.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [activeProjectSlug]);

  const filteredProjects = useMemo(
    () => filterProjects(projects, filters),
    [projects, filters]
  );

  const activeProject = useMemo(() => {
    if (!activeProjectSlug) return null;
    return (
      projects.find(
        (p) =>
          p.code.toLowerCase() === activeProjectSlug ||
          p.id.toLowerCase() === activeProjectSlug
      ) || null
    );
  }, [projects, activeProjectSlug]);

  const handleOpenProjectPage = (project: Project) => {
    const slug = project.code.toLowerCase();
    window.history.pushState({}, '', `/project/${slug}`);
    setActiveProjectSlug(slug);
  };

  const handleBackToLanding = () => {
    window.history.pushState({}, '', '/');
    setActiveProjectSlug(null);
  };

  const handleUpdateFilters = (partial: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...partial }));
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  const handleNavigate = (section: ActiveSectionId) => {
    setActiveSection(section);
    if (activeProjectSlug) {
      window.history.pushState({}, '', '/');
      setActiveProjectSlug(null);
      setTimeout(() => {
        const idMap: Record<ActiveSectionId, string> = {
          projects: 'explore-projects',
          products: 'ready-made-products',
          talents: 'top-talents',
          escrow: 'how-it-works',
          pricing: 'pricing',
          faq: 'faq',
        };
        const targetEl = document.getElementById(idMap[section]);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: 'smooth' });
        }
      }, 60);
      return;
    }

    const idMap: Record<ActiveSectionId, string> = {
      projects: 'explore-projects',
      products: 'ready-made-products',
      talents: 'top-talents',
      escrow: 'how-it-works',
      pricing: 'pricing',
      faq: 'faq',
    };
    const targetEl = document.getElementById(idMap[section]);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSubmitBid = (projectId: string, bidInput: BidFormInput) => {
    setProjects((prev) =>
      prev.map((prj) => {
        if (prj.id !== projectId) return prj;
        const alreadyBid = userBidProjectIds.includes(projectId);
        const newBidItem = {
          id: `bid-${Date.now()}`,
          freelancerName: 'Anda (Verified Engineer)',
          freelancerRole: 'Full-Stack & System Architect',
          amount: bidInput.amount,
          durationDays: bidInput.durationDays,
          proposalSnippet: bidInput.coverLetter,
          submittedAt: 'Baru saja',
          rating: 5.0,
        };
        return {
          ...prj,
          bidsCount: alreadyBid ? prj.bidsCount : prj.bidsCount + 1,
          recentBids: [newBidItem, ...prj.recentBids],
        };
      })
    );

    if (!userBidProjectIds.includes(projectId)) {
      setUserBidProjectIds((prev) => [...prev, projectId]);
    }

    const targetPrj = projects.find((p) => p.id === projectId);
    setBannerMessage(
      `Proposal Bid sebesar ${formatRupiah(bidInput.amount)} untuk "${
        targetPrj?.title || 'Proyek'
      }" berhasil dikirim.`
    );
  };

  const handleCreateProject = (input: NewProjectFormInput) => {
    const randomCode = `PRB-${Math.floor(9405 + Math.random() * 500)}`;
    const newProject: Project = {
      id: `prj-${Date.now()}`,
      code: randomCode,
      title: input.title,
      category: input.category,
      description: input.description,
      scopeDetails: [
        'Spesifikasi lengkap terlampir dalam dokumen tender.',
        'Wajib menyertakan dokumentasi deployment & serah terima source code penuh.',
      ],
      techStack: input.techStack,
      budgetMin: input.budgetMin,
      budgetMax: input.budgetMax,
      status: input.status,
      verifiedClient: true,
      clientName: input.clientName,
      clientLocation: 'Jakarta, Indonesia',
      clientTotalSpent: 45_000_000,
      bidsCount: 0,
      deadlineDays: input.deadlineDays,
      postedAgo: 'Baru saja',
      createdAtMs: Date.now() + 10_000_000_000,
      milestones: [
        {
          title: 'Tahap 1: Arsitektur Sistem & Core Deliverable',
          percentage: 50,
          deliverable: 'Staging server siap diuji sesuai ruang lingkup.',
        },
        {
          title: 'Tahap 2: UAT & Serah Terima Source Code Produksi',
          percentage: 50,
          deliverable: 'Repositori Git penuh + panduan operasional.',
        },
      ],
      recentBids: [],
    };

    setProjects((prev) => [newProject, ...prev]);
    setFilters(DEFAULT_FILTERS);
    setBannerMessage(
      `Proyek "${newProject.title}" (${newProject.code}) berhasil ditayangkan di Prolab.`
    );
    handleOpenProjectPage(newProject);
  };

  const handlePurchaseProduct = (product: DigitalProduct) => {
    if (!purchasedProductIds.includes(product.id)) {
      setPurchasedProductIds((prev) => [...prev, product.id]);
      const newTx: EscrowTransaction = {
        id: `esc-${Date.now()}`,
        referenceCode: `ESC-${Math.floor(88300 + Math.random() * 900)}`,
        projectTitle: `Lisensi ${product.title}`,
        type: 'Product License',
        amount: product.price,
        status: 'Locked in Escrow',
        date: 'Baru saja',
      };
      setEscrowTransactions((prev) => [newTx, ...prev]);
      setBannerMessage(
        `Lisensi "${product.title}" (${formatRupiah(
          product.price
        )}) telah diaktifkan dengan proteksi Escrow 14 hari.`
      );
    }
  };

  const handleInviteTalent = (talent: TalentProfile) => {
    if (!invitedTalentIds.includes(talent.id)) {
      setInvitedTalentIds((prev) => [...prev, talent.id]);
      setBannerMessage(
        `Undangan tender proyek telah dikirimkan ke ${talent.name} (${talent.role}).`
      );
    }
  };

  const handleSimulateDeposit = (amount: number) => {
    setEscrowBalance((prev) => prev + amount);
    const newTx: EscrowTransaction = {
      id: `esc-${Date.now()}`,
      referenceCode: `ESC-${Math.floor(89000 + Math.random() * 900)}`,
      projectTitle: 'Top Up Saldo Kustodian Rekening Bersama (Virtual Account)',
      type: 'Escrow Lock',
      amount,
      status: 'Locked in Escrow',
      date: 'Baru saja',
    };
    setEscrowTransactions((prev) => [newTx, ...prev]);
  };

  return (
    <div
      id="top"
      className="min-h-screen bg-white dark:bg-[#0A0A0A] text-[#0A0A0A] dark:text-white flex flex-col transition-colors"
    >
      {/* 1. Sticky Minimalist Geometric Navbar */}
      <Navbar
        activeSection={activeSection}
        onNavigate={handleNavigate}
        onOpenSearch={() => setIsSearchModalOpen(true)}
        onOpenPostProject={() => setIsPostModalOpen(true)}
        onOpenEscrowWallet={() => setIsEscrowModalOpen(true)}
        escrowBalance={escrowBalance}
        userBidsCount={userBidProjectIds.length}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
      />

      {/* Action Confirmation Banner */}
      {bannerMessage && (
        <div
          role="status"
          className="w-full border-b border-[#E5E5E3] dark:border-white/[0.12] bg-[#F7F7F5] dark:bg-[#111111] px-4 sm:px-8 lg:px-14"
        >
          <div className="max-w-[1160px] mx-auto border-x border-[#E5E5E3] dark:border-white/[0.12] px-8 py-3 flex items-center justify-between gap-4 text-xs sm:text-sm text-[#0A0A0A] dark:text-white">
            <div className="flex items-center gap-2">
              <CheckCircle2 aria-hidden="true" className="w-4 h-4 shrink-0" />
              <span>{bannerMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setBannerMessage(null)}
              aria-label="Tutup pemberitahuan"
              className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center text-neutral-500 hover:text-[#0A0A0A] dark:hover:text-white p-1"
            >
              <X aria-hidden="true" className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content: Route between /project/:id Page and Landing Page */}
      <main className="flex-1">
        {activeProject ? (
          <ProjectDetailPage
            project={activeProject}
            allProjects={projects}
            onBack={handleBackToLanding}
            onSelectProject={handleOpenProjectPage}
            onSubmitBid={handleSubmitBid}
            hasUserBid={userBidProjectIds.includes(activeProject.id)}
          />
        ) : (
          <>
            {/* 2. High-Impact Side-by-Side Geometric Hero Section */}
            <HeroSection
              searchQuery={filters.searchQuery}
              onSearchChange={(val) => handleUpdateFilters({ searchQuery: val })}
              selectedCategory={filters.category}
              onSelectCategory={(cat) => handleUpdateFilters({ category: cat })}
              activeProjectsCount={filteredProjects.length}
              totalProjectsCount={projects.length}
              totalEscrowProtected={escrowBalance}
              talentsCount={TOP_TALENTS.length}
              onOpenPostProject={() => setIsPostModalOpen(true)}
              onJumpToExplorer={() => handleNavigate('projects')}
            />

            {/* 3. Architectural Infinite Text Slide Marquee */}
            <InfiniteTextTicker />

            <GridSpacer />

            {/* 4. Interactive Project Explorer */}
            <ProjectExplorer
              projects={filteredProjects}
              totalProjectsCount={projects.length}
              filters={filters}
              onUpdateFilters={handleUpdateFilters}
              onResetFilters={handleResetFilters}
              onSelectProject={handleOpenProjectPage}
              userBidProjectIds={userBidProjectIds}
              onOpenPostProject={() => setIsPostModalOpen(true)}
            />

            <GridSpacer />

            {/* 5. Wireframe Geometric Grid "Escrow Safety, built in" */}
            <BentoEscrowSection
              onExploreProducts={() => handleNavigate('products')}
              onOpenEscrowWallet={() => setIsEscrowModalOpen(true)}
            />

            <GridSpacer />

            {/* 6. Ready-Made Digital Products & Source Code Store */}
            <ProductsMarketplace
              products={DIGITAL_PRODUCTS}
              purchasedProductIds={purchasedProductIds}
              onPurchaseProduct={handlePurchaseProduct}
            />

            <GridSpacer />

            {/* 7. Verified Top Talents Directory */}
            <TopTalentsSection
              talents={TOP_TALENTS}
              invitedTalentIds={invitedTalentIds}
              onInviteTalent={handleInviteTalent}
            />

            <GridSpacer />

            {/* 8. Transparent Marketplace Pricing & Escrow Commission Section */}
            <PricingSection
              onOpenPostProject={() => setIsPostModalOpen(true)}
              onJumpToExplorer={() => handleNavigate('projects')}
            />

            <GridSpacer />

            {/* 9. Interactive Minimalist FAQ Section */}
            <FaqSection />

            <GridSpacer />
          </>
        )}
      </main>

      {/* Spacious Monochrome Geometric Grid Footer */}
      <footer className="w-full bg-white dark:bg-[#0A0A0A] px-4 sm:px-8 lg:px-14 overflow-hidden">
        <div className="max-w-[1160px] mx-auto border-x border-[#E5E5E3] dark:border-white/[0.12]">
          {/* 1. High-Contrast Monochrome Closing CTA Grid Row */}
          <motion.div
            initial={{ opacity: 0, y: 24, filter: 'blur(4px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 lg:grid-cols-12 border-b border-[#E5E5E3] dark:border-white/[0.12] bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A]"
          >
            <div className="lg:col-span-8 p-8 sm:p-14 lg:border-r border-b lg:border-b-0 border-white/15 dark:border-black/15">
              <div className="font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-3">
                07 / Ship With Escrow
              </div>
              <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.035em] leading-[1.1]">
                Siap mengeksekusi proyek berikutnya tanpa risiko pembayaran?
              </h2>
            </div>

            <div className="lg:col-span-4 p-8 sm:p-14 flex flex-col justify-center gap-3">
              <button
                type="button"
                onClick={() => setIsPostModalOpen(true)}
                className="min-h-[46px] w-full px-6 py-3 bg-white dark:bg-[#0A0A0A] hover:bg-neutral-200 dark:hover:bg-neutral-800 text-[#0A0A0A] dark:text-white font-mono text-xs font-medium transition-colors flex items-center justify-between"
              >
                <span>Post a Project</span>
                <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsEscrowModalOpen(true)}
                className="min-h-[46px] w-full px-6 py-3 border border-white/25 dark:border-black/25 hover:border-white dark:hover:border-black font-mono text-xs font-medium transition-colors text-left"
              >
                Buka Dompet Escrow
              </button>
            </div>
          </motion.div>

          {/* 2. Spacious Multi-Column Directory Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 divide-y sm:divide-y-0 lg:divide-x divide-[#E5E5E3] dark:divide-white/[0.12] border-b border-[#E5E5E3] dark:border-white/[0.12]">
            <div className="lg:col-span-5 p-8 sm:p-12 flex flex-col justify-between gap-6">
              <div>
                <div className="text-[#0A0A0A] dark:text-white font-semibold text-base tracking-[-0.04em] mb-3">
                  Prolab
                </div>
                <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed max-w-xs">
                  Marketplace proyek teknologi dan produk digital dengan Rekening Bersama otomatis.
                </p>
              </div>
              <div className="font-mono text-xs text-neutral-400 dark:text-neutral-500">
                Jakarta · Bandung · Surabaya · Bali
              </div>
            </div>

            <div className="lg:col-span-2 p-8 sm:p-12">
              <div className="font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-3">
                Explore
              </div>
              <div className="flex flex-col items-start text-xs text-neutral-600 dark:text-neutral-400">
                <a
                  href="#explore-projects"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigate('projects');
                  }}
                  className="min-h-[38px] inline-flex items-center hover:text-[#0A0A0A] dark:hover:text-white transition-colors"
                >
                  Projects
                </a>
                <a
                  href="#ready-made-products"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigate('products');
                  }}
                  className="min-h-[38px] inline-flex items-center hover:text-[#0A0A0A] dark:hover:text-white transition-colors"
                >
                  Products
                </a>
                <a
                  href="#top-talents"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigate('talents');
                  }}
                  className="min-h-[38px] inline-flex items-center hover:text-[#0A0A0A] dark:hover:text-white transition-colors"
                >
                  Talents
                </a>
              </div>
            </div>

            <div className="lg:col-span-3 p-8 sm:p-12">
              <div className="font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-3">
                Platform
              </div>
              <div className="flex flex-col items-start text-xs text-neutral-600 dark:text-neutral-400">
                <a
                  href="#how-it-works"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigate('escrow');
                  }}
                  className="min-h-[38px] inline-flex items-center hover:text-[#0A0A0A] dark:hover:text-white transition-colors"
                >
                  Cara Kerja Escrow
                </a>
                <a
                  href="#pricing"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigate('pricing');
                  }}
                  className="min-h-[38px] inline-flex items-center hover:text-[#0A0A0A] dark:hover:text-white transition-colors"
                >
                  Pricing
                </a>
                <a
                  href="#faq"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigate('faq');
                  }}
                  className="min-h-[38px] inline-flex items-center hover:text-[#0A0A0A] dark:hover:text-white transition-colors"
                >
                  FAQ
                </a>
              </div>
            </div>

            <div className="lg:col-span-2 p-8 sm:p-12">
              <div className="font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-3">
                Legal
              </div>
              <div className="flex flex-col items-start text-xs text-neutral-600 dark:text-neutral-400">
                <button
                  type="button"
                  onClick={() =>
                    setActiveLegalDoc((prev) => (prev === 'terms' ? null : 'terms'))
                  }
                  className="min-h-[38px] inline-flex items-center hover:text-[#0A0A0A] dark:hover:text-white transition-colors text-left"
                >
                  Syarat &amp; Ketentuan
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveLegalDoc((prev) => (prev === 'privacy' ? null : 'privacy'))
                  }
                  className="min-h-[38px] inline-flex items-center hover:text-[#0A0A0A] dark:hover:text-white transition-colors text-left"
                >
                  Kebijakan Privasi
                </button>
              </div>
            </div>
          </div>

          {/* Inline Expandable Legal Document Drawer in Footer */}
          <AnimatePresence initial={false}>
            {activeLegalDoc && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.24 }}
                className="overflow-hidden border-b border-[#E5E5E3] dark:border-white/[0.12] bg-[#F7F7F5] dark:bg-[#111111]"
              >
                <div className="p-8 sm:p-12 flex flex-col md:flex-row md:items-start justify-between gap-6">
                  <div className="max-w-3xl space-y-2 text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                    <div className="font-mono text-xs text-[#0A0A0A] dark:text-white font-medium">
                      {activeLegalDoc === 'terms'
                        ? 'Syarat & Ketentuan Penggunaan'
                        : 'Kebijakan Privasi & Pelindungan Data (UU PDP)'}
                    </div>
                    {activeLegalDoc === 'terms' ? (
                      <p>
                        Setiap dana proyek disimpan pada rekening kustodian terpisah dan hanya dicairkan kepada Talenta setelah deliverable Milestone disetujui. Hak milik source code beralih penuh setelah pelunasan.
                      </p>
                    ) : (
                      <p>
                        Prolab mematuhi ketentuan UU Pelindungan Data Pribadi (UU PDP) Indonesia. Seluruh dokumen spesifikasi tender dan repositori kode dilindungi perjanjian kerahasiaan dua arah.
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveLegalDoc(null)}
                    className="min-h-[40px] px-4 py-2 border border-[#0A0A0A] dark:border-white font-mono text-xs text-[#0A0A0A] dark:text-white shrink-0 self-start"
                  >
                    Tutup
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 3. Architectural Wordmark Baseline */}
          <div className="p-8 sm:p-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                handleBackToLanding();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              aria-label="Kembali ke atas halaman Prolab"
              className="text-3xl sm:text-4xl font-semibold tracking-[-0.045em] leading-none text-[#0A0A0A] dark:text-white select-none hover:opacity-80 transition-opacity inline-flex items-center"
            >
              <span>Prolab</span>
            </a>

            <div className="font-mono text-xs text-neutral-400 dark:text-neutral-500">
              © {new Date().getFullYear()} PT Prolab Teknologi Nusantara · Mode Simulasi Prototipe
            </div>
          </div>
        </div>
      </footer>

      {/* Remaining Modals */}
      <CreateProjectModal
        isOpen={isPostModalOpen}
        onClose={() => setIsPostModalOpen(false)}
        onCreateProject={handleCreateProject}
      />

      <CommandPaletteModal
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        projects={projects}
        products={DIGITAL_PRODUCTS}
        talents={TOP_TALENTS}
        onSelectProject={handleOpenProjectPage}
        onJumpToSection={(secId) => {
          const el = document.getElementById(secId);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      <EscrowWalletModal
        isOpen={isEscrowModalOpen}
        onClose={() => setIsEscrowModalOpen(false)}
        escrowBalance={escrowBalance}
        transactions={escrowTransactions}
        onSimulateDeposit={handleSimulateDeposit}
      />
    </div>
  );
}
