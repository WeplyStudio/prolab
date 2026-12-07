import {
  AccountRole,
  BidFormInput,
  BudgetRangeId,
  ContentModerationResult,
  FilterState,
  FreelancerBadge,
  FreelancerSubscriptionPlanId,
  FreelanceRoleType,
  HourlyProjectFormInput,
  MonthlyProjectVolumeId,
  NewProjectFormInput,
  PaymentAgreementMethod,
  Project,
  ProjectRoleRequirement,
  PublicFreelancerProfile,
  RecruitmentMode,
  StarterOnboardingInput,
  StarterSkillCategory,
  SubscriptionPlanId,
} from '../types/prolab';

export const MIN_HOURLY_RATE_IDR = 20_000;
export const MAX_BID_HOURLY_RATE_MIN_EXCLUSIVE_IDR = 30_000;
export const MAX_BID_HOURLY_RATE_MAX_IDR = 500_000;
export const MIN_ESCROW_DEPOSIT_PERCENT = 50;
export const ESCROW_CANCELLATION_FEE_PERCENT = 3;
export const PRO_BADGE_THRESHOLD_IDR = 100_000_000; // > Rp 100 Juta
export const VIP_BADGE_THRESHOLD_IDR = 1_000_000_000; // > Rp 1 Miliar
export const ACCOUNT_DELETION_GRACE_DAYS = 3;

export const MIN_WITHDRAWAL_IDR = 50_000;
export const MIN_DEPOSIT_IDR = 10_000;
export const WITHDRAWAL_START_HOUR = 6;
export const WITHDRAWAL_END_HOUR = 23;

export const AVAILABLE_FREELANCE_ROLES: FreelanceRoleType[] = [
  'Frontend Developer',
  'Backend Developer',
  'Fullstack Developer',
  'UI/UX Desainer',
  'Marketing',
  'Lainnya',
];

export interface SubscriptionPlanSpec {
  id: SubscriptionPlanId;
  name: string;
  priceMonthly: number;
  priceLabel: string;
  targetAudience: string;
  maxProjectsPerMonth: number | null; // null = unlimited
  quotaLabel: string;
  openBidFeePercent: number;
  directRecruitFeePercent: number;
  escrowFeeSummary: string;
  manualPaymentLabel: string;
  boostCredits: number;
  boostLabel: string;
  maxTeamAccounts: number;
  teamLabel: string;
  contractCredits: number;
  contractLabel: string;
  description: string;
  features: string[];
}

export interface FreelancerSubscriptionPlanSpec {
  id: FreelancerSubscriptionPlanId;
  name: string;
  priceMonthly: number;
  priceLabel: string;
  winRatePercent: number;
  winRateLabel: string;
  verifiedBadge: boolean;
  description: string;
  features: string[];
}

export const SUBSCRIPTION_PLANS: SubscriptionPlanSpec[] = [
  {
    id: 'free',
    name: 'Starter (Gratis)',
    priceMonthly: 0,
    priceLabel: 'Rp 0',
    targetAudience: 'Mahasiswa, pemula, kolaborasi',
    maxProjectsPerMonth: 2,
    quotaLabel: 'Maks. 2 proyek / bulan',
    openBidFeePercent: 5,
    directRecruitFeePercent: 3.5,
    escrowFeeSummary: '5,0% Open Bidding · 3,5% Rekrut Langsung',
    manualPaymentLabel: 'Gratis (0% fee, tanpa proteksi)',
    boostCredits: 0,
    boostLabel: 'Tidak tersedia',
    maxTeamAccounts: 1,
    teamLabel: 'Solo (1 akun)',
    contractCredits: 0,
    contractLabel: 'Tidak tersedia',
    description: 'Mahasiswa, pemula, kolaborasi skala awal dengan pilihan Escrow atau Manual.',
    features: [
      'Pilihan Escrow atau Manual',
      'Proteksi sengketa standar (khusus Escrow)',
      'Profil & review dasar',
    ],
  },
  {
    id: 'starter_199k',
    name: 'Pro',
    priceMonthly: 99_000,
    priceLabel: 'Rp 99.000',
    targetAudience: 'Mahasiswa aktif, indie, UMKM',
    maxProjectsPerMonth: 5,
    quotaLabel: 'Hingga 5 proyek / bulan',
    openBidFeePercent: 2.5,
    directRecruitFeePercent: 2.5,
    escrowFeeSummary: '2,5% (flat semua mode)',
    manualPaymentLabel: 'Gratis (0% fee, tanpa proteksi)',
    boostCredits: 1,
    boostLabel: '1 kredit Project Boost',
    maxTeamAccounts: 3,
    teamLabel: 'Hingga 3 akun dalam 1 tim',
    contractCredits: 0,
    contractLabel: 'Tidak tersedia',
    description: 'Untuk mahasiswa aktif, indie builder, dan UMKM dengan Project Boost dan kolaborasi tim.',
    features: [
      '1 kredit Project Boost (posisi teratas pencarian)',
      'Fitur Team hingga 3 akun dalam 1 tim',
      'Badge Verified Client & direktori freelancer aktif',
      'Milestone payment & prioritas mediasi sengketa',
    ],
  },
  {
    id: 'growth_329k',
    name: 'Scale',
    priceMonthly: 299_000,
    priceLabel: 'Rp 299.000',
    targetAudience: 'Startup, bisnis rutin',
    maxProjectsPerMonth: 15,
    quotaLabel: 'Hingga 15 proyek / bulan',
    openBidFeePercent: 1.5,
    directRecruitFeePercent: 1.5,
    escrowFeeSummary: '1,5% (flat semua mode)',
    manualPaymentLabel: 'Gratis (0% fee, tanpa proteksi)',
    boostCredits: 3,
    boostLabel: '3 kredit Project Boost',
    maxTeamAccounts: 5,
    teamLabel: 'Hingga 5 akun dalam 1 tim',
    contractCredits: 1,
    contractLabel: 'Generate 1 Auto Contract',
    description: 'Ideal untuk startup dan bisnis rutin dengan Project Boost, tim 5 akun, dan Auto Contract.',
    features: [
      '3 kredit Project Boost (posisi teratas pencarian)',
      'Fitur Team hingga 5 akun dalam 1 tim',
      'Auto Generate Contract (1 kontrak perjanjian proyek)',
      'Multi-role tanpa batas & export laporan transaksi',
    ],
  },
  {
    id: 'unlimited_649k',
    name: 'Unlimited',
    priceMonthly: 599_000,
    priceLabel: 'Rp 599.000',
    targetAudience: 'Agensi & perusahaan besar',
    maxProjectsPerMonth: null,
    quotaLabel: 'Tanpa batas / bulan',
    openBidFeePercent: 0.75,
    directRecruitFeePercent: 0.75,
    escrowFeeSummary: '0,75% (flat semua mode)',
    manualPaymentLabel: 'Gratis (0% fee, tanpa proteksi)',
    boostCredits: 5,
    boostLabel: '5 kredit Project Boost',
    maxTeamAccounts: 10,
    teamLabel: 'Hingga 10 akun dalam 1 tim',
    contractCredits: 3,
    contractLabel: 'Generate hingga 3 Auto Contract',
    description: 'Solusi agensi dan perusahaan besar dengan proyek tanpa batas, 5 Boost, tim 10 akun, dan 3 Auto Contract.',
    features: [
      '5 kredit Project Boost (posisi teratas pencarian)',
      'Fitur Team hingga 10 akun dalam 1 tim',
      'Auto Generate Contract (hingga 3 kontrak proyek)',
      'Dedicated support & prioritas pencairan manual',
    ],
  },
];

