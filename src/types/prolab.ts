export type ProjectCategory =
  | 'All'
  | 'Web Dev'
  | 'Mobile Apps'
  | 'UI/UX'
  | 'Automation/API'
  | 'AI Integration';

export type ProjectStatus = 'Open Bidding' | 'Urgent' | 'Fixed Price';

export type BudgetRangeId = 'all' | 'under_10m' | '10m_30m' | 'above_30m';

export type SubscriptionPlanId =
  | 'free'
  | 'starter_199k'
  | 'growth_329k'
  | 'unlimited_649k';

export type FreelancerSubscriptionPlanId =
  | 'free'
  | 'freelancer_79k'
  | 'freelancer_199k'
  | 'freelancer_399k';

export type FreelancerBadgeId = 'verified_premium' | 'pro_100m' | 'vip_1b';

export interface FreelancerBadge {
  id: FreelancerBadgeId;
  label: string;
  shortLabel: string;
  description: string;
}

export type FreelanceRoleType =
  | 'Frontend Developer'
  | 'Backend Developer'
  | 'Fullstack Developer'
  | 'UI/UX Desainer'
  | 'Marketing'
  | 'Lainnya';

export type RecruitmentMode = 'open_bidding' | 'direct_recruitment';

export type PaymentAgreementMethod = 'auto_escrow' | 'manual_external';

export interface ProjectRoleRequirement {
  id: string;
  roleType: FreelanceRoleType;
  customRoleTitle: string;
  hourlyRate: number;
  estimatedHours: number;
  headcount: number;
}

export interface ProjectMilestone {
  title: string;
  percentage: number;
  deliverable: string;
}

export interface ProjectHistoryItem {
  projectId: string;
  projectTitle: string;
  clientName: string;
  roleName: string;
  projectValue: number;
  rating: number;
  completedAtLabel: string;
}

export interface FreelancerReviewRecord {
  id: string;
  freelancerId: string;
  reviewerId: string;
  reviewerName: string;
  projectId: string;
  projectTitle: string;
  projectValue: number;
  rating: number;
  comment: string;
  sourceType: 'bid_project' | 'direct_recruitment';
  createdAtMs: number;
}

export interface ModerationLogRecord {
  id: string;
  userId: string;
  userEmail: string;
  monthKey: string;
  projectTitle: string;
  detectedCategory: 'gambling' | 'pornography' | 'both';
  matchedTerms: string[];
  strikeNumber: number;
  actionTaken: 'blocked_and_quota_deducted' | 'deletion_notice_and_blacklisted';
  emailNoticeSubject: string;
  emailNoticeBody: string;
  createdAtMs: number;
}

export interface BlacklistedEmailRecord {
  emailKey: string;
  userId: string;
  email: string;
  reason: string;
  firstViolationMonth: string;
  secondViolationMonth: string;
  deletionNoticeSentAtMs: number;
  scheduledDeletionAtMs: number;
  createdAtMs: number;
}

export interface ContentModerationResult {
  flagged: boolean;
  category: 'gambling' | 'pornography' | 'both' | null;
  matchedTerms: string[];
  reason: string;
}

export interface BidItem {
  id: string;
  bidderId?: string;
  freelancerName: string;
  freelancerRole: string;
  amount: number;
  hourlyRate?: number;
  estimatedHours?: number;
  paymentMethod?: PaymentAgreementMethod;
  durationDays: number;
  proposalSnippet: string;
  submittedAt: string;
  rating: number;
}

export interface Project {
  id: string;
  code: string;
  ownerId?: string;
  title: string;
  category: Exclude<ProjectCategory, 'All'>;
  description: string;
  scopeDetails: string[];
  techStack: string[];
  budgetMin: number;
  budgetMax: number;
  maxBidHourlyRate?: number;
  status: ProjectStatus;
  verifiedClient: boolean;
  clientName: string;
  clientLocation: string;
  clientTotalSpent: number;
  bidsCount: number;
  deadlineDays: number;
  postedAgo: string;
  createdAtMs: number;
  milestones: ProjectMilestone[];
  recentBids: BidItem[];
  roles?: ProjectRoleRequirement[];
  recruitmentMode?: RecruitmentMode;
  feeRatePercent?: number;
  paymentMethod?: PaymentAgreementMethod;
  isBoosted?: boolean;
  boostedAtMs?: number;
  isFirestoreBacked?: boolean;
}

export interface DigitalProduct {
  id: string;
  code: string;
  title: string;
  category: Exclude<ProjectCategory, 'All'>;
  summary: string;
  techStack: string[];
  price: number;
  salesCount: number;
  rating: number;
  authorName: string;
  authorRole: string;
  lastUpdated: string;
  highlights: string[];
  liveDemoUrl: string;
}

