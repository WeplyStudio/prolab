import React, { useState, useMemo, useEffect } from 'react';
import {
  DIGITAL_PRODUCTS,
  INITIAL_ESCROW_TRANSACTIONS,
  INITIAL_PROJECTS,
} from './data/seedData';
import {
  BidFormInput,
  DigitalProduct,
  EscrowTransaction,
  FilterState,
  FirestoreProjectRecord,
  FreelancerSubscriptionPlanId,
  NewProjectFormInput,
  Project,
  ProjectCategory,
  SubscriptionPlanId,
  TalentProfile,
} from './types/prolab';
import {
  buildProfilePath,
  filterProjects,
  formatRupiah,
  isEligibleFreelancerDirectoryProfile,
  isProlabTeamAccount,
  parseProfilePath,
} from './utils/marketplaceLogic';
import { ActiveSectionId, Navbar } from './components/Navbar';
import { InfiniteTextTicker } from './components/InfiniteTextTicker';
import { ProjectDetailPage } from './components/ProjectDetailPage';
import { BentoEscrowSection } from './components/BentoEscrowSection';
import { FaqSection } from './components/FaqSection';
import { CreateProjectModal } from './components/CreateProjectModal';
import { CommandPaletteModal } from './components/CommandPaletteModal';
import { EscrowWalletModal } from './components/EscrowWalletModal';
import { DashboardPage, DashboardTabId } from './components/DashboardPage';
import { FreelancerProfilePage } from './components/FreelancerProfilePage';
import { ProJobPage } from './components/ProJobPage';
import { StarterPage, PENDING_STARTER_STORAGE_KEY } from './components/StarterPage';
import {
  CreatorPricingSection,
  FeaturesGridSection,
  RecruiterHeroSection,
  SecurityGovernanceSection,
  TestimonialsSection,
  UseCasesSection,
  WorkflowSection,
} from './components/RecruiterLandingSections';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FirebaseAuthProvider, useFirebaseAuth } from './contexts/FirebaseAuthContext';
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

function isDashboardPathname(pathname: string): boolean {
  return /^\/dashboard(\/.*)?$/i.test(pathname);
}

function isStarterPathname(pathname: string): boolean {
  return /^\/starter(\/.*)?$/i.test(pathname);
}

function isProJobPathname(pathname: string): boolean {
  return /^\/freelancer(\/.*)?$/i.test(pathname);
}

function mapFirestoreProjectToView(record: FirestoreProjectRecord): Project {
  const techStack = record.roles.map((r) =>
    r.roleType === 'Lainnya' && r.customRoleTitle ? r.customRoleTitle : r.roleType
  );
  const scopeDetails = record.roles.map(
    (r) =>
      `${r.roleType === 'Lainnya' && r.customRoleTitle ? r.customRoleTitle : r.roleType}: ${formatRupiah(
        r.hourlyRate
      )}/jam · Estimasi ${r.estimatedHours} jam (${r.headcount} orang)`
  );
  return {
    id: record.id,
    code: record.code,
    ownerId: record.ownerId,
    title: record.title,
    category: record.category,
    description: record.description,
    scopeDetails:
      scopeDetails.length > 0
        ? scopeDetails
        : ['Ruang lingkup proyek disepakati bersama melalui Dashboard Prolab.'],
    techStack: techStack.length > 0 ? techStack : [record.category],
    budgetMin: record.totalEstimatedBudget,
    budgetMax: record.totalEstimatedBudget,
    maxBidHourlyRate: record.maxBidHourlyRate,
    status: record.recruitmentMode === 'direct_recruitment' ? 'Urgent' : 'Open Bidding',
    verifiedClient: true,
    clientName: record.ownerName,
    clientLocation: 'Indonesia',
    clientTotalSpent: record.totalEstimatedBudget,
    bidsCount: record.bidsCount,
    deadlineDays: record.deadlineDays,
    postedAgo: 'Aktif (Live)',
    createdAtMs: record.createdAtMs,
    milestones: [
      {
        title: 'Tahap 1: Kickoff & Deliverable Awal',
        percentage: 50,
        deliverable: 'Implementasi modul inti sesuai role yang direkrut.',
      },
      {
        title: 'Tahap 2: Finalisasi & Serah Terima',
        percentage: 50,
        deliverable: 'Pengujian selesai dan persetujuan pembayaran akhir.',
      },
    ],
    recentBids: [],
    roles: record.roles,
    recruitmentMode: record.recruitmentMode,
    feeRatePercent: record.feeRatePercent,
    paymentMethod: record.paymentMethod,
    isFirestoreBacked: true,
    isBoosted: Boolean(record.isBoosted),
    boostedAtMs: record.boostedAtMs,
  };
}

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