export const FREELANCER_SUBSCRIPTION_PLANS: FreelancerSubscriptionPlanSpec[] = [
  {
    id: 'freelancer_79k',
    name: 'Freelancer Boost 79K',
    priceMonthly: 79_000,
    priceLabel: 'Rp 79K',
    winRatePercent: 15,
    winRateLabel: 'Tingkat dapat proyek 15%',
    verifiedBadge: true,
    description:
      'Untuk freelancer yang ingin menonjolkan profil terverifikasi dan memperbesar peluang memenangkan tender awal.',
    features: [
      'Tingkat mendapatkan proyek di 15%',
      'Badge Terverifikasi Khusus di profil publik',
      'Prioritas tampil pada daftar proposal klien',
      'Akses penuh pilihan pembayaran Escrow / Manual',
    ],
  },
  {
    id: 'freelancer_199k',
    name: 'Freelancer Growth 199K',
    priceMonthly: 199_000,
    priceLabel: 'Rp 199K',
    winRatePercent: 25,
    winRateLabel: 'Tingkat dapat proyek 25%',
    verifiedBadge: true,
    description:
      'Pilihan terpopuler untuk engineer dan desainer aktif yang mengejar proyek bernilai tinggi dan rekrutmen langsung.',
    features: [
      'Tingkat mendapatkan proyek di 25%',
      'Badge Terverifikasi Khusus di direktori & profil',
      'Direkomendasikan pada fitur Rekrut Langsung ProlabMake',
      'Akumulasi proyek terverifikasi menuju Badge PRO & VIP',
    ],
  },
  {
    id: 'freelancer_399k',
    name: 'Freelancer Elite 399K',
    priceMonthly: 399_000,
    priceLabel: 'Rp 399K',
    winRatePercent: 50,
    winRateLabel: 'Tingkat dapat kerja hingga 50%',
    verifiedBadge: true,
    description:
      'Eksposur tertinggi bagi talenta senior untuk memenangkan tender korporasi dan klien ProlabMake secara konsisten.',
    features: [
      'Tingkat mendapatkan pekerjaan hingga 50%',
      'Badge Terverifikasi Khusus dengan penempatan teratas',
      'Prioritas utama pada undangan Rekrut Langsung',
      'Analitik performa rating & riwayat nilai proyek',
    ],
  },
];

export function getSubscriptionPlanSpec(planId: SubscriptionPlanId): SubscriptionPlanSpec {
  return SUBSCRIPTION_PLANS.find((p) => p.id === planId) || SUBSCRIPTION_PLANS[0];
}

export function getFreelancerPlanSpec(
  planId: FreelancerSubscriptionPlanId
): FreelancerSubscriptionPlanSpec | null {
  return FREELANCER_SUBSCRIPTION_PLANS.find((p) => p.id === planId) || null;
}

/**
 * Computes earned Freelancer badges based on active Freelancer subscription and cumulative project earnings.
 * - Verified Premium: active Freelancer subscription (79K, 199K, or 399K)
 * - PRO: total completed project value strictly above Rp 100.000.000
 * - VIP: total completed project value strictly above Rp 1.000.000.000
 */
export function getFreelancerBadges(input: {
  freelancerPlan?: FreelancerSubscriptionPlanId;
  isVerifiedPremium?: boolean;
  totalProjectEarnings?: number;
}): FreelancerBadge[] {
  const badges: FreelancerBadge[] = [];
  const plan = input.freelancerPlan || 'free';
  const earnings = Math.max(0, Number(input.totalProjectEarnings || 0));

  if (plan !== 'free' || input.isVerifiedPremium) {
    badges.push({
      id: 'verified_premium',
      label: 'Terverifikasi Premium',
      shortLabel: 'VERIFIED',
      description: 'Freelancer pelanggan aktif dengan identitas & kualitas terverifikasi Prolab.',
    });
  }

  if (earnings > VIP_BADGE_THRESHOLD_IDR) {
    badges.push({
      id: 'vip_1b',
      label: 'Badge VIP (> Rp 1 Miliar)',
      shortLabel: 'VIP',
      description: 'Telah menyelesaikan total nilai proyek di atas Rp 1.000.000.000 di Prolab.',
    });
  } else if (earnings > PRO_BADGE_THRESHOLD_IDR) {
    badges.push({
      id: 'pro_100m',
      label: 'Badge PRO (> Rp 100 Juta)',
      shortLabel: 'PRO',
      description: 'Telah menyelesaikan total nilai proyek di atas Rp 100.000.000 di Prolab.',
    });
  }

  return badges;
}

/**
 * Generates a URL-safe slug from a freelancer name for /profile/{id}:{slug}
 */
export function makeProfileSlug(name: string): string {
  const cleaned = (name || 'freelancer')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return cleaned || 'freelancer';
}

export function buildProfilePath(id: string, nameOrSlug: string): string {
  const slug = makeProfileSlug(nameOrSlug);
  return `/profile/${encodeURIComponent(id)}:${slug}`;
}

export function parseProfilePath(pathname: string): { id: string; slug: string } | null {
  const match = pathname.match(/^\/profile\/([^/]+)\/?$/i);
  if (!match) return null;
  const raw = decodeURIComponent(match[1]);
  const colonIdx = raw.indexOf(':');
  if (colonIdx <= 0) {
    return { id: raw, slug: '' };
  }
  return {
    id: raw.slice(0, colonIdx),
    slug: raw.slice(colonIdx + 1),
  };
}

/**
 * Converts an email into a deterministic Firestore document ID matching ^[a-zA-Z0-9_-]+$
 */
export function toEmailBlacklistKey(email: string): string {
  const normalized = (email || '').trim().toLowerCase();
  const safe = normalized.replace(/[^a-z0-9]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '');
  return `bl_${safe.slice(0, 110)}`;
}

// ---------------------------------------------------------------------------
// Prohibited Content Detection (Gambling & Pornography)
// ---------------------------------------------------------------------------
const GAMBLING_KEYWORDS: { term: string; pattern: RegExp }[] = [
  { term: 'judi', pattern: /\bjudi\w*\b/i },
  { term: 'judol', pattern: /\bjudol\b/i },
  { term: 'slot gacor', pattern: /\bslot\s*gacor\b/i },
  { term: 'slot online', pattern: /\bslot\s*online\b/i },
  { term: 'gacor', pattern: /\bgacor\b/i },
  { term: 'maxwin', pattern: /\bmaxwin\b/i },
  { term: 'togel', pattern: /\btogel\b/i },
  { term: 'totogelap', pattern: /\btoto\s*gelap\b/i },
  { term: 'casino', pattern: /\bcasino\b/i },
  { term: 'kasino', pattern: /\bkasino\b/i },
  { term: 'sbobet', pattern: /\bsbobet\b/i },
  { term: 'taruhan', pattern: /\btaruhan\b/i },
  { term: 'betting', pattern: /\bbetting\b/i },
  { term: 'sportsbook', pattern: /\bsportsbook\b/i },
  { term: 'poker online', pattern: /\bpoker\s*online\b/i },
  { term: 'bandar bola', pattern: /\bbandar\s*bola\b/i },
  { term: 'sabung ayam', pattern: /\bsabung\s*ayam\b/i },
  { term: 'pragmatic play', pattern: /\bpragmatic\s*play\b/i },
  { term: 'baccarat', pattern: /\bbaccarat\b/i },
  { term: 'roulette', pattern: /\broulette\b/i },
  { term: 'zeus slot', pattern: /\bzeus\s*slot\b/i },
  { term: 'situs slot', pattern: /\bsitus\s*slot\b/i },
  { term: 'deposit pulsa tanpa potongan', pattern: /\bdeposit\s*pulsa\s*tanpa\s*potongan\b/i },
];

const PORNOGRAPHY_KEYWORDS: { term: string; pattern: RegExp }[] = [
  { term: 'porno', pattern: /\bporno\w*\b/i },
  { term: 'porn', pattern: /\bporn\w*\b/i },
  { term: 'bokep', pattern: /\bbokep\w*\b/i },
  { term: 'xxx', pattern: /\bxxx\b/i },
  { term: 'nsfw', pattern: /\bnsfw\b/i },
  { term: 'hentai', pattern: /\bhentai\b/i },
  { term: 'jav', pattern: /\bjav\b/i },
  { term: 'bugil', pattern: /\bbugil\b/i },
  { term: 'telanjang', pattern: /\btelanjang\b/i },
  { term: 'dewasa 18+', pattern: /\b(konten|video|situs)\s*(dewasa|18\+)\b/i },
  { term: 'onlyfans', pattern: /\bonlyfans\b/i },
  { term: 'prostitusi', pattern: /\bprostitusi\b/i },
  { term: 'open bo', pattern: /\bopen\s*bo\b/i },
  { term: 'escort', pattern: /\bescort\s*(service|girl|dewasa)\b/i },
  { term: 'sex cam', pattern: /\bsex\s*cam\b/i },
  { term: 'webcam dewasa', pattern: /\bwebcam\s*dewasa\b/i },
  { term: 'mesum', pattern: /\bmesum\b/i },
];

/**
 * Scans project title, description, custom role titles, and notes for gambling or pornography elements.
 */
