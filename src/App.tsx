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
    root.setAttribute('data-theme', theme);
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
      className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex flex-col transition-colors"
    >
      {/* Sticky Minimalist Warm Navbar */}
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
        <div role="status" className="max-w-[1040px] w-full mx-auto px-6 pt-4">
          <div className="bg-[var(--surface)] border border-[var(--line)] rounded-[16px] px-5 py-3 flex items-center justify-between gap-4 text-[13.5px] text-[var(--ink)]">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 aria-hidden="true" className="w-4 h-4 text-[#ff6a3d] shrink-0" />
              <span>{bannerMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setBannerMessage(null)}
              aria-label="Tutup pemberitahuan"
              className="min-h-[34px] min-w-[34px] rounded-full inline-flex items-center justify-center text-[var(--mute)] hover:text-[var(--ink)] hover:bg-[var(--soft)] p-1 transition-colors"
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
            {/* 1. Hero + Interactive Orb Stage + Trust Counter Bar */}
            <RecruiterHeroSection
              onOpenCreateProject={() => handleOpenDashboard('create')}
              onOpenProJob={() => handleOpenProJob()}
              onScrollToPricing={() => handleNavigate('pricing')}
            />

            {/* 2. Dual Reversed Role & Stack Marquee */}
            <InfiniteTextTicker />

            {/* 3. Core Platform Features Grid */}
            <FeaturesGridSection />

            {/* 4. 4-Step Project & Recruitment Workflow */}
            <WorkflowSection onOpenCreateProject={() => handleOpenDashboard('create')} />

            {/* 5. Escrow Safety, Built In */}
            <BentoEscrowSection
              onExploreProducts={() => handleOpenProJob('ready-made-products')}
              onOpenEscrowWallet={() => setIsEscrowModalOpen(true)}
            />

            {/* 6. Use Cases, Interactive Team Builder, Journey Timeline, Milestones & Live Bid Feed */}
            <UseCasesSection />

            {/* 7. Badge Seals & 3D-Tilt Security Cards */}
            <SecurityGovernanceSection />

            {/* 8. Creator Pricing, Escrow Cost Calculator & Comparison Table */}
            <CreatorPricingSection
              onSelectCreatorPlan={handleSelectCreatorPlan}
              onOpenProJob={() => handleOpenProJob()}
            />

            {/* 9. Client Testimonials & ProJob Dark Promo Banner */}
            <TestimonialsSection onOpenProJob={() => handleOpenProJob()} />

            {/* 10. Expanded 12-Item Interactive FAQ Section */}
            <FaqSection />

            {/* 11. Closing Dark Orb CTA Banner */}
            <div className="max-w-[1040px] mx-auto px-6">
              <div className="prolab-final-cta mt-24 rounded-[28px] p-8 sm:p-14 flex flex-col md:flex-row justify-between items-start md:items-center gap-7">
                <h2 className="relative z-10 font-normal text-[clamp(28px,3.6vw,38px)] leading-[1.12] tracking-[-0.03em] max-w-[520px]">
                  Bangun proyek bersama tim terbaik, atau temukan tender di ProJob.
                </h2>
                <div className="relative z-10 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleOpenDashboard('create')}
                    className="inline-flex items-center gap-2 rounded-full px-[18px] py-[9px] text-[14px] font-medium bg-[var(--bg)] text-[var(--ink)] hover:opacity-90 active:scale-[0.97] transition-all"
                  >
                    <span>Buat proyek</span>
                    <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenProJob()}
                    className="inline-flex items-center gap-2 rounded-full px-[18px] py-[9px] text-[14px] font-medium border border-[var(--bg)]/35 text-[var(--bg)] hover:opacity-85 active:scale-[0.97] transition-all"
                  >
                    <span>Buka ProJob</span>
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      {/* Spacious Editorial Footer */}
      <footer className="pt-[72px] pb-10 mt-10">
        <div className="max-w-[1040px] mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-[1.4fr_1fr_1fr_1fr] gap-8 text-[14px]">
            <div className="col-span-2 md:col-span-1">
              <div className="font-semibold text-[19px] tracking-[-0.03em] text-[var(--ink)]">
                Prolab
              </div>
              <p className="text-[var(--mute)] max-w-[240px] mt-2 text-[13px]">
                Platform membuat proyek dan merekrut talenta teknologi di Indonesia.
              </p>
            </div>

            <div>
              <h4 className="font-medium text-[13px] mb-3 text-[var(--ink)]">Produk</h4>
              <a
                href="#features"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigate('features');
                }}
                className="block text-[var(--mute)] hover:text-[var(--ink)] py-1 transition-colors"
              >
                Fitur
              </a>
              <a
                href="#pricing"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigate('pricing');
                }}
                className="block text-[var(--mute)] hover:text-[var(--ink)] py-1 transition-colors"
              >
                Harga
              </a>
              <a
                href="#faq"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigate('faq');
                }}
                className="block text-[var(--mute)] hover:text-[var(--ink)] py-1 transition-colors"
              >
                FAQ
              </a>
            </div>

            <div>
              <h4 className="font-medium text-[13px] mb-3 text-[var(--ink)]">Proyek</h4>
              <a
                href="/freelancer"
                onClick={(e) => {
                  e.preventDefault();
                  handleOpenProJob('explore-projects');
                }}
                className="block text-[var(--mute)] hover:text-[var(--ink)] py-1 transition-colors"
              >
                Cari proyek
              </a>
              <a
                href="/freelancer"
                onClick={(e) => {
                  e.preventDefault();
                  handleOpenProJob('top-talents');
                }}
                className="block text-[var(--mute)] hover:text-[var(--ink)] py-1 transition-colors"
              >
                Direktori talenta
              </a>
              <a
                href="/freelancer"
                onClick={(e) => {
                  e.preventDefault();
                  handleOpenProJob('pricing');
                }}
                className="block text-[var(--mute)] hover:text-[var(--ink)] py-1 transition-colors"
              >
                Paket freelancer
              </a>
            </div>

            <div>
              <h4 className="font-medium text-[13px] mb-3 text-[var(--ink)]">Legal</h4>
              <button
                type="button"
                onClick={() =>
                  setActiveLegalDoc((prev) => (prev === 'terms' ? null : 'terms'))
                }
                className="block text-[var(--mute)] hover:text-[var(--ink)] py-1 text-left transition-colors"
              >
                Syarat &amp; ketentuan
              </button>
              <button
                type="button"
                onClick={() =>
                  setActiveLegalDoc((prev) => (prev === 'privacy' ? null : 'privacy'))
                }
                className="block text-[var(--mute)] hover:text-[var(--ink)] py-1 text-left transition-colors"
              >
                Kebijakan privasi
              </button>
            </div>
          </div>

          {/* Inline Expandable Legal Info */}
          <AnimatePresence initial={false}>
            {activeLegalDoc && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.24 }}
                className="overflow-hidden mt-6"
              >
                <div className="bg-[var(--surface)] border border-[var(--line)] rounded-[20px] p-6 sm:p-8 flex flex-col md:flex-row md:items-start justify-between gap-6">
                  <div className="max-w-3xl space-y-2 text-[13.5px] text-[var(--mute)] leading-relaxed">
                    <div className="font-medium text-[var(--ink)]">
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
                    className="rounded-full px-4 py-1.5 bg-[var(--soft)] text-[var(--ink)] text-[13px] font-medium shrink-0 self-start hover:opacity-80 transition-opacity"
                  >
                    Tutup
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-12 pt-5 border-t border-[var(--line)] text-[var(--mute)] text-[12.5px] flex flex-wrap justify-between gap-2">
            <span>© {new Date().getFullYear()} PT Prolab Teknologi Nusantara</span>
            <span>Jakarta · Surabaya · Bali</span>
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
