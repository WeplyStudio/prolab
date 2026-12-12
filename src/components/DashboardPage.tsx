import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Award,
  Ban,
  BadgeCheck,
  Briefcase,
  Check,
  CheckCircle2,
  Clock,
  Crown,
  ExternalLink,
  FileText,
  LogOut,
  MessageSquare,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  Star,
  Trash2,
  UserCheck,
  UserX,
  Wallet,
  Zap,
} from 'lucide-react';
import { useFirebaseAuth } from '../contexts/FirebaseAuthContext';
import {
  AccountRole,
  FirestoreBidRecord,
  FirestoreProjectRecord,
  FreelancerSubscriptionPlanId,
  FreelanceRoleType,
  PaymentAgreementMethod,
  ProjectCategory,
  ProjectRoleRequirement,
  PublicFreelancerProfile,
  RecruitmentMode,
  SubscriptionPlanId,
} from '../types/prolab';
import {
  AVAILABLE_FREELANCE_ROLES,
  calculateCancellationBreakdown,
  calculateMultiRoleProjectSummary,
  calculateRoleBudget,
  canRecruitUserDirectly,
  formatRupiah,
  FREELANCER_SUBSCRIPTION_PLANS,
  getContractQuotaStatus,
  getCurrentMonthKey,
  getFreelancerBadges,
  getFreelancerPlanSpec,
  getMonthlyQuotaStatus,
  getProjectBoostStatus,
  getSubscriptionPlanSpec,
  getTeamCapacityStatus,
  getWithdrawalOperatingStatus,
  isEligibleFreelancerDirectoryProfile,
  isProlabTeamAccount,
  MAX_BID_HOURLY_RATE_MAX_IDR,
  MAX_BID_HOURLY_RATE_MIN_EXCLUSIVE_IDR,
  MIN_DEPOSIT_IDR,
  MIN_ESCROW_DEPOSIT_PERCENT,
  MIN_HOURLY_RATE_IDR,
  MIN_WITHDRAWAL_IDR,
  SUBSCRIPTION_PLANS,
  validateCustomRoleTitle,
  validateEscrowDepositWallet,
  validateFreelancerProfileCompleteness,
} from '../utils/marketplaceLogic';
import { ProjectChatPanel } from './ProjectChatPanel';
import { AdminReviewPanel } from './AdminReviewPanel';
import { FreelancerBidTab } from './FreelancerBidTab';
import { TeamWorkspacePanel } from './TeamWorkspacePanel';
import { ContractGeneratorPanel } from './ContractGeneratorPanel';
import { CreatorProfileTab } from './CreatorProfileTab';
import { ProlabTeamBadge } from './ProlabTeamBadge';

export type DashboardTabId =
  | 'create'
  | 'my_projects'
  | 'recruit'
  | 'team'
  | 'contracts'
  | 'creator_profile'
  | 'browse_projects'
  | 'chat'
  | 'freelance'
  | 'wallet'
  | 'subscription'
  | 'admin';

interface DashboardPageProps {
  initialTab?: DashboardTabId;
  initialSubscriptionFocus?: 'freelancer' | 'client';
  onBackToLanding: () => void;
  onOpenProjectCode: (code: string) => void;
  onOpenFreelancerProfile: (id: string, nameOrSlug: string) => void;
}

const PROJECT_CATEGORIES: Exclude<ProjectCategory, 'All'>[] = [
  'Web Dev',
  'Mobile Apps',
  'UI/UX',
  'Automation/API',
  'AI Integration',
];

function createEmptyRole(index: number): ProjectRoleRequirement {
  return {
    id: `role_${Date.now()}_${index}`,
    roleType: 'Fullstack Developer',
    customRoleTitle: '',
    hourlyRate: 50_000,
    estimatedHours: 40,
    headcount: 1,
  };
}