export function detectProhibitedProjectContent(fields: {
  title?: string;
  description?: string;
  customRoles?: string[];
  note?: string;
}): ContentModerationResult {
  const combined = [
    fields.title || '',
    fields.description || '',
    ...(fields.customRoles || []),
    fields.note || '',
  ].join(' ');

  const matchedGambling = GAMBLING_KEYWORDS.filter((k) => k.pattern.test(combined)).map(
    (k) => k.term
  );
  const matchedPorn = PORNOGRAPHY_KEYWORDS.filter((k) => k.pattern.test(combined)).map(
    (k) => k.term
  );

  const matchedTerms = Array.from(new Set([...matchedGambling, ...matchedPorn])).slice(0, 10);

  if (matchedTerms.length === 0) {
    return {
      flagged: false,
      category: null,
      matchedTerms: [],
      reason: '',
    };
  }

  let category: 'gambling' | 'pornography' | 'both' = 'gambling';
  let label = 'perjudian';
  if (matchedGambling.length > 0 && matchedPorn.length > 0) {
    category = 'both';
    label = 'perjudian dan pornografi';
  } else if (matchedPorn.length > 0) {
    category = 'pornography';
    label = 'pornografi';
  }

  return {
    flagged: true,
    category,
    matchedTerms,
    reason: `Sistem mendeteksi unsur ${label} (${matchedTerms.join(', ')}). Proyek diblokir otomatis.`,
  };
}

/**
 * Evaluates escalating moderation enforcement:
 * - First violation (or same month): block project, show account warning, deduct 1 monthly project quota slot.
 * - Repeated violation in a subsequent month (lastViolationMonth exists and !== currentMonthKey):
 *   send Account Deletion Notice Email (3 days grace period) and permanently blacklist email from ALL roles.
 */
export function evaluateModerationAction(input: {
  previousStrikes: number;
  lastViolationMonth?: string;
  currentMonthKey: string;
  userEmail: string;
  projectTitle: string;
  detectedCategory: 'gambling' | 'pornography' | 'both';
  matchedTerms: string[];
  nowMs?: number;
}): {
  action: 'blocked_and_quota_deducted' | 'deletion_notice_and_blacklisted';
  nextStrikeNumber: number;
  shouldBlacklist: boolean;
  scheduledDeletionAtMs: number | null;
  warningText: string;
  emailNoticeSubject: string;
  emailNoticeBody: string;
} {
  const nowMs = input.nowMs ?? Date.now();
  const nextStrikeNumber = Math.max(1, (input.previousStrikes || 0) + 1);
  const isRepeatInLaterMonth = Boolean(
    input.lastViolationMonth && input.lastViolationMonth !== input.currentMonthKey
  );

  const categoryLabel =
    input.detectedCategory === 'both'
      ? 'perjudian dan pornografi'
      : input.detectedCategory === 'pornography'
      ? 'pornografi'
      : 'perjudian';

  if (isRepeatInLaterMonth) {
    const scheduledDeletionAtMs = nowMs + ACCOUNT_DELETION_GRACE_DAYS * 24 * 60 * 60 * 1000;
    const deleteDateStr = new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }).format(new Date(scheduledDeletionAtMs));

    return {
      action: 'deletion_notice_and_blacklisted',
      nextStrikeNumber,
      shouldBlacklist: true,
      scheduledDeletionAtMs,
      warningText: `PELANGGARAN BERULANG (${input.lastViolationMonth} & ${input.currentMonthKey}): Email pemberitahuan penghapusan akun dalam 3 hari (${deleteDateStr}) telah dikirim ke ${input.userEmail}. Email Anda diblacklist permanen dan tidak dapat lagi menggunakan layanan Prolab dalam role apa pun.`,
      emailNoticeSubject: `[PROLAB] Pemberitahuan Penghapusan Akun (3 Hari) & Blacklist Permanen`,
      emailNoticeBody: `Halo ${input.userEmail}, sistem moderasi Prolab mendeteksi pelanggaran berulang terkait konten ${categoryLabel} pada proyek "${input.projectTitle}" (kata terdeteksi: ${input.matchedTerms.join(', ')}) pada bulan ${input.currentMonthKey} setelah pelanggaran sebelumnya di ${input.lastViolationMonth}. Akun Anda dijadwalkan dihapus permanen dalam 3 hari (${deleteDateStr}) dan email Anda kini masuk daftar blacklist permanen untuk seluruh role (Pembuat Proyek maupun Freelancer).`,
    };
  }

  return {
    action: 'blocked_and_quota_deducted',
    nextStrikeNumber,
    shouldBlacklist: false,
    scheduledDeletionAtMs: null,
    warningText: `PERINGATAN AKUN: Proyek "${input.projectTitle}" diblokir karena mengandung unsur ${categoryLabel} (${input.matchedTerms.join(', ')}). Kuota proyek bulan ${input.currentMonthKey} tetap berkurang 1 meskipun proyek tidak berjalan. Pelanggaran serupa di bulan berikutnya akan memicu penghapusan akun dalam 3 hari dan blacklist email permanen.`,
    emailNoticeSubject: `[PROLAB] Peringatan Pelanggaran Konten & Pengurangan 1 Kuota Proyek`,
    emailNoticeBody: `Halo ${input.userEmail}, proyek "${input.projectTitle}" diblokir otomatis karena terindikasi mengandung unsur ${categoryLabel}. Limit proyek Anda pada bulan ${input.currentMonthKey} berkurang 1. Jika pelanggaran terjadi lagi di bulan berikutnya, akun akan dihapus 3 hari setelah email pemberitahuan dan email Anda akan diblacklist permanen.`,
  };
}

/**
 * Returns YYYY-MM month key for quota tracking.
 */
export function getCurrentMonthKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

/**
 * Computes whether a user can create another project in the current month.
 */
export function getMonthlyQuotaStatus(
  planId: SubscriptionPlanId,
  projectsCreatedThisMonth: number
): {
  allowed: boolean;
  limit: number | null;
  used: number;
  remaining: number | null;
  isUnlimited: boolean;
} {
  const spec = getSubscriptionPlanSpec(planId);
  const used = Math.max(0, projectsCreatedThisMonth);
  if (spec.maxProjectsPerMonth === null) {
    return {
      allowed: true,
      limit: null,
      used,
      remaining: null,
      isUnlimited: true,
    };
  }
  const remaining = Math.max(0, spec.maxProjectsPerMonth - used);
  return {
    allowed: used < spec.maxProjectsPerMonth,
    limit: spec.maxProjectsPerMonth,
    used,
    remaining,
    isUnlimited: false,
  };
}

/**
 * Returns platform fee percentage based on subscription plan, recruitment mode, and payment method.
 * - Manual external payment: 0% fee across all plans (no escrow protection).
 * - Escrow (Rekber):
 *   - Starter (Gratis): 5.0% Open Bidding, 3.5% Direct Recruitment
 *   - Pro (Rp 99.000/bln): 2.5% flat across all modes
 *   - Scale (Rp 299.000/bln): 1.5% flat across all modes
 *   - Unlimited (Rp 599.000/bln): 0.75% flat across all modes
 */
export function calculateProjectPlatformFeeRate(
  planId: SubscriptionPlanId,
  recruitmentMode: RecruitmentMode,
  paymentMethod: PaymentAgreementMethod = 'auto_escrow'
): number {
  if (paymentMethod === 'manual_external') {
    return 0;
  }
  const spec = getSubscriptionPlanSpec(planId);
  return recruitmentMode === 'direct_recruitment'
    ? spec.directRecruitFeePercent
    : spec.openBidFeePercent;
}

/**
 * Calculates total estimated cost for a single project role line item.
 */
export function calculateRoleBudget(role: ProjectRoleRequirement): number {
  const rate = Math.max(0, Math.round(role.hourlyRate));
  const hours = Math.max(0, Math.round(role.estimatedHours));
  const count = Math.max(1, Math.round(role.headcount));
  return rate * hours * count;
}

/**
 * Summarizes multi-role hourly project budget and platform fee breakdown.
 */
export function calculateMultiRoleProjectSummary(
  roles: ProjectRoleRequirement[],
  planId: SubscriptionPlanId,
  recruitmentMode: RecruitmentMode,
  paymentMethod: PaymentAgreementMethod = 'auto_escrow'
): {
  minHourlyRate: number;
  totalEstimatedBudget: number;
  feeRatePercent: number;
  platformFeeAmount: number;
  netToTalentTotal: number;
} {
  const activeRoles = roles.length > 0 ? roles : [];
  const totalEstimatedBudget = activeRoles.reduce(
    (sum, r) => sum + calculateRoleBudget(r),
    0
  );
  const minHourlyRate =
    activeRoles.length > 0
      ? Math.min(...activeRoles.map((r) => Math.max(0, Math.round(r.hourlyRate))))
      : 0;
  const feeRatePercent = calculateProjectPlatformFeeRate(
    planId,
    recruitmentMode,
    paymentMethod
  );
  const platformFeeAmount = Math.round((totalEstimatedBudget * feeRatePercent) / 100);
  return {
    minHourlyRate,
    totalEstimatedBudget,
    feeRatePercent,
    platformFeeAmount,
    netToTalentTotal: Math.max(0, totalEstimatedBudget - platformFeeAmount),
  };
}

