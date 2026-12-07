import React, { createContext, useContext, useEffect, useState, useCallback, useMemo, useRef } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  AccountRole,
  BlacklistedEmailRecord,
  CancellationRequestRecord,
  DirectRecruitmentOffer,
  FirestoreBidRecord,
  FirestoreProjectRecord,
  FreelancerReviewRecord,
  FreelancerSubscriptionPlanId,
  FreelanceRoleType,
  HourlyProjectFormInput,
  ModerationLogRecord,
  PaymentAgreementMethod,
  ProjectChatMessage,
  ProjectChatThread,
  ProjectContractRecord,
  ProjectHistoryItem,
  ProjectTeamRecord,
  PublicFreelancerProfile,
  StarterOnboardingInput,
  SubscriptionPlanId,
  TeamMemberItem,
  UserPrivateProfile,
  WalletTransactionRecord,
} from '../types/prolab';
import {
  buildAutoProjectContract,
  buildProjectChatId,
  calculateCancellationBreakdown,
  calculateMultiRoleProjectSummary,
  calculateProjectPlatformFeeRate,
  canRecruitUserDirectly,
  detectProhibitedProjectContent,
  evaluateModerationAction,
  getContractQuotaStatus,
  getCurrentMonthKey,
  getFreelancerPlanSpec,
  getMonthlyQuotaStatus,
  getProjectBoostStatus,
  getSubscriptionPlanSpec,
  getTeamCapacityStatus,
  isProlabTeamAccount,
  makeProfileSlug,
  mapStarterCategoryToFreelanceRole,
  MAX_BID_HOURLY_RATE_MAX_IDR,
  MAX_BID_HOURLY_RATE_MIN_EXCLUSIVE_IDR,
  MIN_DEPOSIT_IDR,
  MIN_ESCROW_DEPOSIT_PERCENT,
  MIN_HOURLY_RATE_IDR,
  toEmailBlacklistKey,
  validateCustomRoleTitle,
  validateEscrowDepositWallet,
  validateFreelancerProfileCompleteness,
  validateHourlyProjectInput,
  validateStarterOnboarding,
  validateTeamMemberInput,
  validateWithdrawalInput,
} from '../utils/marketplaceLogic';

const BOOTSTRAPPED_ADMIN_EMAIL = 'weply.my.id@gmail.com';

function tsToMs(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number') return val;
  return Date.now();
}