export interface TalentProfile {
  id: string;
  slug: string;
  name: string;
  initials: string;
  role: string;
  location: string;
  category: Exclude<ProjectCategory, 'All'>;
  skills: string[];
  experienceYears: number;
  hourlyRate: number;
  freelancerPlan: FreelancerSubscriptionPlanId;
  totalProjectEarnings: number;
  completedProjects: number;
  onTimeRate: string;
  minProjectRate: number;
  rating: number;
  ratingCount: number;
  bio: string;
  available: boolean;
  isProlabTeam?: boolean;
  projectHistory: ProjectHistoryItem[];
  reviews: FreelancerReviewRecord[];
}

export interface FilterState {
  searchQuery: string;
  category: ProjectCategory;
  budgetRange: BudgetRangeId;
  status: ProjectStatus | 'All';
  techStack: string[];
  sortBy: 'newest' | 'budget_high' | 'fewest_bids';
}

export interface BidFormInput {
  amount: number;
  hourlyRate?: number;
  estimatedHours?: number;
  roleName?: string;
  durationDays: number;
  coverLetter: string;
  milestoneCommit: boolean;
  paymentMethod?: PaymentAgreementMethod;
  mutualAgreementAccepted?: boolean;
}

export interface NewProjectFormInput {
  title: string;
  category: Exclude<ProjectCategory, 'All'>;
  description: string;
  budgetMin: number;
  budgetMax: number;
  deadlineDays: number;
  status: ProjectStatus;
  techStack: string[];
  clientName: string;
}

export type AccountRole = 'creator' | 'freelancer';

export type StarterSkillCategory = 'Pemrograman' | 'Marketing' | 'UI/UX Desainer';

export type MonthlyProjectVolumeId = '1-2' | '3-5' | '6-15' | '15+';

export interface StarterOnboardingInput {
  accountRole: AccountRole;
  monthlyProjectVolume?: MonthlyProjectVolumeId;
  primarySkillCategory?: StarterSkillCategory;
  specialties?: string[];
}

export interface HourlyProjectFormInput {
  title: string;
  description: string;
  category: Exclude<ProjectCategory, 'All'>;
  recruitmentMode: RecruitmentMode;
  singlePersonOnly: boolean;
  roles: ProjectRoleRequirement[];
  maxBidHourlyRate: number;
  paymentMethod: PaymentAgreementMethod;
  escrowDepositPercent?: number;
  mutualAgreementNote: string;
  deadlineDays: number;
}

export interface EscrowTransaction {
  id: string;
  referenceCode: string;
  projectTitle: string;
  type:
    | 'Escrow Lock'
    | 'Milestone Release'
    | 'Product License'
    | 'Deposit Otomatis'
    | 'Deposit Escrow 50%'
    | 'Refund Pembatalan'
    | 'Penarikan Manual (Admin)'
    | 'Langganan Prolab';
  amount: number;
  status: 'Locked in Escrow' | 'Released' | 'Completed' | 'Menunggu Admin (06:00-23:00)' | 'Ditolak';
  date: string;
}