/**
 * Guard ensuring a user can ONLY directly recruit a freelancer (never a Creator) who has freelance mode enabled.
 */
export function canRecruitUserDirectly(
  targetProfile: Pick<PublicFreelancerProfile, 'uid' | 'freelanceEnabled'> & {
    accountRole?: AccountRole;
  },
  currentUserUid: string | null | undefined,
  currentUserAccountRole?: AccountRole | null
): { allowed: boolean; reason?: string } {
  if (!currentUserUid) {
    return { allowed: false, reason: 'Silakan masuk dengan akun Google terlebih dahulu.' };
  }
  if (currentUserAccountRole === 'freelancer') {
    return {
      allowed: false,
      reason: 'Akun Freelancer tidak dapat mengirim undangan rekrut langsung. Fitur ini khusus Pembuat Proyek.',
    };
  }
  if (targetProfile.uid === currentUserUid) {
    return { allowed: false, reason: 'Anda tidak dapat merekrut akun Anda sendiri.' };
  }
  if (targetProfile.accountRole === 'creator') {
    return {
      allowed: false,
      reason: 'Akun ini terdaftar sebagai Pembuat Proyek (Creator) sehingga tidak dapat direkrut.',
    };
  }
  if (!targetProfile.freelanceEnabled) {
    return {
      allowed: false,
      reason: 'Pengguna ini belum mengaktifkan fitur Freelance sehingga tidak dapat direkrut langsung.',
    };
  }
  return { allowed: true };
}

/**
 * Determines whether a public profile belongs in public freelancer / talent directories.
 * Strictly excludes Creator (Pembuat Proyek) accounts and incomplete placeholder profiles.
 */
export function isEligibleFreelancerDirectoryProfile(
  profile: Pick<
    PublicFreelancerProfile,
    | 'accountRole'
    | 'freelanceEnabled'
    | 'isDirectoryVisible'
    | 'isVerifiedPremium'
    | 'completedProjects'
    | 'totalProjectEarnings'
    | 'bio'
  >
): boolean {
  if (!profile.isDirectoryVisible) {
    return false;
  }
  if (profile.accountRole === 'creator') {
    return false;
  }
  if (profile.accountRole === 'freelancer') {
    return true;
  }
  return (
    Boolean(profile.freelanceEnabled) ||
    Boolean(profile.isVerifiedPremium) ||
    (profile.completedProjects || 0) > 0 ||
    (profile.totalProjectEarnings || 0) > 0 ||
    (profile.bio || '').trim().length >= 15
  );
}

/**
 * Checks whether current local hour falls inside manual admin withdrawal window (06:00 - 23:00).
 */
export function getWithdrawalOperatingStatus(now: Date = new Date()): {
  isOpen: boolean;
  currentHour: number;
  scheduleText: string;
  statusMessage: string;
} {
  const hour = now.getHours();
  const isOpen = hour >= WITHDRAWAL_START_HOUR && hour < WITHDRAWAL_END_HOUR;
  const scheduleText = 'Setiap hari pukul 06:00 - 23:00 WIB';
  return {
    isOpen,
    currentHour: hour,
    scheduleText,
    statusMessage: isOpen
      ? 'Admin aktif memproses penarikan dana manual sekarang (06:00 - 23:00).'
      : 'Di luar jam operasional admin (06:00 - 23:00). Pengajuan Anda tetap tersimpan dan diproses mulai pukul 06:00.',
  };
}

/**
 * Validates the multi-role hourly project creation form in Dashboard.
 * Enforces maxBidHourlyRate > Rp 30.000/jam and <= Rp 500.000/jam.
 */