function formatDateTimeId(ms: number): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(ms));
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  initialTab = 'create',
  initialSubscriptionFocus = 'freelancer',
  onBackToLanding,
  onOpenProjectCode,
  onOpenFreelancerProfile,
}) => {
  const {
    authReady,
    firebaseUser,
    userPrivate,
    myPublicProfile,
    publicProfiles,
    firestoreProjects,
    assignedProjects,
    myRecruitmentsSent,
    myRecruitmentsReceived,
    myProjectChats,
    myOwnedTeam,
    memberTeams,
    myProjectContracts,
    myCancellationRequests,
    adminPendingCancellations,
    myWalletTransactions,
    adminPendingWithdrawals,
    myModerationLogs,
    blacklistRecord,
    isBlacklisted,
    isAdmin,
    authLoading,
    authError,
    projectsCreatedThisMonth,
    signInWithGoogle,
    logout,
    updateMyFreelanceProfile,
    createDashboardProject,
    sendDirectRecruitmentOffer,
    respondToRecruitmentOffer,
    cancelRecruitmentOffer,
    markProjectCompleted,
    markRecruitmentCompleted,
    submitFreelancerReview,
    fetchBidsForProject,
    updateBidDecision,
    ensureProjectChatThread,
    submitProjectCancellationRequest,
    activateSubscriptionPlan,
    activateFreelancerPlan,
    createAutoDeposit,
    requestManualWithdrawal,
    adminProcessWithdrawal,
    boostProject,
  } = useFirebaseAuth();

  const effectiveAccountRole: AccountRole =
    userPrivate?.accountRole === 'freelancer' ? 'freelancer' : 'creator';
  const isFreelancerAccount = effectiveAccountRole === 'freelancer';

  const [activeTab, setActiveTab] = useState<DashboardTabId>(initialTab);
  const [subMode, setSubMode] = useState<'freelancer' | 'client'>(initialSubscriptionFocus);
  const [focusedChatId, setFocusedChatId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [showModerationHistory, setShowModerationHistory] = useState(false);

  // Sync props when user navigates via external shortcuts
  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setSubMode(initialSubscriptionFocus);
  }, [initialSubscriptionFocus]);

  // Enforce role-valid activeTab & subscription mode once userPrivate loads
  useEffect(() => {
    if (!userPrivate?.accountRole) return;
    if (userPrivate.accountRole === 'freelancer') {
      setSubMode('freelancer');
      if (
        activeTab === 'create' ||
        activeTab === 'my_projects' ||
        activeTab === 'recruit' ||
        activeTab === 'contracts'
      ) {
        setActiveTab('browse_projects');
      } else if (activeTab === 'creator_profile') {
        setActiveTab('freelance');
      }
    } else {
      setSubMode('client');
      if (activeTab === 'browse_projects') {
        setActiveTab('create');
      } else if (activeTab === 'freelance') {
        setActiveTab('creator_profile');
      }
    }
  }, [userPrivate?.accountRole, activeTab]);

  // -------------------------------------------------------------------------
  // Tab 1: Create Project State
  // -------------------------------------------------------------------------
  const [projTitle, setProjTitle] = useState('');
  const [projDescription, setProjDescription] = useState('');
  const [projCategory, setProjCategory] =
    useState<Exclude<ProjectCategory, 'All'>>('Web Dev');
  const [projDeadlineDays, setProjDeadlineDays] = useState(14);
  const [projMaxBidHourlyRate, setProjMaxBidHourlyRate] = useState(150_000);
  const [projSinglePersonOnly, setProjSinglePersonOnly] = useState(false);
  const [projRoles, setProjRoles] = useState<ProjectRoleRequirement[]>([createEmptyRole(1)]);
  const [projRecruitmentMode, setProjRecruitmentMode] =
    useState<RecruitmentMode>('open_bidding');
  const [projPaymentMethod, setProjPaymentMethod] =
    useState<PaymentAgreementMethod>('auto_escrow');
  const [projEscrowDepositPercent, setProjEscrowDepositPercent] = useState<number>(
    MIN_ESCROW_DEPOSIT_PERCENT
  );
  const [projMutualNote, setProjMutualNote] = useState('');
  const [projSubmitting, setProjSubmitting] = useState(false);
  const [quickDepositingShortfall, setQuickDepositingShortfall] = useState(false);

  // -------------------------------------------------------------------------
  // Tab 2: My Projects, Bids, Cancellation & Rating State
  // -------------------------------------------------------------------------
  const [expandedBidsProjectId, setExpandedBidsProjectId] = useState<string | null>(null);
  const [bidsByProject, setBidsByProject] = useState<Record<string, FirestoreBidRecord[]>>({});
  const [loadingBidsForId, setLoadingBidsForId] = useState<string | null>(null);
  const [busyBidId, setBusyBidId] = useState<string | null>(null);
  const [busyProjectId, setBusyProjectId] = useState<string | null>(null);
  const [boostingProjectId, setBoostingProjectId] = useState<string | null>(null);
  const [contractPreselectProjectId, setContractPreselectProjectId] = useState<string | null>(null);
  const [cancelTargetProjectId, setCancelTargetProjectId] = useState<string | null>(null);
  const [cancelReasonText, setCancelReasonText] = useState('');
  const [submittingCancellation, setSubmittingCancellation] = useState(false);
  const [ratingTargetKey, setRatingTargetKey] = useState<string | null>(null);
  const [ratingStars, setRatingStars] = useState<number>(5);
  const [ratingComment, setRatingComment] = useState<string>('');
  const [submittingRating, setSubmittingRating] = useState(false);

  // -------------------------------------------------------------------------
  // Tab 3: Direct Recruitment State
  // -------------------------------------------------------------------------
  const [talentSearch, setTalentSearch] = useState('');
  const [onlyFreelanceActive, setOnlyFreelanceActive] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState<PublicFreelancerProfile | null>(null);
  const [offerProjectId, setOfferProjectId] = useState('');
  const [offerRoleName, setOfferRoleName] = useState('Fullstack Developer');
  const [offerHourlyRate, setOfferHourlyRate] = useState(75_000);
  const [offerHours, setOfferHours] = useState(40);
  const [offerPaymentMethod, setOfferPaymentMethod] =
    useState<PaymentAgreementMethod>('auto_escrow');
  const [offerMessage, setOfferMessage] = useState('');
  const [sendingOffer, setSendingOffer] = useState(false);

  // -------------------------------------------------------------------------
  // Tab 4: Freelance Profile & Incoming Offers State
  // -------------------------------------------------------------------------
  const [flDisplayName, setFlDisplayName] = useState('');
  const [flEnabled, setFlEnabled] = useState(false);
  const [flRole, setFlRole] = useState<string>('Fullstack Developer');
  const [flCustomRole, setFlCustomRole] = useState('');
  const [flHourlyRate, setFlHourlyRate] = useState(60_000);
  const [flExperienceYears, setFlExperienceYears] = useState(2);
  const [flLocation, setFlLocation] = useState('Jakarta, Indonesia');
  const [flBio, setFlBio] = useState('');
  const [flSkillsText, setFlSkillsText] = useState('TypeScript, React, Node.js');
  const [savingFreelance, setSavingFreelance] = useState(false);
  const [incomingAgreeMap, setIncomingAgreeMap] = useState<Record<string, boolean>>({});
  const [busyOfferId, setBusyOfferId] = useState<string | null>(null);

  // -------------------------------------------------------------------------
  // Tab 5: Wallet & Admin Withdrawal State
  // -------------------------------------------------------------------------
  const [depositAmount, setDepositAmount] = useState(500_000);
  const [depositChannel, setDepositChannel] = useState('Virtual Account BCA Otomatis');
  const [depositing, setDepositing] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState(100_000);
  const [withdrawBank, setWithdrawBank] = useState('BCA');
  const [withdrawAccNum, setWithdrawAccNum] = useState('');
  const [withdrawAccHolder, setWithdrawAccHolder] = useState('');
  const [withdrawing, setWithdrawing] = useState(false);
  const [adminNotes, setAdminNotes] = useState<Record<string, string>>({});
  const [busyAdminTxId, setBusyAdminTxId] = useState<string | null>(null);

  // -------------------------------------------------------------------------
  // Tab 6: Subscriptions State
  // -------------------------------------------------------------------------
  const [busyPlanId, setBusyPlanId] = useState<string | null>(null);

  // Sync Freelance profile form with live Firestore profile
  useEffect(() => {
    if (myPublicProfile) {
      setFlDisplayName(myPublicProfile.displayName || userPrivate?.displayName || '');
      setFlEnabled(Boolean(myPublicProfile.freelanceEnabled));
      setFlRole(myPublicProfile.freelanceRole || 'Fullstack Developer');
      setFlCustomRole(myPublicProfile.customRoleTitle || '');
      setFlHourlyRate(myPublicProfile.hourlyRate || 50_000);
      setFlExperienceYears(myPublicProfile.experienceYears || 2);
      setFlLocation(myPublicProfile.location || 'Jakarta, Indonesia');
      setFlBio(myPublicProfile.bio || '');
      setFlSkillsText((myPublicProfile.skills || []).join(', '));
    }
  }, [myPublicProfile, userPrivate?.displayName]);

  const myOwnedProjects = useMemo(() => {
    if (!firebaseUser) return [];
    return firestoreProjects.filter((p) => p.ownerId === firebaseUser.uid);
  }, [firestoreProjects, firebaseUser]);

  const openOwnedProjects = useMemo(
    () => myOwnedProjects.filter((p) => p.status === 'open' || p.status === 'in_progress'),
    [myOwnedProjects]
  );

  useEffect(() => {
    if (!offerProjectId && openOwnedProjects.length > 0) {
      setOfferProjectId(openOwnedProjects[0].id);
    }
  }, [offerProjectId, openOwnedProjects]);

  const activeCreatorPlan = getSubscriptionPlanSpec(userPrivate?.subscriptionPlan || 'free');
  const activeFreelancerPlanSpec = getFreelancerPlanSpec(
    userPrivate?.freelancerPlan || 'free'
  );
  const quotaStatus = getMonthlyQuotaStatus(
    userPrivate?.subscriptionPlan || 'free',
    projectsCreatedThisMonth
  );
  const boostStatus = getProjectBoostStatus(
    userPrivate?.subscriptionPlan || 'free',
    userPrivate?.boostCreditsUsed || 0
  );
  const contractQuotaStatus = getContractQuotaStatus(
    userPrivate?.subscriptionPlan || 'free',
    userPrivate?.contractsGeneratedCount || 0
  );
  const myBadges = getFreelancerBadges({
    freelancerPlan: userPrivate?.freelancerPlan || myPublicProfile?.freelancerPlan || 'free',
    isVerifiedPremium: myPublicProfile?.isVerifiedPremium,
    totalProjectEarnings: myPublicProfile?.totalProjectEarnings || 0,
  });

  const projectSummary = useMemo(
    () =>
      calculateMultiRoleProjectSummary(
        projSinglePersonOnly ? projRoles.slice(0, 1) : projRoles,
        userPrivate?.subscriptionPlan || 'free',
        projRecruitmentMode,
        projPaymentMethod
      ),
    [
      projRoles,
      projSinglePersonOnly,
      userPrivate?.subscriptionPlan,
      projRecruitmentMode,
      projPaymentMethod,
    ]
  );

  const escrowDepositCheck = useMemo(
    () =>
      validateEscrowDepositWallet(
        userPrivate?.walletBalance || 0,
        projectSummary.totalEstimatedBudget,
        projPaymentMethod,
        projEscrowDepositPercent
      ),
    [
      userPrivate?.walletBalance,
      projectSummary.totalEstimatedBudget,
      projPaymentMethod,
      projEscrowDepositPercent,
    ]
  );

  const freelancerProfileCompleteness = useMemo(
    () => validateFreelancerProfileCompleteness(myPublicProfile),
    [myPublicProfile]
  );

  const withdrawalStatus = useMemo(() => getWithdrawalOperatingStatus(), []);

  const filteredCandidates = useMemo(() => {
    const q = talentSearch.trim().toLowerCase();
    return publicProfiles.filter((p) => {
      if (firebaseUser && p.uid === firebaseUser.uid) return false;
      if (!isEligibleFreelancerDirectoryProfile(p)) return false;
      if (onlyFreelanceActive && !p.freelanceEnabled) return false;
      if (!q) return true;
      const hay = [
        p.displayName,
        p.freelanceRole,
        p.customRoleTitle,
        p.location,
        ...(p.skills || []),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [publicProfiles, firebaseUser, onlyFreelanceActive, talentSearch]);

  // -------------------------------------------------------------------------
  // Handlers
  // -------------------------------------------------------------------------
  const showSuccess = (text: string) => setFeedback({ type: 'success', text });
  const showError = (err: unknown, fallback: string) => {
    const msg = err instanceof Error ? err.message : fallback;
    setFeedback({ type: 'error', text: msg });
  };

  const handleAddRole = () => {
    if (projSinglePersonOnly || projRoles.length >= 8) return;
    setProjRoles((prev) => [...prev, createEmptyRole(prev.length + 1)]);
  };

  const handleUpdateRole = (id: string, patch: Partial<ProjectRoleRequirement>) => {
    setProjRoles((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ...patch } : r))
    );
  };

  const handleRemoveRole = (id: string) => {
    setProjRoles((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));
  };

  const handleCreateProjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setProjSubmitting(true);
    try {
      const activeRoles = projSinglePersonOnly
        ? [{ ...projRoles[0], headcount: 1 }]
        : projRoles;
      const created = await createDashboardProject({
        title: projTitle,
        description: projDescription,
        category: projCategory,
        recruitmentMode: projRecruitmentMode,
        singlePersonOnly: projSinglePersonOnly,
        roles: activeRoles,
        maxBidHourlyRate: projMaxBidHourlyRate,
        paymentMethod: projPaymentMethod,
        escrowDepositPercent:
          projPaymentMethod === 'auto_escrow' ? projEscrowDepositPercent : 0,
        mutualAgreementNote: projMutualNote,
        deadlineDays: projDeadlineDays,
      });
      setProjTitle('');
      setProjDescription('');
      setProjMutualNote('');
      setProjRoles([createEmptyRole(1)]);
      showSuccess(
        created.paymentMethod === 'auto_escrow'
          ? `Proyek "${created.title}" (${created.code}) diterbitkan. Deposit Escrow ${created.escrowDepositPercent}% (${formatRupiah(
              created.escrowDepositAmount || 0
            )}) telah dikunci.`
          : `Proyek "${created.title}" (${created.code}) berhasil dibuat dengan batas maks. bid ${formatRupiah(
              created.maxBidHourlyRate
            )}/jam.`
      );
      setActiveTab('my_projects');
    } catch (err) {
      showError(err, 'Gagal membuat proyek.');
    } finally {
      setProjSubmitting(false);
    }
  };

  const handleQuickDepositShortfall = async () => {
    if (escrowDepositCheck.shortfall <= 0) return;
    setQuickDepositingShortfall(true);
    setFeedback(null);
    try {
      const topUp = Math.max(MIN_DEPOSIT_IDR, escrowDepositCheck.shortfall);
      await createAutoDeposit(topUp, 'Virtual Account Otomatis (Deposit Escrow Proyek)');
      showSuccess(
        `Deposit otomatis ${formatRupiah(topUp)} berhasil ditambahkan ke Dompet Prolab. Anda dapat langsung menayangkan proyek.`
      );
    } catch (err) {
      showError(err, 'Gagal memproses deposit otomatis.');
    } finally {
      setQuickDepositingShortfall(false);
    }
  };

  const handleSubmitProjectCancellation = async (prj: FirestoreProjectRecord) => {
    setSubmittingCancellation(true);
    setFeedback(null);
    try {
      await submitProjectCancellationRequest(prj, cancelReasonText);
      setCancelTargetProjectId(null);
      setCancelReasonText('');
      showSuccess(
        `Permintaan pembatalan proyek ${prj.code} telah dikirim ke Dashboard Admin untuk ditelusuri.`
      );
    } catch (err) {
      showError(err, 'Gagal mengirim permintaan pembatalan proyek.');
    } finally {
      setSubmittingCancellation(false);
    }
  };

  const handleOpenChatForPartner = async (params: {
    projectId: string;
    projectTitle: string;
    ownerId: string;
    ownerName: string;
    freelancerId: string;
    freelancerName: string;
    sourceType: 'bid_project' | 'direct_recruitment';
    recruitmentId?: string;
  }) => {
    setFeedback(null);
    try {
      const chatId = await ensureProjectChatThread(params);
      setFocusedChatId(chatId);
      setActiveTab('chat');
    } catch (err) {
      showError(err, 'Gagal membuka ruang chat proyek.');
    }
  };

  const handleToggleProjectBids = async (projectId: string) => {
    if (expandedBidsProjectId === projectId) {
      setExpandedBidsProjectId(null);
      return;
    }
    setExpandedBidsProjectId(projectId);
    setLoadingBidsForId(projectId);
    try {
      const list = await fetchBidsForProject(projectId);
      setBidsByProject((prev) => ({ ...prev, [projectId]: list }));
    } catch (err) {
      showError(err, 'Gagal memuat daftar bid proyek.');
    } finally {
      setLoadingBidsForId(null);
    }
  };

  const handleBidDecision = async (
    projectId: string,
    bid: FirestoreBidRecord,
    status: 'accepted' | 'rejected'
  ) => {
    setBusyBidId(bid.id);
    setFeedback(null);
    try {
      await updateBidDecision(projectId, bid, status);
      const updated = await fetchBidsForProject(projectId);
      setBidsByProject((prev) => ({ ...prev, [projectId]: updated }));
      showSuccess(
        status === 'accepted'
          ? `Bid dari ${bid.bidderName} diterima. Proyek kini berstatus Berjalan (In Progress).`
          : `Bid dari ${bid.bidderName} telah ditolak.`
      );
    } catch (err) {
      showError(err, 'Gagal memperbarui status bid.');
    } finally {
      setBusyBidId(null);
    }
  };

  const handleCompleteProject = async (projectId: string) => {
    setBusyProjectId(projectId);
    setFeedback(null);
    try {
      await markProjectCompleted(projectId);
      showSuccess(
        'Proyek ditandai Selesai. Anda kini dapat memberikan rating & ulasan untuk freelancer.'
      );
    } catch (err) {
      showError(err, 'Gagal menandai proyek selesai.');
    } finally {
      setBusyProjectId(null);
    }
  };

  const handleBoostProject = async (projectId: string) => {
    setBoostingProjectId(projectId);
    setFeedback(null);
    try {
      await boostProject(projectId);
      showSuccess(
        'Project Boost aktif! Proyek Anda kini tampil di posisi teratas pencarian freelancer.'
      );
    } catch (err) {
      showError(err, 'Gagal mengaktifkan Project Boost.');
    } finally {
      setBoostingProjectId(null);
    }
  };

  const handleCompleteRecruitment = async (recruitmentId: string) => {
    setBusyOfferId(recruitmentId);
    setFeedback(null);
    try {
      await markRecruitmentCompleted(recruitmentId);
      showSuccess(
        'Kontrak rekrutmen langsung ditandai Selesai. Silakan berikan rating untuk freelancer.'
      );
    } catch (err) {
      showError(err, 'Gagal menandai rekrutmen selesai.');
    } finally {
      setBusyOfferId(null);
    }
  };

  const handleSubmitRating = async (params: {
    freelancerId: string;
    projectId: string;
    projectTitle: string;
    projectValue: number;
    roleName: string;
    sourceType: 'bid_project' | 'direct_recruitment';
    recruitmentId?: string;
  }) => {
    setSubmittingRating(true);
    setFeedback(null);
    try {
      await submitFreelancerReview({
        ...params,
        rating: ratingStars,
        comment: ratingComment,
      });
      setRatingTargetKey(null);
      setRatingStars(5);
      setRatingComment('');
      showSuccess(
        'Rating & ulasan berhasil dipublikasikan ke profil freelancer.'
      );
    } catch (err) {
      showError(err, 'Gagal mengirim rating freelancer.');
    } finally {
      setSubmittingRating(false);
    }
  };

  const handleSelectCandidateForOffer = (cand: PublicFreelancerProfile) => {
    const eligibility = canRecruitUserDirectly(
      cand,
      firebaseUser?.uid || null,
      effectiveAccountRole
    );
    if (!eligibility.allowed) {
      setFeedback({
        type: 'error',
        text: eligibility.reason || 'Kandidat ini tidak dapat direkrut langsung.',
      });
      return;
    }
    setSelectedCandidate(cand);
    setOfferRoleName(
      cand.freelanceRole === 'Lainnya' && cand.customRoleTitle
        ? cand.customRoleTitle
        : cand.freelanceRole
    );
    setOfferHourlyRate(Math.max(MIN_HOURLY_RATE_IDR, Math.min(MAX_BID_HOURLY_RATE_MAX_IDR, cand.hourlyRate || 60_000)));
    setOfferHours(40);
    setOfferMessage('');
  };

  const handleSendDirectOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCandidate) return;
    const chosenProject = openOwnedProjects.find((p) => p.id === offerProjectId);
    if (!chosenProject) {
      setFeedback({
        type: 'error',
        text: 'Buat minimal 1 proyek aktif terlebih dahulu di tab Buat Proyek sebelum merekrut langsung.',
      });
      return;
    }
    setSendingOffer(true);
    setFeedback(null);
    try {
      await sendDirectRecruitmentOffer({
        project: chosenProject,
        freelancer: selectedCandidate,
        roleName: offerRoleName,
        hourlyRate: offerHourlyRate,
        estimatedHours: offerHours,
        paymentMethod: offerPaymentMethod,
        message: offerMessage,
      });
      const appliedFee =
        offerPaymentMethod === 'manual_external'
          ? 0
          : activeCreatorPlan.directRecruitFeePercent;
      showSuccess(
        `Undangan Rekrut Langsung terkirim ke ${selectedCandidate.displayName} (fee ${appliedFee}%).`
      );
      setSelectedCandidate(null);
    } catch (err) {
      showError(err, 'Gagal mengirim undangan rekrut langsung.');
    } finally {
      setSendingOffer(false);
    }
  };

  const handleSaveFreelanceProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingFreelance(true);
    setFeedback(null);
    try {
      const roleCheck = validateCustomRoleTitle(flRole, firebaseUser?.email);
      if (!roleCheck.valid) {
        throw new Error(roleCheck.error || 'Role tidak diizinkan.');
      }
      const customCheck = validateCustomRoleTitle(flCustomRole, firebaseUser?.email);
      if (!customCheck.valid) {
        throw new Error(customCheck.error || 'Role kustom tidak diizinkan.');
      }

      const parsedSkills = flSkillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      await updateMyFreelanceProfile({
        displayName: flDisplayName,
        freelanceEnabled: flEnabled,
        freelanceRole: flRole,
        customRoleTitle: flCustomRole,
        hourlyRate: flHourlyRate,
        experienceYears: flExperienceYears,
        location: flLocation,
        bio: flBio,
        skills: parsedSkills,
      });
      showSuccess(
        flEnabled
          ? 'Profil Freelance disimpan & AKTIF. Klien ProlabMake kini dapat merekrut Anda langsung.'
          : 'Profil diperbarui. Fitur Freelance saat ini NONAKTIF.'
      );
    } catch (err) {
      showError(err, 'Gagal menyimpan profil freelance.');
    } finally {
      setSavingFreelance(false);
    }
  };

  const handleRespondOffer = async (
    offerId: string,
    decision: 'accepted' | 'declined'
  ) => {
    setBusyOfferId(offerId);
    setFeedback(null);
    try {
      const agreed = Boolean(incomingAgreeMap[offerId]);
      if (decision === 'accepted' && !agreed) {
        throw new Error(
          'Centang persetujuan skema pembayaran bersama sebelum menerima tawaran.'
        );
      }
      await respondToRecruitmentOffer(offerId, decision, agreed);
      showSuccess(
        decision === 'accepted'
          ? 'Tawaran rekrutmen langsung diterima.'
          : 'Tawaran rekrutmen langsung ditolak.'
      );
    } catch (err) {
      showError(err, 'Gagal memproses tawaran.');
    } finally {
      setBusyOfferId(null);
    }
  };

  const handleAutoDepositSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setDepositing(true);
    setFeedback(null);
    try {
      await createAutoDeposit(depositAmount, depositChannel);
      showSuccess(`Deposit otomatis ${formatRupiah(depositAmount)} langsung masuk ke Dompet Prolab.`);
    } catch (err) {
      showError(err, 'Gagal memproses deposit otomatis.');
    } finally {
      setDepositing(false);
    }
  };

  const handleManualWithdrawalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setWithdrawing(true);
    setFeedback(null);
    try {
      await requestManualWithdrawal({
        amount: withdrawAmount,
        bankName: withdrawBank,
        accountNumber: withdrawAccNum,
        accountHolder: withdrawAccHolder,
      });
      setWithdrawAccNum('');
      showSuccess(
        `Pengajuan penarikan ${formatRupiah(
          withdrawAmount
        )} diterima dan masuk antrean verifikasi Admin (06:00 - 23:00 WIB setiap hari).`
      );
    } catch (err) {
      showError(err, 'Gagal mengajukan penarikan dana.');
    } finally {
      setWithdrawing(false);
    }
  };

  const handleActivateCreatorPlan = async (planId: SubscriptionPlanId) => {
    setBusyPlanId(`creator_${planId}`);
    setFeedback(null);
    try {
      await activateSubscriptionPlan(planId);
      const spec = getSubscriptionPlanSpec(planId);
      showSuccess(
        planId === 'free'
          ? 'Langganan Pembuat Proyek beralih ke paket Starter (Gratis, maks. 2 proyek/bulan).'
          : `Paket ProlabMake ${spec.name} (${spec.priceLabel}/bln) aktif! Kuota ${spec.quotaLabel} dengan fee Escrow ${spec.escrowFeeSummary}.`
      );
    } catch (err) {
      showError(err, 'Gagal mengaktifkan paket ProlabMake.');
    } finally {
      setBusyPlanId(null);
    }
  };

  const handleActivateFreelancerPlan = async (planId: FreelancerSubscriptionPlanId) => {
    setBusyPlanId(`freelancer_${planId}`);
    setFeedback(null);
    try {
      await activateFreelancerPlan(planId);
      const spec = getFreelancerPlanSpec(planId);
      showSuccess(
        !spec
          ? 'Langganan Freelancer beralih ke paket Gratis.'
          : `Paket ${spec.name} aktif! ${spec.winRateLabel} dan Badge Terverifikasi Khusus kini tampil di profil Anda.`
      );
    } catch (err) {
      showError(err, 'Gagal mengaktifkan paket Freelancer.');
    } finally {
      setBusyPlanId(null);
    }
  };

  // =========================================================================
  // 1. Loading Auth Shell
  // =========================================================================
  if (!authReady) {
    return (
      <section className="w-full py-12 sm:py-16">
        <div className="max-w-[1040px] mx-auto px-6">
          <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] px-8 py-24 text-center text-sm text-[var(--mute)]">
            Memuat sesi akun Prolab...
          </div>
        </div>
      </section>
    );
  }

  // =========================================================================
  // 2. Unauthenticated Google Login / Register Gate
  // =========================================================================
  if (!firebaseUser) {
    return (
      <section className="w-full py-10 sm:py-14">
        <div className="max-w-[1040px] mx-auto px-6">
          <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] overflow-hidden">
            <div className="px-6 sm:px-10 py-5 border-b border-[var(--line)] flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={onBackToLanding}
                className="min-h-[40px] px-4 rounded-full border border-[var(--line)] bg-[var(--bg)] hover:border-[var(--ink)] inline-flex items-center gap-2 text-xs font-medium text-[var(--ink)] transition-colors"
              >
                <ArrowLeft aria-hidden="true" className="w-3.5 h-3.5" />
                <span>Kembali ke Beranda</span>
              </button>
              <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--mute)]">
                PROLAB DASHBOARD
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-7 p-8 sm:p-12 lg:border-r border-b lg:border-b-0 border-[var(--line)] flex flex-col justify-between gap-8">
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#ff6a3d] mb-3">
                    AKSES SATU AKUN GOOGLE
                  </div>
                  <h1 className="text-3xl sm:text-5xl font-normal tracking-[-0.03em] leading-[1.06] text-[var(--ink)] mb-5">
                    Masuk atau Daftar Dashboard Prolab dengan Akun Google.
                  </h1>
                  <p className="text-sm sm:text-base text-[var(--mute)] leading-relaxed max-w-xl">
                    Kelola proyek multi-role dengan batas maksimal bid per jam, rekrut freelancer terverifikasi secara langsung, atur Mode Freelance, kelola deposit otomatis &amp; penarikan manual admin, serta pilih paket langganan sesuai peran Anda.
                  </p>
                </div>

                <div className="space-y-4">
                  {authError && (
                    <div className="p-4 rounded-[16px] border border-[#ff6a3d]/40 bg-[#ff6a3d]/10 text-xs text-[var(--ink)]">
                      {authError}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => void signInWithGoogle()}
                    disabled={authLoading}
                    className="min-h-[52px] w-full sm:w-auto px-5 sm:px-7 py-3.5 rounded-full bg-[var(--btn)] text-[var(--btnink)] hover:opacity-90 text-sm font-medium inline-flex items-center justify-center gap-2.5 transition-opacity disabled:opacity-50"
                  >
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="w-4 h-4 shrink-0">
                      <path
                        fill="currentColor"
                        d="M21.35 11.1h-9.18v2.92h5.27c-.23 1.24-.92 2.29-1.97 3v2.49h3.19c1.86-1.71 2.94-4.24 2.94-7.24 0-.4-.04-.79-.25-1.17zM12.17 22c2.66 0 4.9-.88 6.53-2.49l-3.19-2.49c-.88.59-2.01.94-3.34.94-2.57 0-4.74-1.73-5.52-4.06H3.36v2.56C4.98 19.68 8.31 22 12.17 22zM6.65 13.9A5.86 5.86 0 0 1 6.33 12c0-.66.11-1.3.32-1.9V7.54H3.36A9.98 9.98 0 0 0 2.17 12c0 1.61.39 3.14 1.19 4.46l3.29-2.56zM12.17 6.04c1.45 0 2.75.5 3.77 1.48l2.83-2.83C17.06 3.09 14.83 2 12.17 2 8.31 2 4.98 4.32 3.36 7.54l3.29 2.56c.78-2.33 2.95-4.06 5.52-4.06z"
                      />
                    </svg>
                    <span className="whitespace-nowrap">
                      {authLoading
                        ? 'Menghubungkan ke Google...'
                        : 'Lanjutkan dengan Google'}
                    </span>
                    <ArrowUpRight aria-hidden="true" className="w-4 h-4 shrink-0" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 divide-y divide-[var(--line)] bg-[var(--bg)]/70">
                {[
                  {
                    title: 'Kuota & Fee Transparan',
                    desc: 'Starter Gratis (2 proyek/bln, Escrow 5%/3,5%). Paket Pro 99K (2,5%), Scale 299K (1,5%), Unlimited 599K (0,75%). Pembayaran Manual 0% di semua paket.',
                  },
                  {
                    title: 'Batas Gaji Bid & Moderasi Ketat',
                    desc: 'Batas maks. bid per jam wajib di atas Rp 30.000 s/d Rp 500.000/jam. Konten perjudian & pornografi diblokir otomatis dengan pengurangan kuota hingga blacklist permanen.',
                  },
                  {
                    title: 'Profil Publik & Badge Khusus',
                    desc: 'Paket Freelancer (79K / 199K / 399K) membuka Badge Terverifikasi Premium. Total proyek >100 Jt meraih Badge PRO dan >1 M meraih Badge VIP.',
                  },
                  {
                    title: 'Deposit Otomatis & Tarik Dana Manual',
                    desc: 'Deposit masuk otomatis 24/7. Penarikan dana diproses manual oleh Admin setiap hari pukul 06:00 - 23:00 WIB.',
                  },
                ].map((item, idx) => (
                  <div key={idx} className="p-6 sm:p-7">
                    <div className="font-mono text-[11px] text-[#ff6a3d] mb-1.5">
                      0{idx + 1}
                    </div>
                    <div className="text-sm font-medium text-[var(--ink)] mb-1">
                      {item.title}
                    </div>
                    <p className="text-xs text-[var(--mute)] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // =========================================================================
  // 3. Permanent Blacklist Lockout View (Blocks ALL Roles)
  // =========================================================================
  if (isBlacklisted) {
    const scheduledMs =
      blacklistRecord?.scheduledDeletionAtMs ||
      userPrivate?.scheduledDeletionAtMs ||
      Date.now() + 3 * 24 * 60 * 60 * 1000;

    return (
      <section className="w-full py-10 sm:py-14">
        <div className="max-w-[1040px] mx-auto px-6">
          <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] overflow-hidden">
            <div className="p-8 sm:p-12 prolab-panel-dark border-b border-white/15">
              <div className="relative z-10 flex items-center gap-3 font-mono text-xs text-[#ffb099] mb-4">
                <Ban aria-hidden="true" className="w-4 h-4" />
                <span>AKUN DIBLACKLIST PERMANEN · SEMUA ROLE DINONAKTIFKAN</span>
              </div>
              <h1 className="relative z-10 text-3xl sm:text-4xl font-normal tracking-[-0.03em] mb-4 text-white">
                Pemberitahuan Penghapusan Akun (3 Hari) &amp; Blacklist Email.
              </h1>
              <p className="relative z-10 text-sm text-white/75 leading-relaxed max-w-3xl">
                Sistem moderasi otomatis Prolab mendeteksi pelanggaran berulang konten perjudian atau pornografi pada bulan berbeda. Email{' '}
                <span className="font-mono text-white">
                  {blacklistRecord?.email || userPrivate?.email || firebaseUser.email}
                </span>{' '}
                telah dikirimi notifikasi penghapusan akun yang berlaku pada{' '}
                <span className="font-mono text-white">{formatDateTimeId(scheduledMs)}</span> (3 hari setelah email dikirim) dan diblacklist permanen sehingga tidak dapat lagi menggunakan layanan Prolab dalam role apa pun (Pembuat Proyek maupun Freelancer).
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[var(--line)] border-b border-[var(--line)]">
              <div className="p-6 sm:p-7">
                <div className="font-mono text-[11px] uppercase text-[var(--mute)] mb-1">
                  BULAN PELANGGARAN
                </div>
                <div className="font-mono text-sm font-medium text-[var(--ink)]">
                  {blacklistRecord?.firstViolationMonth || 'Bulan 1'} &rarr;{' '}
                  {blacklistRecord?.secondViolationMonth || getCurrentMonthKey()}
                </div>
              </div>
              <div className="p-6 sm:p-7">
                <div className="font-mono text-[11px] uppercase text-[var(--mute)] mb-1">
                  JADWAL PENGHAPUSAN AKUN
                </div>
                <div className="font-mono text-sm font-medium text-[var(--ink)]">
                  {formatDateTimeId(scheduledMs)}
                </div>
              </div>
              <div className="p-6 sm:p-7">
                <div className="font-mono text-[11px] uppercase text-[var(--mute)] mb-1">
                  STATUS LAYANAN
                </div>
                <div className="font-mono text-sm font-medium text-[#ff6a3d]">
                  Diblokir Permanen (Semua Role)
                </div>
              </div>
            </div>

            {myModerationLogs.length > 0 && (
              <div className="p-6 sm:p-8 border-b border-[var(--line)]">
                <div className="font-mono text-xs uppercase text-[var(--mute)] mb-4">
                  LOG EMAIL PEMBERITAHUAN &amp; MODERASI
                </div>
                <div className="space-y-3">
                  {myModerationLogs.map((log) => (
                    <div
                      key={log.id}
                      className="p-5 rounded-[16px] border border-[var(--line)] bg-[var(--bg)]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <span className="font-mono text-xs font-medium text-[var(--ink)]">
                          {log.emailNoticeSubject}
                        </span>
                        <span className="font-mono text-[11px] text-[var(--mute)]">
                          Strike #{log.strikeNumber} · {log.monthKey}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--mute)] leading-relaxed">
                        {log.emailNoticeBody}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={onBackToLanding}
                className="min-h-[44px] px-5 py-2.5 rounded-full border border-[var(--line)] text-xs font-medium text-[var(--ink)] hover:border-[var(--ink)] transition-colors"
              >
                Kembali ke Beranda
              </button>
              <button
                type="button"
                onClick={() => void logout()}
                className="min-h-[44px] px-6 py-2.5 rounded-full bg-[var(--btn)] text-[var(--btnink)] text-xs font-medium inline-flex items-center gap-2 hover:opacity-90 transition-opacity"
              >
                <LogOut aria-hidden="true" className="w-4 h-4" />
                <span>Keluar dari Akun</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // =========================================================================
  // 4. Signed-in Dashboard (Role-Separated: Freelancer vs Pembuat Proyek)
  // =========================================================================
  const pendingAdminTotal =
    adminPendingCancellations.length + adminPendingWithdrawals.length;

  const tabs: { id: DashboardTabId; label: string; count?: number }[] = isFreelancerAccount
    ? [
        {
          id: 'browse_projects',
          label: 'Cari Proyek & Bid',
          count: firestoreProjects.filter(
            (p) => p.status === 'open' && p.visibility === 'public' && p.ownerId !== firebaseUser.uid
          ).length,
        },
        {
          id: 'chat',
          label: 'Chat Proyek',
          count: myProjectChats.length || undefined,
        },
        {
          id: 'freelance',
          label: 'Profil & Keahlian',
          count:
            myRecruitmentsReceived.filter((r) => r.status === 'pending').length || undefined,
        },
        ...(memberTeams.length > 0
          ? [{ id: 'team' as const, label: 'Tim Partner', count: memberTeams.length }]
          : []),
        { id: 'wallet', label: 'Dompet & Pembayaran' },
        { id: 'subscription', label: 'Langganan' },
        ...(isAdmin
          ? [{ id: 'admin' as const, label: 'Panel Admin', count: pendingAdminTotal || undefined }]
          : []),
      ]
    : [
        { id: 'create', label: 'Buat Proyek' },
        { id: 'my_projects', label: 'Proyek & Bid', count: myOwnedProjects.length },
        { id: 'recruit', label: 'Rekrut Langsung', count: myRecruitmentsSent.length },
        {
          id: 'team',
          label: 'Tim',
          count: myOwnedTeam ? 1 + myOwnedTeam.members.length : memberTeams.length || undefined,
        },
        {
          id: 'contracts',
          label: 'Auto Kontrak',
          count: myProjectContracts.length || undefined,
        },
        {
          id: 'chat',
          label: 'Chat Proyek',
          count: myProjectChats.length || undefined,
        },
        { id: 'creator_profile', label: 'Profil Klien' },
        { id: 'wallet', label: 'Dompet & Deposit' },
        { id: 'subscription', label: 'Langganan' },
        ...(isAdmin
          ? [{ id: 'admin' as const, label: 'Panel Admin', count: pendingAdminTotal || undefined }]
          : []),
      ];

  const creatorTeamStatus = getTeamCapacityStatus(
    userPrivate?.subscriptionPlan || 'free',
    myOwnedTeam?.members.length || 0
  );
  const completedOwnedCount = myOwnedProjects.filter((p) => p.status === 'completed').length;
  const isVerifiedClient = Boolean(
    userPrivate?.subscriptionPlan && userPrivate.subscriptionPlan !== 'free'
  );

  return (
    <section className="w-full py-8 sm:py-10">
      <div className="max-w-[1040px] mx-auto px-6 space-y-5">
        <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] overflow-hidden">
          {/* Top Header Bar */}
          <div className="px-6 sm:px-8 py-6 border-b border-[var(--line)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-4">
              <button
                type="button"
                onClick={onBackToLanding}
                className="min-h-[40px] px-4 rounded-full border border-[var(--line)] bg-[var(--bg)] inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink)] hover:border-[var(--ink)] transition-colors shrink-0"
              >
                <ArrowLeft aria-hidden="true" className="w-3.5 h-3.5" />
                <span>Beranda</span>
              </button>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-lg sm:text-xl font-normal tracking-[-0.025em] text-[var(--ink)] inline-flex items-center gap-1.5">
                    <span>
                      {userPrivate?.displayName || firebaseUser.displayName || 'Dashboard Prolab'}
                    </span>
                    {isProlabTeamAccount({
                      uid: firebaseUser.uid,
                      email: firebaseUser.email,
                      isProlabTeam: myPublicProfile?.isProlabTeam,
                    }) && (
                      <ProlabTeamBadge
                        ownerName={userPrivate?.displayName || firebaseUser.displayName || 'Prolab Team'}
                        size="sm"
                      />
                    )}
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full font-mono text-[10px] font-medium bg-[var(--btn)] text-[var(--btnink)]">
                    {isFreelancerAccount ? 'FREELANCER' : 'PEMBUAT PROYEK'}
                  </span>
                  {isFreelancerAccount ? (
                    myBadges.map((b) => (
                      <span
                        key={b.id}
                        title={b.description}
                        className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] font-medium border ${
                          b.id === 'vip_1b'
                            ? 'bg-[#ff6a3d]/12 text-[#ff6a3d] border-[#ff6a3d]/30'
                            : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink)]'
                        }`}
                      >
                        {b.shortLabel}
                      </span>
                    ))
                  ) : (
                    isVerifiedClient && (
                      <span className="px-2.5 py-0.5 rounded-full font-mono text-[10px] font-medium bg-[#ff6a3d]/12 text-[#ff6a3d] border border-[#ff6a3d]/30">
                        VERIFIED CLIENT
                      </span>
                    )
                  )}
                  {isAdmin && (
                    <span className="px-2.5 py-0.5 rounded-full font-mono text-[10px] border border-[var(--line)] bg-[var(--soft)] text-[var(--ink)]">
                      ADMIN
                    </span>
                  )}
                </div>
                <div className="font-mono text-[11px] text-[var(--mute)] mt-1">
                  {userPrivate?.email || firebaseUser.email}
                  {isFreelancerAccount && userPrivate?.primarySkillCategory
                    ? ` · ${userPrivate.primarySkillCategory}`
                    : !isFreelancerAccount && myPublicProfile?.companyName
                    ? ` · ${myPublicProfile.companyName}`
                    : ''}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {myPublicProfile && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenFreelancerProfile(
                      myPublicProfile.uid,
                      myPublicProfile.slug || myPublicProfile.displayName
                    )
                  }
                  className="min-h-[40px] px-4 py-2 rounded-full border border-[var(--line)] bg-[var(--bg)] hover:border-[var(--ink)] text-xs font-medium text-[var(--ink)] inline-flex items-center gap-1.5 transition-colors"
                >
                  <ExternalLink aria-hidden="true" className="w-3.5 h-3.5" />
                  <span>{isFreelancerAccount ? 'Profil Publik' : 'Profil Klien Publik'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => void logout()}
                className="min-h-[40px] px-4 py-2 rounded-full border border-[var(--line)] bg-[var(--bg)] hover:border-[var(--ink)] text-xs font-medium text-[var(--mute)] hover:text-[var(--ink)] inline-flex items-center gap-1.5 transition-colors"
              >
                <LogOut aria-hidden="true" className="w-3.5 h-3.5" />
                <span>Keluar</span>
              </button>
            </div>
          </div>

          {/* Moderation Warning Banner (Strike 1) */}
          {(userPrivate?.moderationStrikes || 0) > 0 && (
            <div className="px-6 sm:px-8 py-4 bg-[#ff6a3d]/10 text-[var(--ink)] border-b border-[#ff6a3d]/25">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <ShieldAlert aria-hidden="true" className="w-4 h-4 shrink-0 mt-0.5 text-[#ff6a3d]" />
                  <div className="text-xs leading-relaxed">
                    <span className="font-mono font-medium text-[#ff6a3d] mr-2">
                      PERINGATAN MODERASI (STRIKE #{userPrivate?.moderationStrikes}):
                    </span>
                    <span>
                      {userPrivate?.moderationWarning ||
                        'Akun Anda tercatat memiliki proyek terblokir karena pelanggaran konten perjudian/pornografi. Kuota bulan tersebut telah dikurangi 1.'}
                    </span>
                  </div>
                </div>
                {myModerationLogs.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowModerationHistory((prev) => !prev)}
                    className="min-h-[34px] px-3.5 rounded-full border border-[var(--line)] bg-[var(--surface)] font-mono text-[11px] shrink-0 self-start sm:self-center"
                  >
                    {showModerationHistory ? 'Tutup Log' : `Log (${myModerationLogs.length})`}
                  </button>
                )}
              </div>
              {showModerationHistory && myModerationLogs.length > 0 && (
                <div className="mt-4 pt-4 border-t border-[var(--line)] space-y-2.5">
                  {myModerationLogs.map((log) => (
                    <div key={log.id} className="p-3.5 rounded-[14px] bg-[var(--surface)] border border-[var(--line)] text-xs">
                      <div className="font-mono text-[11px] text-[var(--mute)] mb-1">
                        {log.monthKey} · Strike #{log.strikeNumber} · {log.emailNoticeSubject}
                      </div>
                      <p className="text-[var(--ink)]">{log.emailNoticeBody}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Role-Separated Summary Metrics Grid */}
          {isFreelancerAccount ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-[var(--line)] border-b border-[var(--line)] bg-[var(--bg)]/60">
              <div className="p-5 sm:p-6">
                <div className="font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--mute)] mb-1.5">
                  MODE FREELANCE
                </div>
                <div className={`font-mono text-lg font-medium ${myPublicProfile?.freelanceEnabled ? 'text-[#ff6a3d]' : 'text-[var(--ink)]'}`}>
                  {myPublicProfile?.freelanceEnabled ? 'AKTIF' : 'NONAKTIF'}
                </div>
                <div className="text-[11px] text-[var(--mute)] mt-1">
                  {activeFreelancerPlanSpec
                    ? `${activeFreelancerPlanSpec.name} (${activeFreelancerPlanSpec.winRatePercent}%)`
                    : 'Freelancer Gratis'}
                </div>
              </div>

              <div className="p-5 sm:p-6">
                <div className="font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--mute)] mb-1.5">
                  SALDO DOMPET PROLAB
                </div>
                <div className="font-mono text-lg font-medium text-[var(--ink)] tabular-nums">
                  {formatRupiah(userPrivate?.walletBalance || 0)}
                </div>
                <div className="text-[11px] text-[var(--mute)] mt-1">
                  Deposit Otomatis · Tarik 06:00-23:00
                </div>
              </div>

              <div className="p-5 sm:p-6">
                <div className="font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--mute)] mb-1.5">
                  PROYEK DITANGANI
                </div>
                <div className="font-mono text-lg font-medium text-[var(--ink)] tabular-nums">
                  {assignedProjects.length} Proyek
                </div>
                <div className="text-[11px] text-[var(--mute)] mt-1">
                  {myRecruitmentsReceived.filter((r) => r.status === 'pending').length} undangan masuk
                </div>
              </div>

              <div className="p-5 sm:p-6">
                <div className="font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--mute)] mb-1.5">
                  TOTAL NILAI PROYEK SELESAI
                </div>
                <div className="font-mono text-lg font-medium text-[var(--ink)] tabular-nums">
                  {formatRupiah(myPublicProfile?.totalProjectEarnings || 0)}
                </div>
                <div className="text-[11px] text-[var(--mute)] mt-1">
                  PRO &gt;100 Jt · VIP &gt;1 M
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-[var(--line)] border-b border-[var(--line)] bg-[var(--bg)]/60">
              <div className="p-5 sm:p-6">
                <div className="font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--mute)] mb-1.5">
                  KUOTA PROYEK ({getCurrentMonthKey()})
                </div>
                <div className="font-mono text-lg font-medium text-[var(--ink)] tabular-nums">
                  {quotaStatus.isUnlimited
                    ? `${quotaStatus.used} / Unlimited`
                    : `${quotaStatus.used} / ${quotaStatus.limit} Proyek`}
                </div>
                <div className="text-[11px] text-[var(--mute)] mt-1">
                  Paket: {activeCreatorPlan.name}
                </div>
              </div>

              <div className="p-5 sm:p-6">
                <div className="font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--mute)] mb-1.5">
                  SALDO DOMPET PROLAB
                </div>
                <div className="font-mono text-lg font-medium text-[var(--ink)] tabular-nums">
                  {formatRupiah(userPrivate?.walletBalance || 0)}
                </div>
                <div className="text-[11px] text-[var(--mute)] mt-1">
                  Deposit Otomatis · Tarik 06:00-23:00
                </div>
              </div>

              <div className="p-5 sm:p-6">
                <div className="font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--mute)] mb-1.5">
                  PROJECT BOOST &amp; TIM
                </div>
                <div className="font-mono text-lg font-medium text-[var(--ink)] tabular-nums">
                  {boostStatus.total > 0
                    ? `${boostStatus.remaining} / ${boostStatus.total} Boost`
                    : '0 Kredit Boost'}
                </div>
                <div className="text-[11px] text-[var(--mute)] mt-1">
                  {creatorTeamStatus.eligible
                    ? `Tim: ${creatorTeamStatus.usedAccounts}/${creatorTeamStatus.maxAccounts} akun`
                    : 'Tim: Solo (Mulai paket Pro)'}
                </div>
              </div>

              <div className="p-5 sm:p-6">
                <div className="font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--mute)] mb-1.5">
                  PROYEK AKTIF &amp; KONTRAK
                </div>
                <div className="font-mono text-lg font-medium text-[var(--ink)] tabular-nums">
                  {openOwnedProjects.length} Aktif · {completedOwnedCount} Selesai
                </div>
                <div className="text-[11px] text-[var(--mute)] mt-1">
                  {contractQuotaStatus.total > 0
                    ? `Auto Kontrak: ${contractQuotaStatus.remaining}/${contractQuotaStatus.total} tersisa`
                    : 'Auto Kontrak mulai paket Scale'}
                </div>
              </div>
            </div>
          )}

          {/* Navigation Tabs */}
          <div
            role="tablist"
            aria-label="Navigasi Dashboard Prolab"
            className="flex items-center gap-2 overflow-x-auto px-6 sm:px-8 py-4 border-b border-[var(--line)] bg-[var(--surface)]"
          >
            {tabs.map((t) => {
              const isActive = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => {
                    setActiveTab(t.id);
                    setFeedback(null);
                  }}
                  className={`min-h-[40px] px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-2 ${
                    isActive
                      ? 'bg-[var(--btn)] text-[var(--btnink)]'
                      : 'border border-[var(--line)] bg-[var(--bg)] text-[var(--mute)] hover:text-[var(--ink)] hover:border-[var(--ink)]'
                  }`}
                >
                  <span>{t.label}</span>
                  {typeof t.count === 'number' && t.count > 0 && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full font-mono text-[10px] tabular-nums ${
                        isActive
                          ? 'bg-[#ff6a3d] text-white'
                          : 'bg-[var(--soft)] text-[var(--ink)]'
                      }`}
                    >
                      {t.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Feedback Banner */}
          {feedback && (
            <div
              role="status"
              className={`mx-6 sm:mx-8 mt-6 px-5 py-4 rounded-[18px] border flex items-start justify-between gap-4 text-xs sm:text-sm ${
                feedback.type === 'error'
                  ? 'border-[#ff6a3d]/40 bg-[#ff6a3d]/10 text-[var(--ink)]'
                  : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink)]'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {feedback.type === 'error' ? (
                  <AlertTriangle aria-hidden="true" className="w-4 h-4 shrink-0 mt-0.5 text-[#ff6a3d]" />
                ) : (
                  <CheckCircle2 aria-hidden="true" className="w-4 h-4 shrink-0 mt-0.5 text-[#ff6a3d]" />
                )}
                <span className="leading-relaxed">{feedback.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setFeedback(null)}
                className="font-mono text-[11px] underline text-[var(--mute)] hover:text-[var(--ink)] shrink-0"
              >
                Tutup
              </button>
            </div>
          )}

        {/* ================================================================= */}
        {/* TAB 1: CREATE PROJECT                                             */}
        {/* ================================================================= */}
        {activeTab === 'create' && (
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <form
              onSubmit={handleCreateProjectSubmit}
              className="lg:col-span-8 p-6 sm:p-8 lg:border-r border-[var(--line)] space-y-8"
            >
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#ff6a3d] mb-2">
                  PROLAB · BUAT PROYEK BARU
                </div>
                <h2 className="text-2xl font-normal tracking-[-0.03em] text-[var(--ink)]">
                  Tentukan Role, Tarif Per Jam &amp; Batas Maksimal Bid
                </h2>
              </div>

              {!quotaStatus.allowed && (
                <div className="p-5 rounded-[20px] border border-[#ff6a3d]/35 bg-[#ff6a3d]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="text-xs leading-relaxed text-[var(--ink)]">
                    Kuota bulanan Anda sudah habis ({quotaStatus.used}/{quotaStatus.limit} proyek). Upgrade paket ProlabMake (Pro Rp 99.000, Scale Rp 299.000, atau Unlimited Rp 599.000) untuk menambah kuota dan menurunkan fee Escrow hingga 0,75%.
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSubMode('client');
                      setActiveTab('subscription');
                    }}
                    className="min-h-[40px] px-4 py-2 rounded-full bg-[var(--btn)] text-[var(--btnink)] text-xs font-medium shrink-0"
                  >
                    Upgrade ProlabMake
                  </button>
                </div>
              )}

              {/* Step 1: Project Identity */}
              <div className="space-y-4">
                <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--mute)]">
                  01 / INFORMASI PROYEK
                </div>
                <div>
                  <label className="block font-mono text-[11px] text-[var(--mute)] mb-1.5">
                    Nama Proyek *
                  </label>
                  <input
                    type="text"
                    required
                    value={projTitle}
                    onChange={(e) => setProjTitle(e.target.value)}
                    placeholder="Contoh: Aplikasi Dashboard Inventory & Kasir Multi-Cabang"
                    className="w-full min-h-[44px] px-4 py-2.5 rounded-[14px] bg-[var(--bg)] border border-[var(--line)] focus:border-[var(--ink)] text-sm text-[var(--ink)] outline-none"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[11px] text-[var(--mute)] mb-1.5">
                    Deskripsi &amp; Ruang Lingkup Proyek *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={projDescription}
                    onChange={(e) => setProjDescription(e.target.value)}
                    placeholder="Jelaskan fitur utama, stack yang diinginkan, dan deliverable proyek secara ringkas..."
                    className="w-full px-4 py-3 rounded-[14px] bg-[var(--bg)] border border-[var(--line)] focus:border-[var(--ink)] text-sm text-[var(--ink)] outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono text-[11px] text-[var(--mute)] mb-1.5">
                      Kategori Proyek
                    </label>
                    <select
                      value={projCategory}
                      onChange={(e) =>
                        setProjCategory(e.target.value as Exclude<ProjectCategory, 'All'>)
                      }
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-[14px] bg-[var(--bg)] border border-[var(--line)] focus:border-[var(--ink)] text-sm text-[var(--ink)] outline-none"
                    >
                      {PROJECT_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-mono text-[11px] text-[var(--mute)] mb-1.5">
                      Estimasi Durasi (Hari)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={365}
                      value={projDeadlineDays}
                      onChange={(e) => setProjDeadlineDays(Number(e.target.value))}
                      className="w-full min-h-[44px] px-4 py-2 rounded-[14px] bg-[var(--bg)] border border-[var(--line)] focus:border-[var(--ink)] font-mono text-sm text-[var(--ink)] outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Step 2: Max Bid Hourly Rate Cap */}
              <div className="pt-6 border-t border-[var(--line)] space-y-3">
                <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--mute)]">
                  02 / BATAS MAKSIMAL GAJI BID PER JAM
                </div>
                <p className="text-xs text-[var(--mute)]">
                  Tetapkan plafon maksimal tarif per jam yang boleh diajukan freelancer saat memasang bid. Wajib di atas{' '}
                  <span className="font-mono text-[var(--ink)]">
                    {formatRupiah(MAX_BID_HOURLY_RATE_MIN_EXCLUSIVE_IDR)}/jam
                  </span>{' '}
                  dan maksimal{' '}
                  <span className="font-mono text-[var(--ink)]">
                    {formatRupiah(MAX_BID_HOURLY_RATE_MAX_IDR)}/jam
                  </span>
                  .
                </p>

                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <input
                    type="number"
                    min={MAX_BID_HOURLY_RATE_MIN_EXCLUSIVE_IDR + 1_000}
                    max={MAX_BID_HOURLY_RATE_MAX_IDR}
                    step={5_000}
                    required
                    value={projMaxBidHourlyRate}
                    onChange={(e) => setProjMaxBidHourlyRate(Number(e.target.value))}
                    className="w-full sm:w-56 min-h-[44px] px-4 py-2 rounded-[14px] bg-[var(--bg)] border border-[var(--line)] focus:border-[var(--ink)] font-mono text-sm text-[var(--ink)] outline-none"
                  />
                  <div className="flex flex-wrap gap-2">
                    {[75_000, 150_000, 300_000, 500_000].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setProjMaxBidHourlyRate(preset)}
                        className={`min-h-[38px] px-3.5 py-1.5 rounded-full font-mono text-[11px] transition-colors ${
                          projMaxBidHourlyRate === preset
                            ? 'bg-[var(--btn)] text-[var(--btnink)]'
                            : 'border border-[var(--line)] bg-[var(--bg)] text-[var(--mute)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {formatRupiah(preset)}/j
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Step 3: Roles & Hourly Rates */}
              <div className="pt-6 border-t border-[var(--line)] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--mute)]">
                    03 / ROLE &amp; TARIF PER JAM (MIN. {formatRupiah(MIN_HOURLY_RATE_IDR)}/JAM)
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs text-[var(--ink)] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={projSinglePersonOnly}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setProjSinglePersonOnly(checked);
                        if (checked) {
                          setProjRoles((prev) => [{ ...prev[0], headcount: 1 }]);
                        }
                      }}
                      className="w-4 h-4 accent-[#ff6a3d]"
                    />
                    <span>Hanya merekrut 1 orang saja</span>
                  </label>
                </div>

                <div className="space-y-3">
                  {(projSinglePersonOnly ? projRoles.slice(0, 1) : projRoles).map((role, idx) => (
                    <div
                      key={role.id}
                      className="p-4 rounded-[18px] border border-[var(--line)] bg-[var(--bg)]/60 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] text-[var(--mute)]">
                          ROLE #{idx + 1} · Subtotal <strong className="text-[var(--ink)]">{formatRupiah(calculateRoleBudget(role))}</strong>
                        </span>
                        {!projSinglePersonOnly && projRoles.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveRole(role.id)}
                            className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--mute)] hover:text-[#ff6a3d]"
                          >
                            <Trash2 aria-hidden="true" className="w-3.5 h-3.5" />
                            <span>Hapus</span>
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        <div className="sm:col-span-2 lg:col-span-1">
                          <label className="block font-mono text-[10px] text-[var(--mute)] mb-1">
                            ROLE
                          </label>
                          <select
                            value={role.roleType}
                            onChange={(e) =>
                              handleUpdateRole(role.id, {
                                roleType: e.target.value as FreelanceRoleType,
                              })
                            }
                            className="w-full min-h-[40px] px-2.5 rounded-[12px] bg-[var(--surface)] border border-[var(--line)] text-xs text-[var(--ink)] outline-none"
                          >
                            {AVAILABLE_FREELANCE_ROLES.map((r) => (
                              <option key={r} value={r}>
                                {r}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block font-mono text-[10px] text-[var(--mute)] mb-1">
                            TARIF / JAM (RP)
                          </label>
                          <input
                            type="number"
                            min={MIN_HOURLY_RATE_IDR}
                            max={MAX_BID_HOURLY_RATE_MAX_IDR}
                            step={5_000}
                            value={role.hourlyRate}
                            onChange={(e) =>
                              handleUpdateRole(role.id, {
                                hourlyRate: Number(e.target.value),
                              })
                            }
                            className="w-full min-h-[40px] px-3 rounded-[12px] bg-[var(--surface)] border border-[var(--line)] font-mono text-xs text-[var(--ink)] outline-none"
                          />
                        </div>

                        <div>
                          <label className="block font-mono text-[10px] text-[var(--mute)] mb-1">
                            ESTIMASI JAM
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={2000}
                            value={role.estimatedHours}
                            onChange={(e) =>
                              handleUpdateRole(role.id, {
                                estimatedHours: Number(e.target.value),
                              })
                            }
                            className="w-full min-h-[40px] px-3 rounded-[12px] bg-[var(--surface)] border border-[var(--line)] font-mono text-xs text-[var(--ink)] outline-none"
                          />
                        </div>

                        <div>
                          <label className="block font-mono text-[10px] text-[var(--mute)] mb-1">
                            JUMLAH ORANG
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={20}
                            disabled={projSinglePersonOnly}
                            value={projSinglePersonOnly ? 1 : role.headcount}
                            onChange={(e) =>
                              handleUpdateRole(role.id, {
                                headcount: Number(e.target.value),
                              })
                            }
                            className="w-full min-h-[40px] px-3 rounded-[12px] bg-[var(--surface)] border border-[var(--line)] font-mono text-xs text-[var(--ink)] outline-none disabled:opacity-50"
                          />
                        </div>
                      </div>

                      {role.roleType === 'Lainnya' && (
                        <input
                          type="text"
                          value={role.customRoleTitle}
                          onChange={(e) =>
                            handleUpdateRole(role.id, { customRoleTitle: e.target.value })
                          }
                          placeholder="Tulis nama role kustom (mis. QA Engineer, DevOps, Copywriter)"
                          className="w-full min-h-[40px] px-3 rounded-[12px] bg-[var(--surface)] border border-[var(--line)] text-xs text-[var(--ink)] outline-none"
                        />
                      )}
                    </div>
                  ))}
                </div>

                {!projSinglePersonOnly && projRoles.length < 8 && (
                  <button
                    type="button"
                    onClick={handleAddRole}
                    className="min-h-[40px] px-4 py-2 rounded-full border border-dashed border-[var(--line)] hover:border-[var(--ink)] text-xs font-medium text-[var(--ink)] inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Plus aria-hidden="true" className="w-3.5 h-3.5" />
                    <span>Tambah Role Lain</span>
                  </button>
                )}
              </div>

              {/* Step 4: Mode & Payment Agreement */}
              <div className="pt-6 border-t border-[var(--line)] space-y-5">
                <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--mute)]">
                  04 / MODE REKRUTMEN &amp; SKEMA PEMBAYARAN
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setProjRecruitmentMode('open_bidding')}
                    className={`p-4 rounded-[18px] border text-left transition-colors ${
                      projRecruitmentMode === 'open_bidding'
                        ? 'border-[var(--ink)] bg-[var(--btn)] text-[var(--btnink)]'
                        : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--ink)]'
                    }`}
                  >
                    <div className="font-mono text-xs font-medium mb-1">
                      Open Bidding (
                      {projPaymentMethod === 'manual_external'
                        ? '0% Manual'
                        : `${activeCreatorPlan.openBidFeePercent}% Escrow`}
                      )
                    </div>
                    <div className="text-[11px] opacity-80">
                      Buka tender publik agar freelancer mengajukan proposal sesuai batas maks. gaji.
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setProjRecruitmentMode('direct_recruitment')}
                    className={`p-4 rounded-[18px] border text-left transition-colors ${
                      projRecruitmentMode === 'direct_recruitment'
                        ? 'border-[var(--ink)] bg-[var(--btn)] text-[var(--btnink)]'
                        : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--ink)]'
                    }`}
                  >
                    <div className="font-mono text-xs font-medium mb-1">
                      Rekrut Langsung (
                      {projPaymentMethod === 'manual_external'
                        ? '0% Manual'
                        : `${activeCreatorPlan.directRecruitFeePercent}% Escrow`}
                      )
                    </div>
                    <div className="text-[11px] opacity-80">
                      Lebih cepat dengan memilih langsung freelancer aktif di tab Rekrut Langsung.
                    </div>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setProjPaymentMethod('auto_escrow')}
                    className={`p-4 rounded-[18px] border text-left transition-colors ${
                      projPaymentMethod === 'auto_escrow'
                        ? 'border-[#ff6a3d] bg-[#ff6a3d]/8'
                        : 'border-[var(--line)] bg-[var(--bg)] hover:border-[var(--ink)]'
                    }`}
                  >
                    <div className="font-mono text-xs font-medium text-[var(--ink)] mb-1">
                      Escrow / Rekber Prolab ({activeCreatorPlan.escrowFeeSummary})
                    </div>
                    <div className="text-[11px] text-[var(--mute)]">
                      Dana diamankan otomatis di Escrow Prolab dengan proteksi sengketa hingga deliverable disetujui.
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setProjPaymentMethod('manual_external')}
                    className={`p-4 rounded-[18px] border text-left transition-colors ${
                      projPaymentMethod === 'manual_external'
                        ? 'border-[#ff6a3d] bg-[#ff6a3d]/8'
                        : 'border-[var(--line)] bg-[var(--bg)] hover:border-[var(--ink)]'
                    }`}
                  >
                    <div className="font-mono text-xs font-medium text-[var(--ink)] mb-1">
                      Pembayaran Manual · Gratis (0% fee, tanpa proteksi)
                    </div>
                    <div className="text-[11px] text-[var(--mute)]">
                      Pembayaran diselesaikan langsung di luar Prolab atas kesepakatan bersama tanpa proteksi Escrow.
                    </div>
                  </button>
                </div>

                {projPaymentMethod === 'auto_escrow' && (
                  <div className="p-5 rounded-[20px] border border-[var(--line)] bg-[var(--bg)]/80 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="font-mono text-xs font-medium text-[var(--ink)]">
                          DEPOSIT WAJIB ESCROW (MINIMAL 50%)
                        </div>
                        <p className="text-[11px] text-[var(--mute)] mt-0.5">
                          Sebelum membuat proyek Escrow, wajib mengunci deposit minimal 50% dari total estimasi proyek. Pembatalan Escrow dikenakan fee 3% dari total biaya proyek (diverifikasi Admin sebelum refund).
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {[50, 75, 100].map((pct) => (
                          <button
                            key={pct}
                            type="button"
                            onClick={() => setProjEscrowDepositPercent(pct)}
                            className={`min-h-[36px] px-3.5 rounded-full font-mono text-xs transition-colors ${
                              projEscrowDepositPercent === pct
                                ? 'bg-[var(--btn)] text-[var(--btnink)]'
                                : 'border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)]'
                            }`}
                          >
                            {pct}%
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs tabular-nums">
                      <div className="p-3.5 rounded-[14px] bg-[var(--surface)] border border-[var(--line)]">
                        <div className="text-[10px] text-[var(--mute)]">DEPOSIT WAJIB ({escrowDepositCheck.requiredPercent}%)</div>
                        <div className="font-medium text-[var(--ink)] mt-0.5">
                          {formatRupiah(escrowDepositCheck.requiredAmount)}
                        </div>
                      </div>
                      <div className="p-3.5 rounded-[14px] bg-[var(--surface)] border border-[var(--line)]">
                        <div className="text-[10px] text-[var(--mute)]">SALDO DOMPET ANDA</div>
                        <div className="font-medium text-[var(--ink)] mt-0.5">
                          {formatRupiah(userPrivate?.walletBalance || 0)}
                        </div>
                      </div>
                      <div className="p-3.5 rounded-[14px] bg-[var(--surface)] border border-[var(--line)]">
                        <div className="text-[10px] text-[var(--mute)]">STATUS DANA</div>
                        <div className={`font-medium mt-0.5 ${escrowDepositCheck.allowed ? 'text-[var(--ink)]' : 'text-[#ff6a3d]'}`}>
                          {escrowDepositCheck.allowed
                            ? 'Mencukupi'
                            : `Kurang ${formatRupiah(escrowDepositCheck.shortfall)}`}
                        </div>
                      </div>
                    </div>

                    {!escrowDepositCheck.allowed && (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[var(--line)]">
                        <span className="text-xs text-[var(--mute)]">
                          Isi saldo otomatis untuk memenuhi deposit wajib 50% Escrow sebelum menayangkan proyek.
                        </span>
                        <button
                          type="button"
                          disabled={quickDepositingShortfall}
                          onClick={() => void handleQuickDepositShortfall()}
                          className="min-h-[40px] px-4 py-2 rounded-full bg-[var(--btn)] text-[var(--btnink)] text-xs font-medium shrink-0 disabled:opacity-50"
                        >
                          {quickDepositingShortfall
                            ? 'Memproses Deposit...'
                            : `Deposit Instan ${formatRupiah(
                                Math.max(MIN_DEPOSIT_IDR, escrowDepositCheck.shortfall)
                              )}`}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {projPaymentMethod === 'manual_external' && (
                  <input
                    type="text"
                    value={projMutualNote}
                    onChange={(e) => setProjMutualNote(e.target.value)}
                    placeholder="Catatan kesepakatan pembayaran luar Prolab (mis. transfer mingguan setiap Jumat)"
                    className="w-full min-h-[42px] px-4 py-2 rounded-[14px] bg-[var(--bg)] border border-[var(--line)] text-xs text-[var(--ink)] outline-none"
                  />
                )}
              </div>

              {/* Anti-Gambling & Pornography Policy Notice */}
              <div className="p-4 rounded-[16px] border border-[var(--line)] bg-[var(--bg)]/60 flex items-start gap-3">
                <ShieldAlert
                  aria-hidden="true"
                  className="w-4 h-4 shrink-0 mt-0.5 text-[#ff6a3d]"
                />
                <p className="text-xs text-[var(--mute)] leading-relaxed">
                  <strong className="text-[var(--ink)]">
                    Sistem Moderasi Anti-Perjudian &amp; Pornografi:
                  </strong>{' '}
                  Proyek yang terdeteksi mengandung unsur perjudian atau pornografi akan diblokir otomatis dan tetap mengurangi 1 kuota bulan ini. Pelanggaran berulang pada bulan berikutnya akan memicu email penghapusan akun dalam 3 hari serta blacklist email permanen di seluruh role.
                </p>
              </div>

              <button
                type="submit"
                disabled={
                  projSubmitting ||
                  !quotaStatus.allowed ||
                  (projPaymentMethod === 'auto_escrow' && !escrowDepositCheck.allowed)
                }
                className="min-h-[48px] w-full sm:w-auto px-8 py-3 rounded-full bg-[var(--btn)] text-[var(--btnink)] hover:opacity-90 text-sm font-medium disabled:opacity-50 transition-opacity"
              >
                {projSubmitting
                  ? 'Memverifikasi & Menerbitkan Proyek...'
                  : projPaymentMethod === 'auto_escrow'
                  ? `Kunci Deposit ${escrowDepositCheck.requiredPercent}% & Tayangkan Proyek`
                  : 'Submit & Tayangkan Proyek'}
              </button>
            </form>

            {/* Right Live Cost Summary Sidebar */}
            <aside className="lg:col-span-4 p-6 sm:p-8 bg-[var(--bg)]/50 space-y-6">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--mute)] mb-2">
                  RINGKASAN BIAYA PROYEK
                </div>
                <div className="text-3xl font-mono font-medium text-[var(--ink)] tabular-nums">
                  {formatRupiah(projectSummary.totalEstimatedBudget)}
                </div>
              </div>

              <div className="border-t border-[var(--line)] pt-4 space-y-2.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-[var(--mute)]">Batas Maks. Bid/Jam</span>
                  <span className="font-mono text-[var(--ink)]">
                    {formatRupiah(projMaxBidHourlyRate)}/j
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--mute)]">Potongan Platform</span>
                  <span className="font-mono text-[var(--ink)]">
                    {projectSummary.feeRatePercent}% ({formatRupiah(projectSummary.platformFeeAmount)})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--mute)]">Estimasi Diterima Talenta</span>
                  <span className="font-mono text-[var(--ink)]">
                    {formatRupiah(projectSummary.netToTalentTotal)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--mute)]">Deposit Wajib Awal</span>
                  <span className="font-mono text-[var(--ink)]">
                    {projPaymentMethod === 'auto_escrow'
                      ? `${escrowDepositCheck.requiredPercent}% (${formatRupiah(
                          escrowDepositCheck.requiredAmount
                        )})`
                      : 'Rp 0 (Manual)'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--mute)]">Fee Pembatalan Proyek</span>
                  <span className="font-mono text-[var(--ink)]">
                    {projPaymentMethod === 'auto_escrow' ? '3% (Escrow)' : 'Gratis (Manual)'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--mute)]">Paket Pembuat Proyek</span>
                  <span className="font-mono text-[var(--ink)]">
                    {activeCreatorPlan.name}
                  </span>
                </div>
              </div>

              {userPrivate?.subscriptionPlan === 'free' && (
                <div className="p-4 rounded-[18px] border border-[var(--line)] bg-[var(--surface)] space-y-2.5">
                  <div className="text-xs font-medium text-[var(--ink)]">
                    Hemat Fee Escrow dengan ProlabMake
                  </div>
                  <p className="text-[11px] text-[var(--mute)] leading-relaxed">
                    Upgrade mulai Rp 99.000/bulan (Pro 2,5%, Scale 1,5%, hingga Unlimited 0,75% flat semua mode).
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubMode('client');
                      setActiveTab('subscription');
                    }}
                    className="font-mono text-[11px] text-[#ff6a3d] underline underline-offset-4"
                  >
                    Lihat Paket ProlabMake &rarr;
                  </button>
                </div>
              )}
            </aside>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 2: MY PROJECTS, BIDS, COMPLETION & RATING                     */}
        {/* ================================================================= */}
        {activeTab === 'my_projects' && (
          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#ff6a3d] mb-1">
                  KELOLA PROYEK, PROJECT BOOST, BID &amp; RATING FREELANCER
                </div>
                <h2 className="text-2xl font-normal tracking-[-0.03em] text-[var(--ink)]">
                  Proyek Anda ({myOwnedProjects.length})
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="min-h-[42px] px-4 py-2 rounded-full border border-[var(--line)] bg-[var(--bg)] font-mono text-xs text-[var(--mute)] inline-flex items-center gap-2">
                  <Zap aria-hidden="true" className="w-3.5 h-3.5 text-[#ff6a3d]" />
                  <span>
                    Boost: <strong className="text-[var(--ink)]">{boostStatus.remaining}/{boostStatus.total}</strong>
                  </span>
                  {!boostStatus.allowed && (
                    <button
                      type="button"
                      onClick={() => {
                        setSubMode('client');
                        setActiveTab('subscription');
                      }}
                      className="underline underline-offset-4 text-[#ff6a3d] ml-1"
                    >
                      Upgrade
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('create')}
                  className="min-h-[42px] px-5 py-2 rounded-full bg-[var(--btn)] text-[var(--btnink)] hover:opacity-90 text-xs font-medium inline-flex items-center gap-2 transition-opacity"
                >
                  <Plus aria-hidden="true" className="w-3.5 h-3.5" />
                  <span>Buat Proyek</span>
                </button>
              </div>
            </div>

            {myOwnedProjects.length === 0 ? (
              <div className="p-10 rounded-[20px] border border-[var(--line)] bg-[var(--bg)]/50 text-center space-y-3">
                <p className="text-sm text-[var(--mute)]">
                  Belum ada proyek yang Anda buat.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('create')}
                  className="min-h-[40px] px-5 py-2 rounded-full border border-[var(--line)] bg-[var(--surface)] hover:border-[var(--ink)] text-xs font-medium text-[var(--ink)] transition-colors"
                >
                  Buat Proyek Pertama
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {myOwnedProjects.map((prj) => {
                  const isBlocked = prj.status === 'blocked_violation';
                  const isExpanded = expandedBidsProjectId === prj.id;
                  const projectBids = bidsByProject[prj.id] || [];
                  const ratingKey = `prj_${prj.id}`;

                  return (
                    <div
                      key={prj.id}
                      className={`rounded-[20px] border overflow-hidden ${
                        isBlocked
                          ? 'border-[#ff6a3d]/40 bg-[#ff6a3d]/5'
                          : 'border-[var(--line)] bg-[var(--bg)]/40'
                      }`}
                    >
                      <div className="p-6 flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                        <div className="space-y-2.5 flex-1">
                          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                            <span className="px-2.5 py-0.5 rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)]">
                              {prj.code}
                            </span>
                            {prj.isBoosted && (
                              <span className="px-2.5 py-0.5 rounded-full bg-[#ff6a3d] text-white font-semibold inline-flex items-center gap-1">
                                <Zap aria-hidden="true" className="w-3 h-3" />
                                <span>BOOSTED · TOP SEARCH</span>
                              </span>
                            )}
                            <span
                              className={`px-2.5 py-0.5 rounded-full ${
                                isBlocked
                                  ? 'bg-[#ff6a3d] text-white'
                                  : 'bg-[var(--soft)] text-[var(--ink)]'
                              }`}
                            >
                              {prj.status.toUpperCase()}
                            </span>
                            <span className="text-[var(--mute)]">
                              Maks. Bid: {formatRupiah(prj.maxBidHourlyRate)}/j
                            </span>
                            <span className="text-[var(--mute)]">
                              Fee: {prj.feeRatePercent}%
                            </span>
                            <span className="text-[var(--mute)]">
                              {prj.paymentMethod === 'manual_external'
                                ? 'Manual / Luar Prolab'
                                : `Escrow (Deposit ${prj.escrowDepositPercent || 50}% · ${formatRupiah(
                                    prj.escrowDepositAmount || 0
                                  )})`}
                            </span>
                            {prj.cancellationStatus === 'pending_admin_review' && (
                              <span className="px-2.5 py-0.5 rounded-full bg-[#ff6a3d]/15 text-[#ff6a3d] border border-[#ff6a3d]/30">
                                PEMBATALAN DITELUSURI ADMIN
                              </span>
                            )}
                            {prj.cancellationStatus === 'approved_refunded' && (
                              <span className="px-2.5 py-0.5 rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)]">
                                DIBATALKAN &amp; DANA DIKEMBALIKAN
                              </span>
                            )}
                          </div>

                          <h3 className="text-lg font-medium text-[var(--ink)]">
                            {prj.title}
                          </h3>
                          <p className="text-xs text-[var(--mute)] leading-relaxed line-clamp-2">
                            {prj.description}
                          </p>

                          {isBlocked && (
                            <div className="p-3.5 rounded-[14px] bg-[#ff6a3d]/12 border border-[#ff6a3d]/30 text-[var(--ink)] text-xs leading-relaxed">
                              <strong className="text-[#ff6a3d]">Diblokir Moderasi:</strong>{' '}
                              {prj.violationReason ||
                                'Terdeteksi konten terlarang (perjudian/pornografi). Kuota proyek bulan ini tetap berkurang 1.'}
                            </div>
                          )}

                          {prj.assignedFreelancerName && (
                            <div className="flex flex-wrap items-center gap-2 text-xs pt-1">
                              <span className="text-[var(--mute)]">Freelancer Terpilih:</span>
                              <button
                                type="button"
                                onClick={() =>
                                  prj.assignedFreelancerId &&
                                  onOpenFreelancerProfile(
                                    prj.assignedFreelancerId,
                                    prj.assignedFreelancerName || 'freelancer'
                                  )
                                }
                                className="font-mono underline text-[#ff6a3d]"
                              >
                                {prj.assignedFreelancerName}
                              </button>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2.5 shrink-0">
                          <div className="font-mono text-base font-medium text-[var(--ink)] tabular-nums">
                            {formatRupiah(prj.totalEstimatedBudget)}
                          </div>

                          {!isBlocked && (
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => onOpenProjectCode(prj.code)}
                                className="min-h-[38px] px-3.5 py-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] text-xs font-medium text-[var(--ink)] hover:border-[var(--ink)] transition-colors"
                              >
                                Halaman Proyek
                              </button>

                              <button
                                type="button"
                                onClick={() => void handleToggleProjectBids(prj.id)}
                                className="min-h-[38px] px-4 py-1.5 rounded-full bg-[var(--btn)] text-[var(--btnink)] text-xs font-medium"
                              >
                                {isExpanded ? 'Tutup Bid' : `Lihat Bid (${prj.bidsCount})`}
                              </button>

                              {(prj.status === 'open' || prj.status === 'in_progress') &&
                                !prj.isBoosted && (
                                  <button
                                    type="button"
                                    disabled={boostingProjectId === prj.id}
                                    onClick={() => {
                                      if (!boostStatus.allowed) {
                                        setSubMode('client');
                                        setActiveTab('subscription');
                                        return;
                                      }
                                      void handleBoostProject(prj.id);
                                    }}
                                    className="min-h-[38px] px-3.5 py-1.5 rounded-full border border-[#ff6a3d]/40 bg-[#ff6a3d]/10 text-[#ff6a3d] hover:bg-[#ff6a3d] hover:text-white transition-colors text-xs font-medium inline-flex items-center gap-1.5 disabled:opacity-50"
                                  >
                                    <Zap aria-hidden="true" className="w-3.5 h-3.5" />
                                    <span>
                                      {boostingProjectId === prj.id
                                        ? 'Memproses...'
                                        : boostStatus.allowed
                                        ? `Boost Proyek (${boostStatus.remaining})`
                                        : 'Upgrade untuk Boost'}
                                    </span>
                                  </button>
                                )}

                              <button
                                type="button"
                                onClick={() => {
                                  setContractPreselectProjectId(prj.id);
                                  setActiveTab('contracts');
                                }}
                                className="min-h-[38px] px-3.5 py-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] hover:border-[var(--ink)] text-xs font-medium text-[var(--ink)] inline-flex items-center gap-1.5 transition-colors"
                              >
                                <FileText aria-hidden="true" className="w-3.5 h-3.5" />
                                <span>
                                  {contractQuotaStatus.eligible ? 'Auto Kontrak' : 'Kontrak (Scale+)'}
                                </span>
                              </button>

                              {prj.assignedFreelancerId && prj.assignedFreelancerName && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleOpenChatForPartner({
                                      projectId: prj.id,
                                      projectTitle: prj.title,
                                      ownerId: prj.ownerId,
                                      ownerName: prj.ownerName,
                                      freelancerId: prj.assignedFreelancerId!,
                                      freelancerName: prj.assignedFreelancerName!,
                                      sourceType: 'bid_project',
                                    })
                                  }
                                  className="min-h-[38px] px-3.5 py-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] hover:border-[var(--ink)] text-xs font-medium text-[var(--ink)] inline-flex items-center gap-1.5 transition-colors"
                                >
                                  <MessageSquare aria-hidden="true" className="w-3.5 h-3.5" />
                                  <span>Chat Freelancer</span>
                                </button>
                              )}

                              {(prj.status === 'open' || prj.status === 'in_progress') &&
                                prj.cancellationStatus !== 'pending_admin_review' && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setCancelTargetProjectId(
                                        cancelTargetProjectId === prj.id ? null : prj.id
                                      );
                                      setCancelReasonText('');
                                    }}
                                    className="min-h-[38px] px-3.5 py-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] hover:border-[#ff6a3d] text-xs font-medium text-[var(--mute)] hover:text-[#ff6a3d] transition-colors"
                                  >
                                    Ajukan Pembatalan
                                  </button>
                                )}

                              {prj.status === 'in_progress' && (
                                <button
                                  type="button"
                                  disabled={busyProjectId === prj.id}
                                  onClick={() => void handleCompleteProject(prj.id)}
                                  className="min-h-[38px] px-4 py-1.5 rounded-full bg-[var(--btn)] text-[var(--btnink)] text-xs font-medium"
                                >
                                  {busyProjectId === prj.id
                                    ? 'Menyimpan...'
                                    : 'Tandai Proyek Selesai'}
                                </button>
                              )}

                              {prj.status === 'completed' &&
                                prj.assignedFreelancerId &&
                                !prj.ratedByOwner && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setRatingTargetKey(
                                        ratingTargetKey === ratingKey ? null : ratingKey
                                      );
                                      setRatingStars(5);
                                      setRatingComment('');
                                    }}
                                    className="min-h-[38px] px-4 py-1.5 rounded-full bg-[var(--btn)] text-[var(--btnink)] text-xs font-medium inline-flex items-center gap-1.5"
                                  >
                                    <Star aria-hidden="true" className="w-3.5 h-3.5" />
                                    <span>Beri Rating Freelancer</span>
                                  </button>
                                )}

                              {prj.ratedByOwner && (
                                <span className="min-h-[38px] px-3.5 py-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] font-mono text-[11px] inline-flex items-center gap-1 text-[var(--mute)]">
                                  <Check aria-hidden="true" className="w-3.5 h-3.5 text-[#ff6a3d]" />
                                  <span>Sudah Dirating</span>
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Inline Project Cancellation Request Panel */}
                      {cancelTargetProjectId === prj.id && (() => {
                        const cb = calculateCancellationBreakdown({
                          totalProjectBudget: prj.totalEstimatedBudget,
                          escrowDepositAmount: prj.escrowDepositAmount || 0,
                          paymentMethod: prj.paymentMethod,
                        });
                        return (
                          <div className="p-6 border-t border-[var(--line)] bg-[var(--surface)] space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="font-mono text-xs font-medium text-[var(--ink)]">
                                AJUKAN PEMBATALAN PROYEK KE ADMIN
                              </div>
                              <span className="font-mono text-[11px] text-[#ff6a3d]">
                                {cb.isFree
                                  ? 'Gratis (Pembayaran Manual)'
                                  : `Fee Pembatalan 3% Escrow (${formatRupiah(
                                      cb.cancellationFeeAmount
                                    )})`}
                              </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs tabular-nums">
                              <div className="p-3.5 rounded-[14px] bg-[var(--bg)] border border-[var(--line)]">
                                <div className="text-[10px] text-[var(--mute)]">DEPOSIT ESCROW</div>
                                <div className="font-medium text-[var(--ink)] mt-0.5">
                                  {formatRupiah(cb.escrowDepositAmount)}
                                </div>
                              </div>
                              <div className="p-3.5 rounded-[14px] bg-[var(--bg)] border border-[var(--line)]">
                                <div className="text-[10px] text-[var(--mute)]">
                                  FEE PEMBATALAN ({cb.feePercent}%)
                                </div>
                                <div className="font-medium text-[var(--ink)] mt-0.5">
                                  {cb.isFree ? 'Gratis (Rp 0)' : formatRupiah(cb.cancellationFeeAmount)}
                                </div>
                              </div>
                              <div className="p-3.5 rounded-[14px] bg-[#ff6a3d]/8 border border-[#ff6a3d]/30">
                                <div className="text-[10px] text-[var(--mute)]">
                                  ESTIMASI REFUND SETELAH ADMIN KONFIRMASI
                                </div>
                                <div className="font-semibold text-[var(--ink)] mt-0.5">
                                  {formatRupiah(cb.refundAmount)}
                                </div>
                              </div>
                            </div>

                            <textarea
                              rows={3}
                              value={cancelReasonText}
                              onChange={(e) => setCancelReasonText(e.target.value)}
                              placeholder="Jelaskan kejanggalan atau alasan pembatalan proyek agar dapat ditelusuri oleh Admin (minimal 10 karakter)..."
                              className="w-full px-3.5 py-2.5 rounded-[14px] bg-[var(--bg)] border border-[var(--line)] focus:border-[var(--ink)] text-xs text-[var(--ink)] outline-none"
                            />

                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                disabled={submittingCancellation}
                                onClick={() => void handleSubmitProjectCancellation(prj)}
                                className="min-h-[40px] px-5 py-2 rounded-full bg-[var(--btn)] text-[var(--btnink)] text-xs font-medium disabled:opacity-50"
                              >
                                {submittingCancellation
                                  ? 'Mengirim ke Admin...'
                                  : 'Kirim Permintaan Pembatalan ke Admin'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setCancelTargetProjectId(null)}
                                className="min-h-[40px] px-4 py-2 rounded-full border border-[var(--line)] bg-[var(--bg)] text-xs font-medium text-[var(--ink)]"
                              >
                                Tutup
                              </button>
                            </div>
                          </div>
                        );
                      })()}

                      {/* Inline Post-Completion Rating Form */}
                      {ratingTargetKey === ratingKey && prj.assignedFreelancerId && (
                        <div className="p-6 border-t border-[var(--line)] bg-[var(--surface)] space-y-4">
                          <div className="font-mono text-xs text-[var(--ink)]">
                            BERI RATING UNTUK {prj.assignedFreelancerName?.toUpperCase()}
                          </div>
                          <div className="flex items-center gap-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setRatingStars(star)}
                                className={`min-h-[38px] px-3.5 rounded-full font-mono text-xs inline-flex items-center gap-1 transition-colors ${
                                  ratingStars >= star
                                    ? 'bg-[var(--btn)] text-[var(--btnink)]'
                                    : 'border border-[var(--line)] bg-[var(--bg)] text-[var(--mute)]'
                                }`}
                              >
                                <Star aria-hidden="true" className="w-3.5 h-3.5" />
                                <span>{star}</span>
                              </button>
                            ))}
                          </div>
                          <textarea
                            rows={2}
                            value={ratingComment}
                            onChange={(e) => setRatingComment(e.target.value)}
                            placeholder="Tulis ulasan kualitas kerja, komunikasi, dan ketepatan waktu freelancer..."
                            className="w-full px-3.5 py-2.5 rounded-[14px] bg-[var(--bg)] border border-[var(--line)] focus:border-[var(--ink)] text-xs text-[var(--ink)] outline-none"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={submittingRating}
                              onClick={() =>
                                void handleSubmitRating({
                                  freelancerId: prj.assignedFreelancerId!,
                                  projectId: prj.id,
                                  projectTitle: prj.title,
                                  projectValue: prj.totalEstimatedBudget,
                                  roleName: prj.roles[0]?.roleType || 'Freelancer',
                                  sourceType: 'bid_project',
                                })
                              }
                              className="min-h-[40px] px-5 py-2 rounded-full bg-[var(--btn)] text-[var(--btnink)] text-xs font-medium disabled:opacity-50"
                            >
                              {submittingRating ? 'Mengirim...' : 'Kirim Rating & Ulasan'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setRatingTargetKey(null)}
                              className="min-h-[40px] px-4 py-2 rounded-full border border-[var(--line)] bg-[var(--bg)] text-xs font-medium text-[var(--ink)]"
                            >
                              Batal
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Expanded Incoming Bids Panel */}
                      {isExpanded && !isBlocked && (
                        <div className="p-6 border-t border-[var(--line)] bg-[var(--surface)] space-y-3">
                          <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--mute)]">
                            DAFTAR PROPOSAL BID MASUK
                          </div>
                          {loadingBidsForId === prj.id ? (
                            <div className="font-mono text-xs text-[var(--mute)]">
                              Memuat bid...
                            </div>
                          ) : projectBids.length === 0 ? (
                            <div className="text-xs text-[var(--mute)]">
                              Belum ada freelancer yang memasang bid. Anda juga dapat langsung merekrut freelancer aktif melalui tab Rekrut Langsung.
                            </div>
                          ) : (
                            projectBids.map((bid) => (
                              <div
                                key={bid.id}
                                className="p-4 rounded-[16px] bg-[var(--bg)] border border-[var(--line)] flex flex-col md:flex-row md:items-center justify-between gap-4"
                              >
                                <div className="space-y-1">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-sm font-medium text-[var(--ink)]">
                                      {bid.bidderName}
                                    </span>
                                    <span className="font-mono text-[11px] text-[var(--mute)]">
                                      {bid.roleName}
                                    </span>
                                    <span className="px-2 py-0.5 rounded-full font-mono text-[10px] border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)]">
                                      {bid.status.toUpperCase()}
                                    </span>
                                  </div>
                                  <div className="font-mono text-xs text-[var(--mute)]">
                                    {formatRupiah(bid.hourlyRate)}/jam × {bid.estimatedHours} jam ={' '}
                                    <strong className="text-[var(--ink)]">{formatRupiah(bid.totalBidAmount)}</strong> ·{' '}
                                    {bid.paymentMethod === 'manual_external'
                                      ? 'Manual / Luar Prolab'
                                      : 'Escrow Otomatis'}
                                  </div>
                                  <p className="text-xs text-[var(--mute)] leading-relaxed">
                                    {bid.coverLetter}
                                  </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onOpenFreelancerProfile(bid.bidderId, bid.bidderName)
                                    }
                                    className="min-h-[36px] px-3.5 py-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] hover:border-[var(--ink)] text-xs font-medium text-[var(--ink)] transition-colors"
                                  >
                                    Lihat Profil
                                  </button>

                                  {bid.status === 'pending' && prj.status === 'open' && (
                                    <>
                                      <button
                                        type="button"
                                        disabled={busyBidId === bid.id}
                                        onClick={() =>
                                          void handleBidDecision(prj.id, bid, 'accepted')
                                        }
                                        className="min-h-[36px] px-4 py-1.5 rounded-full bg-[var(--btn)] text-[var(--btnink)] text-xs font-medium"
                                      >
                                        Terima Bid
                                      </button>
                                      <button
                                        type="button"
                                        disabled={busyBidId === bid.id}
                                        onClick={() =>
                                          void handleBidDecision(prj.id, bid, 'rejected')
                                        }
                                        className="min-h-[36px] px-3.5 py-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] text-xs font-medium text-[var(--ink)]"
                                      >
                                        Tolak
                                      </button>
                                    </>
                                  )}
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {myCancellationRequests.length > 0 && (
              <div className="pt-6 border-t border-[var(--line)] space-y-3">
                <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--mute)]">
                  STATUS PERMINTAAN PEMBATALAN PROYEK ({myCancellationRequests.length})
                </div>
                <div className="space-y-2.5">
                  {myCancellationRequests.map((req) => (
                    <div
                      key={req.id}
                      className="p-4 rounded-[16px] border border-[var(--line)] bg-[var(--bg)]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="font-mono font-medium text-[var(--ink)]">
                          {req.projectCode} · {req.projectTitle}
                        </div>
                        <div className="text-[var(--mute)]">
                          Alasan: {req.reason}
                        </div>
                        {req.adminNote && (
                          <div className="text-[var(--ink)] font-mono text-[11px]">
                            Catatan Admin: {req.adminNote}
                          </div>
                        )}
                      </div>
                      <div className="sm:text-right font-mono space-y-1 shrink-0">
                        <div className="px-2.5 py-0.5 rounded-full border border-[var(--line)] bg-[var(--surface)] inline-block text-[10px] text-[var(--ink)]">
                          {req.status === 'pending_admin_review'
                            ? 'DITELUSURI ADMIN'
                            : req.status === 'approved_refunded'
                            ? 'DIKONFIRMASI & DIKEMBALIKAN'
                            : 'DITOLAK ADMIN'}
                        </div>
                        <div className="text-[11px] text-[var(--mute)] tabular-nums">
                          Fee {req.cancellationFeePercent}% · Refund {formatRupiah(req.refundAmount)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 3: DIRECT RECRUITMENT (REQUIRES FREELANCE MODE ENABLED)       */}
        {/* ================================================================= */}
        {activeTab === 'recruit' && (
          <div className="p-6 sm:p-8 space-y-10">
            <div className="space-y-5">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#ff6a3d] mb-1">
                    REKRUT LANGSUNG · ESCROW {activeCreatorPlan.directRecruitFeePercent}% · MANUAL 0%
                  </div>
                  <h2 className="text-2xl font-normal tracking-[-0.03em] text-[var(--ink)]">
                    Direktori Talenta Terdaftar
                  </h2>
                  <p className="text-xs text-[var(--mute)] mt-1">
                    Hanya pengguna yang mengaktifkan fitur Freelance yang dapat direkrut langsung. Klik Lihat Profil untuk memeriksa pengalaman, riwayat proyek, badge PRO/VIP, dan rating sebelum merekrut.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative">
                    <Search
                      aria-hidden="true"
                      className="w-3.5 h-3.5 text-[var(--mute)] absolute left-3.5 top-1/2 -translate-y-1/2"
                    />
                    <input
                      type="text"
                      value={talentSearch}
                      onChange={(e) => setTalentSearch(e.target.value)}
                      placeholder="Cari nama, role, skill..."
                      className="min-h-[40px] pl-9 pr-4 rounded-full bg-[var(--bg)] border border-[var(--line)] focus:border-[var(--ink)] text-xs text-[var(--ink)] outline-none"
                    />
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs text-[var(--mute)] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={onlyFreelanceActive}
                      onChange={(e) => setOnlyFreelanceActive(e.target.checked)}
                      className="w-4 h-4 accent-[#ff6a3d]"
                    />
                    <span>Hanya Freelance Aktif</span>
                  </label>
                </div>
              </div>

              {/* Direct Offer Composer */}
              {selectedCandidate && (
                <form
                  onSubmit={handleSendDirectOffer}
                  className="p-6 rounded-[20px] border border-[var(--line)] bg-[var(--bg)]/80 space-y-4"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#ff6a3d]">
                        KIRIM TAWARAN REKRUT LANGSUNG
                      </div>
                      <div className="text-base font-medium text-[var(--ink)]">
                        Kandidat: {selectedCandidate.displayName}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedCandidate(null)}
                      className="font-mono text-xs underline text-[var(--mute)] hover:text-[var(--ink)]"
                    >
                      Batal
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div>
                      <label className="block font-mono text-[10px] text-[var(--mute)] mb-1">
                        PILIH PROYEK ANDA
                      </label>
                      <select
                        required
                        value={offerProjectId}
                        onChange={(e) => setOfferProjectId(e.target.value)}
                        className="w-full min-h-[40px] px-3 rounded-[12px] bg-[var(--surface)] border border-[var(--line)] text-xs text-[var(--ink)] outline-none"
                      >
                        {openOwnedProjects.length === 0 ? (
                          <option value="">Belum ada proyek aktif</option>
                        ) : (
                          openOwnedProjects.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.code} · {p.title}
                            </option>
                          ))
                        )}
                      </select>
                    </div>

                    <div>
                      <label className="block font-mono text-[10px] text-[var(--mute)] mb-1">
                        ROLE
                      </label>
                      <input
                        type="text"
                        required
                        value={offerRoleName}
                        onChange={(e) => setOfferRoleName(e.target.value)}
                        className="w-full min-h-[40px] px-3 rounded-[12px] bg-[var(--surface)] border border-[var(--line)] text-xs text-[var(--ink)] outline-none"
                      />
                    </div>

                    <div>
                      <label className="block font-mono text-[10px] text-[var(--mute)] mb-1">
                        TARIF / JAM (RP)
                      </label>
                      <input
                        type="number"
                        min={MIN_HOURLY_RATE_IDR}
                        max={MAX_BID_HOURLY_RATE_MAX_IDR}
                        step={5_000}
                        value={offerHourlyRate}
                        onChange={(e) => setOfferHourlyRate(Number(e.target.value))}
                        className="w-full min-h-[40px] px-3 rounded-[12px] bg-[var(--surface)] border border-[var(--line)] font-mono text-xs text-[var(--ink)] outline-none"
                      />
                    </div>

                    <div>
                      <label className="block font-mono text-[10px] text-[var(--mute)] mb-1">
                        ESTIMASI JAM
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={2000}
                        value={offerHours}
                        onChange={(e) => setOfferHours(Number(e.target.value))}
                        className="w-full min-h-[40px] px-3 rounded-[12px] bg-[var(--surface)] border border-[var(--line)] font-mono text-xs text-[var(--ink)] outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-mono text-[10px] text-[var(--mute)] mb-1">
                        METODE PEMBAYARAN (PERSETUJUAN BERSAMA)
                      </label>
                      <select
                        value={offerPaymentMethod}
                        onChange={(e) =>
                          setOfferPaymentMethod(e.target.value as PaymentAgreementMethod)
                        }
                        className="w-full min-h-[40px] px-3 rounded-[12px] bg-[var(--surface)] border border-[var(--line)] text-xs text-[var(--ink)] outline-none"
                      >
                        <option value="auto_escrow">Otomatis Escrow Prolab</option>
                        <option value="manual_external">
                          Manual / Pihak Luar Prolab (Persetujuan Bersama)
                        </option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-mono text-[10px] text-[var(--mute)] mb-1">
                        PESAN TAWARAN
                      </label>
                      <input
                        type="text"
                        value={offerMessage}
                        onChange={(e) => setOfferMessage(e.target.value)}
                        placeholder="Ringkasan jadwal & ekspektasi kerja..."
                        className="w-full min-h-[40px] px-3 rounded-[12px] bg-[var(--surface)] border border-[var(--line)] text-xs text-[var(--ink)] outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <div className="font-mono text-xs text-[var(--mute)]">
                      Total Tawaran: <strong className="text-[var(--ink)]">{formatRupiah(offerHourlyRate * offerHours)}</strong>
                    </div>
                    <button
                      type="submit"
                      disabled={sendingOffer || openOwnedProjects.length === 0}
                      className="min-h-[42px] px-6 py-2 rounded-full bg-[var(--btn)] text-[var(--btnink)] text-xs font-medium disabled:opacity-50"
                    >
                      {sendingOffer ? 'Mengirim...' : 'Kirim Tawaran Rekrut Langsung'}
                    </button>
                  </div>
                </form>
              )}

              {/* Candidates Grid */}
              {filteredCandidates.length === 0 ? (
                <div className="p-8 rounded-[20px] border border-[var(--line)] bg-[var(--bg)]/50 text-xs text-[var(--mute)] text-center">
                  Belum ada talenta lain yang cocok dengan filter pencarian.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredCandidates.map((cand) => {
                    const guard = canRecruitUserDirectly(cand, firebaseUser.uid);
                    const candBadges = getFreelancerBadges({
                      freelancerPlan: cand.freelancerPlan,
                      isVerifiedPremium: cand.isVerifiedPremium,
                      totalProjectEarnings: cand.totalProjectEarnings,
                    });

                    return (
                      <div
                        key={cand.uid}
                        className="p-5 rounded-[20px] border border-[var(--line)] bg-[var(--bg)]/40 flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-base font-medium text-[var(--ink)] inline-flex items-center gap-1.5">
                                  <span>{cand.displayName}</span>
                                  {isProlabTeamAccount({
                                    uid: cand.uid,
                                    isProlabTeam: cand.isProlabTeam,
                                  }) && <ProlabTeamBadge ownerName={cand.displayName} size="sm" />}
                                </span>
                                {candBadges.map((b) => (
                                  <span
                                    key={b.id}
                                    className={`px-2 py-0.5 rounded-full font-mono text-[10px] border ${
                                      b.id === 'vip_1b'
                                        ? 'bg-[#ff6a3d]/12 text-[#ff6a3d] border-[#ff6a3d]/30'
                                        : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink)]'
                                    }`}
                                  >
                                    {b.shortLabel}
                                  </span>
                                ))}
                              </div>
                              <div className="font-mono text-[11px] text-[var(--mute)] mt-0.5">
                                {cand.freelanceRole === 'Lainnya' && cand.customRoleTitle
                                  ? cand.customRoleTitle
                                  : cand.freelanceRole}{' '}
                                · {cand.experienceYears || 2} thn · {cand.location}
                              </div>
                            </div>

                            <span
                              className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] inline-flex items-center gap-1 border shrink-0 ${
                                cand.freelanceEnabled
                                  ? 'border-[#ff6a3d]/30 bg-[#ff6a3d]/10 text-[#ff6a3d]'
                                  : 'border-[var(--line)] bg-[var(--surface)] text-[var(--mute)]'
                              }`}
                            >
                              {cand.freelanceEnabled ? (
                                <UserCheck aria-hidden="true" className="w-3 h-3" />
                              ) : (
                                <UserX aria-hidden="true" className="w-3 h-3" />
                              )}
                              <span>{cand.freelanceEnabled ? 'FREELANCE AKTIF' : 'NONAKTIF'}</span>
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-4 font-mono text-xs text-[var(--mute)] tabular-nums">
                            <span className="text-[var(--ink)] font-medium">{formatRupiah(cand.hourlyRate)}/jam</span>
                            <span>
                              Rating:{' '}
                              {cand.ratingCount > 0
                                ? `${cand.ratingAverage.toFixed(1)} (${cand.ratingCount})`
                                : 'Baru'}
                            </span>
                            <span>{cand.completedProjects} proyek</span>
                          </div>

                          {cand.skills.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {cand.skills.slice(0, 5).map((s) => (
                                <span
                                  key={s}
                                  className="px-2.5 py-0.5 rounded-full bg-[var(--surface)] border border-[var(--line)] font-mono text-[10px] text-[var(--mute)]"
                                >
                                  {s}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[var(--line)]">
                          <button
                            type="button"
                            onClick={() =>
                              onOpenFreelancerProfile(cand.uid, cand.slug || cand.displayName)
                            }
                            className="min-h-[38px] px-4 py-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] hover:border-[var(--ink)] text-xs font-medium text-[var(--ink)] transition-colors"
                          >
                            Lihat Profil
                          </button>
                          <button
                            type="button"
                            disabled={!guard.allowed}
                            title={guard.reason || 'Rekrut langsung kandidat ini'}
                            onClick={() => handleSelectCandidateForOffer(cand)}
                            className="min-h-[38px] px-4 py-1.5 rounded-full bg-[var(--btn)] text-[var(--btnink)] text-xs font-medium disabled:opacity-40"
                          >
                            {guard.allowed ? 'Rekrut Langsung' : 'Freelance Belum Aktif'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Sent Direct Recruitment Offers + Completion & Rating */}
            <div className="pt-8 border-t border-[var(--line)] space-y-4">
              <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--mute)]">
                TAWARAN REKRUT LANGSUNG YANG ANDA KIRIM ({myRecruitmentsSent.length})
              </div>
              {myRecruitmentsSent.length === 0 ? (
                <div className="p-6 rounded-[18px] border border-[var(--line)] bg-[var(--bg)]/50 text-xs text-[var(--mute)]">
                  Belum ada tawaran rekrut langsung yang dikirim.
                </div>
              ) : (
                <div className="space-y-3">
                  {myRecruitmentsSent.map((rec) => {
                    const recRatingKey = `rec_${rec.id}`;
                    return (
                      <div
                        key={rec.id}
                        className="rounded-[18px] border border-[var(--line)] bg-[var(--bg)]/40 overflow-hidden"
                      >
                        <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-medium text-[var(--ink)]">
                                {rec.freelancerName}
                              </span>
                              <span className="font-mono text-[11px] text-[var(--mute)]">
                                · {rec.roleName}
                              </span>
                              <span className="px-2.5 py-0.5 rounded-full font-mono text-[10px] border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)]">
                                {rec.status.toUpperCase()}
                              </span>
                            </div>
                            <div className="text-xs text-[var(--mute)]">
                              Proyek: {rec.projectTitle} · {formatRupiah(rec.hourlyRate)}/jam ×{' '}
                              {rec.estimatedHours} jam ={' '}
                              <span className="font-mono text-[var(--ink)] font-medium">
                                {formatRupiah(rec.totalOfferAmount)}
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                onOpenFreelancerProfile(rec.freelancerId, rec.freelancerName)
                              }
                              className="min-h-[36px] px-3.5 py-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] hover:border-[var(--ink)] text-xs font-medium text-[var(--ink)] transition-colors"
                            >
                              Lihat Profil
                            </button>

                            {rec.status === 'pending' && (
                              <button
                                type="button"
                                onClick={() => void cancelRecruitmentOffer(rec.id)}
                                className="min-h-[36px] px-3.5 py-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] hover:border-[#ff6a3d] text-xs font-medium text-[var(--mute)] hover:text-[#ff6a3d] transition-colors"
                              >
                                Batalkan
                              </button>
                            )}

                            {(rec.status === 'accepted' || rec.status === 'completed') && (
                              <button
                                type="button"
                                onClick={() =>
                                  void handleOpenChatForPartner({
                                    projectId: rec.projectId,
                                    projectTitle: rec.projectTitle,
                                    ownerId: rec.ownerId,
                                    ownerName: rec.ownerName,
                                    freelancerId: rec.freelancerId,
                                    freelancerName: rec.freelancerName,
                                    sourceType: 'direct_recruitment',
                                    recruitmentId: rec.id,
                                  })
                                }
                                className="min-h-[36px] px-4 py-1.5 rounded-full bg-[var(--btn)] text-[var(--btnink)] text-xs font-medium inline-flex items-center gap-1.5"
                              >
                                <MessageSquare aria-hidden="true" className="w-3.5 h-3.5" />
                                <span>Buka Chat</span>
                              </button>
                            )}

                            {rec.status === 'accepted' && (
                              <button
                                type="button"
                                disabled={busyOfferId === rec.id}
                                onClick={() => void handleCompleteRecruitment(rec.id)}
                                className="min-h-[36px] px-3.5 py-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] hover:border-[var(--ink)] text-xs font-medium text-[var(--ink)]"
                              >
                                {busyOfferId === rec.id ? 'Menyimpan...' : 'Tandai Selesai'}
                              </button>
                            )}

                            {rec.status === 'completed' && !rec.ratedByOwner && (
                              <button
                                type="button"
                                onClick={() => {
                                  setRatingTargetKey(
                                    ratingTargetKey === recRatingKey ? null : recRatingKey
                                  );
                                  setRatingStars(5);
                                  setRatingComment('');
                                }}
                                className="min-h-[36px] px-4 py-1.5 rounded-full bg-[var(--btn)] text-[var(--btnink)] text-xs font-medium inline-flex items-center gap-1"
                              >
                                <Star aria-hidden="true" className="w-3.5 h-3.5" />
                                <span>Beri Rating</span>
                              </button>
                            )}

                            {rec.ratedByOwner && (
                              <span className="font-mono text-[11px] text-[var(--mute)]">
                                Sudah Dirating
                              </span>
                            )}
                          </div>
                        </div>

                        {ratingTargetKey === recRatingKey && (
                          <div className="p-5 border-t border-[var(--line)] bg-[var(--surface)] space-y-3">
                            <div className="font-mono text-xs text-[var(--ink)]">
                              BERI RATING REKRUTMEN UNTUK {rec.freelancerName.toUpperCase()}
                            </div>
                            <div className="flex items-center gap-2">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  key={star}
                                  type="button"
                                  onClick={() => setRatingStars(star)}
                                  className={`min-h-[36px] px-3.5 rounded-full font-mono text-xs inline-flex items-center gap-1 transition-colors ${
                                    ratingStars >= star
                                      ? 'bg-[var(--btn)] text-[var(--btnink)]'
                                      : 'border border-[var(--line)] bg-[var(--bg)] text-[var(--mute)]'
                                  }`}
                                >
                                  <Star aria-hidden="true" className="w-3.5 h-3.5" />
                                  <span>{star}</span>
                                </button>
                              ))}
                            </div>
                            <textarea
                              rows={2}
                              value={ratingComment}
                              onChange={(e) => setRatingComment(e.target.value)}
                              placeholder="Tulis ulasan performa freelancer..."
                              className="w-full px-3 py-2 rounded-[12px] bg-[var(--bg)] border border-[var(--line)] focus:border-[var(--ink)] text-xs text-[var(--ink)] outline-none"
                            />
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={submittingRating}
                                onClick={() =>
                                  void handleSubmitRating({
                                    freelancerId: rec.freelancerId,
                                    projectId: rec.projectId,
                                    projectTitle: rec.projectTitle,
                                    projectValue: rec.totalOfferAmount,
                                    roleName: rec.roleName,
                                    sourceType: 'direct_recruitment',
                                    recruitmentId: rec.id,
                                  })
                                }
                                className="min-h-[38px] px-4 py-1.5 rounded-full bg-[var(--btn)] text-[var(--btnink)] text-xs font-medium disabled:opacity-50"
                              >
                                {submittingRating ? 'Mengirim...' : 'Kirim Rating'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setRatingTargetKey(null)}
                                className="min-h-[38px] px-4 py-1.5 rounded-full border border-[var(--line)] bg-[var(--bg)] text-xs font-medium text-[var(--ink)]"
                              >
                                Batal
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 4: FREELANCE MODE, BADGES & INCOMING OFFERS                   */}
        {/* ================================================================= */}
        {activeTab === 'freelance' && (
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <form
              onSubmit={handleSaveFreelanceProfile}
              className="lg:col-span-7 p-6 sm:p-8 lg:border-r border-[var(--line)] space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#ff6a3d] mb-1">
                    PROFIL PUBLIK FREELANCER
                  </div>
                  <h2 className="text-2xl font-normal tracking-[-0.03em] text-[var(--ink)]">
                    Tentang Diri, Keahlian &amp; Mode Freelance
                  </h2>
                </div>
                {myPublicProfile && (
                  <button
                    type="button"
                    onClick={() =>
                      onOpenFreelancerProfile(
                        myPublicProfile.uid,
                        myPublicProfile.slug || myPublicProfile.displayName
                      )
                    }
                    className="min-h-[38px] px-4 py-1.5 rounded-full border border-[var(--line)] bg-[var(--bg)] hover:border-[var(--ink)] text-xs font-medium text-[var(--ink)] inline-flex items-center gap-1.5 transition-colors"
                  >
                    <ExternalLink aria-hidden="true" className="w-3.5 h-3.5" />
                    <span>Buka Profil Publik</span>
                  </button>
                )}
              </div>

              {/* Freelance Toggle Box */}
              <div className="p-5 rounded-[20px] border border-[var(--line)] bg-[var(--bg)]/80 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-[var(--ink)]">
                    Aktifkan Fitur Freelance
                  </div>
                  <p className="text-xs text-[var(--mute)] mt-0.5">
                    Wajib aktif agar pemilik proyek di ProlabMake dapat merekrut Anda secara langsung.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={flEnabled}
                  onClick={() => setFlEnabled((prev) => !prev)}
                  className={`min-h-[40px] px-4 rounded-full font-mono text-xs font-medium transition-colors shrink-0 ${
                    flEnabled
                      ? 'bg-[#ff6a3d] text-white'
                      : 'border border-[var(--line)] bg-[var(--surface)] text-[var(--mute)]'
                  }`}
                >
                  {flEnabled ? 'AKTIF' : 'NONAKTIF'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-[11px] text-[var(--mute)] mb-1.5">
                    Nama Tampilan Publik
                  </label>
                  <input
                    type="text"
                    required
                    value={flDisplayName}
                    onChange={(e) => setFlDisplayName(e.target.value)}
                    className="w-full min-h-[42px] px-3.5 rounded-[14px] bg-[var(--bg)] border border-[var(--line)] focus:border-[var(--ink)] text-sm text-[var(--ink)] outline-none"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[11px] text-[var(--mute)] mb-1.5">
                    Role Utama
                  </label>
                  <select
                    value={flRole}
                    onChange={(e) => setFlRole(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-[14px] bg-[var(--bg)] border border-[var(--line)] focus:border-[var(--ink)] text-sm text-[var(--ink)] outline-none"
                  >
                    {!(AVAILABLE_FREELANCE_ROLES as string[]).includes(flRole) && flRole && (
                      <option value={flRole}>{flRole}</option>
                    )}
                    {AVAILABLE_FREELANCE_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {flRole === 'Lainnya' && (
                <div>
                  <label className="block font-mono text-[11px] text-[var(--mute)] mb-1.5">
                    Nama Role Kustom
                  </label>
                  <input
                    type="text"
                    value={flCustomRole}
                    onChange={(e) => setFlCustomRole(e.target.value)}
                    placeholder="Contoh: Mobile Flutter Engineer"
                    className="w-full min-h-[42px] px-3.5 rounded-[14px] bg-[var(--bg)] border border-[var(--line)] focus:border-[var(--ink)] text-sm text-[var(--ink)] outline-none"
                  />
                  <p className="mt-1.5 font-mono text-[11px] text-[var(--mute)]">
                    Catatan: Role "Founder", "Co-Founder", atau "Pendiri" tidak diperbolehkan kecuali untuk akun resmi Prolab Team.
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-mono text-[11px] text-[var(--mute)] mb-1.5">
                    Tarif / Jam (Min. 20K)
                  </label>
                  <input
                    type="number"
                    min={MIN_HOURLY_RATE_IDR}
                    max={50_000_000}
                    step={5_000}
                    value={flHourlyRate}
                    onChange={(e) => setFlHourlyRate(Number(e.target.value))}
                    className="w-full min-h-[42px] px-3.5 rounded-[14px] bg-[var(--bg)] border border-[var(--line)] focus:border-[var(--ink)] font-mono text-sm text-[var(--ink)] outline-none"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[11px] text-[var(--mute)] mb-1.5">
                    Pengalaman (Tahun)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={flExperienceYears}
                    onChange={(e) => setFlExperienceYears(Number(e.target.value))}
                    className="w-full min-h-[42px] px-3.5 rounded-[14px] bg-[var(--bg)] border border-[var(--line)] focus:border-[var(--ink)] font-mono text-sm text-[var(--ink)] outline-none"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[11px] text-[var(--mute)] mb-1.5">
                    Lokasi
                  </label>
                  <input
                    type="text"
                    value={flLocation}
                    onChange={(e) => setFlLocation(e.target.value)}
                    className="w-full min-h-[42px] px-3.5 rounded-[14px] bg-[var(--bg)] border border-[var(--line)] focus:border-[var(--ink)] text-sm text-[var(--ink)] outline-none"
                  />
                </div>
              </div>

              {isFreelancerAccount && !freelancerProfileCompleteness.complete && (
                <div className="p-4 rounded-[16px] border border-[#ff6a3d]/35 bg-[#ff6a3d]/10 text-xs text-[var(--ink)]">
                  <strong className="text-[#ff6a3d]">Wajib Dilengkapi:</strong> {freelancerProfileCompleteness.message}
                </div>
              )}

              <div>
                <label className="block font-mono text-[11px] text-[var(--mute)] mb-1.5">
                  Keahlian {isFreelancerAccount ? '(Wajib, tampil di halaman profil)' : '(pisahkan dengan koma)'}
                </label>
                <input
                  type="text"
                  required={isFreelancerAccount}
                  value={flSkillsText}
                  onChange={(e) => setFlSkillsText(e.target.value)}
                  placeholder="TypeScript, React, Next.js, PostgreSQL"
                  className="w-full min-h-[42px] px-3.5 rounded-[14px] bg-[var(--bg)] border border-[var(--line)] focus:border-[var(--ink)] text-sm text-[var(--ink)] outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] text-[var(--mute)] mb-1.5">
                  Tentang Diri &amp; Pengalaman {isFreelancerAccount ? '(Wajib, min. 15 karakter)' : ''}
                </label>
                <textarea
                  rows={3}
                  required={isFreelancerAccount}
                  minLength={isFreelancerAccount ? 15 : undefined}
                  value={flBio}
                  onChange={(e) => setFlBio(e.target.value)}
                  placeholder="Ceritakan tentang diri Anda, pengalaman proyek yang pernah diselesaikan, dan spesialisasi utama..."
                  className="w-full px-3.5 py-2.5 rounded-[14px] bg-[var(--bg)] border border-[var(--line)] focus:border-[var(--ink)] text-sm text-[var(--ink)] outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={savingFreelance}
                className="min-h-[46px] px-7 py-2.5 rounded-full bg-[var(--btn)] text-[var(--btnink)] hover:opacity-90 text-sm font-medium disabled:opacity-50 transition-opacity"
              >
                {savingFreelance ? 'Menyimpan...' : 'Simpan Profil Freelance'}
              </button>
            </form>

            {/* Right: Badges Progress + Incoming Direct Recruitment Offers */}
            <div className="lg:col-span-5 p-6 sm:p-8 bg-[var(--bg)]/50 space-y-8">
              <div className="space-y-3">
                <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--mute)]">
                  BADGE FREELANCER ANDA
                </div>
                <div className="space-y-2.5">
                  <div className="p-4 rounded-[16px] bg-[var(--surface)] border border-[var(--line)] flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <BadgeCheck aria-hidden="true" className="w-4 h-4 text-[#ff6a3d]" />
                      <div>
                        <div className="text-xs font-medium text-[var(--ink)]">Terverifikasi Premium</div>
                        <div className="text-[11px] text-[var(--mute)]">
                          Aktif dengan langganan 79K / 199K / 399K
                        </div>
                      </div>
                    </div>
                    <span className={`font-mono text-[10px] px-2.5 py-0.5 rounded-full border ${
                      myBadges.some((b) => b.id === 'verified_premium')
                        ? 'border-[#ff6a3d]/30 bg-[#ff6a3d]/10 text-[#ff6a3d]'
                        : 'border-[var(--line)] text-[var(--mute)]'
                    }`}>
                      {myBadges.some((b) => b.id === 'verified_premium') ? 'AKTIF' : 'BELUM'}
                    </span>
                  </div>

                  <div className="p-4 rounded-[16px] bg-[var(--surface)] border border-[var(--line)] flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Award aria-hidden="true" className="w-4 h-4 text-[#ff6a3d]" />
                      <div>
                        <div className="text-xs font-medium text-[var(--ink)]">Badge PRO</div>
                        <div className="text-[11px] text-[var(--mute)]">
                          Total proyek selesai &gt; Rp 100 Juta
                        </div>
                      </div>
                    </div>
                    <span className={`font-mono text-[10px] px-2.5 py-0.5 rounded-full border ${
                      myBadges.some((b) => b.id === 'pro_100m')
                        ? 'border-[#ff6a3d]/30 bg-[#ff6a3d]/10 text-[#ff6a3d]'
                        : 'border-[var(--line)] text-[var(--mute)]'
                    }`}>
                      {myBadges.some((b) => b.id === 'pro_100m') ? 'DIRAIH' : 'TERKUNCI'}
                    </span>
                  </div>

                  <div className="p-4 rounded-[16px] bg-[var(--surface)] border border-[var(--line)] flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Crown aria-hidden="true" className="w-4 h-4 text-[#ff6a3d]" />
                      <div>
                        <div className="text-xs font-medium text-[var(--ink)]">Badge VIP</div>
                        <div className="text-[11px] text-[var(--mute)]">
                          Total proyek selesai &gt; Rp 1 Miliar
                        </div>
                      </div>
                    </div>
                    <span className={`font-mono text-[10px] px-2.5 py-0.5 rounded-full border ${
                      myBadges.some((b) => b.id === 'vip_1b')
                        ? 'border-[#ff6a3d]/30 bg-[#ff6a3d]/10 text-[#ff6a3d]'
                        : 'border-[var(--line)] text-[var(--mute)]'
                    }`}>
                      {myBadges.some((b) => b.id === 'vip_1b') ? 'DIRAIH' : 'TERKUNCI'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-[var(--line)] space-y-3">
                <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--mute)]">
                  TAWARAN REKRUT LANGSUNG MASUK ({myRecruitmentsReceived.length})
                </div>
                {myRecruitmentsReceived.length === 0 ? (
                  <p className="text-xs text-[var(--mute)]">
                    Belum ada tawaran rekrut langsung yang masuk ke akun Anda.
                  </p>
                ) : (
                  myRecruitmentsReceived.map((offer) => (
                    <div
                      key={offer.id}
                      className="p-4 rounded-[18px] bg-[var(--surface)] border border-[var(--line)] space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-[var(--ink)]">{offer.projectTitle}</span>
                        <span className="font-mono text-[10px] px-2.5 py-0.5 rounded-full border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)]">
                          {offer.status.toUpperCase()}
                        </span>
                      </div>
                      <div className="font-mono text-xs text-[var(--mute)]">
                        Dari: {offer.ownerName} · {offer.roleName} ·{' '}
                        {formatRupiah(offer.hourlyRate)}/j × {offer.estimatedHours}j ={' '}
                        <strong className="text-[var(--ink)]">{formatRupiah(offer.totalOfferAmount)}</strong>
                      </div>
                      <div className="text-[11px] text-[var(--mute)]">
                        Pembayaran:{' '}
                        {offer.paymentMethod === 'manual_external'
                          ? 'Manual / Luar Prolab (Persetujuan Bersama)'
                          : 'Otomatis Escrow Prolab'}
                      </div>
                      {offer.message && (
                        <p className="text-xs text-[var(--mute)]">
                          &ldquo;{offer.message}&rdquo;
                        </p>
                      )}
                      {offer.status === 'pending' && (
                        <div className="space-y-2.5 pt-2 border-t border-[var(--line)]">
                          <label className="flex items-start gap-2 text-[11px] text-[var(--mute)] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(incomingAgreeMap[offer.id])}
                              onChange={(e) =>
                                setIncomingAgreeMap((prev) => ({
                                  ...prev,
                                  [offer.id]: e.target.checked,
                                }))
                              }
                              className="mt-0.5 w-3.5 h-3.5 accent-[#ff6a3d]"
                            />
                            <span>
                              Saya menyetujui metode pembayaran (
                              {offer.paymentMethod === 'manual_external'
                                ? 'Manual / Luar Prolab'
                                : 'Escrow Otomatis'}
                              ) secara bersama.
                            </span>
                          </label>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              disabled={busyOfferId === offer.id}
                              onClick={() => void handleRespondOffer(offer.id, 'accepted')}
                              className="min-h-[36px] px-4 py-1.5 rounded-full bg-[var(--btn)] text-[var(--btnink)] text-xs font-medium"
                            >
                              Terima
                            </button>
                            <button
                              type="button"
                              disabled={busyOfferId === offer.id}
                              onClick={() => void handleRespondOffer(offer.id, 'declined')}
                              className="min-h-[36px] px-4 py-1.5 rounded-full border border-[var(--line)] bg-[var(--bg)] text-xs font-medium text-[var(--ink)]"
                            >
                              Tolak
                            </button>
                          </div>
                        </div>
                      )}
                      {(offer.status === 'accepted' || offer.status === 'completed') && (
                        <div className="pt-2 border-t border-[var(--line)]">
                          <button
                            type="button"
                            onClick={() =>
                              void handleOpenChatForPartner({
                                projectId: offer.projectId,
                                projectTitle: offer.projectTitle,
                                ownerId: offer.ownerId,
                                ownerName: offer.ownerName,
                                freelancerId: offer.freelancerId,
                                freelancerName: offer.freelancerName,
                                sourceType: 'direct_recruitment',
                                recruitmentId: offer.id,
                              })
                            }
                            className="min-h-[38px] px-4 py-1.5 rounded-full bg-[var(--btn)] text-[var(--btnink)] text-xs font-medium inline-flex items-center gap-1.5"
                          >
                            <MessageSquare aria-hidden="true" className="w-3.5 h-3.5" />
                            <span>Buka Chat Proyek</span>
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB: FREELANCER BROWSE & BID PROJECTS                             */}
        {/* ================================================================= */}
        {activeTab === 'browse_projects' && isFreelancerAccount && (
          <div className="p-6 sm:p-8">
            <FreelancerBidTab
              onOpenProjectCode={onOpenProjectCode}
              onJumpToProfile={() => setActiveTab('freelance')}
              onFlashMessage={showSuccess}
            />
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB: RECRUITED-ONLY PROJECT CHAT                                  */}
        {/* ================================================================= */}
        {activeTab === 'chat' && (
          <div className="p-6 sm:p-8 space-y-4">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#ff6a3d] mb-1">
                KOMUNIKASI PROYEK TERREKRUT
              </div>
              <h2 className="text-2xl font-normal tracking-[-0.03em] text-[var(--ink)]">
                Chat Proyek
              </h2>
            </div>
            <ProjectChatPanel
              role={effectiveAccountRole}
              initialChatId={focusedChatId}
              myOwnedProjects={myOwnedProjects}
              assignedProjects={assignedProjects}
              myRecruitmentsSent={myRecruitmentsSent}
              myRecruitmentsReceived={myRecruitmentsReceived}
              onFlashMessage={showSuccess}
            />
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB: TEAM, CONTRACTS, CREATOR PROFILE & ADMIN PANEL               */}
        {/* ================================================================= */}
        {activeTab === 'team' && (
          <div className="p-6 sm:p-8">
            <TeamWorkspacePanel
              isCreator={!isFreelancerAccount}
              myOwnedProjects={myOwnedProjects}
              onUpgradePlan={() => {
                setSubMode('client');
                setActiveTab('subscription');
              }}
              onOpenProjectCode={onOpenProjectCode}
              onFeedback={(type, text) => setFeedback({ type, text })}
            />
          </div>
        )}

        {activeTab === 'contracts' && !isFreelancerAccount && (
          <div className="p-6 sm:p-8">
            <ContractGeneratorPanel
              myOwnedProjects={myOwnedProjects}
              preselectedProjectId={contractPreselectProjectId}
              onUpgradePlan={() => {
                setSubMode('client');
                setActiveTab('subscription');
              }}
              onFeedback={(type, text) => setFeedback({ type, text })}
            />
          </div>
        )}

        {activeTab === 'creator_profile' && !isFreelancerAccount && (
          <div className="p-6 sm:p-8">
            <CreatorProfileTab
              myOwnedProjects={myOwnedProjects}
              onOpenPublicProfile={() => {
                if (myPublicProfile) {
                  onOpenFreelancerProfile(
                    myPublicProfile.uid,
                    myPublicProfile.slug || myPublicProfile.displayName
                  );
                }
              }}
              onJumpToSubscription={() => {
                setSubMode('client');
                setActiveTab('subscription');
              }}
              onFeedback={(type, text) => setFeedback({ type, text })}
            />
          </div>
        )}

        {activeTab === 'admin' && isAdmin && (
          <div className="p-6 sm:p-8">
            <AdminReviewPanel onFlashMessage={showSuccess} />
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 5: WALLET (AUTO DEPOSIT & MANUAL ADMIN WITHDRAWAL 06:00-23:00)*/}
        {/* ================================================================= */}
        {activeTab === 'wallet' && (
          <div className="p-6 sm:p-8 space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Auto Deposit Card */}
              <form
                onSubmit={handleAutoDepositSubmit}
                className="p-6 rounded-[20px] border border-[var(--line)] bg-[var(--bg)]/40 space-y-4"
              >
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.06em] text-[#ff6a3d]">
                  <Wallet aria-hidden="true" className="w-4 h-4" />
                  <span>DEPOSIT OTOMATIS (24/7 INSTAN)</span>
                </div>
                <h3 className="text-xl font-normal tracking-[-0.02em] text-[var(--ink)]">
                  Isi Saldo Dompet Prolab
                </h3>
                <div>
                  <label className="block font-mono text-[11px] text-[var(--mute)] mb-1.5">
                    Nominal Deposit (Min. {formatRupiah(MIN_DEPOSIT_IDR)})
                  </label>
                  <input
                    type="number"
                    min={MIN_DEPOSIT_IDR}
                    step={10_000}
                    required
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(Number(e.target.value))}
                    className="w-full min-h-[42px] px-3.5 rounded-[14px] bg-[var(--surface)] border border-[var(--line)] focus:border-[var(--ink)] font-mono text-sm text-[var(--ink)] outline-none"
                  />
                  <div className="flex flex-wrap gap-2 mt-2.5">
                    {[100_000, 500_000, 1_000_000, 5_000_000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setDepositAmount(amt)}
                        className="px-3 py-1 rounded-full border border-[var(--line)] bg-[var(--surface)] hover:border-[var(--ink)] font-mono text-[11px] text-[var(--ink)] transition-colors"
                      >
                        +{formatRupiah(amt)}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block font-mono text-[11px] text-[var(--mute)] mb-1.5">
                    Metode Pembayaran Otomatis
                  </label>
                  <select
                    value={depositChannel}
                    onChange={(e) => setDepositChannel(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-[14px] bg-[var(--surface)] border border-[var(--line)] focus:border-[var(--ink)] text-xs text-[var(--ink)] outline-none"
                  >
                    <option value="Virtual Account BCA Otomatis">Virtual Account BCA</option>
                    <option value="Virtual Account Mandiri Otomatis">Virtual Account Mandiri</option>
                    <option value="QRIS Instant Prolab">QRIS Instant</option>
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={depositing}
                  className="min-h-[44px] w-full px-6 py-2.5 rounded-full bg-[var(--btn)] text-[var(--btnink)] hover:opacity-90 text-xs font-medium disabled:opacity-50 transition-opacity"
                >
                  {depositing ? 'Memproses...' : 'Konfirmasi Deposit Otomatis'}
                </button>
              </form>

              {/* Manual Admin Withdrawal Card */}
              <form
                onSubmit={handleManualWithdrawalSubmit}
                className="p-6 rounded-[20px] border border-[var(--line)] bg-[var(--bg)]/40 space-y-4"
              >
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--mute)]">
                  <Clock aria-hidden="true" className="w-4 h-4 text-[#ff6a3d]" />
                  <span>PENARIKAN MANUAL ADMIN (06:00 - 23:00 WIB)</span>
                </div>
                <h3 className="text-xl font-normal tracking-[-0.02em] text-[var(--ink)]">
                  Ajukan Penarikan Dana
                </h3>
                <div className="p-3.5 rounded-[14px] bg-[var(--surface)] border border-[var(--line)] text-xs text-[var(--mute)]">
                  {withdrawalStatus.statusMessage}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[11px] text-[var(--mute)] mb-1">
                      Nominal (Min. {formatRupiah(MIN_WITHDRAWAL_IDR)})
                    </label>
                    <input
                      type="number"
                      min={MIN_WITHDRAWAL_IDR}
                      step={10_000}
                      required
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(Number(e.target.value))}
                      className="w-full min-h-[40px] px-3 rounded-[12px] bg-[var(--surface)] border border-[var(--line)] focus:border-[var(--ink)] font-mono text-xs text-[var(--ink)] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] text-[var(--mute)] mb-1">
                      Bank / E-Wallet
                    </label>
                    <input
                      type="text"
                      required
                      value={withdrawBank}
                      onChange={(e) => setWithdrawBank(e.target.value)}
                      placeholder="BCA / Mandiri / GoPay"
                      className="w-full min-h-[40px] px-3 rounded-[12px] bg-[var(--surface)] border border-[var(--line)] focus:border-[var(--ink)] text-xs text-[var(--ink)] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] text-[var(--mute)] mb-1">
                      Nomor Rekening
                    </label>
                    <input
                      type="text"
                      required
                      value={withdrawAccNum}
                      onChange={(e) => setWithdrawAccNum(e.target.value)}
                      placeholder="Nomor rekening tujuan"
                      className="w-full min-h-[40px] px-3 rounded-[12px] bg-[var(--surface)] border border-[var(--line)] focus:border-[var(--ink)] font-mono text-xs text-[var(--ink)] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] text-[var(--mute)] mb-1">
                      Nama Pemilik Rekening
                    </label>
                    <input
                      type="text"
                      required
                      value={withdrawAccHolder}
                      onChange={(e) => setWithdrawAccHolder(e.target.value)}
                      placeholder="Sesuai buku tabungan"
                      className="w-full min-h-[40px] px-3 rounded-[12px] bg-[var(--surface)] border border-[var(--line)] focus:border-[var(--ink)] text-xs text-[var(--ink)] outline-none"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={withdrawing}
                  className="min-h-[44px] w-full px-6 py-2.5 rounded-full border border-[var(--ink)] text-[var(--ink)] hover:bg-[var(--btn)] hover:text-[var(--btnink)] text-xs font-medium transition-colors disabled:opacity-50"
                >
                  {withdrawing ? 'Mengajukan...' : 'Ajukan Penarikan Manual ke Admin'}
                </button>
              </form>
            </div>

            {/* Admin Manual Approval Queue */}
            {isAdmin && (
              <div className="p-6 rounded-[20px] border border-[#ff6a3d]/30 bg-[#ff6a3d]/5 space-y-4">
                <div className="font-mono text-xs text-[#ff6a3d] font-medium">
                  ANTREAN VERIFIKASI PENARIKAN ADMIN ({adminPendingWithdrawals.length})
                </div>
                {adminPendingWithdrawals.length === 0 ? (
                  <p className="text-xs text-[var(--mute)]">
                    Tidak ada pengajuan penarikan manual yang menunggu persetujuan.
                  </p>
                ) : (
                  adminPendingWithdrawals.map((tx) => (
                    <div
                      key={tx.id}
                      className="p-4 rounded-[16px] border border-[var(--line)] bg-[var(--surface)] flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="text-xs space-y-1">
                        <div className="font-mono font-medium text-[var(--ink)]">
                          {tx.referenceCode} · {tx.userName} · {formatRupiah(tx.amount)}
                        </div>
                        <div className="text-[var(--mute)]">
                          {tx.bankName} · {tx.accountNumber} a.n. {tx.accountHolder}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={adminNotes[tx.id] || ''}
                          onChange={(e) =>
                            setAdminNotes((prev) => ({ ...prev, [tx.id]: e.target.value }))
                          }
                          placeholder="Catatan transfer / alasan tolak"
                          className="min-h-[36px] px-3 rounded-[12px] border border-[var(--line)] bg-[var(--bg)] text-xs text-[var(--ink)] outline-none"
                        />
                        <button
                          type="button"
                          disabled={busyAdminTxId === tx.id}
                          onClick={async () => {
                            setBusyAdminTxId(tx.id);
                            try {
                              await adminProcessWithdrawal(
                                tx,
                                'completed',
                                adminNotes[tx.id] || 'Transfer selesai oleh Admin.'
                              );
                              showSuccess(`Penarikan ${tx.referenceCode} disetujui.`);
                            } catch (err) {
                              showError(err, 'Gagal menyetujui penarikan.');
                            } finally {
                              setBusyAdminTxId(null);
                            }
                          }}
                          className="min-h-[36px] px-4 py-1.5 rounded-full bg-[var(--btn)] text-[var(--btnink)] text-xs font-medium"
                        >
                          Setujui
                        </button>
                        <button
                          type="button"
                          disabled={busyAdminTxId === tx.id}
                          onClick={async () => {
                            setBusyAdminTxId(tx.id);
                            try {
                              await adminProcessWithdrawal(
                                tx,
                                'rejected',
                                adminNotes[tx.id] || 'Data rekening tidak sesuai.'
                              );
                              showSuccess(`Penarikan ${tx.referenceCode} ditolak.`);
                            } catch (err) {
                              showError(err, 'Gagal menolak penarikan.');
                            } finally {
                              setBusyAdminTxId(null);
                            }
                          }}
                          className="min-h-[36px] px-3.5 py-1.5 rounded-full border border-[var(--line)] bg-[var(--bg)] text-xs font-medium text-[var(--ink)]"
                        >
                          Tolak
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Ledger History */}
            <div className="space-y-3">
              <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--mute)]">
                RIWAYAT TRANSAKSI DOMPET ({myWalletTransactions.length})
              </div>
              {myWalletTransactions.length === 0 ? (
                <div className="p-6 rounded-[18px] border border-[var(--line)] bg-[var(--bg)]/50 text-xs text-[var(--mute)]">
                  Belum ada riwayat transaksi.
                </div>
              ) : (
                <div className="rounded-[20px] border border-[var(--line)] bg-[var(--bg)]/40 divide-y divide-[var(--line)] overflow-hidden">
                  {myWalletTransactions.map((tx) => (
                    <div
                      key={tx.id}
                      className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <div className="font-mono font-medium text-[var(--ink)]">
                          {tx.referenceCode} ·{' '}
                          {tx.type === 'deposit_auto'
                            ? 'Deposit Otomatis'
                            : tx.type === 'escrow_deposit'
                            ? 'Deposit Wajib Escrow'
                            : tx.type === 'escrow_refund'
                            ? 'Refund Pembatalan Proyek'
                            : tx.type === 'withdrawal_manual'
                            ? 'Penarikan Manual Admin'
                            : 'Langganan Prolab'}
                        </div>
                        <div className="text-[var(--mute)]">
                          {tx.note || tx.bankName} · {formatDateTimeId(tx.createdAtMs)}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 font-mono tabular-nums">
                        <span className={`font-medium ${tx.type === 'deposit_auto' || tx.type === 'escrow_refund' ? 'text-[#ff6a3d]' : 'text-[var(--ink)]'}`}>
                          {tx.type === 'deposit_auto' || tx.type === 'escrow_refund' ? '+' : '-'}
                          {formatRupiah(tx.amount)}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)]">
                          {tx.status.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 6: SEPARATED SUBSCRIPTIONS (FREELANCER VS PROJECT CREATOR)    */}
        {/* ================================================================= */}
        {activeTab === 'subscription' && (
          <div className="p-6 sm:p-8 space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#ff6a3d] mb-1">
                  {isFreelancerAccount
                    ? 'LANGGANAN KHUSUS AKUN FREELANCER'
                    : 'LANGGANAN KHUSUS PEMBUAT PROYEK'}
                </div>
                <h2 className="text-2xl font-normal tracking-[-0.03em] text-[var(--ink)]">
                  {isFreelancerAccount
                    ? 'Paket Berlangganan Freelancer (79K / 199K / 399K)'
                    : 'Paket Berlangganan Pembuat Proyek · ProlabMake'}
                </h2>
              </div>

              <div className="px-4 py-2 rounded-full border border-[var(--line)] bg-[var(--bg)] font-mono text-xs text-[var(--mute)]">
                Role Aktif: <span className="text-[var(--ink)]">{isFreelancerAccount ? 'Freelancer' : 'Pembuat Proyek'}</span>
              </div>
            </div>

            {isFreelancerAccount ? (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {FREELANCER_SUBSCRIPTION_PLANS.map((plan) => {
                    const isCurrent = userPrivate?.freelancerPlan === plan.id;
                    const isFeatured = plan.id === 'freelancer_199k';
                    return (
                      <div
                        key={plan.id}
                        className={`p-7 rounded-[24px] border flex flex-col justify-between gap-6 ${
                          isFeatured
                            ? 'prolab-panel-dark border-transparent'
                            : 'bg-[var(--bg)]/60 border-[var(--line)] text-[var(--ink)]'
                        }`}
                      >
                        <div className="relative z-10 space-y-4">
                          <div className="flex items-center justify-between font-mono text-[11px]">
                            <span className="opacity-75">{plan.name.toUpperCase()}</span>
                            <span className="inline-flex items-center gap-1 text-[#ff6a3d]">
                              <ShieldCheck aria-hidden="true" className="w-3.5 h-3.5" />
                              <span>VERIFIED</span>
                            </span>
                          </div>
                          <div>
                            <div className="text-3xl font-mono font-medium tabular-nums">
                              {plan.priceLabel}
                              <span className="text-xs opacity-70"> / bulan</span>
                            </div>
                            <div className="font-mono text-xs mt-1 font-medium text-[#ff6a3d]">
                              {plan.winRateLabel}
                            </div>
                          </div>
                          <p className="text-xs opacity-80 leading-relaxed">{plan.description}</p>
                          <ul className="space-y-2 pt-3 border-t border-current/15 text-xs">
                            {plan.features.map((f, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <Check aria-hidden="true" className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#ff6a3d]" />
                                <span>{f}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <button
                          type="button"
                          disabled={isCurrent || busyPlanId === `freelancer_${plan.id}`}
                          onClick={() => void handleActivateFreelancerPlan(plan.id)}
                          className={`relative z-10 min-h-[44px] w-full px-4 py-2.5 rounded-full text-xs font-medium transition-opacity disabled:opacity-50 ${
                            isFeatured
                              ? 'bg-white text-[#0c0c0c] hover:opacity-90'
                              : 'bg-[var(--btn)] text-[var(--btnink)] hover:opacity-90'
                          }`}
                        >
                          {isCurrent
                            ? 'Paket Aktif Saat Ini'
                            : busyPlanId === `freelancer_${plan.id}`
                            ? 'Mengaktifkan...'
                            : `Aktifkan ${plan.priceLabel}/bln`}
                        </button>
                      </div>
                    );
                  })}
                </div>

                {userPrivate?.freelancerPlan !== 'free' && (
                  <div className="flex items-center justify-between p-4 rounded-[16px] border border-[var(--line)] bg-[var(--bg)]/60 text-xs">
                    <span className="text-[var(--mute)]">
                      Ingin menonaktifkan langganan Freelancer Premium?
                    </span>
                    <button
                      type="button"
                      disabled={busyPlanId === 'freelancer_free'}
                      onClick={() => void handleActivateFreelancerPlan('free')}
                      className="font-mono underline text-[var(--ink)]"
                    >
                      Kembali ke Freelancer Gratis
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {SUBSCRIPTION_PLANS.map((plan) => {
                  const isCurrent = userPrivate?.subscriptionPlan === plan.id;
                  const isFeatured = plan.id === 'growth_329k';
                  return (
                    <div
                      key={plan.id}
                      className={`p-6 rounded-[24px] border flex flex-col justify-between gap-6 ${
                        isFeatured
                          ? 'prolab-panel-dark border-transparent'
                          : 'bg-[var(--bg)]/60 border-[var(--line)] text-[var(--ink)]'
                      }`}
                    >
                      <div className="relative z-10 space-y-4">
                        <div>
                          <div className="flex items-center justify-between font-mono text-[11px]">
                            <span className="font-semibold">{plan.name.toUpperCase()}</span>
                            <Briefcase aria-hidden="true" className="w-3.5 h-3.5 text-[#ff6a3d]" />
                          </div>
                          <div className="text-[11px] opacity-75 mt-1">{plan.targetAudience}</div>
                        </div>
                        <div>
                          <div className="text-2xl font-mono font-medium tabular-nums">
                            {plan.priceLabel}
                            <span className="text-xs opacity-70">
                              {plan.priceMonthly > 0 ? ' / bln' : ' / selamanya'}
                            </span>
                          </div>
                          <div className="font-mono text-xs mt-1 text-[#ff6a3d]">{plan.quotaLabel}</div>
                        </div>
                        <div className="space-y-2 pt-3 border-t border-current/15 text-[11px]">
                          <div>
                            <span className="opacity-70 block font-mono text-[10px]">
                              FEE ESCROW (REKBER)
                            </span>
                            <span className="font-mono font-medium">{plan.escrowFeeSummary}</span>
                          </div>
                          <div>
                            <span className="opacity-70 block font-mono text-[10px]">
                              PEMBAYARAN MANUAL
                            </span>
                            <span>{plan.manualPaymentLabel}</span>
                          </div>
                          <div>
                            <span className="opacity-70 block font-mono text-[10px]">
                              PROJECT BOOST
                            </span>
                            <span className="font-mono font-medium">{plan.boostLabel}</span>
                          </div>
                          <div>
                            <span className="opacity-70 block font-mono text-[10px]">
                              FITUR TEAM
                            </span>
                            <span className="font-mono font-medium">{plan.teamLabel}</span>
                          </div>
                          <div>
                            <span className="opacity-70 block font-mono text-[10px]">
                              AUTO GENERATE CONTRACT
                            </span>
                            <span className="font-mono font-medium">{plan.contractLabel}</span>
                          </div>
                        </div>
                        <ul className="space-y-2 pt-3 border-t border-current/15 text-xs">
                          {plan.features.map((f, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <Check aria-hidden="true" className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#ff6a3d]" />
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        type="button"
                        disabled={isCurrent || busyPlanId === `creator_${plan.id}`}
                        onClick={() => void handleActivateCreatorPlan(plan.id)}
                        className={`relative z-10 min-h-[42px] w-full px-4 py-2 rounded-full text-xs font-medium transition-opacity disabled:opacity-50 ${
                          isFeatured
                            ? 'bg-white text-[#0c0c0c] hover:opacity-90'
                            : 'bg-[var(--btn)] text-[var(--btnink)] hover:opacity-90'
                        }`}
                      >
                        {isCurrent
                          ? 'Paket Aktif'
                          : busyPlanId === `creator_${plan.id}`
                          ? 'Memproses...'
                          : plan.id === 'free'
                          ? 'Pilih Gratis'
                          : `Aktifkan ${plan.priceLabel}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
        </div>
      </div>
    </section>
  );
};