function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`;
}

export interface FirebaseAppContextValue {
  authReady: boolean;
  firebaseUser: User | null;
  userPrivate: UserPrivateProfile | null;
  myPublicProfile: PublicFreelancerProfile | null;
  publicProfiles: PublicFreelancerProfile[];
  firestoreProjects: FirestoreProjectRecord[];
  assignedProjects: FirestoreProjectRecord[];
  myRecruitmentsSent: DirectRecruitmentOffer[];
  myRecruitmentsReceived: DirectRecruitmentOffer[];
  myProjectChats: ProjectChatThread[];
  myOwnedTeam: ProjectTeamRecord | null;
  memberTeams: ProjectTeamRecord[];
  teamSharedProjects: FirestoreProjectRecord[];
  myProjectContracts: ProjectContractRecord[];
  myCancellationRequests: CancellationRequestRecord[];
  adminPendingCancellations: CancellationRequestRecord[];
  myWalletTransactions: WalletTransactionRecord[];
  adminPendingWithdrawals: WalletTransactionRecord[];
  freelancerReviews: FreelancerReviewRecord[];
  myModerationLogs: ModerationLogRecord[];
  blacklistRecord: BlacklistedEmailRecord | null;
  isBlacklisted: boolean;
  isAdmin: boolean;
  needsOnboarding: boolean;
  authLoading: boolean;
  authError: string | null;
  projectsCreatedThisMonth: number;
  signInWithGoogle: () => Promise<boolean>;
  logout: () => Promise<void>;
  completeStarterOnboarding: (input: StarterOnboardingInput) => Promise<AccountRole>;
  updateMyFreelanceProfile: (updates: {
    displayName: string;
    freelanceEnabled: boolean;
    freelanceRole: string;
    customRoleTitle: string;
    hourlyRate: number;
    experienceYears: number;
    location: string;
    bio: string;
    skills: string[];
  }) => Promise<void>;
  updateMyCreatorProfile: (updates: {
    displayName: string;
    companyName: string;
    industry: string;
    location: string;
    bio: string;
  }) => Promise<void>;
  createDashboardProject: (
    input: HourlyProjectFormInput
  ) => Promise<FirestoreProjectRecord>;
  sendDirectRecruitmentOffer: (input: {
    project: FirestoreProjectRecord;
    freelancer: PublicFreelancerProfile;
    roleName: string;
    hourlyRate: number;
    estimatedHours: number;
    paymentMethod: PaymentAgreementMethod;
    message: string;
  }) => Promise<void>;
  respondToRecruitmentOffer: (
    recruitmentId: string,
    decision: 'accepted' | 'declined',
    freelancerPaymentAgreed: boolean
  ) => Promise<void>;
  cancelRecruitmentOffer: (recruitmentId: string) => Promise<void>;
  markProjectCompleted: (projectId: string) => Promise<void>;
  markRecruitmentCompleted: (recruitmentId: string) => Promise<void>;
  submitFreelancerReview: (input: {
    freelancerId: string;
    projectId: string;
    projectTitle: string;
    projectValue: number;
    roleName: string;
    rating: number;
    comment: string;
    sourceType: 'bid_project' | 'direct_recruitment';
    recruitmentId?: string;
  }) => Promise<void>;
  submitProjectBid: (input: {
    projectId: string;
    projectOwnerId: string;
    roleName: string;
    hourlyRate: number;
    estimatedHours: number;
    paymentMethod: PaymentAgreementMethod;
    mutualAgreementAccepted: boolean;
    coverLetter: string;
    projectFeeRatePercent: number;
    maxBidHourlyRate?: number;
  }) => Promise<void>;
  fetchBidsForProject: (projectId: string) => Promise<FirestoreBidRecord[]>;
  updateBidDecision: (
    projectId: string,
    bid: FirestoreBidRecord,
    status: 'accepted' | 'rejected'
  ) => Promise<void>;
  ensureProjectChatThread: (input: {
    projectId: string;
    projectTitle: string;
    ownerId: string;
    ownerName: string;
    freelancerId: string;
    freelancerName: string;
    sourceType: 'bid_project' | 'direct_recruitment';
    recruitmentId?: string;
  }) => Promise<string>;
  subscribeChatMessages: (
    chat: ProjectChatThread,
    onMessages: (messages: ProjectChatMessage[]) => void
  ) => () => void;
  sendProjectChatMessage: (chat: ProjectChatThread, text: string) => Promise<void>;
  submitProjectCancellationRequest: (
    project: FirestoreProjectRecord,
    reason: string
  ) => Promise<void>;
  adminProcessCancellation: (
    req: CancellationRequestRecord,
    decision: 'approved_refunded' | 'rejected',
    adminNote: string
  ) => Promise<void>;
  activateSubscriptionPlan: (planId: SubscriptionPlanId) => Promise<void>;
  activateFreelancerPlan: (planId: FreelancerSubscriptionPlanId) => Promise<void>;
  createAutoDeposit: (amount: number, channelLabel: string) => Promise<void>;
  requestManualWithdrawal: (input: {
    amount: number;
    bankName: string;
    accountNumber: string;
    accountHolder: string;
  }) => Promise<void>;
  adminProcessWithdrawal: (
    tx: WalletTransactionRecord,
    decision: 'completed' | 'rejected',
    adminNote: string
  ) => Promise<void>;
  boostProject: (projectId: string) => Promise<void>;
  saveTeamWorkspace: (input: { name: string; members: TeamMemberItem[] }) => Promise<void>;
  generateProjectContract: (input: {
    project: FirestoreProjectRecord;
    clientEntityName: string;
    jurisdictionCity: string;
    customClauses: string;
  }) => Promise<ProjectContractRecord>;
  finalizeProjectContract: (contractId: string) => Promise<void>;
}

const FirebaseAuthContext = createContext<FirebaseAppContextValue | null>(null);

export const FirebaseAuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [userPrivate, setUserPrivate] = useState<UserPrivateProfile | null>(null);
  const [publicProfiles, setPublicProfiles] = useState<PublicFreelancerProfile[]>([]);
  const [publicProjects, setPublicProjects] = useState<FirestoreProjectRecord[]>([]);
  const [myPrivateProjects, setMyPrivateProjects] = useState<FirestoreProjectRecord[]>([]);
  const [assignedProjects, setAssignedProjects] = useState<FirestoreProjectRecord[]>([]);
  const [myRecruitmentsSent, setMyRecruitmentsSent] = useState<DirectRecruitmentOffer[]>([]);
  const [myRecruitmentsReceived, setMyRecruitmentsReceived] = useState<DirectRecruitmentOffer[]>([]);
  const [ownerProjectChats, setOwnerProjectChats] = useState<ProjectChatThread[]>([]);
  const [freelancerProjectChats, setFreelancerProjectChats] = useState<ProjectChatThread[]>([]);
  const [myOwnedTeam, setMyOwnedTeam] = useState<ProjectTeamRecord | null>(null);
  const [memberTeams, setMemberTeams] = useState<ProjectTeamRecord[]>([]);
  const [teamSharedProjects, setTeamSharedProjects] = useState<FirestoreProjectRecord[]>([]);
  const [ownerContracts, setOwnerContracts] = useState<ProjectContractRecord[]>([]);
  const [freelancerContracts, setFreelancerContracts] = useState<ProjectContractRecord[]>([]);
  const [myCancellationRequests, setMyCancellationRequests] = useState<CancellationRequestRecord[]>([]);
  const [adminPendingCancellations, setAdminPendingCancellations] = useState<CancellationRequestRecord[]>([]);
  const [myWalletTransactions, setMyWalletTransactions] = useState<WalletTransactionRecord[]>([]);
  const [adminPendingWithdrawals, setAdminPendingWithdrawals] = useState<WalletTransactionRecord[]>([]);
  const [freelancerReviews, setFreelancerReviews] = useState<FreelancerReviewRecord[]>([]);
  const [myModerationLogs, setMyModerationLogs] = useState<ModerationLogRecord[]>([]);
  const [blacklistRecord, setBlacklistRecord] = useState<BlacklistedEmailRecord | null>(null);

  const isAdmin = Boolean(
    firebaseUser?.emailVerified &&
      firebaseUser?.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL
  );

  const isBlacklisted = Boolean(blacklistRecord || userPrivate?.isBlacklisted);
  const needsOnboarding = Boolean(
    firebaseUser && userPrivate && userPrivate.onboardingCompleted !== true
  );

  const assertNotBlacklisted = useCallback(() => {
    if (isBlacklisted) {
      throw new Error(
        'Akun & email Anda masuk daftar blacklist permanen Prolab akibat pelanggaran berulang konten perjudian/pornografi dan tidak dapat menggunakan layanan dalam role apa pun.'
      );
    }
  }, [isBlacklisted]);

  const ensureInFlightRef = useRef<Map<string, Promise<void>>>(new Map());
  const provisionedUidsRef = useRef<Set<string>>(new Set());

  // Provision user documents on first Google sign-in (deduplicated to prevent concurrent create->update race)
  const ensureUserDocuments = useCallback(async (user: User) => {
    const uid = user.uid;
    if (provisionedUidsRef.current.has(uid)) {
      return;
    }
    const existingPromise = ensureInFlightRef.current.get(uid);
    if (existingPromise) {
      return existingPromise;
    }

    const provisionPromise = (async () => {
      const safeDisplayName = (
        (user.displayName || '').trim() ||
        (user.email?.split('@')[0] || '').trim() ||
        'Pengguna Prolab'
      ).slice(0, 100);
      const safeEmail = ((user.email || '').trim() || `${uid}@prolab.local`).slice(0, 180);
      const safePhoto = (user.photoURL || '').trim().slice(0, 500);
      const slug = makeProfileSlug(safeDisplayName);

      // Check email blacklist first
      const emailKey = toEmailBlacklistKey(safeEmail);
      try {
        const blSnap = await getDoc(doc(db, 'blacklistedEmails', emailKey));
        if (blSnap.exists()) {
          const d = blSnap.data();
          setBlacklistRecord({
            emailKey: String(d.emailKey || emailKey),
            userId: String(d.userId || uid),
            email: String(d.email || safeEmail),
            reason: String(d.reason || 'Pelanggaran berulang konten terlarang.'),
            firstViolationMonth: String(d.firstViolationMonth || ''),
            secondViolationMonth: String(d.secondViolationMonth || ''),
            deletionNoticeSentAtMs: tsToMs(d.deletionNoticeSentAt),
            scheduledDeletionAtMs: tsToMs(d.scheduledDeletionAt),
            createdAtMs: tsToMs(d.createdAt),
          });
          provisionedUidsRef.current.add(uid);
          return;
        } else {
          setBlacklistRecord(null);
        }
      } catch {
        // Ignore if permission rules reject non-existent check on unverified account
      }

      const userRef = doc(db, 'users', uid);
      try {
        const userSnap = await getDoc(userRef);
        if (!userSnap.exists()) {
          await setDoc(userRef, {
            uid,
            email: safeEmail,
            displayName: safeDisplayName,
            onboardingCompleted: false,
            subscriptionPlan: 'free',
            freelancerPlan: 'free',
            walletBalance: 0,
            moderationStrikes: 0,
            isBlacklisted: false,
            boostCreditsUsed: 0,
            contractsGeneratedCount: 0,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        // If another tab created users/{uid} concurrently, confirm it exists before surfacing error
        let alreadyExists = false;
        try {
          const retrySnap = await getDoc(userRef);
          alreadyExists = retrySnap.exists();
        } catch {
          alreadyExists = false;
        }
        if (!alreadyExists) {
          handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
        }
      }

      const publicRef = doc(db, 'publicProfiles', uid);
      try {
        const pubSnap = await getDoc(publicRef);
        if (!pubSnap.exists()) {
          await setDoc(publicRef, {
            uid,
            slug,
            displayName: safeDisplayName,
            photoURL: safePhoto,
            freelanceEnabled: false,
            isDirectoryVisible: true,
            freelanceRole: 'Pengguna Prolab',
            customRoleTitle: '',
            hourlyRate: 0,
            location: 'Jakarta, Indonesia',
            bio: '',
            skills: [],
            experienceYears: 1,
            freelancerPlan: 'free',
            isVerifiedPremium: false,
            isProlabTeam: isProlabTeamAccount({ uid, email: safeEmail }),
            totalProjectEarnings: 0,
            ratingAverage: 0,
            ratingCount: 0,
            projectHistory: [],
            completedProjects: 0,
            onTimeRate: '100%',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        let alreadyExists = false;
        try {
          const retrySnap = await getDoc(publicRef);
          alreadyExists = retrySnap.exists();
        } catch {
          alreadyExists = false;
        }
        if (!alreadyExists) {
          handleFirestoreError(error, OperationType.WRITE, `publicProfiles/${uid}`);
        }
      }

      provisionedUidsRef.current.add(uid);
    })().finally(() => {
      ensureInFlightRef.current.delete(uid);
    });

    ensureInFlightRef.current.set(uid, provisionPromise);
    return provisionPromise;
  }, []);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          await ensureUserDocuments(user);
        } catch (err) {
          console.error('Failed provisioning user docs:', err);
        }
      } else {
        provisionedUidsRef.current.clear();
        ensureInFlightRef.current.clear();
        setUserPrivate(null);
        setBlacklistRecord(null);
        setMyPrivateProjects([]);
        setAssignedProjects([]);
        setMyRecruitmentsSent([]);
        setMyRecruitmentsReceived([]);
        setOwnerProjectChats([]);
        setFreelancerProjectChats([]);
        setMyOwnedTeam(null);
        setMemberTeams([]);
        setTeamSharedProjects([]);
        setOwnerContracts([]);
        setFreelancerContracts([]);
        setMyCancellationRequests([]);
        setAdminPendingCancellations([]);
        setMyWalletTransactions([]);
        setAdminPendingWithdrawals([]);
        setMyModerationLogs([]);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, [ensureUserDocuments]);

  // Public directory, public projects, and public freelancer reviews listeners
  useEffect(() => {
    const qProfiles = query(
      collection(db, 'publicProfiles'),
      where('isDirectoryVisible', '==', true)
    );
    const unsubProfiles = onSnapshot(
      qProfiles,
      (snap) => {
        const list: PublicFreelancerProfile[] = snap.docs.map((d) => {
          const data = d.data();
          const name = String(data.displayName || 'Talenta Prolab');
          return {
            uid: String(data.uid || d.id),
            slug: String(data.slug || makeProfileSlug(name)),
            displayName: name,
            photoURL: String(data.photoURL || ''),
            accountRole:
              data.accountRole === 'creator' || data.accountRole === 'freelancer'
                ? data.accountRole
                : undefined,
            companyName: data.companyName ? String(data.companyName) : undefined,
            industry: data.industry ? String(data.industry) : undefined,
            creatorPlan: data.creatorPlan
              ? (data.creatorPlan as SubscriptionPlanId)
              : undefined,
            freelanceEnabled: Boolean(data.freelanceEnabled),
            isDirectoryVisible: Boolean(data.isDirectoryVisible),
            freelanceRole: String(data.freelanceRole || 'Fullstack Developer'),
            primarySkillCategory: data.primarySkillCategory
              ? String(data.primarySkillCategory)
              : undefined,
            customRoleTitle: String(data.customRoleTitle || ''),
            hourlyRate: Number(data.hourlyRate ?? 0),
            location: String(data.location || 'Indonesia'),
            bio: String(data.bio || ''),
            skills: Array.isArray(data.skills) ? data.skills.map(String) : [],
            experienceYears: Number(data.experienceYears || 2),
            freelancerPlan: (data.freelancerPlan || 'free') as FreelancerSubscriptionPlanId,
            isVerifiedPremium: Boolean(data.isVerifiedPremium),
            isProlabTeam:
              Boolean(data.isProlabTeam) ||
              isProlabTeamAccount({ uid: String(data.uid || d.id) }),
            totalProjectEarnings: Number(data.totalProjectEarnings || 0),
            ratingAverage: Number(data.ratingAverage || 0),
            ratingCount: Number(data.ratingCount || 0),
            projectHistory: Array.isArray(data.projectHistory)
              ? (data.projectHistory as ProjectHistoryItem[])
              : [],
            completedProjects: Number(data.completedProjects || 0),
            onTimeRate: String(data.onTimeRate || '100%'),
            createdAtMs: tsToMs(data.createdAt),
            updatedAtMs: tsToMs(data.updatedAt),
          };
        });
        list.sort(
          (a, b) =>
            Number(b.isVerifiedPremium) - Number(a.isVerifiedPremium) ||
            Number(b.freelanceEnabled) - Number(a.freelanceEnabled) ||
            b.totalProjectEarnings - a.totalProjectEarnings ||
            b.updatedAtMs - a.updatedAtMs
        );
        setPublicProfiles(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'publicProfiles');
      }
    );

    const qProjects = query(
      collection(db, 'projects'),
      where('visibility', '==', 'public')
    );
    const unsubProjects = onSnapshot(
      qProjects,
      (snap) => {
        const list: FirestoreProjectRecord[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: String(data.id || d.id),
            code: String(data.code || 'PRB-0001'),
            ownerId: String(data.ownerId || ''),
            ownerName: String(data.ownerName || 'Klien Prolab'),
            title: String(data.title || ''),
            description: String(data.description || ''),
            category: data.category || 'Web Dev',
            recruitmentMode: data.recruitmentMode || 'open_bidding',
            singlePersonOnly: Boolean(data.singlePersonOnly),
            roles: Array.isArray(data.roles) ? data.roles : [],
            minHourlyRate: Number(data.minHourlyRate || MIN_HOURLY_RATE_IDR),
            maxBidHourlyRate: Number(data.maxBidHourlyRate || 250_000),
            totalEstimatedBudget: Number(data.totalEstimatedBudget || 0),
            feeRatePercent: Number(data.feeRatePercent ?? 5),
            paymentMethod: data.paymentMethod || 'auto_escrow',
            escrowDepositPercent:
              typeof data.escrowDepositPercent === 'number' ? data.escrowDepositPercent : undefined,
            escrowDepositAmount:
              typeof data.escrowDepositAmount === 'number' ? data.escrowDepositAmount : undefined,
            escrowDepositStatus: data.escrowDepositStatus || undefined,
            cancellationStatus: data.cancellationStatus || 'none',
            mutualAgreementNote: String(data.mutualAgreementNote || ''),
            monthKey: String(data.monthKey || getCurrentMonthKey()),
            status: data.status || 'open',
            violationReason: data.violationReason ? String(data.violationReason) : undefined,
            assignedFreelancerId: data.assignedFreelancerId
              ? String(data.assignedFreelancerId)
              : undefined,
            assignedFreelancerName: data.assignedFreelancerName
              ? String(data.assignedFreelancerName)
              : undefined,
            ratedByOwner: Boolean(data.ratedByOwner),
            visibility: data.visibility || 'public',
            bidsCount: Number(data.bidsCount || 0),
            deadlineDays: Number(data.deadlineDays || 14),
            isBoosted: Boolean(data.isBoosted),
            boostedAtMs: data.boostedAt ? tsToMs(data.boostedAt) : undefined,
            teamMemberEmails: Array.isArray(data.teamMemberEmails)
              ? data.teamMemberEmails.map(String)
              : [],
            createdAtMs: tsToMs(data.createdAt),
            updatedAtMs: tsToMs(data.updatedAt),
          };
        });
        setPublicProjects(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'projects');
      }
    );

    const qReviews = query(
      collection(db, 'freelancerReviews'),
      where('rating', '>=', 1)
    );
    const unsubReviews = onSnapshot(
      qReviews,
      (snap) => {
        const list: FreelancerReviewRecord[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              freelancerId: String(data.freelancerId || ''),
              reviewerId: String(data.reviewerId || ''),
              reviewerName: String(data.reviewerName || 'Pemilik Proyek'),
              projectId: String(data.projectId || ''),
              projectTitle: String(data.projectTitle || ''),
              projectValue: Number(data.projectValue || 0),
              rating: Number(data.rating || 5),
              comment: String(data.comment || ''),
              sourceType: (data.sourceType || 'bid_project') as
                | 'bid_project'
                | 'direct_recruitment',
              createdAtMs: tsToMs(data.createdAt),
            };
          })
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setFreelancerReviews(list);
      },
      () => {
        // Non-fatal if empty/index warming
      }
    );

    return () => {
      unsubProfiles();
      unsubProjects();
      unsubReviews();
    };
  }, []);

  // Authenticated-only private listeners
  useEffect(() => {
    if (!authReady || !firebaseUser) return;
    const uid = firebaseUser.uid;
    const emailKey = toEmailBlacklistKey(firebaseUser.email || `${uid}@prolab.local`);

    const unsubBlacklist = onSnapshot(
      doc(db, 'blacklistedEmails', emailKey),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          setBlacklistRecord({
            emailKey: String(d.emailKey || emailKey),
            userId: String(d.userId || uid),
            email: String(d.email || firebaseUser.email || ''),
            reason: String(d.reason || 'Pelanggaran berulang konten terlarang.'),
            firstViolationMonth: String(d.firstViolationMonth || ''),
            secondViolationMonth: String(d.secondViolationMonth || ''),
            deletionNoticeSentAtMs: tsToMs(d.deletionNoticeSentAt),
            scheduledDeletionAtMs: tsToMs(d.scheduledDeletionAt),
            createdAtMs: tsToMs(d.createdAt),
          });
        } else {
          setBlacklistRecord(null);
        }
      },
      () => {
        // Ignore non-existent doc permission noise
      }
    );

    const unsubUser = onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setUserPrivate({
            uid: String(data.uid || uid),
            email: String(data.email || firebaseUser.email || ''),
            displayName: String(data.displayName || firebaseUser.displayName || 'Pengguna Prolab'),
            accountRole:
              data.accountRole === 'creator' || data.accountRole === 'freelancer'
                ? data.accountRole
                : undefined,
            onboardingCompleted: Boolean(data.onboardingCompleted),
            monthlyProjectVolume: data.monthlyProjectVolume
              ? String(data.monthlyProjectVolume)
              : undefined,
            primarySkillCategory: data.primarySkillCategory
              ? String(data.primarySkillCategory)
              : undefined,
            specialties: Array.isArray(data.specialties) ? data.specialties.map(String) : undefined,
            subscriptionPlan: (data.subscriptionPlan || 'free') as SubscriptionPlanId,
            freelancerPlan: (data.freelancerPlan || 'free') as FreelancerSubscriptionPlanId,
            walletBalance: Number(data.walletBalance || 0),
            moderationStrikes: Number(data.moderationStrikes || 0),
            lastViolationMonth: data.lastViolationMonth
              ? String(data.lastViolationMonth)
              : undefined,
            moderationWarning: data.moderationWarning
              ? String(data.moderationWarning)
              : undefined,
            deletionNoticeSentAtMs: data.deletionNoticeSentAt
              ? tsToMs(data.deletionNoticeSentAt)
              : undefined,
            scheduledDeletionAtMs: data.scheduledDeletionAt
              ? tsToMs(data.scheduledDeletionAt)
              : undefined,
            isBlacklisted: Boolean(data.isBlacklisted),
            boostCreditsUsed: Number(data.boostCreditsUsed || 0),
            contractsGeneratedCount: Number(data.contractsGeneratedCount || 0),
            createdAtMs: tsToMs(data.createdAt),
            updatedAtMs: tsToMs(data.updatedAt),
          });
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}`)
    );

    const mapProjectDoc = (d: { id: string; data: () => Record<string, unknown> }): FirestoreProjectRecord => {
      const data = d.data();
      return {
        id: String(data.id || d.id),
        code: String(data.code || 'PRB-0001'),
        ownerId: String(data.ownerId || ''),
        ownerName: String(data.ownerName || 'Pemilik Proyek'),
        title: String(data.title || ''),
        description: String(data.description || ''),
        category: (data.category || 'Web Dev') as FirestoreProjectRecord['category'],
        recruitmentMode: (data.recruitmentMode || 'open_bidding') as FirestoreProjectRecord['recruitmentMode'],
        singlePersonOnly: Boolean(data.singlePersonOnly),
        roles: Array.isArray(data.roles) ? (data.roles as FirestoreProjectRecord['roles']) : [],
        minHourlyRate: Number(data.minHourlyRate || MIN_HOURLY_RATE_IDR),
        maxBidHourlyRate: Number(data.maxBidHourlyRate || 250_000),
        totalEstimatedBudget: Number(data.totalEstimatedBudget || 0),
        feeRatePercent: Number(data.feeRatePercent ?? 5),
        paymentMethod: (data.paymentMethod || 'auto_escrow') as PaymentAgreementMethod,
        escrowDepositPercent:
          typeof data.escrowDepositPercent === 'number' ? data.escrowDepositPercent : undefined,
        escrowDepositAmount:
          typeof data.escrowDepositAmount === 'number' ? data.escrowDepositAmount : undefined,
        escrowDepositStatus: (data.escrowDepositStatus || undefined) as FirestoreProjectRecord['escrowDepositStatus'],
        cancellationStatus: (data.cancellationStatus || 'none') as FirestoreProjectRecord['cancellationStatus'],
        mutualAgreementNote: String(data.mutualAgreementNote || ''),
        monthKey: String(data.monthKey || getCurrentMonthKey()),
        status: (data.status || 'open') as FirestoreProjectRecord['status'],
        violationReason: data.violationReason ? String(data.violationReason) : undefined,
        assignedFreelancerId: data.assignedFreelancerId
          ? String(data.assignedFreelancerId)
          : undefined,
        assignedFreelancerName: data.assignedFreelancerName
          ? String(data.assignedFreelancerName)
          : undefined,
        ratedByOwner: Boolean(data.ratedByOwner),
        visibility: (data.visibility || 'public') as 'public' | 'private',
        bidsCount: Number(data.bidsCount || 0),
        deadlineDays: Number(data.deadlineDays || 14),
        isBoosted: Boolean(data.isBoosted),
        boostedAtMs: data.boostedAt ? tsToMs(data.boostedAt) : undefined,
        teamMemberEmails: Array.isArray(data.teamMemberEmails)
          ? data.teamMemberEmails.map(String)
          : [],
        createdAtMs: tsToMs(data.createdAt),
        updatedAtMs: tsToMs(data.updatedAt),
      };
    };

    const unsubMyProjects = onSnapshot(
      query(collection(db, 'projects'), where('ownerId', '==', uid)),
      (snap) => {
        setMyPrivateProjects(snap.docs.map(mapProjectDoc));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'projects')
    );

    const unsubAssignedProjects = onSnapshot(
      query(collection(db, 'projects'), where('assignedFreelancerId', '==', uid)),
      (snap) => {
        setAssignedProjects(snap.docs.map(mapProjectDoc).sort((a, b) => b.updatedAtMs - a.updatedAtMs));
      },
      () => {
        // Non-fatal
      }
    );

    const mapRecruitment = (d: { id: string; data: () => Record<string, unknown> }): DirectRecruitmentOffer => {
      const data = d.data();
      return {
        id: d.id,
        projectId: String(data.projectId || ''),
        projectTitle: String(data.projectTitle || ''),
        ownerId: String(data.ownerId || ''),
        ownerName: String(data.ownerName || ''),
        freelancerId: String(data.freelancerId || ''),
        freelancerName: String(data.freelancerName || ''),
        roleName: String(data.roleName || ''),
        hourlyRate: Number(data.hourlyRate || MIN_HOURLY_RATE_IDR),
        estimatedHours: Number(data.estimatedHours || 1),
        totalOfferAmount: Number(data.totalOfferAmount || 0),
        feeRatePercent: Number(data.feeRatePercent ?? 3.5),
        paymentMethod: (data.paymentMethod || 'auto_escrow') as PaymentAgreementMethod,
        ownerPaymentAgreed: Boolean(data.ownerPaymentAgreed),
        freelancerPaymentAgreed: Boolean(data.freelancerPaymentAgreed),
        message: String(data.message || ''),
        status: (data.status || 'pending') as DirectRecruitmentOffer['status'],
        ratedByOwner: Boolean(data.ratedByOwner),
        createdAtMs: tsToMs(data.createdAt),
        updatedAtMs: tsToMs(data.updatedAt),
      };
    };

    const unsubRecSent = onSnapshot(
      query(collection(db, 'recruitments'), where('ownerId', '==', uid)),
      (snap) => {
        const list = snap.docs.map(mapRecruitment).sort((a, b) => b.createdAtMs - a.createdAtMs);
        setMyRecruitmentsSent(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'recruitments')
    );

    const unsubRecRecv = onSnapshot(
      query(collection(db, 'recruitments'), where('freelancerId', '==', uid)),
      (snap) => {
        const list = snap.docs.map(mapRecruitment).sort((a, b) => b.createdAtMs - a.createdAtMs);
        setMyRecruitmentsReceived(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'recruitments')
    );

    const mapTx = (d: { id: string; data: () => Record<string, unknown> }): WalletTransactionRecord => {
      const data = d.data();
      return {
        id: d.id,
        userId: String(data.userId || ''),
        userName: String(data.userName || ''),
        referenceCode: String(data.referenceCode || ''),
        type: (data.type || 'deposit_auto') as WalletTransactionRecord['type'],
        amount: Number(data.amount || 0),
        bankName: String(data.bankName || ''),
        accountNumber: String(data.accountNumber || ''),
        accountHolder: String(data.accountHolder || ''),
        note: String(data.note || ''),
        status: (data.status || 'completed') as WalletTransactionRecord['status'],
        createdAtMs: tsToMs(data.createdAt),
        updatedAtMs: tsToMs(data.updatedAt),
      };
    };

    const unsubWallet = onSnapshot(
      query(collection(db, 'walletTransactions'), where('userId', '==', uid)),
      (snap) => {
        const list = snap.docs.map(mapTx).sort((a, b) => b.createdAtMs - a.createdAtMs);
        setMyWalletTransactions(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'walletTransactions')
    );

    const unsubModLogs = onSnapshot(
      query(collection(db, 'moderationLogs'), where('userId', '==', uid)),
      (snap) => {
        const list: ModerationLogRecord[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              userId: String(data.userId || uid),
              userEmail: String(data.userEmail || ''),
              monthKey: String(data.monthKey || ''),
              projectTitle: String(data.projectTitle || ''),
              detectedCategory: (data.detectedCategory || 'gambling') as
                | 'gambling'
                | 'pornography'
                | 'both',
              matchedTerms: Array.isArray(data.matchedTerms)
                ? data.matchedTerms.map(String)
                : [],
              strikeNumber: Number(data.strikeNumber || 1),
              actionTaken: (data.actionTaken ||
                'blocked_and_quota_deducted') as ModerationLogRecord['actionTaken'],
              emailNoticeSubject: String(data.emailNoticeSubject || ''),
              emailNoticeBody: String(data.emailNoticeBody || ''),
              createdAtMs: tsToMs(data.createdAt),
            };
          })
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setMyModerationLogs(list);
      },
      () => {
        // Non-fatal
      }
    );

    const mapChatDoc = (d: { id: string; data: () => Record<string, unknown> }): ProjectChatThread => {
      const data = d.data();
      return {
        id: String(data.id || d.id),
        projectId: String(data.projectId || ''),
        projectTitle: String(data.projectTitle || 'Proyek Prolab'),
        ownerId: String(data.ownerId || ''),
        ownerName: String(data.ownerName || 'Pemilik Proyek'),
        freelancerId: String(data.freelancerId || ''),
        freelancerName: String(data.freelancerName || 'Freelancer'),
        sourceType: (data.sourceType || 'bid_project') as ProjectChatThread['sourceType'],
        recruitmentId: data.recruitmentId ? String(data.recruitmentId) : undefined,
        lastMessageText: String(data.lastMessageText || ''),
        lastMessageAtMs: data.lastMessageAt ? tsToMs(data.lastMessageAt) : undefined,
        createdAtMs: tsToMs(data.createdAt),
        updatedAtMs: tsToMs(data.updatedAt),
      };
    };

    const unsubChatsOwner = onSnapshot(
      query(collection(db, 'projectChats'), where('ownerId', '==', uid)),
      (snap) => {
        setOwnerProjectChats(snap.docs.map(mapChatDoc));
      },
      () => {
        // Non-fatal
      }
    );

    const unsubChatsFreelancer = onSnapshot(
      query(collection(db, 'projectChats'), where('freelancerId', '==', uid)),
      (snap) => {
        setFreelancerProjectChats(snap.docs.map(mapChatDoc));
      },
      () => {
        // Non-fatal
      }
    );

    const mapCancelDoc = (d: {
      id: string;
      data: () => Record<string, unknown>;
    }): CancellationRequestRecord => {
      const data = d.data();
      return {
        id: String(data.id || d.id),
        projectId: String(data.projectId || ''),
        projectCode: String(data.projectCode || 'PRB-0000'),
        projectTitle: String(data.projectTitle || ''),
        ownerId: String(data.ownerId || ''),
        ownerName: String(data.ownerName || 'Pemilik Proyek'),
        paymentMethod: (data.paymentMethod || 'auto_escrow') as PaymentAgreementMethod,
        totalProjectBudget: Number(data.totalProjectBudget || 0),
        escrowDepositAmount: Number(data.escrowDepositAmount || 0),
        cancellationFeePercent: Number(data.cancellationFeePercent || 0) === 3 ? 3 : 0,
        cancellationFeeAmount: Number(data.cancellationFeeAmount || 0),
        refundAmount: Number(data.refundAmount || 0),
        reason: String(data.reason || ''),
        status: (data.status || 'pending_admin_review') as CancellationRequestRecord['status'],
        adminNote: String(data.adminNote || ''),
        reviewedBy: String(data.reviewedBy || ''),
        createdAtMs: tsToMs(data.createdAt),
        updatedAtMs: tsToMs(data.updatedAt),
      };
    };

    const unsubMyCancellations = onSnapshot(
      query(collection(db, 'cancellationRequests'), where('ownerId', '==', uid)),
      (snap) => {
        setMyCancellationRequests(
          snap.docs.map(mapCancelDoc).sort((a, b) => b.createdAtMs - a.createdAtMs)
        );
      },
      () => {
        // Non-fatal
      }
    );

    const mapTeamDoc = (d: { id: string; data: () => Record<string, unknown> }): ProjectTeamRecord => {
      const data = d.data();
      const rawMembers = Array.isArray(data.members) ? data.members : [];
      const members: TeamMemberItem[] = rawMembers
        .filter((m): m is Record<string, unknown> => Boolean(m && typeof m === 'object'))
        .map((m) => ({
          email: String(m.email || '').toLowerCase(),
          name: String(m.name || 'Partner'),
          roleLabel: String(m.roleLabel || 'Partner'),
          addedAtMs: Number(m.addedAtMs || Date.now()),
        }));
      return {
        id: String(data.id || d.id),
        ownerId: String(data.ownerId || ''),
        ownerName: String(data.ownerName || 'Pemilik Tim'),
        ownerEmail: String(data.ownerEmail || ''),
        name: String(data.name || 'Tim Prolab'),
        maxAccounts: Number(data.maxAccounts || 3),
        members,
        memberEmails: Array.isArray(data.memberEmails)
          ? data.memberEmails.map((e) => String(e).toLowerCase())
          : members.map((m) => m.email),
        createdAtMs: tsToMs(data.createdAt),
        updatedAtMs: tsToMs(data.updatedAt),
      };
    };

    const mapContractDoc = (d: {
      id: string;
      data: () => Record<string, unknown>;
    }): ProjectContractRecord => {
      const data = d.data();
      return {
        id: String(data.id || d.id),
        contractNumber: String(data.contractNumber || ''),
        projectId: String(data.projectId || ''),
        projectCode: String(data.projectCode || ''),
        projectTitle: String(data.projectTitle || ''),
        ownerId: String(data.ownerId || ''),
        ownerName: String(data.ownerName || ''),
        clientEntityName: String(data.clientEntityName || ''),
        freelancerId: String(data.freelancerId || ''),
        freelancerName: String(data.freelancerName || ''),
        jurisdictionCity: String(data.jurisdictionCity || 'Jakarta'),
        paymentMethod: (data.paymentMethod || 'auto_escrow') as PaymentAgreementMethod,
        totalValue: Number(data.totalValue || 0),
        deadlineDays: Number(data.deadlineDays || 14),
        customClauses: String(data.customClauses || ''),
        contractBody: String(data.contractBody || ''),
        status: (data.status === 'issued' ? 'issued' : 'draft') as 'draft' | 'issued',
        createdAtMs: tsToMs(data.createdAt),
        updatedAtMs: tsToMs(data.updatedAt),
      };
    };

    const verifiedEmailLower =
      firebaseUser.emailVerified && firebaseUser.email
        ? firebaseUser.email.toLowerCase()
        : '';

    const unsubOwnedTeam = firebaseUser.emailVerified
      ? onSnapshot(
          query(collection(db, 'teams'), where('ownerId', '==', uid)),
          (snap) => {
            const list = snap.docs.map(mapTeamDoc).sort((a, b) => b.updatedAtMs - a.updatedAtMs);
            setMyOwnedTeam(list[0] || null);
          },
          () => {
            // Non-fatal
          }
        )
      : undefined;

    const unsubMemberTeams = verifiedEmailLower
      ? onSnapshot(
          query(collection(db, 'teams'), where('memberEmails', 'array-contains', verifiedEmailLower)),
          (snap) => {
            setMemberTeams(snap.docs.map(mapTeamDoc).sort((a, b) => b.updatedAtMs - a.updatedAtMs));
          },
          () => {
            // Non-fatal
          }
        )
      : undefined;

    const unsubTeamSharedProjects = verifiedEmailLower
      ? onSnapshot(
          query(
            collection(db, 'projects'),
            where('teamMemberEmails', 'array-contains', verifiedEmailLower)
          ),
          (snap) => {
            setTeamSharedProjects(
              snap.docs.map(mapProjectDoc).sort((a, b) => b.updatedAtMs - a.updatedAtMs)
            );
          },
          () => {
            // Non-fatal
          }
        )
      : undefined;

    const unsubOwnerContracts = firebaseUser.emailVerified
      ? onSnapshot(
          query(collection(db, 'projectContracts'), where('ownerId', '==', uid)),
          (snap) => {
            setOwnerContracts(
              snap.docs.map(mapContractDoc).sort((a, b) => b.createdAtMs - a.createdAtMs)
            );
          },
          () => {
            // Non-fatal
          }
        )
      : undefined;

    const unsubFreelancerContracts = firebaseUser.emailVerified
      ? onSnapshot(
          query(collection(db, 'projectContracts'), where('freelancerId', '==', uid)),
          (snap) => {
            setFreelancerContracts(
              snap.docs.map(mapContractDoc).sort((a, b) => b.createdAtMs - a.createdAtMs)
            );
          },
          () => {
            // Non-fatal
          }
        )
      : undefined;

    let unsubAdminWithdrawals: (() => void) | undefined;
    let unsubAdminCancellations: (() => void) | undefined;
    if (isAdmin) {
      unsubAdminWithdrawals = onSnapshot(
        query(
          collection(db, 'walletTransactions'),
          where('status', '==', 'pending_admin_review')
        ),
        (snap) => {
          const list = snap.docs.map(mapTx).sort((a, b) => a.createdAtMs - b.createdAtMs);
          setAdminPendingWithdrawals(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'walletTransactions')
      );

      unsubAdminCancellations = onSnapshot(
        query(
          collection(db, 'cancellationRequests'),
          where('status', '==', 'pending_admin_review')
        ),
        (snap) => {
          const list = snap.docs.map(mapCancelDoc).sort((a, b) => a.createdAtMs - b.createdAtMs);
          setAdminPendingCancellations(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'cancellationRequests')
      );
    }

    return () => {
      unsubBlacklist();
      unsubUser();
      unsubMyProjects();
      unsubAssignedProjects();
      unsubRecSent();
      unsubRecRecv();
      unsubChatsOwner();
      unsubChatsFreelancer();
      unsubMyCancellations();
      unsubWallet();
      unsubModLogs();
      if (unsubOwnedTeam) unsubOwnedTeam();
      if (unsubMemberTeams) unsubMemberTeams();
      if (unsubTeamSharedProjects) unsubTeamSharedProjects();
      if (unsubOwnerContracts) unsubOwnerContracts();
      if (unsubFreelancerContracts) unsubFreelancerContracts();
      if (unsubAdminWithdrawals) unsubAdminWithdrawals();
      if (unsubAdminCancellations) unsubAdminCancellations();
    };
  }, [authReady, firebaseUser, isAdmin]);

  const myProjectContracts = useMemo(() => {
    const map = new Map<string, ProjectContractRecord>();
    ownerContracts.forEach((c) => map.set(c.id, c));
    freelancerContracts.forEach((c) => map.set(c.id, c));
    return Array.from(map.values()).sort((a, b) => b.createdAtMs - a.createdAtMs);
  }, [ownerContracts, freelancerContracts]);

  const myProjectChats = useMemo(() => {
    const map = new Map<string, ProjectChatThread>();
    ownerProjectChats.forEach((c) => map.set(c.id, c));
    freelancerProjectChats.forEach((c) => map.set(c.id, c));
    return Array.from(map.values()).sort(
      (a, b) => (b.lastMessageAtMs || b.updatedAtMs) - (a.lastMessageAtMs || a.updatedAtMs)
    );
  }, [ownerProjectChats, freelancerProjectChats]);

  const firestoreProjects = useMemo(() => {
    const map = new Map<string, FirestoreProjectRecord>();
    publicProjects.forEach((p) => {
      if (p.status !== 'blocked_violation') {
        map.set(p.id, p);
      }
    });
    myPrivateProjects.forEach((p) => map.set(p.id, p));
    return Array.from(map.values()).sort((a, b) => b.createdAtMs - a.createdAtMs);
  }, [publicProjects, myPrivateProjects]);

  const myPublicProfile = useMemo(() => {
    if (!firebaseUser) return null;
    return publicProfiles.find((p) => p.uid === firebaseUser.uid) || null;
  }, [firebaseUser, publicProfiles]);

  // Auto-reconcile out-of-sync publicProfiles when userPrivate.accountRole is already set
  const reconciledRoleSyncRef = useRef<string | null>(null);
  useEffect(() => {
    if (!authReady || !firebaseUser || !userPrivate?.accountRole || !myPublicProfile) {
      return;
    }
    const uid = firebaseUser.uid;
    if (userPrivate.accountRole === 'creator') {
      const needsCreatorFix =
        myPublicProfile.accountRole !== 'creator' ||
        myPublicProfile.freelanceEnabled !== false ||
        myPublicProfile.hourlyRate !== 0;
      const syncKey = `creator:${uid}:${myPublicProfile.accountRole}:${myPublicProfile.freelanceEnabled}:${myPublicProfile.hourlyRate}`;
      if (needsCreatorFix && reconciledRoleSyncRef.current !== syncKey) {
        reconciledRoleSyncRef.current = syncKey;
        updateDoc(doc(db, 'publicProfiles', uid), {
          accountRole: 'creator',
          freelanceEnabled: false,
          isDirectoryVisible: true,
          freelanceRole: 'Pembuat Proyek',
          customRoleTitle: '',
          hourlyRate: 0,
          skills: [],
          updatedAt: serverTimestamp(),
        }).catch(() => {
          // Ignore transient permission or offline sync errors; next edit resolves it
        });
      }
    } else if (
      userPrivate.accountRole === 'freelancer' &&
      myPublicProfile.accountRole !== 'freelancer'
    ) {
      const syncKey = `freelancer:${uid}:${myPublicProfile.accountRole}`;
      if (reconciledRoleSyncRef.current !== syncKey) {
        reconciledRoleSyncRef.current = syncKey;
        updateDoc(doc(db, 'publicProfiles', uid), {
          accountRole: 'freelancer',
          isDirectoryVisible: true,
          updatedAt: serverTimestamp(),
        }).catch(() => {
          // Ignore transient sync error
        });
      }
    }
  }, [authReady, firebaseUser, userPrivate?.accountRole, myPublicProfile]);

  // Includes blocked_violation projects so a blocked project STILL deducts 1 monthly quota slot
  const projectsCreatedThisMonth = useMemo(() => {
    if (!firebaseUser) return 0;
    const currentMonth = getCurrentMonthKey();
    return myPrivateProjects.filter((p) => p.monthKey === currentMonth).length;
  }, [firebaseUser, myPrivateProjects]);

  const signInWithGoogle = useCallback(async (): Promise<boolean> => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user) {
        await ensureUserDocuments(result.user);
      }
      return true;
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Gagal masuk dengan Google.';
      if (msg.includes('popup-closed-by-user')) {
        setAuthError('Popup login Google ditutup sebelum selesai.');
      } else {
        setAuthError(msg);
      }
      return false;
    } finally {
      setAuthLoading(false);
    }
  }, [ensureUserDocuments]);

  const logout = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
  }, []);

  const completeStarterOnboarding = useCallback(
    async (input: StarterOnboardingInput): Promise<AccountRole> => {
      if (!firebaseUser) {
        throw new Error('Silakan masuk dengan akun Google terlebih dahulu.');
      }
      assertNotBlacklisted();

      const check = validateStarterOnboarding(input);
      if (!check.valid || !check.targetRole) {
        throw new Error(check.error || 'Lengkapi langkah onboarding terlebih dahulu.');
      }

      const uid = firebaseUser.uid;
      const batch = writeBatch(db);
      const userRef = doc(db, 'users', uid);

      if (input.accountRole === 'creator') {
        batch.update(userRef, {
          accountRole: 'creator',
          onboardingCompleted: true,
          monthlyProjectVolume: (input.monthlyProjectVolume || '1-2').slice(0, 40),
          updatedAt: serverTimestamp(),
        });

        batch.update(doc(db, 'publicProfiles', uid), {
          accountRole: 'creator',
          freelanceEnabled: false,
          isDirectoryVisible: true,
          freelanceRole: 'Pembuat Proyek',
          customRoleTitle: '',
          hourlyRate: 0,
          skills: [],
          updatedAt: serverTimestamp(),
        });
      } else {
        const category = input.primarySkillCategory || 'Pemrograman';
        const cleanSpecialties = (input.specialties || [])
          .map((s) => s.trim().slice(0, 40))
          .filter(Boolean)
          .slice(0, 10);

        batch.update(userRef, {
          accountRole: 'freelancer',
          onboardingCompleted: true,
          primarySkillCategory: category,
          specialties: cleanSpecialties,
          updatedAt: serverTimestamp(),
        });

        batch.update(doc(db, 'publicProfiles', uid), {
          accountRole: 'freelancer',
          freelanceEnabled: true,
          isDirectoryVisible: true,
          freelanceRole: mapStarterCategoryToFreelanceRole(category),
          primarySkillCategory: category,
          skills: cleanSpecialties,
          updatedAt: serverTimestamp(),
        });
      }

      try {
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
      }

      return check.targetRole;
    },
    [firebaseUser, assertNotBlacklisted]
  );

  const updateMyFreelanceProfile = useCallback(
    async (updates: {
      displayName: string;
      freelanceEnabled: boolean;
      freelanceRole: string;
      customRoleTitle: string;
      hourlyRate: number;
      experienceYears: number;
      location: string;
      bio: string;
      skills: string[];
    }) => {
      if (!firebaseUser) throw new Error('Silakan masuk dengan akun Google terlebih dahulu.');
      assertNotBlacklisted();
      if (userPrivate?.accountRole === 'creator') {
        throw new Error(
          'Akun Pembuat Proyek (Creator) tidak dapat mengaktifkan Mode Freelancer atau direkrut.'
        );
      }
      const safeRate = Math.min(50_000_000, Math.max(MIN_HOURLY_RATE_IDR, Math.round(updates.hourlyRate)));
      const safeExp = Math.max(0, Math.min(60, Math.round(updates.experienceYears || 0)));
      const safeName = updates.displayName.trim().slice(0, 100) || 'Talenta Prolab';
      const safeRole =
        String(updates.freelanceRole || 'Fullstack Developer').trim().slice(0, 80) ||
        'Fullstack Developer';
      const safeCustomRole = updates.customRoleTitle.trim().slice(0, 80);

      const roleGuard = validateCustomRoleTitle(safeRole, firebaseUser.email);
      if (!roleGuard.valid) {
        throw new Error(roleGuard.error || 'Role kustom tidak diizinkan.');
      }
      const customRoleGuard = validateCustomRoleTitle(safeCustomRole, firebaseUser.email);
      if (!customRoleGuard.valid) {
        throw new Error(customRoleGuard.error || 'Role kustom tidak diizinkan.');
      }

      const safeSkills = updates.skills
        .map((s) => s.trim().slice(0, 40))
        .filter(Boolean)
        .slice(0, 10);

      if (userPrivate?.accountRole === 'freelancer') {
        const completeness = validateFreelancerProfileCompleteness({
          bio: updates.bio,
          skills: safeSkills,
        });
        if (!completeness.complete) {
          throw new Error(
            completeness.message ||
              'Freelancer wajib melengkapi Tentang Diri dan minimal 1 Keahlian.'
          );
        }
      }

      const isOfficialTeam = isProlabTeamAccount({
        uid: firebaseUser.uid,
        email: firebaseUser.email,
      });

      const pubRef = doc(db, 'publicProfiles', firebaseUser.uid);
      try {
        await updateDoc(pubRef, {
          slug: makeProfileSlug(safeName),
          displayName: safeName,
          photoURL: (firebaseUser.photoURL || '').slice(0, 500),
          freelanceEnabled: Boolean(updates.freelanceEnabled),
          isDirectoryVisible: true,
          freelanceRole: safeRole,
          customRoleTitle: safeCustomRole,
          hourlyRate: safeRate,
          experienceYears: safeExp,
          location: updates.location.trim().slice(0, 80) || 'Indonesia',
          bio: updates.bio.trim().slice(0, 400),
          skills: safeSkills,
          ...(isOfficialTeam ? { isProlabTeam: true } : {}),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `publicProfiles/${firebaseUser.uid}`);
      }
    },
    [firebaseUser, userPrivate, assertNotBlacklisted]
  );

  const updateMyCreatorProfile = useCallback(
    async (updates: {
      displayName: string;
      companyName: string;
      industry: string;
      location: string;
      bio: string;
    }) => {
      if (!firebaseUser) throw new Error('Silakan masuk dengan akun Google terlebih dahulu.');
      assertNotBlacklisted();
      const safeName = updates.displayName.trim().slice(0, 100);
      if (safeName.length < 2) {
        throw new Error('Nama tampilan minimal 2 karakter.');
      }
      const safeCompany = updates.companyName.trim().slice(0, 100);
      const safeIndustry = updates.industry.trim().slice(0, 60);
      const safeLocation = updates.location.trim().slice(0, 80) || 'Indonesia';
      const safeBio = updates.bio.trim().slice(0, 400);
      const isOfficialTeam = isProlabTeamAccount({
        uid: firebaseUser.uid,
        email: firebaseUser.email,
      });

      const batch = writeBatch(db);
      if (!userPrivate || userPrivate.displayName !== safeName) {
        batch.update(doc(db, 'users', firebaseUser.uid), {
          displayName: safeName,
          updatedAt: serverTimestamp(),
        });
      }
      batch.update(doc(db, 'publicProfiles', firebaseUser.uid), {
        slug: makeProfileSlug(safeName),
        displayName: safeName,
        photoURL: (firebaseUser.photoURL || '').slice(0, 500),
        accountRole: 'creator',
        companyName: safeCompany,
        industry: safeIndustry,
        location: safeLocation,
        bio: safeBio,
        freelanceEnabled: false,
        hourlyRate: 0,
        isDirectoryVisible: true,
        ...(isOfficialTeam ? { isProlabTeam: true } : {}),
        updatedAt: serverTimestamp(),
      });

      try {
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `publicProfiles/${firebaseUser.uid}`);
      }
    },
    [firebaseUser, userPrivate, assertNotBlacklisted]
  );

  const createDashboardProject = useCallback(
    async (input: HourlyProjectFormInput): Promise<FirestoreProjectRecord> => {
      if (!firebaseUser || !userPrivate) {
        throw new Error('Silakan masuk dengan akun Google untuk membuat proyek.');
      }
      assertNotBlacklisted();
      if (userPrivate.accountRole === 'freelancer') {
        throw new Error('Akun Freelancer tidak dapat membuat proyek baru.');
      }

      const quota = getMonthlyQuotaStatus(
        userPrivate.subscriptionPlan,
        projectsCreatedThisMonth
      );
      if (!quota.allowed) {
        throw new Error(
          `Batas kuota bulanan tercapai (${quota.used}/${quota.limit} proyek bulan ini). Upgrade ke paket ProlabMake (Pro Rp 99.000, Scale Rp 299.000, atau Unlimited Rp 599.000) untuk menambah kuota dan menurunkan fee Escrow hingga 0,75%.`
        );
      }

      const monthKey = getCurrentMonthKey();

      // 1. Prohibited Content Moderation Check (Gambling & Pornography)
      const moderation = detectProhibitedProjectContent({
        title: input.title,
        description: input.description,
        customRoles: input.roles.map((r) => r.customRoleTitle || ''),
        note: input.mutualAgreementNote,
      });

      if (moderation.flagged && moderation.category) {
        const evalResult = evaluateModerationAction({
          previousStrikes: userPrivate.moderationStrikes || 0,
          lastViolationMonth: userPrivate.lastViolationMonth,
          currentMonthKey: monthKey,
          userEmail: userPrivate.email || firebaseUser.email || '',
          projectTitle: input.title.trim().slice(0, 140) || 'Proyek Diblokir',
          detectedCategory: moderation.category,
          matchedTerms: moderation.matchedTerms,
        });

        const blockedProjectId = generateId('blk');
        const blockedCode = `BLK-${Math.floor(1000 + Math.random() * 8999)}`;
        const logId = generateId('mod');
        const safeCap = Math.min(
          MAX_BID_HOURLY_RATE_MAX_IDR,
          Math.max(MAX_BID_HOURLY_RATE_MIN_EXCLUSIVE_IDR + 5_000, Math.round(input.maxBidHourlyRate || 100_000))
        );

        const safeBlockedTitle =
          input.title.trim().length >= 5
            ? input.title.trim().slice(0, 140)
            : 'Proyek Diblokir Sistem Moderasi';
        const safeBlockedDesc =
          input.description.trim().length >= 15
            ? input.description.trim().slice(0, 2500)
            : 'Proyek diblokir otomatis oleh sistem moderasi anti perjudian dan pornografi Prolab.';

        const batch = writeBatch(db);
        // Record blocked private project so monthly quota is deducted by 1 even though project does not run
        batch.set(doc(db, 'projects', blockedProjectId), {
          id: blockedProjectId,
          code: blockedCode,
          ownerId: firebaseUser.uid,
          ownerName: userPrivate.displayName.slice(0, 100),
          title: safeBlockedTitle,
          description: safeBlockedDesc,
          category: input.category,
          recruitmentMode: input.recruitmentMode,
          singlePersonOnly: Boolean(input.singlePersonOnly),
          roles: [
            {
              id: 'role_blocked',
              roleType: 'Fullstack Developer',
              customRoleTitle: '',
              hourlyRate: MIN_HOURLY_RATE_IDR,
              estimatedHours: 1,
              headcount: 1,
            },
          ],
          minHourlyRate: MIN_HOURLY_RATE_IDR,
          maxBidHourlyRate: safeCap,
          totalEstimatedBudget: MIN_HOURLY_RATE_IDR,
          feeRatePercent: 0,
          paymentMethod: input.paymentMethod,
          mutualAgreementNote: '',
          monthKey,
          status: 'blocked_violation',
          violationReason: moderation.reason.slice(0, 240),
          visibility: 'private',
          bidsCount: 0,
          deadlineDays: 1,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        // Update user's strike counter, warning, and optional 3-day deletion + blacklist
        const userUpdate: Record<string, unknown> = {
          moderationStrikes: evalResult.nextStrikeNumber,
          lastViolationMonth: monthKey,
          moderationWarning: evalResult.warningText.slice(0, 400),
          isBlacklisted: evalResult.shouldBlacklist,
          updatedAt: serverTimestamp(),
        };
        if (evalResult.shouldBlacklist && evalResult.scheduledDeletionAtMs) {
          userUpdate.deletionNoticeSentAt = serverTimestamp();
          userUpdate.scheduledDeletionAt = Timestamp.fromMillis(
            evalResult.scheduledDeletionAtMs
          );
        }
        batch.update(doc(db, 'users', firebaseUser.uid), userUpdate);

        // Log moderation action & email notice
        batch.set(doc(db, 'moderationLogs', logId), {
          userId: firebaseUser.uid,
          userEmail: (userPrivate.email || firebaseUser.email || '').slice(0, 180),
          monthKey,
          projectTitle: safeBlockedTitle,
          detectedCategory: moderation.category,
          matchedTerms: moderation.matchedTerms.slice(0, 10),
          strikeNumber: evalResult.nextStrikeNumber,
          actionTaken: evalResult.action,
          emailNoticeSubject: evalResult.emailNoticeSubject.slice(0, 200),
          emailNoticeBody: evalResult.emailNoticeBody.slice(0, 800),
          createdAt: serverTimestamp(),
        });

        if (evalResult.shouldBlacklist && evalResult.scheduledDeletionAtMs) {
          const email = (userPrivate.email || firebaseUser.email || '').toLowerCase();
          const emailKey = toEmailBlacklistKey(email);
          batch.set(doc(db, 'blacklistedEmails', emailKey), {
            emailKey,
            userId: firebaseUser.uid,
            email: email.slice(0, 180),
            reason: moderation.reason.slice(0, 300),
            firstViolationMonth: userPrivate.lastViolationMonth || monthKey,
            secondViolationMonth: monthKey,
            deletionNoticeSentAt: serverTimestamp(),
            scheduledDeletionAt: Timestamp.fromMillis(evalResult.scheduledDeletionAtMs),
            createdAt: serverTimestamp(),
          });
          batch.update(doc(db, 'publicProfiles', firebaseUser.uid), {
            freelanceEnabled: false,
            isDirectoryVisible: false,
            updatedAt: serverTimestamp(),
          });
        }

        try {
          await batch.commit();
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `projects/${blockedProjectId}`);
        }

        throw new Error(evalResult.warningText);
      }

      // 2. Standard Form Validation (including maxBidHourlyRate > 30K & <= 500K)
      const validation = validateHourlyProjectInput(input);
      if (!validation.valid) {
        const firstErr = Object.values(validation.errors)[0] || 'Periksa kembali data proyek.';
        throw new Error(firstErr);
      }

      const normalizedRoles = (
        input.singlePersonOnly ? input.roles.slice(0, 1) : input.roles.slice(0, 8)
      ).map((r, idx) => ({
        id: r.id || `role_${idx + 1}`,
        roleType: r.roleType,
        customRoleTitle:
          r.roleType === 'Lainnya' ? r.customRoleTitle.trim().slice(0, 80) : '',
        hourlyRate: Math.max(MIN_HOURLY_RATE_IDR, Math.round(r.hourlyRate)),
        estimatedHours: Math.max(1, Math.round(r.estimatedHours)),
        headcount: input.singlePersonOnly
          ? 1
          : Math.max(1, Math.min(20, Math.round(r.headcount))),
      }));

      const summary = calculateMultiRoleProjectSummary(
        normalizedRoles,
        userPrivate.subscriptionPlan,
        input.recruitmentMode,
        input.paymentMethod
      );

      // 3. Mandatory >= 50% Escrow Deposit check before creating Escrow project
      const desiredDepositPercent =
        input.paymentMethod === 'auto_escrow'
          ? Math.min(100, Math.max(MIN_ESCROW_DEPOSIT_PERCENT, Math.round(input.escrowDepositPercent ?? MIN_ESCROW_DEPOSIT_PERCENT)))
          : 0;
      const depositValidation = validateEscrowDepositWallet(
        userPrivate.walletBalance,
        summary.totalEstimatedBudget,
        input.paymentMethod,
        desiredDepositPercent
      );
      if (!depositValidation.allowed) {
        throw new Error(
          depositValidation.error ||
            'Saldo dompet belum mencukupi untuk deposit wajib Escrow minimal 50%.'
        );
      }

      const projectId = generateId('prj');
      const code = `PRB-${Math.floor(1000 + Math.random() * 8999)}`;
      const safeMaxBidHourlyRate = Math.round(input.maxBidHourlyRate);
      const escrowDepositStatus: FirestoreProjectRecord['escrowDepositStatus'] =
        input.paymentMethod === 'auto_escrow' ? 'deposited' : 'not_applicable';

      const payload = {
        id: projectId,
        code,
        ownerId: firebaseUser.uid,
        ownerName: userPrivate.displayName.slice(0, 100),
        title: input.title.trim().slice(0, 140),
        description: input.description.trim().slice(0, 2500),
        category: input.category,
        recruitmentMode: input.recruitmentMode,
        singlePersonOnly: Boolean(input.singlePersonOnly),
        roles: normalizedRoles,
        minHourlyRate: summary.minHourlyRate,
        maxBidHourlyRate: safeMaxBidHourlyRate,
        totalEstimatedBudget: summary.totalEstimatedBudget,
        feeRatePercent: summary.feeRatePercent,
        paymentMethod: input.paymentMethod,
        escrowDepositPercent: depositValidation.requiredPercent,
        escrowDepositAmount: depositValidation.requiredAmount,
        escrowDepositStatus,
        cancellationStatus: 'none' as const,
        mutualAgreementNote: input.mutualAgreementNote.trim().slice(0, 300),
        monthKey,
        status: 'open' as const,
        visibility: 'public' as const,
        bidsCount: 0,
        deadlineDays: Math.max(1, Math.min(365, Math.round(input.deadlineDays))),
        isBoosted: false,
        teamMemberEmails: myOwnedTeam ? myOwnedTeam.memberEmails.slice(0, 9) : [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      try {
        const batch = writeBatch(db);
        batch.set(doc(db, 'projects', projectId), payload);

        if (input.paymentMethod === 'auto_escrow' && depositValidation.requiredAmount > 0) {
          batch.update(doc(db, 'users', firebaseUser.uid), {
            walletBalance: Math.max(0, userPrivate.walletBalance - depositValidation.requiredAmount),
            updatedAt: serverTimestamp(),
          });
          const txId = generateId('esc');
          batch.set(doc(db, 'walletTransactions', txId), {
            userId: firebaseUser.uid,
            userName: userPrivate.displayName.slice(0, 100),
            referenceCode: `ESC-${Math.floor(10000 + Math.random() * 89999)}`,
            type: 'escrow_deposit',
            amount: depositValidation.requiredAmount,
            bankName: 'Escrow Prolab',
            accountNumber: code,
            accountHolder: userPrivate.displayName.slice(0, 100),
            note: `Deposit wajib Escrow ${depositValidation.requiredPercent}% untuk proyek ${payload.title.slice(0, 120)}`,
            status: 'completed',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `projects/${projectId}`);
      }

      return {
        ...payload,
        createdAtMs: Date.now(),
        updatedAtMs: Date.now(),
      };
    },
    [firebaseUser, userPrivate, projectsCreatedThisMonth, myOwnedTeam, assertNotBlacklisted]
  );

  const sendDirectRecruitmentOffer = useCallback(
    async (input: {
      project: FirestoreProjectRecord;
      freelancer: PublicFreelancerProfile;
      roleName: string;
      hourlyRate: number;
      estimatedHours: number;
      paymentMethod: PaymentAgreementMethod;
      message: string;
    }) => {
      if (!firebaseUser || !userPrivate) {
        throw new Error('Silakan masuk dengan akun Google terlebih dahulu.');
      }
      assertNotBlacklisted();

      const guard = canRecruitUserDirectly(
        input.freelancer,
        firebaseUser.uid,
        userPrivate.accountRole
      );
      if (!guard.allowed) {
        throw new Error(guard.reason || 'Kandidat tidak dapat direkrut langsung.');
      }

      const safeRate = Math.round(input.hourlyRate);
      if (safeRate < MIN_HOURLY_RATE_IDR || safeRate > MAX_BID_HOURLY_RATE_MAX_IDR) {
        throw new Error('Biaya per jam harus antara Rp 20.000 hingga Rp 500.000.');
      }
      const safeHours = Math.max(1, Math.round(input.estimatedHours));
      const totalOfferAmount = safeRate * safeHours;
      const feeRatePercent = calculateProjectPlatformFeeRate(
        userPrivate.subscriptionPlan,
        'direct_recruitment',
        input.paymentMethod
      );

      const recId = generateId('rec');
      try {
        await setDoc(doc(db, 'recruitments', recId), {
          projectId: input.project.id,
          projectTitle: input.project.title.slice(0, 140),
          ownerId: firebaseUser.uid,
          ownerName: userPrivate.displayName.slice(0, 100),
          freelancerId: input.freelancer.uid,
          freelancerName: input.freelancer.displayName.slice(0, 100),
          roleName: input.roleName.trim().slice(0, 80) || input.freelancer.freelanceRole,
          hourlyRate: safeRate,
          estimatedHours: safeHours,
          totalOfferAmount,
          feeRatePercent,
          paymentMethod: input.paymentMethod,
          ownerPaymentAgreed: true,
          freelancerPaymentAgreed: false,
          message: input.message.trim().slice(0, 800),
          status: 'pending',
          ratedByOwner: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `recruitments/${recId}`);
      }
    },
    [firebaseUser, userPrivate, assertNotBlacklisted]
  );

  const respondToRecruitmentOffer = useCallback(
    async (
      recruitmentId: string,
      decision: 'accepted' | 'declined',
      freelancerPaymentAgreed: boolean
    ) => {
      if (!firebaseUser) throw new Error('Silakan masuk dengan akun Google.');
      assertNotBlacklisted();
      try {
        const batch = writeBatch(db);
        const recRef = doc(db, 'recruitments', recruitmentId);
        batch.update(recRef, {
          status: decision,
          freelancerPaymentAgreed: decision === 'accepted' ? freelancerPaymentAgreed : false,
          updatedAt: serverTimestamp(),
        });

        if (decision === 'accepted') {
          const recSnap = await getDoc(recRef);
          if (recSnap.exists()) {
            const rd = recSnap.data();
            const projectId = String(rd.projectId || '');
            const freelancerId = String(rd.freelancerId || firebaseUser.uid);
            const chatId = buildProjectChatId(projectId, freelancerId);
            const chatRef = doc(db, 'projectChats', chatId);
            const chatSnap = await getDoc(chatRef);
            if (!chatSnap.exists()) {
              batch.set(chatRef, {
                id: chatId,
                projectId,
                projectTitle: String(rd.projectTitle || 'Proyek Prolab').slice(0, 140),
                ownerId: String(rd.ownerId || ''),
                ownerName: String(rd.ownerName || 'Pemilik Proyek').slice(0, 100),
                freelancerId,
                freelancerName: String(rd.freelancerName || 'Freelancer').slice(0, 100),
                sourceType: 'direct_recruitment',
                recruitmentId,
                lastMessageText: 'Rekrutmen langsung diterima. Ruang chat proyek telah dibuka.',
                lastMessageAt: serverTimestamp(),
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              });
            }
          }
        }

        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `recruitments/${recruitmentId}`);
      }
    },
    [firebaseUser, assertNotBlacklisted]
  );

  const cancelRecruitmentOffer = useCallback(
    async (recruitmentId: string) => {
      if (!firebaseUser) throw new Error('Silakan masuk dengan akun Google.');
      try {
        await updateDoc(doc(db, 'recruitments', recruitmentId), {
          status: 'cancelled',
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `recruitments/${recruitmentId}`);
      }
    },
    [firebaseUser]
  );

  const markProjectCompleted = useCallback(
    async (projectId: string) => {
      if (!firebaseUser) throw new Error('Silakan masuk dengan akun Google.');
      assertNotBlacklisted();
      try {
        await updateDoc(doc(db, 'projects', projectId), {
          status: 'completed',
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `projects/${projectId}`);
      }
    },
    [firebaseUser, assertNotBlacklisted]
  );

  const markRecruitmentCompleted = useCallback(
    async (recruitmentId: string) => {
      if (!firebaseUser) throw new Error('Silakan masuk dengan akun Google.');
      assertNotBlacklisted();
      try {
        await updateDoc(doc(db, 'recruitments', recruitmentId), {
          status: 'completed',
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `recruitments/${recruitmentId}`);
      }
    },
    [firebaseUser, assertNotBlacklisted]
  );

  const submitFreelancerReview = useCallback(
    async (input: {
      freelancerId: string;
      projectId: string;
      projectTitle: string;
      projectValue: number;
      roleName: string;
      rating: number;
      comment: string;
      sourceType: 'bid_project' | 'direct_recruitment';
      recruitmentId?: string;
    }) => {
      if (!firebaseUser || !userPrivate) {
        throw new Error('Silakan masuk dengan akun Google terlebih dahulu.');
      }
      assertNotBlacklisted();
      if (input.rating < 1 || input.rating > 5) {
        throw new Error('Rating harus antara 1 hingga 5 bintang.');
      }
      if (input.comment.trim().length < 5) {
        throw new Error('Tulis ulasan singkat minimal 5 karakter.');
      }

      const reviewId = generateId('rev');
      const profileRef = doc(db, 'publicProfiles', input.freelancerId);
      const profileSnap = await getDoc(profileRef);
      if (!profileSnap.exists()) {
        throw new Error('Profil freelancer tidak ditemukan.');
      }

      const pData = profileSnap.data();
      const prevCompleted = Number(pData.completedProjects || 0);
      const prevEarnings = Number(pData.totalProjectEarnings || 0);
      const prevRatingCount = Number(pData.ratingCount || 0);
      const prevRatingAvg = Number(pData.ratingAverage || 0);
      const prevHistory = Array.isArray(pData.projectHistory)
        ? (pData.projectHistory as ProjectHistoryItem[])
        : [];

      const safeValue = Math.max(20_000, Math.round(input.projectValue));
      const newRatingCount = prevRatingCount + 1;
      const newRatingAvg =
        Math.round(((prevRatingAvg * prevRatingCount + input.rating) / newRatingCount) * 10) /
        10;

      const completedAtLabel = new Intl.DateTimeFormat('id-ID', {
        month: 'long',
        year: 'numeric',
      }).format(new Date());

      const newHistoryItem: ProjectHistoryItem = {
        projectId: input.projectId,
        projectTitle: input.projectTitle.slice(0, 140),
        clientName: userPrivate.displayName.slice(0, 100),
        roleName: input.roleName.slice(0, 80),
        projectValue: safeValue,
        rating: input.rating,
        completedAtLabel,
      };

      const nextHistory = [newHistoryItem, ...prevHistory].slice(0, 12);

      const batch = writeBatch(db);
      batch.set(doc(db, 'freelancerReviews', reviewId), {
        freelancerId: input.freelancerId,
        reviewerId: firebaseUser.uid,
        reviewerName: userPrivate.displayName.slice(0, 100),
        projectId: input.projectId,
        projectTitle: input.projectTitle.slice(0, 140),
        projectValue: safeValue,
        rating: input.rating,
        comment: input.comment.trim().slice(0, 600),
        sourceType: input.sourceType,
        createdAt: serverTimestamp(),
      });

      batch.update(profileRef, {
        completedProjects: prevCompleted + 1,
        totalProjectEarnings: prevEarnings + safeValue,
        ratingAverage: newRatingAvg,
        ratingCount: newRatingCount,
        projectHistory: nextHistory,
        updatedAt: serverTimestamp(),
      });

      if (input.sourceType === 'direct_recruitment' && input.recruitmentId) {
        batch.update(doc(db, 'recruitments', input.recruitmentId), {
          ratedByOwner: true,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.update(doc(db, 'projects', input.projectId), {
          ratedByOwner: true,
          updatedAt: serverTimestamp(),
        });
      }

      try {
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `freelancerReviews/${reviewId}`);
      }
    },
    [firebaseUser, userPrivate, assertNotBlacklisted]
  );

  const submitProjectBid = useCallback(
    async (input: {
      projectId: string;
      projectOwnerId: string;
      roleName: string;
      hourlyRate: number;
      estimatedHours: number;
      paymentMethod: PaymentAgreementMethod;
      mutualAgreementAccepted: boolean;
      coverLetter: string;
      projectFeeRatePercent: number;
      maxBidHourlyRate?: number;
    }) => {
      if (!firebaseUser || !userPrivate) {
        throw new Error('Silakan masuk dengan akun Google untuk mengajukan bid.');
      }
      assertNotBlacklisted();
      if (userPrivate.accountRole === 'creator') {
        throw new Error(
          'Akun Pembuat Proyek tidak dapat mengajukan bid pada proyek. Hanya akun Freelancer yang dapat memasang bid.'
        );
      }
      if (input.projectOwnerId === firebaseUser.uid) {
        throw new Error('Anda tidak dapat memasang bid pada proyek milik Anda sendiri.');
      }
      const safeRate = Math.round(input.hourlyRate);
      const effectiveCap = Math.min(
        MAX_BID_HOURLY_RATE_MAX_IDR,
        input.maxBidHourlyRate && input.maxBidHourlyRate > MAX_BID_HOURLY_RATE_MIN_EXCLUSIVE_IDR
          ? input.maxBidHourlyRate
          : MAX_BID_HOURLY_RATE_MAX_IDR
      );
      if (safeRate < MIN_HOURLY_RATE_IDR) {
        throw new Error('Tarif per jam minimal Rp 20.000.');
      }
      if (safeRate > effectiveCap) {
        throw new Error(
          `Tarif per jam Anda melebihi batas maksimal proyek ini (Rp ${effectiveCap.toLocaleString('id-ID')}/jam).`
        );
      }
      const safeHours = Math.max(1, Math.round(input.estimatedHours));
      const totalBidAmount = safeRate * safeHours;
      const feeRate = input.projectFeeRatePercent === 0 ? 0 : 5;

      const bidId = generateId('bid');
      const projectRef = doc(db, 'projects', input.projectId);
      const bidRef = doc(db, 'projects', input.projectId, 'bids', bidId);

      try {
        const projSnap = await getDoc(projectRef);
        const currentBids = projSnap.exists() ? Number(projSnap.data().bidsCount || 0) : 0;

        const batch = writeBatch(db);
        batch.set(bidRef, {
          projectId: input.projectId,
          projectOwnerId: input.projectOwnerId,
          bidderId: firebaseUser.uid,
          bidderName: userPrivate.displayName.slice(0, 100),
          roleName: input.roleName.trim().slice(0, 80) || 'Developer',
          hourlyRate: safeRate,
          estimatedHours: safeHours,
          totalBidAmount,
          feeRatePercent: feeRate,
          paymentMethod: input.paymentMethod,
          mutualAgreementAccepted: Boolean(input.mutualAgreementAccepted),
          coverLetter: input.coverLetter.trim().slice(0, 1500),
          status: 'pending',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        batch.update(projectRef, {
          bidsCount: currentBids + 1,
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `projects/${input.projectId}/bids/${bidId}`);
      }
    },
    [firebaseUser, userPrivate, assertNotBlacklisted]
  );

  const fetchBidsForProject = useCallback(
    async (projectId: string): Promise<FirestoreBidRecord[]> => {
      if (!firebaseUser) return [];
      try {
        const q = query(
          collection(db, 'projects', projectId, 'bids'),
          where('projectOwnerId', '==', firebaseUser.uid)
        );
        const snap = await getDocs(q);
        return snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              projectId: String(data.projectId || projectId),
              projectOwnerId: String(data.projectOwnerId || ''),
              bidderId: String(data.bidderId || ''),
              bidderName: String(data.bidderName || 'Freelancer'),
              roleName: String(data.roleName || 'Developer'),
              hourlyRate: Number(data.hourlyRate || MIN_HOURLY_RATE_IDR),
              estimatedHours: Number(data.estimatedHours || 1),
              totalBidAmount: Number(data.totalBidAmount || 0),
              feeRatePercent: Number(data.feeRatePercent ?? 5),
              paymentMethod: (data.paymentMethod || 'auto_escrow') as PaymentAgreementMethod,
              mutualAgreementAccepted: Boolean(data.mutualAgreementAccepted),
              coverLetter: String(data.coverLetter || ''),
              status: (data.status || 'pending') as FirestoreBidRecord['status'],
              createdAtMs: tsToMs(data.createdAt),
              updatedAtMs: tsToMs(data.updatedAt),
            };
          })
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, `projects/${projectId}/bids`);
      }
    },
    [firebaseUser]
  );

  const updateBidDecision = useCallback(
    async (projectId: string, bid: FirestoreBidRecord, status: 'accepted' | 'rejected') => {
      if (!firebaseUser || !userPrivate) throw new Error('Silakan masuk dengan akun Google.');
      assertNotBlacklisted();
      try {
        const batch = writeBatch(db);
        batch.update(doc(db, 'projects', projectId, 'bids', bid.id), {
          status,
          updatedAt: serverTimestamp(),
        });
        if (status === 'accepted') {
          const projRef = doc(db, 'projects', projectId);
          const projSnap = await getDoc(projRef);
          const projTitle = projSnap.exists()
            ? String(projSnap.data().title || 'Proyek Prolab')
            : 'Proyek Prolab';

          batch.update(projRef, {
            status: 'in_progress',
            assignedFreelancerId: bid.bidderId,
            assignedFreelancerName: bid.bidderName.slice(0, 100),
            updatedAt: serverTimestamp(),
          });

          const chatId = buildProjectChatId(projectId, bid.bidderId);
          const chatRef = doc(db, 'projectChats', chatId);
          const chatSnap = await getDoc(chatRef);
          if (!chatSnap.exists()) {
            batch.set(chatRef, {
              id: chatId,
              projectId,
              projectTitle: projTitle.slice(0, 140),
              ownerId: firebaseUser.uid,
              ownerName: userPrivate.displayName.slice(0, 100),
              freelancerId: bid.bidderId,
              freelancerName: bid.bidderName.slice(0, 100),
              sourceType: 'bid_project',
              lastMessageText: 'Proposal bid diterima. Ruang chat proyek telah dibuka.',
              lastMessageAt: serverTimestamp(),
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `projects/${projectId}/bids/${bid.id}`);
      }
    },
    [firebaseUser, userPrivate, assertNotBlacklisted]
  );

  const ensureProjectChatThread = useCallback(
    async (input: {
      projectId: string;
      projectTitle: string;
      ownerId: string;
      ownerName: string;
      freelancerId: string;
      freelancerName: string;
      sourceType: 'bid_project' | 'direct_recruitment';
      recruitmentId?: string;
    }): Promise<string> => {
      if (!firebaseUser) throw new Error('Silakan masuk dengan akun Google terlebih dahulu.');
      assertNotBlacklisted();
      const chatId = buildProjectChatId(input.projectId, input.freelancerId);
      const chatRef = doc(db, 'projectChats', chatId);
      try {
        const snap = await getDoc(chatRef);
        if (!snap.exists()) {
          const payload: Record<string, unknown> = {
            id: chatId,
            projectId: input.projectId,
            projectTitle: input.projectTitle.slice(0, 140),
            ownerId: input.ownerId,
            ownerName: input.ownerName.slice(0, 100),
            freelancerId: input.freelancerId,
            freelancerName: input.freelancerName.slice(0, 100),
            sourceType: input.sourceType,
            lastMessageText: 'Ruang chat proyek dibuka untuk koordinasi kickoff.',
            lastMessageAt: serverTimestamp(),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          if (input.sourceType === 'direct_recruitment' && input.recruitmentId) {
            payload.recruitmentId = input.recruitmentId;
          }
          await setDoc(chatRef, payload);
        }
        return chatId;
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `projectChats/${chatId}`);
      }
    },
    [firebaseUser, assertNotBlacklisted]
  );

  const subscribeChatMessages = useCallback(
    (chat: ProjectChatThread, onMessages: (messages: ProjectChatMessage[]) => void) => {
      if (!firebaseUser) return () => {};
      const uid = firebaseUser.uid;
      const filterField = chat.ownerId === uid ? 'ownerId' : 'freelancerId';
      const qMsgs = query(
        collection(db, 'projectChats', chat.id, 'messages'),
        where(filterField, '==', uid)
      );
      return onSnapshot(
        qMsgs,
        (snap) => {
          const list: ProjectChatMessage[] = snap.docs
            .map((d) => {
              const data = d.data();
              return {
                id: d.id,
                chatId: String(data.chatId || chat.id),
                projectId: String(data.projectId || chat.projectId),
                ownerId: String(data.ownerId || chat.ownerId),
                freelancerId: String(data.freelancerId || chat.freelancerId),
                senderId: String(data.senderId || ''),
                senderName: String(data.senderName || 'Pengguna'),
                senderRole: (data.senderRole === 'creator' ? 'creator' : 'freelancer') as AccountRole,
                text: String(data.text || ''),
                createdAtMs: tsToMs(data.createdAt),
              };
            })
            .sort((a, b) => a.createdAtMs - b.createdAtMs);
          onMessages(list);
        },
        () => {
          onMessages([]);
        }
      );
    },
    [firebaseUser]
  );

  const sendProjectChatMessage = useCallback(
    async (chat: ProjectChatThread, text: string) => {
      if (!firebaseUser || !userPrivate) {
        throw new Error('Silakan masuk dengan akun Google terlebih dahulu.');
      }
      assertNotBlacklisted();
      const cleanText = text.trim().slice(0, 1200);
      if (!cleanText) {
        throw new Error('Pesan tidak boleh kosong.');
      }

      let senderRole: AccountRole;
      if (firebaseUser.uid === chat.ownerId) {
        senderRole = 'creator';
      } else if (firebaseUser.uid === chat.freelancerId) {
        senderRole = 'freelancer';
      } else {
        throw new Error('Anda tidak memiliki akses pada ruang chat proyek ini.');
      }

      const msgId = generateId('msg');
      try {
        const batch = writeBatch(db);
        batch.set(doc(db, 'projectChats', chat.id, 'messages', msgId), {
          chatId: chat.id,
          projectId: chat.projectId,
          ownerId: chat.ownerId,
          freelancerId: chat.freelancerId,
          senderId: firebaseUser.uid,
          senderName: userPrivate.displayName.slice(0, 100),
          senderRole,
          text: cleanText,
          createdAt: serverTimestamp(),
        });
        batch.update(doc(db, 'projectChats', chat.id), {
          lastMessageText: cleanText.slice(0, 240),
          lastMessageAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `projectChats/${chat.id}/messages/${msgId}`);
      }
    },
    [firebaseUser, userPrivate, assertNotBlacklisted]
  );

  const submitProjectCancellationRequest = useCallback(
    async (project: FirestoreProjectRecord, reason: string) => {
      if (!firebaseUser || !userPrivate) {
        throw new Error('Silakan masuk dengan akun Google terlebih dahulu.');
      }
      assertNotBlacklisted();
      if (project.ownerId !== firebaseUser.uid) {
        throw new Error('Hanya pemilik proyek yang dapat mengajukan pembatalan proyek.');
      }
      if (project.status !== 'open' && project.status !== 'in_progress') {
        throw new Error('Proyek ini tidak berada dalam status aktif untuk dibatalkan.');
      }
      if (project.cancellationStatus === 'pending_admin_review') {
        throw new Error('Permintaan pembatalan untuk proyek ini sedang ditelusuri oleh Admin.');
      }
      const cleanReason = reason.trim().slice(0, 1000);
      if (cleanReason.length < 10) {
        throw new Error('Jelaskan alasan atau kejanggalan pembatalan minimal 10 karakter.');
      }

      const breakdown = calculateCancellationBreakdown({
        totalProjectBudget: project.totalEstimatedBudget,
        escrowDepositAmount: project.escrowDepositAmount || 0,
        paymentMethod: project.paymentMethod,
      });

      const reqId = generateId('cnl');
      try {
        const batch = writeBatch(db);
        batch.set(doc(db, 'cancellationRequests', reqId), {
          id: reqId,
          projectId: project.id,
          projectCode: project.code,
          projectTitle: project.title.slice(0, 140),
          ownerId: firebaseUser.uid,
          ownerName: userPrivate.displayName.slice(0, 100),
          paymentMethod: project.paymentMethod,
          totalProjectBudget: project.totalEstimatedBudget,
          escrowDepositAmount: breakdown.escrowDepositAmount,
          cancellationFeePercent: breakdown.feePercent,
          cancellationFeeAmount: breakdown.cancellationFeeAmount,
          refundAmount: breakdown.refundAmount,
          reason: cleanReason,
          status: 'pending_admin_review',
          adminNote: '',
          reviewedBy: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        batch.update(doc(db, 'projects', project.id), {
          cancellationStatus: 'pending_admin_review',
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `cancellationRequests/${reqId}`);
      }
    },
    [firebaseUser, userPrivate, assertNotBlacklisted]
  );

  const adminProcessCancellation = useCallback(
    async (
      req: CancellationRequestRecord,
      decision: 'approved_refunded' | 'rejected',
      adminNote: string
    ) => {
      if (!isAdmin || !firebaseUser) {
        throw new Error('Hanya Admin yang berwenang menelusuri dan memproses pembatalan proyek.');
      }
      const cleanNote =
        adminNote.trim().slice(0, 400) ||
        (decision === 'approved_refunded'
          ? 'Pembatalan proyek dikonfirmasi Admin dan dana telah dikembalikan ke Dompet Pembuat Proyek.'
          : 'Permintaan pembatalan ditolak setelah penelusuran Admin.');

      try {
        const batch = writeBatch(db);
        batch.update(doc(db, 'cancellationRequests', req.id), {
          status: decision,
          adminNote: cleanNote,
          reviewedBy: firebaseUser.uid,
          updatedAt: serverTimestamp(),
        });

        if (decision === 'approved_refunded') {
          batch.update(doc(db, 'projects', req.projectId), {
            status: 'cancelled',
            cancellationStatus: 'approved_refunded',
            escrowDepositStatus:
              req.paymentMethod === 'auto_escrow' ? 'refunded' : 'not_applicable',
            updatedAt: serverTimestamp(),
          });

          if (req.refundAmount > 0) {
            const ownerSnap = await getDoc(doc(db, 'users', req.ownerId));
            if (ownerSnap.exists()) {
              const currentBal = Number(ownerSnap.data().walletBalance || 0);
              batch.update(doc(db, 'users', req.ownerId), {
                walletBalance: currentBal + req.refundAmount,
                updatedAt: serverTimestamp(),
              });
            }
            const txId = generateId('rfd');
            batch.set(doc(db, 'walletTransactions', txId), {
              userId: req.ownerId,
              userName: req.ownerName.slice(0, 100),
              referenceCode: `RFD-${Math.floor(10000 + Math.random() * 89999)}`,
              type: 'escrow_refund',
              amount: req.refundAmount,
              bankName: 'Escrow Refund Prolab',
              accountNumber: req.projectCode,
              accountHolder: req.ownerName.slice(0, 100),
              note: `Refund pembatalan proyek ${req.projectCode} (dipotong fee pembatalan ${req.cancellationFeePercent}%).`,
              status: 'completed',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } else {
          batch.update(doc(db, 'projects', req.projectId), {
            cancellationStatus: 'rejected',
            updatedAt: serverTimestamp(),
          });
        }

        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `cancellationRequests/${req.id}`);
      }
    },
    [isAdmin, firebaseUser]
  );

  const activateSubscriptionPlan = useCallback(
    async (planId: SubscriptionPlanId) => {
      if (!firebaseUser || !userPrivate) {
        throw new Error('Silakan masuk dengan akun Google terlebih dahulu.');
      }
      assertNotBlacklisted();
      if (userPrivate.accountRole === 'freelancer') {
        throw new Error('Paket langganan ProlabMake hanya tersedia untuk akun Pembuat Proyek.');
      }
      const spec = getSubscriptionPlanSpec(planId);
      const userRef = doc(db, 'users', firebaseUser.uid);

      try {
        const batch = writeBatch(db);
        batch.update(userRef, {
          subscriptionPlan: planId,
          subscriptionUpdatedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        batch.update(doc(db, 'publicProfiles', firebaseUser.uid), {
          creatorPlan: planId,
          updatedAt: serverTimestamp(),
        });

        if (spec.priceMonthly > 0) {
          const txId = generateId('sub');
          batch.set(doc(db, 'walletTransactions', txId), {
            userId: firebaseUser.uid,
            userName: userPrivate.displayName.slice(0, 100),
            referenceCode: `SUB-${Math.floor(10000 + Math.random() * 89999)}`,
            type: 'subscription_payment',
            amount: spec.priceMonthly,
            bankName: 'Auto Billing ProlabMake',
            accountNumber: 'PROLAB-MAKE',
            accountHolder: userPrivate.displayName.slice(0, 100),
            note: `Langganan Pembuat Proyek ${spec.name} (${spec.quotaLabel}, 0% biaya proyek)`,
            status: 'completed',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `users/${firebaseUser.uid}`);
      }
    },
    [firebaseUser, userPrivate, assertNotBlacklisted]
  );

  const activateFreelancerPlan = useCallback(
    async (planId: FreelancerSubscriptionPlanId) => {
      if (!firebaseUser || !userPrivate) {
        throw new Error('Silakan masuk dengan akun Google terlebih dahulu.');
      }
      assertNotBlacklisted();
      if (userPrivate.accountRole === 'creator') {
        throw new Error('Paket Freelancer hanya tersedia untuk akun dengan role Freelancer.');
      }
      const spec = getFreelancerPlanSpec(planId);
      const isPremium = planId !== 'free';

      try {
        const batch = writeBatch(db);
        batch.update(doc(db, 'users', firebaseUser.uid), {
          freelancerPlan: planId,
          freelancerPlanUpdatedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        batch.update(doc(db, 'publicProfiles', firebaseUser.uid), {
          freelancerPlan: planId,
          isVerifiedPremium: isPremium,
          updatedAt: serverTimestamp(),
        });

        if (spec && spec.priceMonthly > 0) {
          const txId = generateId('fsub');
          batch.set(doc(db, 'walletTransactions', txId), {
            userId: firebaseUser.uid,
            userName: userPrivate.displayName.slice(0, 100),
            referenceCode: `FSUB-${Math.floor(10000 + Math.random() * 89999)}`,
            type: 'subscription_payment',
            amount: spec.priceMonthly,
            bankName: 'Auto Billing Freelancer',
            accountNumber: 'PROLAB-FREELANCE',
            accountHolder: userPrivate.displayName.slice(0, 100),
            note: `Langganan ${spec.name} (${spec.winRateLabel}, Badge Terverifikasi Khusus)`,
            status: 'completed',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `users/${firebaseUser.uid}`);
      }
    },
    [firebaseUser, userPrivate, assertNotBlacklisted]
  );

  const createAutoDeposit = useCallback(
    async (amount: number, channelLabel: string) => {
      if (!firebaseUser || !userPrivate) {
        throw new Error('Silakan masuk dengan akun Google terlebih dahulu.');
      }
      assertNotBlacklisted();
      const safeAmount = Math.round(amount);
      if (safeAmount < MIN_DEPOSIT_IDR) {
        throw new Error('Nominal deposit otomatis minimal Rp 10.000.');
      }

      const txId = generateId('dep');
      try {
        const batch = writeBatch(db);
        batch.update(doc(db, 'users', firebaseUser.uid), {
          walletBalance: userPrivate.walletBalance + safeAmount,
          updatedAt: serverTimestamp(),
        });
        batch.set(doc(db, 'walletTransactions', txId), {
          userId: firebaseUser.uid,
          userName: userPrivate.displayName.slice(0, 100),
          referenceCode: `DEP-${Math.floor(10000 + Math.random() * 89999)}`,
          type: 'deposit_auto',
          amount: safeAmount,
          bankName: channelLabel.slice(0, 60) || 'Virtual Account Otomatis',
          accountNumber: 'AUTO-VA',
          accountHolder: userPrivate.displayName.slice(0, 100),
          note: 'Deposit otomatis berhasil dikreditkan instan ke Dompet Prolab.',
          status: 'completed',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `walletTransactions/${txId}`);
      }
    },
    [firebaseUser, userPrivate, assertNotBlacklisted]
  );

  const requestManualWithdrawal = useCallback(
    async (input: {
      amount: number;
      bankName: string;
      accountNumber: string;
      accountHolder: string;
    }) => {
      if (!firebaseUser || !userPrivate) {
        throw new Error('Silakan masuk dengan akun Google terlebih dahulu.');
      }
      assertNotBlacklisted();
      const validation = validateWithdrawalInput(
        input.amount,
        userPrivate.walletBalance,
        input.bankName,
        input.accountNumber,
        input.accountHolder
      );
      if (!validation.valid) {
        throw new Error(validation.error || 'Data penarikan tidak valid.');
      }

      const safeAmount = Math.round(input.amount);
      const txId = generateId('wd');
      try {
        const batch = writeBatch(db);
        batch.update(doc(db, 'users', firebaseUser.uid), {
          walletBalance: Math.max(0, userPrivate.walletBalance - safeAmount),
          updatedAt: serverTimestamp(),
        });
        batch.set(doc(db, 'walletTransactions', txId), {
          userId: firebaseUser.uid,
          userName: userPrivate.displayName.slice(0, 100),
          referenceCode: `WD-${Math.floor(10000 + Math.random() * 89999)}`,
          type: 'withdrawal_manual',
          amount: safeAmount,
          bankName: input.bankName.trim().slice(0, 60),
          accountNumber: input.accountNumber.trim().slice(0, 40),
          accountHolder: input.accountHolder.trim().slice(0, 100),
          note: 'Menunggu proses transfer manual oleh Admin (06:00 - 23:00 WIB setiap hari).',
          status: 'pending_admin_review',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `walletTransactions/${txId}`);
      }
    },
    [firebaseUser, userPrivate, assertNotBlacklisted]
  );

  const adminProcessWithdrawal = useCallback(
    async (
      tx: WalletTransactionRecord,
      decision: 'completed' | 'rejected',
      adminNote: string
    ) => {
      if (!isAdmin) {
        throw new Error('Hanya Admin yang berwenang memproses penarikan dana manual.');
      }
      try {
        const batch = writeBatch(db);
        batch.update(doc(db, 'walletTransactions', tx.id), {
          status: decision,
          note:
            adminNote.trim().slice(0, 240) ||
            (decision === 'completed'
              ? 'Dana telah ditransfer secara manual oleh Admin.'
              : 'Penarikan ditolak Admin dan saldo dikembalikan.'),
          updatedAt: serverTimestamp(),
        });

        if (decision === 'rejected') {
          const userSnap = await getDoc(doc(db, 'users', tx.userId));
          if (userSnap.exists()) {
            const currentBal = Number(userSnap.data().walletBalance || 0);
            batch.update(doc(db, 'users', tx.userId), {
              walletBalance: currentBal + tx.amount,
              updatedAt: serverTimestamp(),
            });
          }
        }
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `walletTransactions/${tx.id}`);
      }
    },
    [isAdmin]
  );

  const boostProject = useCallback(
    async (projectId: string) => {
      if (!firebaseUser || !userPrivate) {
        throw new Error('Silakan masuk dengan akun Google terlebih dahulu.');
      }
      assertNotBlacklisted();

      const status = getProjectBoostStatus(
        userPrivate.subscriptionPlan,
        userPrivate.boostCreditsUsed
      );
      if (!status.eligible) {
        throw new Error(
          'Project Boost tersedia mulai paket Pro (1 kredit), Scale (3 kredit), dan Unlimited (5 kredit).'
        );
      }
      if (!status.allowed) {
        throw new Error(
          `Kredit Project Boost Anda telah habis (${status.used}/${status.total}). Upgrade paket untuk mendapatkan kredit tambahan.`
        );
      }

      const targetProject = myPrivateProjects.find((p) => p.id === projectId);
      if (!targetProject) {
        throw new Error('Proyek tidak ditemukan atau bukan milik Anda.');
      }
      if (targetProject.isBoosted) {
        throw new Error('Proyek ini sudah berada dalam status Project Boost.');
      }
      if (targetProject.status !== 'open' && targetProject.status !== 'in_progress') {
        throw new Error('Hanya proyek aktif yang dapat di-boost ke bagian teratas pencarian.');
      }

      try {
        const batch = writeBatch(db);
        batch.update(doc(db, 'projects', projectId), {
          isBoosted: true,
          boostedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        batch.update(doc(db, 'users', firebaseUser.uid), {
          boostCreditsUsed: (userPrivate.boostCreditsUsed || 0) + 1,
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `projects/${projectId}`);
      }
    },
    [firebaseUser, userPrivate, myPrivateProjects, assertNotBlacklisted]
  );

  const saveTeamWorkspace = useCallback(
    async (input: { name: string; members: TeamMemberItem[] }) => {
      if (!firebaseUser || !userPrivate) {
        throw new Error('Silakan masuk dengan akun Google terlebih dahulu.');
      }
      assertNotBlacklisted();

      const capacity = getTeamCapacityStatus(userPrivate.subscriptionPlan, input.members.length);
      if (!capacity.eligible) {
        throw new Error(
          'Fitur Team tersedia untuk paket Pro (maks 3 akun), Scale (maks 5 akun), dan Unlimited (maks 10 akun).'
        );
      }
      const cleanName = input.name.trim().slice(0, 80);
      if (cleanName.length < 2) {
        throw new Error('Nama tim minimal 2 karakter.');
      }
      if (input.members.length + 1 > capacity.maxAccounts) {
        throw new Error(
          `Jumlah akun melebihi batas paket Anda (maks ${capacity.maxAccounts} akun termasuk pemilik tim).`
        );
      }

      const ownerEmailLower = (userPrivate.email || firebaseUser.email || '').toLowerCase();
      const dedupedMembers: TeamMemberItem[] = [];
      const seenEmails: string[] = [];

      for (const m of input.members) {
        const check = validateTeamMemberInput({
          email: m.email,
          name: m.name,
          roleLabel: m.roleLabel,
          ownerEmail: ownerEmailLower,
          existingEmails: seenEmails,
          maxAccounts: capacity.maxAccounts,
        });
        if (!check.valid || !check.normalizedEmail) {
          throw new Error(check.error || 'Data anggota tim tidak valid.');
        }
        seenEmails.push(check.normalizedEmail);
        dedupedMembers.push({
          email: check.normalizedEmail,
          name: m.name.trim().slice(0, 80),
          roleLabel: m.roleLabel.trim().slice(0, 50),
          addedAtMs: m.addedAtMs || Date.now(),
        });
      }

      const teamId = `team_${firebaseUser.uid}`;
      const teamRef = doc(db, 'teams', teamId);

      try {
        const batch = writeBatch(db);
        if (myOwnedTeam) {
          batch.update(teamRef, {
            name: cleanName,
            maxAccounts: capacity.maxAccounts,
            members: dedupedMembers,
            memberEmails: seenEmails,
            updatedAt: serverTimestamp(),
          });
        } else {
          batch.set(teamRef, {
            id: teamId,
            ownerId: firebaseUser.uid,
            ownerName: userPrivate.displayName.slice(0, 100),
            ownerEmail: ownerEmailLower.slice(0, 180),
            name: cleanName,
            maxAccounts: capacity.maxAccounts,
            members: dedupedMembers,
            memberEmails: seenEmails,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        // Sync teamMemberEmails to all owner's projects so partners can monitor freelancer progress
        myPrivateProjects.forEach((proj) => {
          batch.update(doc(db, 'projects', proj.id), {
            teamMemberEmails: seenEmails,
            updatedAt: serverTimestamp(),
          });
        });

        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `teams/${teamId}`);
      }
    },
    [firebaseUser, userPrivate, myOwnedTeam, myPrivateProjects, assertNotBlacklisted]
  );

  const generateProjectContract = useCallback(
    async (input: {
      project: FirestoreProjectRecord;
      clientEntityName: string;
      jurisdictionCity: string;
      customClauses: string;
    }): Promise<ProjectContractRecord> => {
      if (!firebaseUser || !userPrivate) {
        throw new Error('Silakan masuk dengan akun Google terlebih dahulu.');
      }
      assertNotBlacklisted();

      const quota = getContractQuotaStatus(
        userPrivate.subscriptionPlan,
        userPrivate.contractsGeneratedCount
      );
      if (!quota.eligible) {
        throw new Error(
          'Auto Generate Contract tersedia khusus paket Scale (1 kontrak) dan Unlimited (hingga 3 kontrak).'
        );
      }
      if (!quota.allowed) {
        throw new Error(
          `Kuota Auto Generate Contract Anda sudah penuh (${quota.used}/${quota.total}). Upgrade ke Unlimited untuk hingga 3 kontrak.`
        );
      }
      if (input.project.ownerId !== firebaseUser.uid) {
        throw new Error('Anda hanya dapat membuat kontrak untuk proyek milik Anda sendiri.');
      }

      const clientEntity = input.clientEntityName.trim().slice(0, 120) || userPrivate.displayName;
      const city = input.jurisdictionCity.trim().slice(0, 80) || 'Jakarta';
      const customClauses = input.customClauses.trim().slice(0, 1000);

      const generated = buildAutoProjectContract({
        projectCode: input.project.code,
        projectTitle: input.project.title,
        projectDescription: input.project.description,
        ownerName: userPrivate.displayName,
        clientEntityName: clientEntity,
        freelancerName:
          input.project.assignedFreelancerName || 'Freelancer Terpilih Prolab',
        roles: input.project.roles,
        maxBidHourlyRate: input.project.maxBidHourlyRate,
        totalValue: input.project.totalEstimatedBudget,
        paymentMethod: input.project.paymentMethod,
        escrowDepositAmount: input.project.escrowDepositAmount,
        deadlineDays: input.project.deadlineDays,
        jurisdictionCity: city,
        customClauses,
      });

      const contractId = generateId('ctr');
      const payload = {
        id: contractId,
        contractNumber: generated.contractNumber,
        projectId: input.project.id,
        projectCode: input.project.code,
        projectTitle: input.project.title.slice(0, 140),
        ownerId: firebaseUser.uid,
        ownerName: userPrivate.displayName.slice(0, 100),
        clientEntityName: clientEntity,
        freelancerId: input.project.assignedFreelancerId || '',
        freelancerName: (
          input.project.assignedFreelancerName || 'Freelancer Terpilih Prolab'
        ).slice(0, 100),
        jurisdictionCity: city,
        paymentMethod: input.project.paymentMethod,
        totalValue: Math.max(20_000, Math.round(input.project.totalEstimatedBudget)),
        deadlineDays: Math.max(1, Math.min(365, Math.round(input.project.deadlineDays))),
        customClauses,
        contractBody: generated.contractBody.slice(0, 12000),
        status: 'draft' as const,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      try {
        const batch = writeBatch(db);
        batch.set(doc(db, 'projectContracts', contractId), payload);
        batch.update(doc(db, 'users', firebaseUser.uid), {
          contractsGeneratedCount: (userPrivate.contractsGeneratedCount || 0) + 1,
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `projectContracts/${contractId}`);
      }

      return {
        ...payload,
        createdAtMs: Date.now(),
        updatedAtMs: Date.now(),
      };
    },
    [firebaseUser, userPrivate, assertNotBlacklisted]
  );

  const finalizeProjectContract = useCallback(
    async (contractId: string) => {
      if (!firebaseUser) {
        throw new Error('Silakan masuk dengan akun Google terlebih dahulu.');
      }
      assertNotBlacklisted();
      try {
        await updateDoc(doc(db, 'projectContracts', contractId), {
          status: 'issued',
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `projectContracts/${contractId}`);
      }
    },
    [firebaseUser, assertNotBlacklisted]
  );

  return (
    <FirebaseAuthContext.Provider
      value={{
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
        teamSharedProjects,
        myProjectContracts,
        myCancellationRequests,
        adminPendingCancellations,
        myWalletTransactions,
        adminPendingWithdrawals,
        freelancerReviews,
        myModerationLogs,
        blacklistRecord,
        isBlacklisted,
        isAdmin,
        needsOnboarding,
        authLoading,
        authError,
        projectsCreatedThisMonth,
        signInWithGoogle,
        logout,
        completeStarterOnboarding,
        updateMyFreelanceProfile,
        updateMyCreatorProfile,
        createDashboardProject,
        sendDirectRecruitmentOffer,
        respondToRecruitmentOffer,
        cancelRecruitmentOffer,
        markProjectCompleted,
        markRecruitmentCompleted,
        submitFreelancerReview,
        submitProjectBid,
        fetchBidsForProject,
        updateBidDecision,
        ensureProjectChatThread,
        subscribeChatMessages,
        sendProjectChatMessage,
        submitProjectCancellationRequest,
        adminProcessCancellation,
        activateSubscriptionPlan,
        activateFreelancerPlan,
        createAutoDeposit,
        requestManualWithdrawal,
        adminProcessWithdrawal,
        boostProject,
        saveTeamWorkspace,
        generateProjectContract,
        finalizeProjectContract,
      }}
    >
      {children}
    </FirebaseAuthContext.Provider>
  );
};

export function useFirebaseAuth(): FirebaseAppContextValue {
  const ctx = useContext(FirebaseAuthContext);
  if (!ctx) {
    throw new Error('useFirebaseAuth must be used inside FirebaseAuthProvider');
  }
  return ctx;
}