export function validateHourlyProjectInput(input: HourlyProjectFormInput): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};

  if (!input.title || input.title.trim().length < 5) {
    errors.title = 'Nama proyek minimal 5 karakter.';
  } else if (input.title.trim().length > 140) {
    errors.title = 'Nama proyek maksimal 140 karakter.';
  }

  if (!input.description || input.description.trim().length < 15) {
    errors.description = 'Deskripsi proyek minimal 15 karakter.';
  } else if (input.description.trim().length > 2500) {
    errors.description = 'Deskripsi proyek maksimal 2500 karakter.';
  }

  if (
    !input.maxBidHourlyRate ||
    Number.isNaN(input.maxBidHourlyRate) ||
    input.maxBidHourlyRate <= MAX_BID_HOURLY_RATE_MIN_EXCLUSIVE_IDR ||
    input.maxBidHourlyRate > MAX_BID_HOURLY_RATE_MAX_IDR
  ) {
    errors.maxBidHourlyRate = `Batas maksimal gaji bid per jam harus di atas ${formatRupiah(
      MAX_BID_HOURLY_RATE_MIN_EXCLUSIVE_IDR
    )} dan maksimal ${formatRupiah(MAX_BID_HOURLY_RATE_MAX_IDR)} / jam.`;
  }

  if (!input.roles || input.roles.length === 0) {
    errors.roles = 'Tambahkan minimal 1 role yang ingin direkrut.';
  } else {
    if (input.singlePersonOnly && input.roles.length > 1) {
      errors.roles = 'Mode rekrut 1 orang hanya boleh memiliki 1 role.';
    }
    for (let i = 0; i < input.roles.length; i++) {
      const role = input.roles[i];
      if (role.roleType === 'Lainnya' && (!role.customRoleTitle || role.customRoleTitle.trim().length < 2)) {
        errors.roles = `Isi nama role kustom pada baris #${i + 1}.`;
        break;
      }
      if (!role.hourlyRate || Number.isNaN(role.hourlyRate) || role.hourlyRate < MIN_HOURLY_RATE_IDR) {
        errors.roles = `Biaya per jam untuk role #${i + 1} minimal ${formatRupiah(MIN_HOURLY_RATE_IDR)} / jam.`;
        break;
      }
      if (role.hourlyRate > MAX_BID_HOURLY_RATE_MAX_IDR) {
        errors.roles = `Biaya per jam untuk role #${i + 1} maksimal ${formatRupiah(MAX_BID_HOURLY_RATE_MAX_IDR)} / jam.`;
        break;
      }
      if (!role.estimatedHours || Number.isNaN(role.estimatedHours) || role.estimatedHours < 1) {
        errors.roles = `Estimasi jam kerja untuk role #${i + 1} minimal 1 jam.`;
        break;
      }
      if (input.singlePersonOnly && role.headcount > 1) {
        errors.roles = 'Mode rekrut 1 orang hanya mengizinkan 1 kandidat.';
        break;
      }
    }
  }

  if (!input.deadlineDays || input.deadlineDays < 1 || input.deadlineDays > 365) {
    errors.deadlineDays = 'Estimasi durasi harus antara 1 hingga 365 hari.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validates manual withdrawal request inputs.
 */
export function validateWithdrawalInput(
  amount: number,
  availableBalance: number,
  bankName: string,
  accountNumber: string,
  accountHolder: string
): { valid: boolean; error?: string } {
  if (!amount || Number.isNaN(amount) || amount < MIN_WITHDRAWAL_IDR) {
    return {
      valid: false,
      error: `Nominal penarikan minimal ${formatRupiah(MIN_WITHDRAWAL_IDR)}.`,
    };
  }
  if (amount > availableBalance) {
    return {
      valid: false,
      error: `Saldo tidak mencukupi. Saldo tersedia: ${formatRupiah(availableBalance)}.`,
    };
  }
  if (!bankName || bankName.trim().length < 2) {
    return { valid: false, error: 'Masukkan nama bank atau e-wallet tujuan.' };
  }
  if (!accountNumber || accountNumber.trim().length < 4) {
    return { valid: false, error: 'Masukkan nomor rekening / e-wallet yang valid.' };
  }
  if (!accountHolder || accountHolder.trim().length < 2) {
    return { valid: false, error: 'Masukkan nama pemilik rekening tujuan.' };
  }
  return { valid: true };
}

/**
 * Formats a number into Indonesian Rupiah string (e.g. Rp 12.500.000)
 */
export function formatRupiah(amount: number): string {
  const safeAmount = Math.max(0, Math.round(amount));
  const formatted = safeAmount
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `Rp ${formatted}`;
}

/**
 * Formats a compact Rupiah string for tight UI spaces (e.g. Rp 4,5 Jt - Rp 8 Jt)
 */
export function formatCompactRupiah(amount: number): string {
  if (amount >= 1_000_000_000) {
    const val = (amount / 1_000_000_000).toFixed(1).replace(/\.0$/, '').replace('.', ',');
    return `Rp ${val} M`;
  }
  if (amount >= 1_000_000) {
    const val = (amount / 1_000_000).toFixed(1).replace(/\.0$/, '').replace('.', ',');
    return `Rp ${val} Jt`;
  }
  return formatRupiah(amount);
}

/**
 * Formats a budget range in full Rupiah format as requested (e.g. Rp 3.500.000 - Rp 7.000.000)
 */
export function formatBudgetRange(min: number, max: number): string {
  if (min === max) {
    return formatRupiah(min);
  }
  return `${formatRupiah(min)} - ${formatRupiah(max)}`;
}

/**
 * Checks if a project's budget matches a selected budget tier
 */
export function matchesBudgetRange(project: Project, rangeId: BudgetRangeId): boolean {
  if (rangeId === 'all') return true;
  if (rangeId === 'under_10m') {
    return project.budgetMax <= 10_000_000;
  }
  if (rangeId === '10m_30m') {
    return project.budgetMax > 10_000_000 && project.budgetMin <= 30_000_000;
  }
  if (rangeId === 'above_30m') {
    return project.budgetMax >= 30_000_000;
  }
  return true;
}

/**
 * Filters and sorts projects according to the interactive explorer state
 */
export function filterProjects(projects: Project[], filters: FilterState): Project[] {
  const query = filters.searchQuery.trim().toLowerCase();

  const filtered = projects.filter((project) => {
    if (filters.category !== 'All' && project.category !== filters.category) {
      return false;
    }

    if (filters.status !== 'All' && project.status !== filters.status) {
      return false;
    }

    if (!matchesBudgetRange(project, filters.budgetRange)) {
      return false;
    }

    if (filters.techStack.length > 0) {
      const projectTagsLower = project.techStack.map((t) => t.toLowerCase());
      const hasMatchingTag = filters.techStack.some((selectedTag) =>
        projectTagsLower.includes(selectedTag.toLowerCase())
      );
      if (!hasMatchingTag) return false;
    }

    if (query.length > 0) {
      const haystacks = [
        project.title,
        project.description,
        project.code,
        project.clientName,
        project.category,
        ...project.techStack,
      ].map((s) => s.toLowerCase());

      const matchesQuery = haystacks.some((text) => text.includes(query));
      if (!matchesQuery) return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    const aBoosted = Boolean(a.isBoosted);
    const bBoosted = Boolean(b.isBoosted);
    if (aBoosted !== bBoosted) {
      return aBoosted ? -1 : 1;
    }
    if (aBoosted && bBoosted) {
      const aBoostTime = a.boostedAtMs ?? a.createdAtMs;
      const bBoostTime = b.boostedAtMs ?? b.createdAtMs;
      if (aBoostTime !== bBoostTime) {
        return bBoostTime - aBoostTime;
      }
    }
    if (filters.sortBy === 'budget_high') {
      return b.budgetMax - a.budgetMax;
    }
    if (filters.sortBy === 'fewest_bids') {
      return a.bidsCount - b.bidsCount;
    }
    return b.createdAtMs - a.createdAtMs;
  });
}

/**
 * Calculates Prolab Escrow service fee (configurable rate, default 5%) and net freelancer payout
 */
export function calculateEscrowBreakdown(
  bidAmount: number,
  feeRatePercent: number = 5
): {
  grossAmount: number;
  platformFee: number;
  netPayout: number;
  feeRatePercent: number;
} {
  const gross = Math.max(0, Math.round(bidAmount));
  const rate = Math.max(0, feeRatePercent);
  const fee = Math.round((gross * rate) / 100);
  return {
    grossAmount: gross,
    platformFee: fee,
    netPayout: gross - fee,
    feeRatePercent: rate,
  };
}

/**
 * Validates the bid submission form including project maxBidHourlyRate cap (up to Rp 500.000/jam)
 */
export function validateBidForm(
  input: BidFormInput,
  project: Pick<Project, 'budgetMin' | 'budgetMax' | 'maxBidHourlyRate'>
): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  const effectiveMaxHourly = Math.min(
    MAX_BID_HOURLY_RATE_MAX_IDR,
    project.maxBidHourlyRate && project.maxBidHourlyRate > MAX_BID_HOURLY_RATE_MIN_EXCLUSIVE_IDR
      ? project.maxBidHourlyRate
      : MAX_BID_HOURLY_RATE_MAX_IDR
  );

  if (input.hourlyRate !== undefined) {
    if (input.hourlyRate < MIN_HOURLY_RATE_IDR) {
      errors.hourlyRate = `Tarif per jam minimal ${formatRupiah(MIN_HOURLY_RATE_IDR)}.`;
    } else if (input.hourlyRate > effectiveMaxHourly) {
      errors.hourlyRate = `Tarif per jam melebihi batas maksimal proyek ini (${formatRupiah(
        effectiveMaxHourly
      )} / jam).`;
    }
  }

  if (!input.amount || Number.isNaN(input.amount) || input.amount < 20_000) {
    errors.amount = 'Nominal bid minimal Rp 20.000.';
  } else if (project.budgetMax > 0 && input.amount > Math.max(project.budgetMax * 3, 50_000_000)) {
    errors.amount = `Nominal bid melebihi batas wajar proyek (${formatRupiah(
      Math.max(project.budgetMax * 3, 50_000_000)
    )}).`;
  }

  if (
    !input.durationDays ||
    Number.isNaN(input.durationDays) ||
    input.durationDays < 1 ||
    input.durationDays > 365
  ) {
    errors.durationDays = 'Estimasi pengerjaan harus antara 1 hingga 365 hari.';
  }

  const trimmedLetter = (input.coverLetter || '').trim();
  if (trimmedLetter.length < 20) {
    errors.coverLetter = 'Jelaskan pendekatan teknis & pengalaman relevan minimal 20 karakter.';
  }

  if (!input.milestoneCommit) {
    errors.milestoneCommit = 'Konfirmasi persetujuan skema pembayaran proyek.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validates the legacy Create / Post Project modal form
 */
export function validateNewProjectForm(input: NewProjectFormInput): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};

  if (!input.title || input.title.trim().length < 8) {
    errors.title = 'Judul proyek minimal 8 karakter agar spesifik bagi talenta.';
  }

  if (!input.description || input.description.trim().length < 20) {
    errors.description = 'Deskripsi kebutuhan proyek minimal 20 karakter.';
  }

  if (!input.budgetMin || Number.isNaN(input.budgetMin) || input.budgetMin < 500_000) {
    errors.budgetMin = 'Budget minimum mulai dari Rp 500.000.';
  }

  if (!input.budgetMax || Number.isNaN(input.budgetMax) || input.budgetMax < input.budgetMin) {
    errors.budgetMax = 'Budget maksimum harus sama atau lebih besar dari budget minimum.';
  }

  if (
    !input.deadlineDays ||
    Number.isNaN(input.deadlineDays) ||
    input.deadlineDays < 1 ||
    input.deadlineDays > 365
  ) {
    errors.deadlineDays = 'Tenggat waktu harus antara 1 hingga 365 hari.';
  }

  if (!input.techStack || input.techStack.length === 0) {
    errors.techStack = 'Pilih minimal 1 teknologi / keahlian utama.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

// ---------------------------------------------------------------------------
// Starter Onboarding Stepper Logic (/starter)
// ---------------------------------------------------------------------------
export const STARTER_SKILL_CATEGORIES: {
  id: StarterSkillCategory;
  title: string;
  subtitle: string;
}[] = [
  {
    id: 'Pemrograman',
    title: 'Pemrograman',
    subtitle: 'Web, Mobile, Backend API, Cloud, AI, dan Sistem Otomasi.',
  },
  {
    id: 'Marketing',
    title: 'Marketing',
    subtitle: 'SEO, Performance Ads, Content Strategy, CRM, dan Growth.',
  },
  {
    id: 'UI/UX Desainer',
    title: 'UI/UX Desainer',
    subtitle: 'Product Design, Figma Design System, Riset Pengguna, dan Prototyping.',
  },
];

export const STARTER_SPECIALTIES_BY_CATEGORY: Record<StarterSkillCategory, string[]> = {
  Pemrograman: [
    'JavaScript',
    'TypeScript',
    'Python',
    'Go',
    'PHP',
    'Java',
    'Rust',
    'Kotlin / Swift',
    'C# / .NET',
    'SQL & DevOps',
  ],
  Marketing: [
    'SEO',
    'Performance Ads (Meta & Google)',
    'Social Media Strategy',
    'Content & Copywriting',
    'Email & CRM Automation',
    'Growth Analytics',
    'KOL & Affiliate',
  ],
  'UI/UX Desainer': [
    'Figma',
    'Design System',
    'User Research & Testing',
    'Prototyping & Interaction',
    'Mobile App UI',
    'Web & SaaS Dashboard UI',
    'Framer / Webflow',
  ],
};

export const MONTHLY_PROJECT_VOLUME_OPTIONS: {
  id: MonthlyProjectVolumeId;
  label: string;
  desc: string;
  recommendedTier: SubscriptionPlanId;
}[] = [
  {
    id: '1-2',
    label: '1 - 2 proyek / bulan',
    desc: 'Cocok untuk kebutuhan awal, proyek mandiri, atau kolaborasi tim kecil.',
    recommendedTier: 'free',
  },
  {
    id: '3-5',
    label: '3 - 5 proyek / bulan',
    desc: 'Ideal untuk UMKM, indie builder, dan tim produk yang rutin rilis fitur.',
    recommendedTier: 'starter_199k',
  },
  {
    id: '6-15',
    label: '6 - 15 proyek / bulan',
    desc: 'Sesuai untuk startup berkembang dengan beberapa squad paralel.',
    recommendedTier: 'growth_329k',
  },
  {
    id: '15+',
    label: 'Lebih dari 15 proyek / bulan',
    desc: 'Skala agensi digital dan perusahaan dengan alur rekrutmen intensif.',
    recommendedTier: 'unlimited_649k',
  },
];

export function mapStarterCategoryToFreelanceRole(
  category: StarterSkillCategory
): FreelanceRoleType {
  if (category === 'Marketing') return 'Marketing';
  if (category === 'UI/UX Desainer') return 'UI/UX Desainer';
  return 'Fullstack Developer';
}

export function validateStarterOnboarding(input: StarterOnboardingInput): {
  valid: boolean;
  error?: string;
  targetRole?: AccountRole;
} {
  if (input.accountRole !== 'creator' && input.accountRole !== 'freelancer') {
    return { valid: false, error: 'Pilih peran Anda terlebih dahulu (Freelancer atau Pembuat Proyek).' };
  }

  if (input.accountRole === 'creator') {
    const validVolumes: MonthlyProjectVolumeId[] = ['1-2', '3-5', '6-15', '15+'];
    if (!input.monthlyProjectVolume || !validVolumes.includes(input.monthlyProjectVolume)) {
      return {
        valid: false,
        error: 'Pilih rata-rata jumlah proyek yang Anda buat setiap bulan.',
      };
    }
    return { valid: true, targetRole: 'creator' };
  }

  // Freelancer branch requires category (step 2) and at least 1 specialty (step 3)
  if (
    !input.primarySkillCategory ||
    !['Pemrograman', 'Marketing', 'UI/UX Desainer'].includes(input.primarySkillCategory)
  ) {
    return { valid: false, error: 'Pilih bidang keahlian utama Anda terlebih dahulu.' };
  }

  const cleanSpecialties = (input.specialties || [])
    .map((s) => s.trim())
    .filter(Boolean);
  if (cleanSpecialties.length === 0) {
    return {
      valid: false,
      error: `Pilih minimal 1 keahlian khusus di bidang ${input.primarySkillCategory}.`,
    };
  }

  return { valid: true, targetRole: 'freelancer' };
}

// ---------------------------------------------------------------------------
// Mandatory 50% Escrow Deposit & Cancellation Fee (3% Escrow / 0% Manual)
// ---------------------------------------------------------------------------
export function calculateEscrowDepositRequirement(
  totalEstimatedBudget: number,
  paymentMethod: PaymentAgreementMethod,
  depositPercent: number = MIN_ESCROW_DEPOSIT_PERCENT
): {
  isRequired: boolean;
  requiredPercent: number;
  requiredAmount: number;
} {
  const safeBudget = Math.max(0, Math.round(totalEstimatedBudget));
  if (paymentMethod === 'manual_external') {
    return {
      isRequired: false,
      requiredPercent: 0,
      requiredAmount: 0,
    };
  }
  const safePercent = Math.min(100, Math.max(MIN_ESCROW_DEPOSIT_PERCENT, Math.round(depositPercent)));
  const requiredAmount = Math.ceil((safeBudget * safePercent) / 100);
  return {
    isRequired: true,
    requiredPercent: safePercent,
    requiredAmount,
  };
}

export function validateEscrowDepositWallet(
  walletBalance: number,
  totalEstimatedBudget: number,
  paymentMethod: PaymentAgreementMethod,
  depositPercent: number = MIN_ESCROW_DEPOSIT_PERCENT
): {
  allowed: boolean;
  requiredPercent: number;
  requiredAmount: number;
  shortfall: number;
  error?: string;
} {
  const req = calculateEscrowDepositRequirement(
    totalEstimatedBudget,
    paymentMethod,
    depositPercent
  );
  if (!req.isRequired) {
    return {
      allowed: true,
      requiredPercent: 0,
      requiredAmount: 0,
      shortfall: 0,
    };
  }

  const safeBalance = Math.max(0, Math.round(walletBalance));
  const shortfall = Math.max(0, req.requiredAmount - safeBalance);
  if (shortfall > 0) {
    return {
      allowed: false,
      requiredPercent: req.requiredPercent,
      requiredAmount: req.requiredAmount,
      shortfall,
      error: `Proyek Escrow mewajibkan deposit minimal ${req.requiredPercent}% (${formatRupiah(
        req.requiredAmount
      )}). Saldo dompet Anda saat ini ${formatRupiah(safeBalance)} (kurang ${formatRupiah(
        shortfall
      )}). Lakukan deposit otomatis terlebih dahulu.`,
    };
  }

  return {
    allowed: true,
    requiredPercent: req.requiredPercent,
    requiredAmount: req.requiredAmount,
    shortfall: 0,
  };
}

/**
 * Computes cancellation fee and net refund upon admin confirmation:
 * - Escrow (auto_escrow): 3% cancellation fee of TOTAL project budget, deducted from deposited Escrow funds.
 * - Manual (manual_external): Free (0% fee, Rp 0), no Escrow funds held.
 */
export function calculateCancellationBreakdown(input: {
  totalProjectBudget: number;
  escrowDepositAmount: number;
  paymentMethod: PaymentAgreementMethod;
}): {
  feePercent: 0 | 3;
  cancellationFeeAmount: number;
  escrowDepositAmount: number;
  refundAmount: number;
  isFree: boolean;
} {
  const safeTotal = Math.max(0, Math.round(input.totalProjectBudget));
  const safeDeposit = Math.max(0, Math.round(input.escrowDepositAmount));

  if (input.paymentMethod === 'manual_external') {
    return {
      feePercent: 0,
      cancellationFeeAmount: 0,
      escrowDepositAmount: 0,
      refundAmount: 0,
      isFree: true,
    };
  }

  const cancellationFeeAmount = Math.round(
    (safeTotal * ESCROW_CANCELLATION_FEE_PERCENT) / 100
  );
  const refundAmount = Math.max(0, safeDeposit - cancellationFeeAmount);

  return {
    feePercent: 3,
    cancellationFeeAmount,
    escrowDepositAmount: safeDeposit,
    refundAmount,
    isFree: false,
  };
}

// ---------------------------------------------------------------------------
// Freelancer Profile Mandatory Completeness & Recruited-Only Chat Guard
// ---------------------------------------------------------------------------
export function validateFreelancerProfileCompleteness(
  profile: { bio?: string; skills?: string[] } | null | undefined
): {
  complete: boolean;
  missingBio: boolean;
  missingSkills: boolean;
  message?: string;
} {
  const bioTrimmed = (profile?.bio || '').trim();
  const cleanSkills = (profile?.skills || []).map((s) => s.trim()).filter(Boolean);
  const missingBio = bioTrimmed.length < 15;
  const missingSkills = cleanSkills.length === 0;

  if (missingBio && missingSkills) {
    return {
      complete: false,
      missingBio: true,
      missingSkills: true,
      message: 'Wajib lengkapi Tentang Diri (minimal 15 karakter) dan minimal 1 Keahlian agar profil tampil ke pembuat proyek.',
    };
  }
  if (missingBio) {
    return {
      complete: false,
      missingBio: true,
      missingSkills: false,
      message: 'Wajib isi deskripsi Tentang Diri minimal 15 karakter untuk tampil di profil publik.',
    };
  }
  if (missingSkills) {
    return {
      complete: false,
      missingBio: false,
      missingSkills: true,
      message: 'Wajib tambahkan minimal 1 Keahlian yang tampil di profil publik Anda.',
    };
  }

  return { complete: true, missingBio: false, missingSkills: false };
}

export function buildProjectChatId(projectId: string, freelancerId: string): string {
  const cleanProj = projectId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 56);
  const cleanFree = freelancerId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 56);
  return `chat_${cleanProj}_${cleanFree}`;
}

export function canParticipateInProjectChat(params: {
  currentUserId: string | null | undefined;
  ownerId: string;
  assignedFreelancerId?: string;
  recruitedFreelancerId?: string;
  recruitmentStatus?: string;
}): { allowed: boolean; senderRole?: AccountRole; reason?: string } {
  if (!params.currentUserId) {
    return { allowed: false, reason: 'Silakan masuk dengan akun Google terlebih dahulu.' };
  }

  const isRecruitedViaBid = Boolean(params.assignedFreelancerId);
  const isRecruitedViaDirect = Boolean(
    params.recruitedFreelancerId &&
      (params.recruitmentStatus === 'accepted' || params.recruitmentStatus === 'completed')
  );

  if (!isRecruitedViaBid && !isRecruitedViaDirect) {
    return {
      allowed: false,
      reason: 'Chat hanya terbuka setelah freelancer berhasil direkrut ke dalam proyek.',
    };
  }

  if (params.currentUserId === params.ownerId) {
    return { allowed: true, senderRole: 'creator' };
  }

  if (
    (isRecruitedViaBid && params.currentUserId === params.assignedFreelancerId) ||
    (isRecruitedViaDirect && params.currentUserId === params.recruitedFreelancerId)
  ) {
    return { allowed: true, senderRole: 'freelancer' };
  }

  return {
    allowed: false,
    reason: 'Hanya pembuat proyek dan freelancer yang berhasil direkrut yang dapat mengakses chat ini.',
  };
}

// ---------------------------------------------------------------------------
// Project Boost, Team Workspace, and Auto Generate Contract Logic
// ---------------------------------------------------------------------------
export function getProjectBoostStatus(
  planId: SubscriptionPlanId,
  boostCreditsUsed: number = 0
): {
  eligible: boolean;
  total: number;
  used: number;
  remaining: number;
  allowed: boolean;
} {
  const spec = getSubscriptionPlanSpec(planId);
  const total = spec.boostCredits;
  const used = Math.max(0, Math.round(boostCreditsUsed || 0));
  const remaining = Math.max(0, total - used);
  return {
    eligible: total > 0,
    total,
    used,
    remaining,
    allowed: total > 0 && remaining > 0,
  };
}

export function getTeamCapacityStatus(
  planId: SubscriptionPlanId,
  partnerCount: number = 0
): {
  eligible: boolean;
  maxAccounts: number;
  maxPartners: number;
  usedAccounts: number;
  remainingSlots: number;
} {
  const spec = getSubscriptionPlanSpec(planId);
  const maxAccounts = spec.maxTeamAccounts;
  const eligible = maxAccounts >= 3;
  const maxPartners = Math.max(0, maxAccounts - 1);
  const safePartners = Math.max(0, Math.round(partnerCount || 0));
  const usedAccounts = 1 + safePartners;
  const remainingSlots = Math.max(0, maxAccounts - usedAccounts);
  return {
    eligible,
    maxAccounts,
    maxPartners,
    usedAccounts,
    remainingSlots,
  };
}

export function validateTeamMemberInput(params: {
  email: string;
  name: string;
  roleLabel: string;
  ownerEmail: string;
  existingEmails: string[];
  maxAccounts: number;
}): { valid: boolean; error?: string; normalizedEmail?: string } {
  const normalizedEmail = (params.email || '').trim().toLowerCase();
  const normalizedOwner = (params.ownerEmail || '').trim().toLowerCase();
  const trimmedName = (params.name || '').trim();
  const trimmedRole = (params.roleLabel || '').trim();

  if (params.maxAccounts < 3) {
    return {
      valid: false,
      error: 'Fitur Team hanya tersedia untuk paket Pro (maks 3 akun), Scale (maks 5 akun), dan Unlimited (maks 10 akun).',
    };
  }
  if (params.existingEmails.length + 1 >= params.maxAccounts) {
    return {
      valid: false,
      error: `Kapasitas tim penuh (${params.maxAccounts} akun termasuk pemilik tim). Upgrade paket untuk menambah anggota.`,
    };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return { valid: false, error: 'Masukkan alamat email Google partner yang valid.' };
  }
  if (normalizedEmail === normalizedOwner) {
    return { valid: false, error: 'Email pemilik tim sudah otomatis terhitung sebagai 1 akun di tim.' };
  }
  if (params.existingEmails.map((e) => e.toLowerCase()).includes(normalizedEmail)) {
    return { valid: false, error: 'Email partner ini sudah tergabung di dalam tim Anda.' };
  }
  if (trimmedName.length < 2) {
    return { valid: false, error: 'Nama anggota tim minimal 2 karakter.' };
  }
  if (trimmedRole.length < 2) {
    return { valid: false, error: 'Peran anggota tim minimal 2 karakter (contoh: Project Manager, Partner).' };
  }
  return { valid: true, normalizedEmail };
}

export function getContractQuotaStatus(
  planId: SubscriptionPlanId,
  contractsGeneratedCount: number = 0
): {
  eligible: boolean;
  total: number;
  used: number;
  remaining: number;
  allowed: boolean;
} {
  const spec = getSubscriptionPlanSpec(planId);
  const total = spec.contractCredits;
  const used = Math.max(0, Math.round(contractsGeneratedCount || 0));
  const remaining = Math.max(0, total - used);
  return {
    eligible: total > 0,
    total,
    used,
    remaining,
    allowed: total > 0 && remaining > 0,
  };
}

export function buildAutoProjectContract(input: {
  projectCode: string;
  projectTitle: string;
  projectDescription: string;
  ownerName: string;
  clientEntityName: string;
  freelancerName: string;
  roles: ProjectRoleRequirement[];
  maxBidHourlyRate: number;
  totalValue: number;
  paymentMethod: PaymentAgreementMethod;
  escrowDepositAmount?: number;
  deadlineDays: number;
  jurisdictionCity: string;
  customClauses?: string;
  issuedDate?: Date;
}): { contractNumber: string; contractBody: string } {
  const issuedDate = input.issuedDate || new Date();
  const yyyy = issuedDate.getFullYear();
  const mm = String(issuedDate.getMonth() + 1).padStart(2, '0');
  const dd = String(issuedDate.getDate()).padStart(2, '0');
  const cleanCode = (input.projectCode || 'PRJ').replace(/[^A-Z0-9]/gi, '').toUpperCase().slice(0, 12);
  const suffix = String(issuedDate.getTime()).slice(-4);
  const contractNumber = `CTR-${yyyy}${mm}${dd}-${cleanCode}-${suffix}`;

  const dateLabel = new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(issuedDate);

  const rolesSummary =
    input.roles.length > 0
      ? input.roles
          .map((r, idx) => {
            const label = r.roleType === 'Lainnya' ? r.customRoleTitle || 'Spesialis' : r.roleType;
            return `${idx + 1}. ${label} (${r.headcount} orang) - ${formatRupiah(r.hourlyRate)}/jam x ${r.estimatedHours} jam`;
          })
          .join('\n')
      : '1. Sesuai spesifikasi ruang lingkup proyek yang disepakati bersama.';

  const paymentSection =
    input.paymentMethod === 'auto_escrow'
      ? `Pembayaran dilaksanakan melalui sistem Escrow (Rekening Bersama) Prolab dengan deposit awal minimal 50% (${formatRupiah(
          input.escrowDepositAmount || Math.ceil(input.totalValue * 0.5)
        )}). Pencairan dana dilakukan bertahap sesuai penyelesaian deliverable. Apabila proyek dibatalkan oleh Pihak Pertama, dikenakan biaya pembatalan 3% dari total nilai proyek dan sisa dana dikembalikan setelah verifikasi Admin Prolab.`
      : `Pembayaran dilaksanakan secara Manual di luar Escrow Prolab sesuai kesepakatan bersama antara Pihak Pertama dan Pihak Kedua (biaya layanan platform 0%, tanpa proteksi Escrow, pembatalan proyek bebas biaya 0%).`;

  const trimmedCustom = (input.customClauses || '').trim();
  const customSection = trimmedCustom
    ? `\nPASAL 6 - KETENTUAN KHUSUS TAMBAHAN\n${trimmedCustom}\n`
    : '';

  const contractBody = [
    `PERJANJIAN KERJA SAMA PELAKSANAAN PROYEK DIGITAL`,
    `Nomor Kontrak: ${contractNumber}`,
    `Tanggal: ${dateLabel}`,
    `Tempat: ${input.jurisdictionCity.trim() || 'Jakarta'}`,
    ``,
    `Perjanjian ini dibuat dan disepakati oleh dan antara:`,
    `1. PIHAK PERTAMA (Pembuat Proyek / Klien): ${input.clientEntityName.trim() || input.ownerName} (diwakili oleh ${input.ownerName}).`,
    `2. PIHAK KEDUA (Freelancer / Pelaksana): ${input.freelancerName || 'Freelancer Terpilih pada Proyek ' + input.projectCode}.`,
    ``,
    `PASAL 1 - OBJEK DAN RUANG LINGKUP PROYEK`,
    `Judul Proyek: ${input.projectTitle} (${input.projectCode})`,
    `Ringkasan Lingkup Kerja: ${input.projectDescription.slice(0, 600)}`,
    `Rincian Role dan Tarif:`,
    rolesSummary,
    `Batas Maksimal Tarif Bid: ${formatRupiah(input.maxBidHourlyRate)} / jam.`,
    ``,
    `PASAL 2 - NILAI PROYEK DAN MEKANISME PEMBAYARAN`,
    `Total Estimasi Nilai Proyek: ${formatRupiah(input.totalValue)}.`,
    paymentSection,
    ``,
    `PASAL 3 - JANGKA WAKTU PELAKSANAAN`,
    `Jangka waktu pengerjaan disepakati selama ${input.deadlineDays} hari kalender sejak proyek resmi dimulai pada workspace Prolab.`,
    ``,
    `PASAL 4 - HAK KEKAYAAN INTELEKTUAL DAN KERAHASIAAN`,
    `Seluruh kode sumber, desain, dokumentasi, dan aset akhir yang telah dilunasi sepenuhnya menjadi milik Pihak Pertama (100% IP Transfer). Kedua belah pihak wajib menjaga kerahasiaan data bisnis, kredensial, dan dokumen internal selama maupun setelah proyek berakhir.`,
    ``,
    `PASAL 5 - PENYELESAIAN PERSELISIHAN`,
    `Segala perselisihan diselesaikan terlebih dahulu secara musyawarah melalui jalur mediasi Prolab. Apabila belum tercapai kesepakatan, para pihak memilih domisili hukum di wilayah ${input.jurisdictionCity.trim() || 'Jakarta'}.`,
    customSection,
    `Demikian perjanjian ini diterbitkan secara otomatis melalui sistem Prolab sebagai dokumen pengikat kedua belah pihak.`,
    ``,
    `PIHAK PERTAMA: ${input.clientEntityName.trim() || input.ownerName}`,
    `PIHAK KEDUA: ${input.freelancerName || 'Menunggu Penetapan Freelancer'}`,
  ]
    .filter((line) => line !== undefined)
    .join('\n')
    .replace(/\n{3,}/g, '\n\n');

  return { contractNumber, contractBody };
}

// ---------------------------------------------------------------------------
// Creator Profile Mode Detection & Client Project Stats
// ---------------------------------------------------------------------------
export const CREATOR_INDUSTRY_OPTIONS: string[] = [
  'Teknologi & SaaS',
  'E-Commerce & Retail',
  'Fintech & Keuangan',
  'Agensi Kreatif & Digital',
  'Pendidikan & EdTech',
  'Kesehatan & Wellness',
  'Properti & Logistik',
  'UMKM & F&B',
  'Media & Konten',
  'Lainnya',
];

/**
 * Determines whether a public profile should render using the Creator (Pembuat Proyek) UI
 * rather than the Freelancer UI (with hourly rate, freelance badges, and hire CTA).
 */
export function isCreatorPublicProfile(
  profile: Pick<PublicFreelancerProfile, 'uid' | 'accountRole' | 'freelanceEnabled'>,
  viewerContext?: {
    currentUserUid?: string | null;
    currentUserAccountRole?: AccountRole | null;
  }
): boolean {
  if (profile.accountRole === 'creator') {
    return true;
  }
  if (profile.accountRole === 'freelancer') {
    return false;
  }
  if (
    viewerContext?.currentUserUid &&
    viewerContext.currentUserUid === profile.uid &&
    viewerContext.currentUserAccountRole === 'creator'
  ) {
    return true;
  }
  return false;
}

export interface CreatorProfileProjectStats {
  totalPublished: number;
  openCount: number;
  inProgressCount: number;
  completedCount: number;
  totalEstimatedBudget: number;
  escrowProjectCount: number;
  manualProjectCount: number;
}

/**
 * Computes transparent client statistics for a Creator's public profile based on their projects.
 * Blocked violation projects are excluded from public client statistics.
 */
export function computeCreatorProfileStats(
  projects: Array<{
    status: 'open' | 'in_progress' | 'completed' | 'cancelled' | 'blocked_violation';
    totalEstimatedBudget: number;
    paymentMethod: PaymentAgreementMethod;
  }>
): CreatorProfileProjectStats {
  const validProjects = projects.filter((p) => p.status !== 'blocked_violation');
  let openCount = 0;
  let inProgressCount = 0;
  let completedCount = 0;
  let totalEstimatedBudget = 0;
  let escrowProjectCount = 0;
  let manualProjectCount = 0;

  for (const prj of validProjects) {
    if (prj.status === 'open') openCount += 1;
    else if (prj.status === 'in_progress') inProgressCount += 1;
    else if (prj.status === 'completed') completedCount += 1;

    if (prj.status !== 'cancelled') {
      totalEstimatedBudget += Math.max(0, Math.round(prj.totalEstimatedBudget || 0));
    }
    if (prj.paymentMethod === 'manual_external') {
      manualProjectCount += 1;
    } else {
      escrowProjectCount += 1;
    }
  }

  return {
    totalPublished: validProjects.length,
    openCount,
    inProgressCount,
    completedCount,
    totalEstimatedBudget,
    escrowProjectCount,
    manualProjectCount,
  };
}

// ---------------------------------------------------------------------------
// Prolab Team Official Verification & Founder Custom Role Guard
// ---------------------------------------------------------------------------
export const PROLAB_FOUNDER_EMAIL = 'matchboxdevelopment@gmail.com';
export const PROLAB_TEAM_UIDS: readonly string[] = ['g27elhNVf3SnZDdzL14NExdO4IC3'];

const RESTRICTED_FOUNDER_ROLE_PATTERN = /(co[-\s]*)?founder|pendiri/i;

/**
 * Checks whether an account belongs to the official Prolab Team (eligible for the 3D Gold VIP badge).
 */
export function isProlabTeamAccount(input: {
  uid?: string | null;
  email?: string | null;
  isProlabTeam?: boolean | null;
}): boolean {
  if (input.isProlabTeam === true) {
    return true;
  }
  if (input.email && input.email.trim().toLowerCase() === PROLAB_FOUNDER_EMAIL) {
    return true;
  }
  if (input.uid && PROLAB_TEAM_UIDS.includes(input.uid.trim())) {
    return true;
  }
  return false;
}

/**
 * Validates a custom profile role title, forbidding "Founder", "Co-Founder", or "Pendiri"
 * for all accounts except the authorized Prolab founder account (matchboxdevelopment@gmail.com).
 */
export function validateCustomRoleTitle(
  roleText: string,
  userEmail?: string | null
): { valid: boolean; error?: string } {
  const cleaned = (roleText || '').trim();
  if (!cleaned) {
    return { valid: true };
  }
  if (cleaned.length > 80) {
    return { valid: false, error: 'Nama role maksimal 80 karakter.' };
  }

  const isAuthorizedFounder =
    Boolean(userEmail) && userEmail!.trim().toLowerCase() === PROLAB_FOUNDER_EMAIL;

  if (!isAuthorizedFounder && RESTRICTED_FOUNDER_ROLE_PATTERN.test(cleaned)) {
    return {
      valid: false,
      error:
        'Penggunaan role "Founder", "Co-Founder", atau "Pendiri" dilarang dan hanya diperuntukkan bagi akun resmi Prolab Team.',
    };
  }

  return { valid: true };
}