export interface UserPrivateProfile {
  uid: string;
  email: string;
  displayName: string;
  accountRole?: AccountRole;
  onboardingCompleted?: boolean;
  monthlyProjectVolume?: string;
  primarySkillCategory?: string;
  specialties?: string[];
  subscriptionPlan: SubscriptionPlanId;
  freelancerPlan: FreelancerSubscriptionPlanId;
  walletBalance: number;
  moderationStrikes: number;
  lastViolationMonth?: string;
  moderationWarning?: string;
  deletionNoticeSentAtMs?: number;
  scheduledDeletionAtMs?: number;
  isBlacklisted: boolean;
  boostCreditsUsed: number;
  contractsGeneratedCount: number;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface PublicFreelancerProfile {
  uid: string;
  slug: string;
  displayName: string;
  photoURL: string;
  accountRole?: AccountRole;
  companyName?: string;
  industry?: string;
  creatorPlan?: SubscriptionPlanId;
  isProlabTeam?: boolean;
  freelanceEnabled: boolean;
  isDirectoryVisible: boolean;
  freelanceRole: string;
  primarySkillCategory?: string;
  customRoleTitle: string;
  hourlyRate: number;
  location: string;
  bio: string;
  skills: string[];
  experienceYears: number;
  freelancerPlan: FreelancerSubscriptionPlanId;
  isVerifiedPremium: boolean;
  totalProjectEarnings: number;
  ratingAverage: number;
  ratingCount: number;
  projectHistory: ProjectHistoryItem[];
  completedProjects: number;
  onTimeRate: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface FirestoreProjectRecord {
  id: string;
  code: string;
  ownerId: string;
  ownerName: string;
  title: string;
  description: string;
  category: Exclude<ProjectCategory, 'All'>;
  recruitmentMode: RecruitmentMode;
  singlePersonOnly: boolean;
  roles: ProjectRoleRequirement[];
  minHourlyRate: number;
  maxBidHourlyRate: number;
  totalEstimatedBudget: number;
  feeRatePercent: number;
  paymentMethod: PaymentAgreementMethod;
  escrowDepositPercent?: number;
  escrowDepositAmount?: number;
  escrowDepositStatus?: 'not_applicable' | 'deposited' | 'refunded';
  cancellationStatus?: 'none' | 'pending_admin_review' | 'approved_refunded' | 'rejected';
  mutualAgreementNote: string;
  monthKey: string;
  status: 'open' | 'in_progress' | 'completed' | 'cancelled' | 'blocked_violation';
  violationReason?: string;
  assignedFreelancerId?: string;
  assignedFreelancerName?: string;
  ratedByOwner?: boolean;
  visibility: 'public' | 'private';
  bidsCount: number;
  deadlineDays: number;
  isBoosted?: boolean;
  boostedAtMs?: number;
  teamMemberEmails?: string[];
  createdAtMs: number;
  updatedAtMs: number;
}

export interface FirestoreBidRecord {
  id: string;
  projectId: string;
  projectOwnerId: string;
  bidderId: string;
  bidderName: string;
  roleName: string;
  hourlyRate: number;
  estimatedHours: number;
  totalBidAmount: number;
  feeRatePercent: number;
  paymentMethod: PaymentAgreementMethod;
  mutualAgreementAccepted: boolean;
  coverLetter: string;
  status: 'pending' | 'accepted' | 'rejected' | 'withdrawn';
  createdAtMs: number;
  updatedAtMs: number;
}

export interface DirectRecruitmentOffer {
  id: string;
  projectId: string;
  projectTitle: string;
  ownerId: string;
  ownerName: string;
  freelancerId: string;
  freelancerName: string;
  roleName: string;
  hourlyRate: number;
  estimatedHours: number;
  totalOfferAmount: number;
  feeRatePercent: number;
  paymentMethod: PaymentAgreementMethod;
  ownerPaymentAgreed: boolean;
  freelancerPaymentAgreed: boolean;
  message: string;
  status: 'pending' | 'accepted' | 'declined' | 'cancelled' | 'completed';
  ratedByOwner?: boolean;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface ProjectChatThread {
  id: string;
  projectId: string;
  projectTitle: string;
  ownerId: string;
  ownerName: string;
  freelancerId: string;
  freelancerName: string;
  sourceType: 'bid_project' | 'direct_recruitment';
  recruitmentId?: string;
  lastMessageText: string;
  lastMessageAtMs?: number;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface ProjectChatMessage {
  id: string;
  chatId: string;
  projectId: string;
  ownerId: string;
  freelancerId: string;
  senderId: string;
  senderName: string;
  senderRole: AccountRole;
  text: string;
  createdAtMs: number;
}

export interface CancellationRequestRecord {
  id: string;
  projectId: string;
  projectCode: string;
  projectTitle: string;
  ownerId: string;
  ownerName: string;
  paymentMethod: PaymentAgreementMethod;
  totalProjectBudget: number;
  escrowDepositAmount: number;
  cancellationFeePercent: 0 | 3;
  cancellationFeeAmount: number;
  refundAmount: number;
  reason: string;
  status: 'pending_admin_review' | 'approved_refunded' | 'rejected';
  adminNote: string;
  reviewedBy: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface WalletTransactionRecord {
  id: string;
  userId: string;
  userName: string;
  referenceCode: string;
  type:
    | 'deposit_auto'
    | 'withdrawal_manual'
    | 'subscription_payment'
    | 'escrow_deposit'
    | 'escrow_refund';
  amount: number;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  note: string;
  status: 'completed' | 'pending_admin_review' | 'rejected';
  createdAtMs: number;
  updatedAtMs: number;
}

export interface TeamMemberItem {
  email: string;
  name: string;
  roleLabel: string;
  addedAtMs: number;
}

export interface ProjectTeamRecord {
  id: string;
  ownerId: string;
  ownerName: string;
  ownerEmail: string;
  name: string;
  maxAccounts: number;
  members: TeamMemberItem[];
  memberEmails: string[];
  createdAtMs: number;
  updatedAtMs: number;
}

export interface ProjectContractRecord {
  id: string;
  contractNumber: string;
  projectId: string;
  projectCode: string;
  projectTitle: string;
  ownerId: string;
  ownerName: string;
  clientEntityName: string;
  freelancerId: string;
  freelancerName: string;
  jurisdictionCity: string;
  paymentMethod: PaymentAgreementMethod;
  totalValue: number;
  deadlineDays: number;
  customClauses: string;
  contractBody: string;
  status: 'draft' | 'issued';
  createdAtMs: number;
  updatedAtMs: number;
}