function ProlabAppShell() {
  const {
    authReady,
    firebaseUser,
    userPrivate,
    publicProfiles,
    firestoreProjects,
    myWalletTransactions,
    freelancerReviews,
    needsOnboarding,
    authLoading,
    signInWithGoogle,
    completeStarterOnboarding,
    submitProjectBid,
    createAutoDeposit,
  } = useFirebaseAuth();

  const [theme, setTheme] = useState<'dark' | 'light'>('light');
  const [seedProjects, setSeedProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [activeSection, setActiveSection] = useState<ActiveSectionId>('features');

  // Route State: / | /starter | /freelancer (ProJob) | /profile/:id:slug | /project/:code | /dashboard
  const [isDashboardOpen, setIsDashboardOpen] = useState<boolean>(() =>
    isDashboardPathname(window.location.pathname)
  );
  const [isStarterOpen, setIsStarterOpen] = useState<boolean>(() =>
    isStarterPathname(window.location.pathname)
  );
  const [isProJobOpen, setIsProJobOpen] = useState<boolean>(() =>
    isProJobPathname(window.location.pathname)
  );
  const [activeProfileRoute, setActiveProfileRoute] = useState<{
    id: string;
    slug: string;
  } | null>(() => parseProfilePath(window.location.pathname));
  const [dashboardTab, setDashboardTab] = useState<DashboardTabId>('create');
  const [dashboardSubFocus, setDashboardSubFocus] = useState<'freelancer' | 'client'>('client');
  const [activeProjectSlug, setActiveProjectSlug] = useState<string | null>(() =>
    parseRouteProjectSlug(window.location.pathname)
  );

  // Remaining Optional Modals
  const [isPostModalOpen, setIsPostModalOpen] = useState<boolean>(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState<boolean>(false);
  const [isEscrowModalOpen, setIsEscrowModalOpen] = useState<boolean>(false);
  const [activeLegalDoc, setActiveLegalDoc] = useState<'terms' | 'privacy' | null>(null);

  // User Session Activity State (for preview items)
  const [userBidProjectIds, setUserBidProjectIds] = useState<string[]>([]);
  const [purchasedProductIds, setPurchasedProductIds] = useState<string[]>([]);
  const [invitedTalentIds, setInvitedTalentIds] = useState<string[]>([]);
  const [localEscrowBalance, setLocalEscrowBalance] = useState<number>(0);
  const [localEscrowTransactions, setLocalEscrowTransactions] = useState<EscrowTransaction[]>(
    INITIAL_ESCROW_TRANSACTIONS
  );
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  // Live public Firestore projects only (zero dump projects)
  const projects = useMemo(() => {
    const mappedLive = firestoreProjects
      .filter((p) => p.visibility === 'public' && p.status !== 'blocked_violation')
      .map(mapFirestoreProjectToView);
    const seenIds = new Set(mappedLive.map((p) => p.id));
    return [...mappedLive, ...seedProjects.filter((p) => !seenIds.has(p.id))];
  }, [firestoreProjects, seedProjects]);

  // Live public Firestore freelancer directory only (zero dump talents)
  const liveTalents: TalentProfile[] = useMemo(() => {
    return publicProfiles
      .filter((p) => isEligibleFreelancerDirectoryProfile(p))
      .map((p) => {
        const displayRole =
          p.freelanceRole === 'Lainnya' && p.customRoleTitle
            ? p.customRoleTitle
            : p.freelanceRole || 'Fullstack Developer';
        const initials = p.displayName
          .split(' ')
          .map((w) => w[0])
          .join('')
          .slice(0, 2)
          .toUpperCase();
        const roleLower = displayRole.toLowerCase();
        const inferredCategory: Exclude<ProjectCategory, 'All'> = roleLower.includes('ui') || roleLower.includes('ux') || roleLower.includes('desain')
          ? 'UI/UX'
          : roleLower.includes('mobile') || roleLower.includes('flutter')
          ? 'Mobile Apps'
          : roleLower.includes('ai')
          ? 'AI Integration'
          : 'Web Dev';

        return {
          id: p.uid,
          slug: p.slug,
          name: p.displayName,
          initials: initials || 'PL',
          role: displayRole,
          location: p.location || 'Indonesia',
          category: inferredCategory,
          skills: p.skills || [],
          experienceYears: p.experienceYears || 1,
          hourlyRate: p.hourlyRate || 0,
          freelancerPlan: p.freelancerPlan || 'free',
          isProlabTeam: isProlabTeamAccount({
            uid: p.uid,
            isProlabTeam: p.isProlabTeam,
          }),
          totalProjectEarnings: p.totalProjectEarnings || 0,
          completedProjects: p.completedProjects || 0,
          onTimeRate: p.onTimeRate || '100%',
          minProjectRate: Math.max(0, (p.hourlyRate || 0) * 10),
          rating: p.ratingCount > 0 ? p.ratingAverage : 0,
          ratingCount: p.ratingCount || 0,
          bio: p.bio || 'Talenta terverifikasi di Prolab.',
          available: Boolean(p.freelanceEnabled),
          projectHistory: p.projectHistory || [],
          reviews: freelancerReviews.filter((r) => r.freelancerId === p.uid),
        };
      });
  }, [publicProfiles, freelancerReviews]);

  const effectiveEscrowBalance =
    firebaseUser && userPrivate ? userPrivate.walletBalance : localEscrowBalance;

  const effectiveTransactions: EscrowTransaction[] = useMemo(() => {
    if (firebaseUser && myWalletTransactions.length > 0) {
      return myWalletTransactions.map((tx) => ({
        id: tx.id,
        referenceCode: tx.referenceCode,
        projectTitle: tx.note || tx.bankName,
        type:
          tx.type === 'deposit_auto'
            ? 'Deposit Otomatis'
            : tx.type === 'escrow_deposit'
            ? 'Deposit Escrow 50%'
            : tx.type === 'escrow_refund'
            ? 'Refund Pembatalan'
            : tx.type === 'withdrawal_manual'
            ? 'Penarikan Manual (Admin)'
            : 'Langganan Prolab',
        amount: tx.amount,
        status:
          tx.status === 'pending_admin_review'
            ? 'Menunggu Admin (06:00-23:00)'
            : tx.status === 'rejected'
            ? 'Ditolak'
            : 'Completed',
        date: new Intl.DateTimeFormat('id-ID', {
          day: '2-digit',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
        }).format(new Date(tx.createdAtMs)),
      }));
    }
    return localEscrowTransactions;
  }, [firebaseUser, myWalletTransactions, localEscrowTransactions]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      setIsDashboardOpen(isDashboardPathname(path));
      setIsStarterOpen(isStarterPathname(path));
      setIsProJobOpen(isProJobPathname(path));
      setActiveProfileRoute(parseProfilePath(path));
      setActiveProjectSlug(parseRouteProjectSlug(path));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Auto-apply pending /starter answers after Google sign-in OR enforce /starter before /dashboard for first-time users
  useEffect(() => {
    if (!authReady || !firebaseUser || !userPrivate) return;

    let pendingRaw: string | null = null;
    try {
      pendingRaw = window.sessionStorage.getItem(PENDING_STARTER_STORAGE_KEY);
    } catch {
      pendingRaw = null;
    }

    if (pendingRaw && userPrivate.onboardingCompleted !== true) {
      try {
        const parsed = JSON.parse(pendingRaw);
        window.sessionStorage.removeItem(PENDING_STARTER_STORAGE_KEY);
        void completeStarterOnboarding(parsed).then((targetRole) => {
          setIsStarterOpen(false);
          setIsProJobOpen(false);
          setActiveProfileRoute(null);
          setActiveProjectSlug(null);
          setDashboardTab(targetRole === 'freelancer' ? 'browse_projects' : 'create');
          setDashboardSubFocus(targetRole === 'freelancer' ? 'freelancer' : 'client');
          setIsDashboardOpen(true);
          window.history.replaceState({}, '', '/dashboard');
          setBannerMessage(
            targetRole === 'freelancer'
              ? 'Selamat datang di Dashboard Freelancer Prolab. Lengkapi Tentang Diri Anda agar tampil optimal ke pembuat proyek.'
              : 'Selamat datang di Dashboard Pembuat Proyek Prolab.'
          );
        });
        return;
      } catch {
        // Fall through to standard redirect
      }
    }

    if (needsOnboarding && isDashboardOpen) {
      setIsDashboardOpen(false);
      setIsProJobOpen(false);
      setActiveProfileRoute(null);
      setActiveProjectSlug(null);
      setIsStarterOpen(true);
      window.history.replaceState({}, '', '/starter');
    }
  }, [authReady, firebaseUser, userPrivate, needsOnboarding, isDashboardOpen, completeStarterOnboarding]);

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

  const isOnMainLanding =
    !isDashboardOpen && !isStarterOpen && !isProJobOpen && !activeProfileRoute && !activeProjectSlug;

  useEffect(() => {
    if (!isOnMainLanding) return;
    const sectionMap: { id: string; key: ActiveSectionId }[] = [
      { id: 'features', key: 'features' },
      { id: 'workflow', key: 'workflow' },
      { id: 'how-it-works', key: 'escrow' },
      { id: 'security', key: 'security' },
      { id: 'pricing', key: 'pricing' },
      { id: 'faq', key: 'faq' },
    ];

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const match = sectionMap.find((s) => s.id === entry.target.id);
            if (match) setActiveSection(match.key);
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
  }, [isOnMainLanding]);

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

  const clearAllSubRoutes = () => {
    setIsDashboardOpen(false);
    setIsStarterOpen(false);
    setIsProJobOpen(false);
    setActiveProfileRoute(null);
    setActiveProjectSlug(null);
  };

  const handleOpenStarter = () => {
    clearAllSubRoutes();
    setIsStarterOpen(true);
    window.history.pushState({}, '', '/starter');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenDashboard = (
    tab: DashboardTabId = 'create',
    subFocus: 'freelancer' | 'client' = 'client'
  ) => {
    if (needsOnboarding) {
      handleOpenStarter();
      return;
    }
    clearAllSubRoutes();
    const roleAdjustedTab: DashboardTabId =
      userPrivate?.accountRole === 'freelancer'
        ? tab === 'create' ||
          tab === 'my_projects' ||
          tab === 'recruit' ||
          tab === 'creator_profile' ||
          tab === 'contracts'
          ? 'browse_projects'
          : tab
        : userPrivate?.accountRole === 'creator' &&
          (tab === 'browse_projects' || tab === 'freelance')
        ? tab === 'freelance'
          ? 'creator_profile'
          : 'create'
        : tab;
    const roleAdjustedSubFocus =
      userPrivate?.accountRole === 'freelancer'
        ? 'freelancer'
        : userPrivate?.accountRole === 'creator'
        ? 'client'
        : subFocus;
    setDashboardTab(roleAdjustedTab);
    setDashboardSubFocus(roleAdjustedSubFocus);
    setIsDashboardOpen(true);
    window.history.pushState({}, '', '/dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenProJob = (targetAnchorId?: string) => {
    clearAllSubRoutes();
    setIsProJobOpen(true);
    window.history.pushState({}, '', '/freelancer');
    if (targetAnchorId) {
      setTimeout(() => {
        const el = document.getElementById(targetAnchorId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenFreelancerProfile = (id: string, nameOrSlug: string) => {
    clearAllSubRoutes();
    const path = buildProfilePath(id, nameOrSlug);
    const parsed = parseProfilePath(path);
    setActiveProfileRoute(parsed);
    window.history.pushState({}, '', path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenProjectPage = (project: Project) => {
    const slug = project.code.toLowerCase();
    clearAllSubRoutes();
    window.history.pushState({}, '', `/project/${slug}`);
    setActiveProjectSlug(slug);
  };

  const handleOpenProjectByCode = (code: string) => {
    const slug = code.toLowerCase();
    clearAllSubRoutes();
    window.history.pushState({}, '', `/project/${slug}`);
    setActiveProjectSlug(slug);
  };

  const handleBackToLanding = () => {
    clearAllSubRoutes();
    window.history.pushState({}, '', '/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoogleLoginFromNavbar = async () => {
    const ok = await signInWithGoogle();
    if (ok) {
      // Newly registered accounts will automatically be routed to /starter by the onboarding guard
      handleOpenDashboard('create');
      setBannerMessage('Berhasil masuk dengan akun Google.');
    } else {
      handleOpenDashboard('create');
    }
  };

  const handleUpdateFilters = (partial: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...partial }));
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  const handleNavigate = (section: ActiveSectionId) => {
    setActiveSection(section);
    const idMap: Record<ActiveSectionId, string> = {
      features: 'features',
      workflow: 'workflow',
      escrow: 'how-it-works',
      security: 'security',
      pricing: 'pricing',
      faq: 'faq',
    };

    if (!isOnMainLanding) {
      clearAllSubRoutes();
      window.history.pushState({}, '', '/');
      setTimeout(() => {
        const targetEl = document.getElementById(idMap[section]);
        if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }

    const targetEl = document.getElementById(idMap[section]);
    if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmitBid = async (projectId: string, bidInput: BidFormInput) => {
    const targetPrj = projects.find((p) => p.id === projectId);

    if (targetPrj?.isFirestoreBacked) {
      if (!firebaseUser) {
        handleOpenDashboard('create');
        throw new Error(
          'Silakan masuk dengan akun Google terlebih dahulu untuk memasang bid pada proyek live.'
        );
      }
      await submitProjectBid({
        projectId: targetPrj.id,
        projectOwnerId: targetPrj.ownerId || '',
        roleName: bidInput.roleName || 'Fullstack Developer',
        hourlyRate: bidInput.hourlyRate || 50_000,
        estimatedHours: bidInput.estimatedHours || 20,
        paymentMethod: bidInput.paymentMethod || 'auto_escrow',
        mutualAgreementAccepted: Boolean(bidInput.mutualAgreementAccepted),
        coverLetter: bidInput.coverLetter,
        projectFeeRatePercent: targetPrj.feeRatePercent ?? 5,
        maxBidHourlyRate: targetPrj.maxBidHourlyRate,
      });
    } else {
      setSeedProjects((prev) =>
        prev.map((prj) => {
          if (prj.id !== projectId) return prj;
          const alreadyBid = userBidProjectIds.includes(projectId);
          const newBidItem = {
            id: `bid-${Date.now()}`,
            bidderId: firebaseUser?.uid,
            freelancerName: userPrivate?.displayName || 'Anda (Verified Engineer)',
            freelancerRole: bidInput.roleName || 'Full-Stack & System Architect',
            amount: bidInput.amount,
            hourlyRate: bidInput.hourlyRate,
            estimatedHours: bidInput.estimatedHours,
            paymentMethod: bidInput.paymentMethod,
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
    }

    if (!userBidProjectIds.includes(projectId)) {
      setUserBidProjectIds((prev) => [...prev, projectId]);
    }

    setBannerMessage(
      `Proposal Bid sebesar ${formatRupiah(bidInput.amount)} (${
        bidInput.paymentMethod === 'manual_external'
          ? 'Pembayaran Manual / Luar Prolab'
          : 'Otomatis Escrow'
      }) untuk "${targetPrj?.title || 'Proyek'}" berhasil dikirim.`
    );
  };

  const handleCreateProjectLegacy = (input: NewProjectFormInput) => {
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
      maxBidHourlyRate: 250_000,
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

    setSeedProjects((prev) => [newProject, ...prev]);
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
      setLocalEscrowTransactions((prev) => [newTx, ...prev]);
      setBannerMessage(
        `Lisensi "${product.title}" (${formatRupiah(
          product.price
        )}) telah diaktifkan dengan proteksi Escrow 14 hari.`
      );
    }
  };

  const handleInviteTalent = (talent: TalentProfile) => {
    if (!talent.available) {
      setBannerMessage(
        'Talenta ini sedang menonaktifkan fitur Freelance sehingga tidak dapat direkrut langsung.'
      );
      return;
    }
    if (firebaseUser && talent.id === firebaseUser.uid) {
      setBannerMessage('Anda tidak dapat merekrut akun Anda sendiri.');
      return;
    }
    if (firebaseUser && userPrivate?.accountRole === 'freelancer') {
      setBannerMessage('Fitur Rekrut Langsung hanya tersedia untuk akun Pembuat Proyek.');
      return;
    }
    if (firebaseUser) {
      handleOpenDashboard('recruit');
      return;
    }
    if (!invitedTalentIds.includes(talent.id)) {
      setInvitedTalentIds((prev) => [...prev, talent.id]);
      setBannerMessage(
        `Masuk dengan Akun Google di Dashboard untuk mengirim undangan rekrut langsung (Escrow mulai 0,75% atau Manual 0%) ke freelancer aktif.`
      );
    }
  };

  const handleQuickDeposit = async (amount: number) => {
    if (firebaseUser) {
      try {
        await createAutoDeposit(amount, 'Virtual Account Otomatis (Quick Deposit)');
        setBannerMessage(
          `Deposit otomatis ${formatRupiah(amount)} berhasil masuk ke Dompet Prolab Anda.`
        );
      } catch (err) {
        setBannerMessage(err instanceof Error ? err.message : 'Gagal memproses deposit.');
      }
      return;
    }

    setLocalEscrowBalance((prev) => prev + amount);
    const newTx: EscrowTransaction = {
      id: `esc-${Date.now()}`,
      referenceCode: `DEP-${Math.floor(89000 + Math.random() * 900)}`,
      projectTitle: 'Deposit Otomatis Dompet Prolab (Virtual Account)',
      type: 'Deposit Otomatis',
      amount,
      status: 'Completed',
      date: 'Baru saja',
    };
    setLocalEscrowTransactions((prev) => [newTx, ...prev]);
  };

  const handleSelectFreelancerPlan = (_planId: FreelancerSubscriptionPlanId) => {
    handleOpenDashboard('subscription', 'freelancer');
  };

  const handleSelectCreatorPlan = (_planId: SubscriptionPlanId) => {
    handleOpenDashboard('subscription', 'client');
  };

  return (
    <div
      id="top"
      className="min-h-screen bg-white dark:bg-[#0A0A0A] text-[#0A0A0A] dark:text-white flex flex-col transition-colors"
    >
      {/* 1. Sticky Minimalist Geometric Navbar */}
      <Navbar
        activeSection={activeSection}
        isDashboardActive={isDashboardOpen}
        isProJobActive={isProJobOpen}
        isSubRouteActive={!isOnMainLanding}
        onNavigate={handleNavigate}
        onGoHome={handleBackToLanding}
        onOpenProJob={() => handleOpenProJob()}
        onOpenDashboard={() => handleOpenDashboard('create')}
        onGoogleLogin={handleGoogleLoginFromNavbar}
        authUserName={userPrivate?.displayName || firebaseUser?.displayName || null}
        authLoading={authLoading}
        onOpenSearch={() => setIsSearchModalOpen(true)}
        onOpenPostProject={() => handleOpenDashboard('create')}
        onOpenEscrowWallet={() => setIsEscrowModalOpen(true)}
        escrowBalance={effectiveEscrowBalance}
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

      {/* Main Content Router */}
      <main className="flex-1">
        {isStarterOpen ? (
          <StarterPage
            onCompleted={(role) => {
              clearAllSubRoutes();
              setDashboardTab(role === 'freelancer' ? 'browse_projects' : 'create');
              setDashboardSubFocus(role === 'freelancer' ? 'freelancer' : 'client');
              setIsDashboardOpen(true);
              window.history.pushState({}, '', '/dashboard');
              window.scrollTo({ top: 0, behavior: 'smooth' });
              setBannerMessage(
                role === 'freelancer'
                  ? 'Akun Freelancer siap digunakan. Lengkapi Tentang Diri & Keahlian agar profil tampil ke pembuat proyek.'
                  : 'Akun Pembuat Proyek siap digunakan. Mulai buat proyek pertama Anda.'
              );
            }}
            onBackToLanding={handleBackToLanding}
          />
        ) : isDashboardOpen ? (
          <DashboardPage
            initialTab={dashboardTab}
            initialSubscriptionFocus={dashboardSubFocus}
            onBackToLanding={handleBackToLanding}
            onOpenProjectCode={handleOpenProjectByCode}
            onOpenFreelancerProfile={handleOpenFreelancerProfile}
          />
        ) : isProJobOpen ? (
          <ProJobPage
            projects={filteredProjects}
            totalProjectsCount={projects.length}
            filters={filters}
            onUpdateFilters={handleUpdateFilters}
            onResetFilters={handleResetFilters}
            onSelectProject={handleOpenProjectPage}
            userBidProjectIds={userBidProjectIds}
            products={DIGITAL_PRODUCTS}
            purchasedProductIds={purchasedProductIds}
            onPurchaseProduct={handlePurchaseProduct}
            talents={liveTalents}
            invitedTalentIds={invitedTalentIds}
            onInviteTalent={handleInviteTalent}
            onOpenProfile={handleOpenFreelancerProfile}
            onSelectFreelancerPlan={handleSelectFreelancerPlan}
            onBackToRecruiterLanding={handleBackToLanding}
            onOpenFreelanceMode={() => handleOpenDashboard('freelance')}
            onOpenPostProject={() => handleOpenDashboard('create')}
            totalEscrowProtected={effectiveEscrowBalance}
          />
        ) : activeProfileRoute ? (
          <FreelancerProfilePage
            profileId={activeProfileRoute.id}
            profileSlug={activeProfileRoute.slug}
            publicProfiles={publicProfiles}
            showcaseTalents={liveTalents}
            liveReviews={freelancerReviews}
            allFirestoreProjects={firestoreProjects}
            currentUserUid={firebaseUser?.uid}
            currentUserAccountRole={userPrivate?.accountRole}
            currentUserCreatorPlan={userPrivate?.subscriptionPlan}
            onBack={() =>
              userPrivate?.accountRole === 'creator' && firebaseUser?.uid === activeProfileRoute.id
                ? handleOpenDashboard('creator_profile')
                : handleOpenProJob('top-talents')
            }
            onRecruitDirect={() => handleOpenDashboard('recruit')}
            onOpenOtherProfile={handleOpenFreelancerProfile}
            onEditCreatorProfile={() => handleOpenDashboard('creator_profile')}
            onOpenProjectCode={handleOpenProjectByCode}
            onExploreProJob={() => handleOpenProJob('explore-projects')}
          />
        ) : activeProject ? (
          <ProjectDetailPage
            project={activeProject}
            allProjects={projects}
            currentUserUid={firebaseUser?.uid}
            currentUserAccountRole={userPrivate?.accountRole}
            onBack={() => handleOpenProJob('explore-projects')}
            onSelectProject={handleOpenProjectPage}
            onOpenBidderProfile={handleOpenFreelancerProfile}
            onSubmitBid={handleSubmitBid}
            hasUserBid={userBidProjectIds.includes(activeProject.id)}
          />
        ) : (
          <>
            {/* 1. Recruiter Landing Hero (Platform Membuat Proyek) */}
            <RecruiterHeroSection
              onOpenCreateProject={() => handleOpenDashboard('create')}
              onOpenProJob={() => handleOpenProJob()}
              onScrollToPricing={() => handleNavigate('pricing')}
            />

            {/* 2. Architectural Infinite Text Slide Marquee */}
            <InfiniteTextTicker />

            <GridSpacer />

            {/* 3. Core Platform Features Grid */}
            <FeaturesGridSection />

            <GridSpacer />

            {/* 4. 4-Step Project & Recruitment Workflow */}
            <WorkflowSection onOpenCreateProject={() => handleOpenDashboard('create')} />

            <GridSpacer />

            {/* 5. Wireframe Geometric Grid "Escrow Safety, built in" */}
            <BentoEscrowSection
              onExploreProducts={() => handleOpenProJob('ready-made-products')}
              onOpenEscrowWallet={() => setIsEscrowModalOpen(true)}
            />

            <GridSpacer />

            {/* 6. Use Cases by Team Scale */}
            <UseCasesSection />

            <GridSpacer />

            {/* 7. Governance, Payout Schedule & Content Moderation */}
            <SecurityGovernanceSection />

            <GridSpacer />

            {/* 8. Creator Subscription Pricing & Comparison Matrix */}
            <CreatorPricingSection
              onSelectCreatorPlan={handleSelectCreatorPlan}
              onOpenProJob={() => handleOpenProJob()}
            />

            <GridSpacer />

            {/* 9. Client Impact Stories */}
            <TestimonialsSection />

            <GridSpacer />

            {/* 10. Expanded 12-Item Interactive FAQ Section */}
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
                09 / Get Started
              </div>
              <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.035em] leading-[1.1]">
                Bangun proyek bersama tim terbaik, atau temukan tender di ProJob.
              </h2>
            </div>

            <div className="lg:col-span-4 p-8 sm:p-14 flex flex-col justify-center gap-3">
              <button
                type="button"
                onClick={() => handleOpenDashboard('create')}
                className="min-h-[46px] w-full px-6 py-3 bg-white dark:bg-[#0A0A0A] hover:bg-neutral-200 dark:hover:bg-neutral-800 text-[#0A0A0A] dark:text-white font-mono text-xs font-medium transition-colors flex items-center justify-between"
              >
                <span>Buat Proyek</span>
                <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleOpenProJob()}
                className="min-h-[46px] w-full px-6 py-3 border border-white/25 dark:border-black/25 hover:border-white dark:hover:border-black font-mono text-xs font-medium transition-colors flex items-center justify-between"
              >
                <span>ProJob</span>
                <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
              </button>
            </div>
          </motion.div>

          {/* 2. Spacious Multi-Column Directory Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 divide-y sm:divide-y-0 lg:divide-x divide-[#E5E5E3] dark:divide-white/[0.12] border-b border-[#E5E5E3] dark:border-white/[0.12]">
            <div className="lg:col-span-5 p-6 sm:p-10 lg:p-12 flex flex-col justify-between gap-6 sm:border-r sm:border-b lg:border-r-0 lg:border-b-0 border-[#E5E5E3] dark:border-white/[0.12]">
              <div>
                <div className="text-[#0A0A0A] dark:text-white font-semibold text-base tracking-[-0.04em] mb-3">
                  Prolab
                </div>
                <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed max-w-xs">
                  Platform membuat proyek dan merekrut talenta teknologi di Indonesia.
                </p>
              </div>
              <div className="font-mono text-xs text-neutral-400 dark:text-neutral-500">
                Jakarta · Bandung · Surabaya · Bali
              </div>
            </div>

            <div className="lg:col-span-2 p-6 sm:p-10 lg:p-12 sm:border-b lg:border-b-0 border-[#E5E5E3] dark:border-white/[0.12]">
              <div className="font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-3">
                Prolab
              </div>
              <div className="flex flex-col items-start text-xs text-neutral-600 dark:text-neutral-400">
                <a
                  href="#features"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigate('features');
                  }}
                  className="min-h-[38px] inline-flex items-center hover:text-[#0A0A0A] dark:hover:text-white transition-colors"
                >
                  Fitur
                </a>
                <a
                  href="#workflow"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigate('workflow');
                  }}
                  className="min-h-[38px] inline-flex items-center hover:text-[#0A0A0A] dark:hover:text-white transition-colors"
                >
                  Alur Kerja
                </a>
                <a
                  href="#pricing"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigate('pricing');
                  }}
                  className="min-h-[38px] inline-flex items-center hover:text-[#0A0A0A] dark:hover:text-white transition-colors"
                >
                  Harga
                </a>
              </div>
            </div>

            <div className="lg:col-span-3 p-6 sm:p-10 lg:p-12 sm:border-r lg:border-r-0 border-[#E5E5E3] dark:border-white/[0.12]">
              <div className="font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-3">
                ProJob
              </div>
              <div className="flex flex-col items-start text-xs text-neutral-600 dark:text-neutral-400">
                <a
                  href="/freelancer"
                  onClick={(e) => {
                    e.preventDefault();
                    handleOpenProJob('explore-projects');
                  }}
                  className="min-h-[38px] inline-flex items-center hover:text-[#0A0A0A] dark:hover:text-white transition-colors"
                >
                  Cari Proyek
                </a>
                <a
                  href="/freelancer"
                  onClick={(e) => {
                    e.preventDefault();
                    handleOpenProJob('top-talents');
                  }}
                  className="min-h-[38px] inline-flex items-center hover:text-[#0A0A0A] dark:hover:text-white transition-colors"
                >
                  Direktori Talenta
                </a>
                <a
                  href="/freelancer"
                  onClick={(e) => {
                    e.preventDefault();
                    handleOpenProJob('pricing');
                  }}
                  className="min-h-[38px] inline-flex items-center hover:text-[#0A0A0A] dark:hover:text-white transition-colors"
                >
                  Paket Freelancer
                </a>
              </div>
            </div>

            <div className="lg:col-span-2 p-6 sm:p-10 lg:p-12">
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

          {/* Inline Expandable Legal Drawer */}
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
                        ? 'Syarat & Ketentuan Penggunaan & Moderasi Konten'
                        : 'Kebijakan Privasi & Pelindungan Data (UU PDP)'}
                    </div>
                    {activeLegalDoc === 'terms' ? (
                      <p>
                        Proyek yang mengandung unsur perjudian atau pornografi diblokir otomatis dan mengurangi 1 kuota proyek bulanan. Pelanggaran berulang di bulan berikutnya memicu email pemberitahuan penghapusan akun dalam 3 hari serta blacklist email permanen di seluruh role. Deposit diproses otomatis 24/7; penarikan dana diproses manual oleh Admin pukul 06:00 - 23:00 WIB setiap hari.
                      </p>
                    ) : (
                      <p>
                        Prolab mematuhi ketentuan UU Pelindungan Data Pribadi (UU PDP) Indonesia. Data pribadi akun Google Anda dipisahkan dari direktori profil publik freelancer.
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
              © {new Date().getFullYear()} PT Prolab Teknologi Nusantara
            </div>
          </div>
        </div>
      </footer>

      {/* Remaining Modals */}
      <CreateProjectModal
        isOpen={isPostModalOpen}
        onClose={() => setIsPostModalOpen(false)}
        onCreateProject={handleCreateProjectLegacy}
      />

      <CommandPaletteModal
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        projects={projects}
        products={DIGITAL_PRODUCTS}
        talents={liveTalents}
        onSelectProject={handleOpenProjectPage}
        onJumpToSection={(secId) => {
          const el = document.getElementById(secId);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      <EscrowWalletModal
        isOpen={isEscrowModalOpen}
        onClose={() => setIsEscrowModalOpen(false)}
        escrowBalance={effectiveEscrowBalance}
        transactions={effectiveTransactions}
        onSimulateDeposit={handleQuickDeposit}
        onOpenDashboardWallet={() => handleOpenDashboard('wallet')}
        isSignedIn={Boolean(firebaseUser)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <FirebaseAuthProvider>
        <ProlabAppShell />
      </FirebaseAuthProvider>
    </ErrorBoundary>
  );
}
