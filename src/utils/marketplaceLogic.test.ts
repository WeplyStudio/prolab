import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAutoProjectContract,
  buildProfilePath,
  buildProjectChatId,
  calculateCancellationBreakdown,
  calculateEscrowBreakdown,
  calculateEscrowDepositRequirement,
  calculateMultiRoleProjectSummary,
  calculateProjectPlatformFeeRate,
  canParticipateInProjectChat,
  canRecruitUserDirectly,
  computeCreatorProfileStats,
  detectProhibitedProjectContent,
  evaluateModerationAction,
  filterProjects,
  formatBudgetRange,
  formatRupiah,
  FREELANCER_SUBSCRIPTION_PLANS,
  getContractQuotaStatus,
  getFreelancerBadges,
  getMonthlyQuotaStatus,
  getProjectBoostStatus,
  getTeamCapacityStatus,
  getWithdrawalOperatingStatus,
  isCreatorPublicProfile,
  isEligibleFreelancerDirectoryProfile,
  isProlabTeamAccount,
  MAX_BID_HOURLY_RATE_MAX_IDR,
  MIN_HOURLY_RATE_IDR,
  parseProfilePath,
  PRO_BADGE_THRESHOLD_IDR,
  PROLAB_FOUNDER_EMAIL,
  STARTER_SPECIALTIES_BY_CATEGORY,
  SUBSCRIPTION_PLANS,
  toEmailBlacklistKey,
  validateBidForm,
  validateCustomRoleTitle,
  validateEscrowDepositWallet,
  validateFreelancerProfileCompleteness,
  validateHourlyProjectInput,
  validateNewProjectForm,
  validateStarterOnboarding,
  validateTeamMemberInput,
  validateWithdrawalInput,
  VIP_BADGE_THRESHOLD_IDR,
} from './marketplaceLogic.ts';
import type { Project } from '../types/prolab.ts';

const SAMPLE_TEST_PROJECTS: Project[] = [
  {
    id: 'test-prj-1',
    code: 'PRB-9401',
    title: 'Pengembangan Web App ERP Gudang & Integrasi QRIS',
    category: 'Web Dev',
    description: 'Sistem inventori dengan integrasi webhook QRIS dinamis.',
    scopeDetails: ['Integrasi QRIS', 'RBAC'],
    techStack: ['Next.js', 'TypeScript', 'PostgreSQL'],
    budgetMin: 18_500_000,
    budgetMax: 32_000_000,
    maxBidHourlyRate: 250_000,
    status: 'Urgent',
    verifiedClient: true,
    clientName: 'PT Sinar Pangan',
    clientLocation: 'Jakarta',
    clientTotalSpent: 50_000_000,
    bidsCount: 6,
    deadlineDays: 35,
    postedAgo: 'Baru saja',
    createdAtMs: 1730970000000,
    milestones: [],
    recentBids: [],
  },
  {
    id: 'test-prj-2',
    code: 'PRB-9402',
    title: 'Aplikasi Mobile Flutter Kurir Logistik',
    category: 'Mobile Apps',
    description: 'Aplikasi driver Flutter dengan pelacakan GPS background.',
    scopeDetails: ['Flutter'],
    techStack: ['Flutter', 'Go'],
    budgetMin: 12_000_000,
    budgetMax: 20_000_000,
    maxBidHourlyRate: 200_000,
    status: 'Open Bidding',
    verifiedClient: true,
    clientName: 'Logistik Nusantara',
    clientLocation: 'Surabaya',
    clientTotalSpent: 20_000_000,
    bidsCount: 8,
    deadlineDays: 30,
    postedAgo: '1 jam lalu',
    createdAtMs: 1730965000000,
    milestones: [],
    recentBids: [],
  },
  {
    id: 'test-prj-3',
    code: 'PRB-9403',
    title: 'Optimasi Modul Payroll HRIS Laravel',
    category: 'Web Dev',
    description: 'Refactoring query N+1 pada sistem HRIS.',
    scopeDetails: ['Laravel Queue'],
    techStack: ['PHP', 'Laravel', 'PostgreSQL'],
    budgetMin: 3_500_000,
    budgetMax: 7_000_000,
    maxBidHourlyRate: 120_000,
    status: 'Fixed Price',
    verifiedClient: true,
    clientName: 'PT Talenta Karya',
    clientLocation: 'Yogyakarta',
    clientTotalSpent: 10_000_000,
    bidsCount: 14,
    deadlineDays: 10,
    postedAgo: '2 jam lalu',
    createdAtMs: 1730960000000,
    milestones: [],
    recentBids: [],
  },
];

test('formatRupiah and formatBudgetRange format Indonesian Rupiah properly', () => {
  assert.equal(formatRupiah(3500000), 'Rp 3.500.000');
  assert.equal(formatRupiah(0), 'Rp 0');
  assert.equal(
    formatBudgetRange(3500000, 7000000),
    'Rp 3.500.000 - Rp 7.000.000'
  );
});

test('filterProjects filters by category, status, tech stack, and search query', () => {
  const webDevOnly = filterProjects(SAMPLE_TEST_PROJECTS, {
    searchQuery: '',
    category: 'Web Dev',
    budgetRange: 'all',
    status: 'All',
    techStack: [],
    sortBy: 'newest',
  });
  assert.ok(webDevOnly.length >= 2);
  assert.ok(webDevOnly.every((p) => p.category === 'Web Dev'));

  const qrisSearch = filterProjects(SAMPLE_TEST_PROJECTS, {
    searchQuery: 'QRIS',
    category: 'All',
    budgetRange: 'all',
    status: 'All',
    techStack: [],
    sortBy: 'newest',
  });
  assert.equal(qrisSearch.length, 1);
  assert.equal(qrisSearch[0].code, 'PRB-9401');
});

test('calculateEscrowBreakdown computes 5% escrow fee and 95% net payout', () => {
  const res = calculateEscrowBreakdown(10_000_000);
  assert.equal(res.grossAmount, 10_000_000);
  assert.equal(res.platformFee, 500_000);
  assert.equal(res.netPayout, 9_500_000);
});

test('validateBidForm catches invalid inputs, enforces maxBidHourlyRate cap, and passes valid bids', () => {
  const invalid = validateBidForm(
    {
      amount: 10_000,
      hourlyRate: 15_000,
      durationDays: 0,
      coverLetter: 'Terlalu singkat',
      milestoneCommit: false,
    },
    { budgetMin: 5_000_000, budgetMax: 10_000_000, maxBidHourlyRate: 150_000 }
  );
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.hourlyRate);
  assert.ok(invalid.errors.amount);

  const exceedsProjectCap = validateBidForm(
    {
      amount: 4_000_000,
      hourlyRate: 200_000,
      durationDays: 10,
      coverLetter: 'Saya berpengalaman membangun ERP gudang Next.js dan PostgreSQL.',
      milestoneCommit: true,
    },
    { budgetMin: 5_000_000, budgetMax: 10_000_000, maxBidHourlyRate: 150_000 }
  );
  assert.equal(exceedsProjectCap.valid, false);
  assert.ok(exceedsProjectCap.errors.hourlyRate);

  const valid = validateBidForm(
    {
      amount: 8_000_000,
      hourlyRate: 150_000,
      durationDays: 20,
      coverLetter: 'Saya berpengalaman membangun ERP gudang Next.js dan PostgreSQL.',
      milestoneCommit: true,
    },
    { budgetMin: 5_000_000, budgetMax: 10_000_000, maxBidHourlyRate: 150_000 }
  );
  assert.equal(valid.valid, true);
});

test('validateNewProjectForm validates project creation inputs accurately', () => {
  const valid = validateNewProjectForm({
    title: 'Aplikasi Inventory Multi Gudang',
    category: 'Web Dev',
    description: 'Membangun aplikasi inventory real-time untuk 5 cabang dengan laporan stok otomatis.',
    budgetMin: 10_000_000,
    budgetMax: 20_000_000,
    deadlineDays: 30,
    status: 'Open Bidding',
    techStack: ['Next.js', 'PostgreSQL'],
    clientName: 'PT Nusantara Logistik',
  });
  assert.equal(valid.valid, true);
});

test('monthly quota enforces max 2 for Starter, 5 for Pro (99K), 15 for Scale (299K), unlimited for Unlimited (599K)', () => {
  assert.equal(getMonthlyQuotaStatus('free', 0).allowed, true);
  assert.equal(getMonthlyQuotaStatus('free', 1).remaining, 1);
  assert.equal(getMonthlyQuotaStatus('free', 2).allowed, false);

  assert.equal(getMonthlyQuotaStatus('starter_199k', 4).allowed, true);
  assert.equal(getMonthlyQuotaStatus('starter_199k', 5).allowed, false);

  assert.equal(getMonthlyQuotaStatus('growth_329k', 14).allowed, true);
  assert.equal(getMonthlyQuotaStatus('growth_329k', 15).allowed, false);

  const unlimited = getMonthlyQuotaStatus('unlimited_649k', 999);
  assert.equal(unlimited.allowed, true);
  assert.equal(unlimited.isUnlimited, true);
});

test('Escrow fee is 5%/3.5% Starter, 2.5% Pro, 1.5% Scale, 0.75% Unlimited, and 0% for Manual payment across all tiers', () => {
  assert.equal(calculateProjectPlatformFeeRate('free', 'open_bidding', 'auto_escrow'), 5);
  assert.equal(calculateProjectPlatformFeeRate('free', 'direct_recruitment', 'auto_escrow'), 3.5);
  assert.equal(calculateProjectPlatformFeeRate('starter_199k', 'open_bidding', 'auto_escrow'), 2.5);
  assert.equal(calculateProjectPlatformFeeRate('starter_199k', 'direct_recruitment', 'auto_escrow'), 2.5);
  assert.equal(calculateProjectPlatformFeeRate('growth_329k', 'open_bidding', 'auto_escrow'), 1.5);
  assert.equal(calculateProjectPlatformFeeRate('growth_329k', 'direct_recruitment', 'auto_escrow'), 1.5);
  assert.equal(calculateProjectPlatformFeeRate('unlimited_649k', 'open_bidding', 'auto_escrow'), 0.75);
  assert.equal(calculateProjectPlatformFeeRate('unlimited_649k', 'direct_recruitment', 'auto_escrow'), 0.75);

  // Manual external payment is always 0% across all tiers
  assert.equal(calculateProjectPlatformFeeRate('free', 'open_bidding', 'manual_external'), 0);
  assert.equal(calculateProjectPlatformFeeRate('starter_199k', 'direct_recruitment', 'manual_external'), 0);
  assert.equal(calculateProjectPlatformFeeRate('growth_329k', 'open_bidding', 'manual_external'), 0);
  assert.equal(calculateProjectPlatformFeeRate('unlimited_649k', 'direct_recruitment', 'manual_external'), 0);

  const multiSummary = calculateMultiRoleProjectSummary(
    [
      {
        id: 'r1',
        roleType: 'Frontend Developer',
        customRoleTitle: '',
        hourlyRate: 50_000,
        estimatedHours: 40,
        headcount: 1,
      },
      {
        id: 'r2',
        roleType: 'UI/UX Desainer',
        customRoleTitle: '',
        hourlyRate: 40_000,
        estimatedHours: 25,
        headcount: 1,
      },
    ],
    'free',
    'direct_recruitment'
  );
  assert.equal(multiSummary.totalEstimatedBudget, 3_000_000);
  assert.equal(multiSummary.feeRatePercent, 3.5);
  assert.equal(multiSummary.platformFeeAmount, 105_000);
  assert.equal(multiSummary.netToTalentTotal, 2_895_000);
});

test('canRecruitUserDirectly blocks creator accounts, inactive freelancers, freelancer recruiters, and self-recruitment', () => {
  const nonFreelancer = canRecruitUserDirectly(
    { uid: 'user_b', freelanceEnabled: false, accountRole: 'freelancer' },
    'user_a'
  );
  assert.equal(nonFreelancer.allowed, false);

  const creatorEvenIfLegacyFlagTrue = canRecruitUserDirectly(
    { uid: 'creator_1', freelanceEnabled: true, accountRole: 'creator' },
    'user_a',
    'creator'
  );
  assert.equal(creatorEvenIfLegacyFlagTrue.allowed, false);

  const freelancerRecruiting = canRecruitUserDirectly(
    { uid: 'user_b', freelanceEnabled: true, accountRole: 'freelancer' },
    'user_a',
    'freelancer'
  );
  assert.equal(freelancerRecruiting.allowed, false);

  const selfRecruit = canRecruitUserDirectly(
    { uid: 'user_a', freelanceEnabled: true, accountRole: 'freelancer' },
    'user_a'
  );
  assert.equal(selfRecruit.allowed, false);

  const activeFreelancer = canRecruitUserDirectly(
    { uid: 'user_b', freelanceEnabled: true, accountRole: 'freelancer' },
    'user_a',
    'creator'
  );
  assert.equal(activeFreelancer.allowed, true);
});

test('isEligibleFreelancerDirectoryProfile strictly excludes creator accounts and un-onboarded placeholders', () => {
  assert.equal(
    isEligibleFreelancerDirectoryProfile({
      accountRole: 'creator',
      freelanceEnabled: true,
      isDirectoryVisible: true,
      isVerifiedPremium: true,
      completedProjects: 5,
      totalProjectEarnings: 100_000_000,
      bio: 'Saya seorang creator pembuat proyek.',
    }),
    false
  );

  assert.equal(
    isEligibleFreelancerDirectoryProfile({
      accountRole: undefined,
      freelanceEnabled: false,
      isDirectoryVisible: true,
      isVerifiedPremium: false,
      completedProjects: 0,
      totalProjectEarnings: 0,
      bio: '',
    }),
    false
  );

  assert.equal(
    isEligibleFreelancerDirectoryProfile({
      accountRole: 'freelancer',
      freelanceEnabled: false,
      isDirectoryVisible: true,
      isVerifiedPremium: false,
      completedProjects: 0,
      totalProjectEarnings: 0,
      bio: '',
    }),
    true
  );

  assert.equal(
    isEligibleFreelancerDirectoryProfile({
      accountRole: undefined,
      freelanceEnabled: false,
      isDirectoryVisible: true,
      isVerifiedPremium: false,
      completedProjects: 10,
      totalProjectEarnings: 500_000_000,
      bio: '',
    }),
    true
  );
});

test('validateHourlyProjectInput enforces min 20K/jam and maxBidHourlyRate strictly >30K up to 500K/jam', () => {
  const capAt30k = validateHourlyProjectInput({
    title: 'Redesign Dashboard Web',
    description: 'Membuat ulang tampilan dashboard internal perusahaan dengan sistem desain rapi.',
    category: 'UI/UX',
    recruitmentMode: 'open_bidding',
    singlePersonOnly: true,
    maxBidHourlyRate: 30_000,
    roles: [
      {
        id: 'r1',
        roleType: 'UI/UX Desainer',
        customRoleTitle: '',
        hourlyRate: MIN_HOURLY_RATE_IDR,
        estimatedHours: 20,
        headcount: 1,
      },
    ],
    paymentMethod: 'auto_escrow',
    mutualAgreementNote: '',
    deadlineDays: 14,
  });
  assert.equal(capAt30k.valid, false);
  assert.ok(capAt30k.errors.maxBidHourlyRate);

  const capAbove500k = validateHourlyProjectInput({
    title: 'Redesign Dashboard Web',
    description: 'Membuat ulang tampilan dashboard internal perusahaan dengan sistem desain rapi.',
    category: 'UI/UX',
    recruitmentMode: 'open_bidding',
    singlePersonOnly: true,
    maxBidHourlyRate: MAX_BID_HOURLY_RATE_MAX_IDR + 10_000,
    roles: [
      {
        id: 'r1',
        roleType: 'UI/UX Desainer',
        customRoleTitle: '',
        hourlyRate: 50_000,
        estimatedHours: 20,
        headcount: 1,
      },
    ],
    paymentMethod: 'auto_escrow',
    mutualAgreementNote: '',
    deadlineDays: 14,
  });
  assert.equal(capAbove500k.valid, false);
  assert.ok(capAbove500k.errors.maxBidHourlyRate);

  const valid = validateHourlyProjectInput({
    title: 'Pengembangan Portal SaaS B2B',
    description: 'Membangun aplikasi web portal pelanggan lengkap dengan API backend dan UI responsif.',
    category: 'Web Dev',
    recruitmentMode: 'direct_recruitment',
    singlePersonOnly: false,
    maxBidHourlyRate: 500_000,
    roles: [
      {
        id: 'r1',
        roleType: 'Fullstack Developer',
        customRoleTitle: '',
        hourlyRate: 50_000,
        estimatedHours: 60,
        headcount: 1,
      },
      {
        id: 'r2',
        roleType: 'Marketing',
        customRoleTitle: '',
        hourlyRate: 30_000,
        estimatedHours: 20,
        headcount: 1,
      },
    ],
    paymentMethod: 'manual_external',
    mutualAgreementNote: 'Transfer mingguan via bank sesuai persetujuan bersama.',
    deadlineDays: 30,
  });
  assert.equal(valid.valid, true);
});

test('detectProhibitedProjectContent catches gambling & pornography while allowing clean projects', () => {
  const gambling = detectProhibitedProjectContent({
    title: 'Website Slot Gacor & Togel Online',
    description: 'Membuat landing page situs judi dan kasino lengkap deposit pulsa.',
  });
  assert.equal(gambling.flagged, true);
  assert.equal(gambling.category, 'gambling');
  assert.ok(gambling.matchedTerms.length >= 2);

  const porn = detectProhibitedProjectContent({
    title: 'Aplikasi Streaming Video Bokep & Porno',
    description: 'Platform konten dewasa 18+ dan galeri nsfw.',
  });
  assert.equal(porn.flagged, true);
  assert.equal(porn.category, 'pornography');

  const clean = detectProhibitedProjectContent({
    title: 'Pengembangan ERP Gudang & Integrasi QRIS',
    description: 'Sistem manajemen inventori untuk 14 gudang distribusi F&B menggunakan Next.js.',
  });
  assert.equal(clean.flagged, false);
});

test('evaluateModerationAction deducts quota on first offense and triggers 3-day deletion + blacklist in next month', () => {
  const firstOffense = evaluateModerationAction({
    previousStrikes: 0,
    lastViolationMonth: undefined,
    currentMonthKey: '2026-10',
    userEmail: 'violator@example.com',
    projectTitle: 'Web Slot Gacor',
    detectedCategory: 'gambling',
    matchedTerms: ['slot gacor'],
    nowMs: 1_700_000_000_000,
  });
  assert.equal(firstOffense.action, 'blocked_and_quota_deducted');
  assert.equal(firstOffense.shouldBlacklist, false);
  assert.equal(firstOffense.scheduledDeletionAtMs, null);

  const repeatNextMonth = evaluateModerationAction({
    previousStrikes: 1,
    lastViolationMonth: '2026-10',
    currentMonthKey: '2026-11',
    userEmail: 'violator@example.com',
    projectTitle: 'Portal Kasino Online',
    detectedCategory: 'gambling',
    matchedTerms: ['kasino'],
    nowMs: 1_700_000_000_000,
  });
  assert.equal(repeatNextMonth.action, 'deletion_notice_and_blacklisted');
  assert.equal(repeatNextMonth.shouldBlacklist, true);
  assert.equal(
    repeatNextMonth.scheduledDeletionAtMs,
    1_700_000_000_000 + 3 * 24 * 60 * 60 * 1000
  );
});

test('getFreelancerBadges unlocks Verified Premium, PRO (>100M), and VIP (>1B) accurately', () => {
  assert.equal(
    getFreelancerBadges({ freelancerPlan: 'free', totalProjectEarnings: PRO_BADGE_THRESHOLD_IDR })
      .length,
    0
  );

  const proVerified = getFreelancerBadges({
    freelancerPlan: 'freelancer_199k',
    totalProjectEarnings: PRO_BADGE_THRESHOLD_IDR + 1,
  });
  assert.deepEqual(
    proVerified.map((b) => b.id),
    ['verified_premium', 'pro_100m']
  );

  const vipProVerified = getFreelancerBadges({
    freelancerPlan: 'freelancer_399k',
    totalProjectEarnings: VIP_BADGE_THRESHOLD_IDR + 1,
  });
  assert.deepEqual(
    vipProVerified.map((b) => b.id),
    ['verified_premium', 'vip_1b']
  );
});

test('FREELANCER_SUBSCRIPTION_PLANS defines exact 3 tiers (79K 15%, 199K 25%, 399K 50%) and profile path helpers', () => {
  assert.equal(FREELANCER_SUBSCRIPTION_PLANS.length, 3);
  assert.deepEqual(
    FREELANCER_SUBSCRIPTION_PLANS.map((p) => [p.priceMonthly, p.winRatePercent]),
    [
      [79_000, 15],
      [199_000, 25],
      [399_000, 50],
    ]
  );

  const path = buildProfilePath('tal-1', 'Raka Pratama');
  assert.equal(path, '/profile/tal-1:raka-pratama');
  assert.deepEqual(parseProfilePath(path), { id: 'tal-1', slug: 'raka-pratama' });
  assert.match(toEmailBlacklistKey('User.Name+1@Gmail.com'), /^[a-zA-Z0-9_-]+$/);
});

test('getWithdrawalOperatingStatus and validateWithdrawalInput check 06:00-23:00 window and balance', () => {
  const morning = new Date('2026-11-28T06:00:00');
  assert.equal(getWithdrawalOperatingStatus(morning).isOpen, true);

  const lateNight = new Date('2026-11-28T23:15:00');
  assert.equal(getWithdrawalOperatingStatus(lateNight).isOpen, false);

  const earlyMorning = new Date('2026-11-28T05:30:00');
  assert.equal(getWithdrawalOperatingStatus(earlyMorning).isOpen, false);

  assert.equal(
    validateWithdrawalInput(100_000, 50_000, 'BCA', '1234567890', 'Budi').valid,
    false
  );
  assert.equal(
    validateWithdrawalInput(100_000, 500_000, 'BCA', '1234567890', 'Budi').valid,
    true
  );
});

test('validateStarterOnboarding validates both Creator (2-step) and Freelancer (3-step) branches', () => {
  assert.equal(
    validateStarterOnboarding({ accountRole: 'creator' }).valid,
    false
  );
  const creatorOk = validateStarterOnboarding({
    accountRole: 'creator',
    monthlyProjectVolume: '3-5',
  });
  assert.equal(creatorOk.valid, true);
  assert.equal(creatorOk.targetRole, 'creator');

  const flMissingSpecialty = validateStarterOnboarding({
    accountRole: 'freelancer',
    primarySkillCategory: 'Pemrograman',
    specialties: [],
  });
  assert.equal(flMissingSpecialty.valid, false);

  const flOk = validateStarterOnboarding({
    accountRole: 'freelancer',
    primarySkillCategory: 'Marketing',
    specialties: ['SEO', 'Performance Ads (Meta & Google)'],
  });
  assert.equal(flOk.valid, true);
  assert.equal(flOk.targetRole, 'freelancer');
  assert.ok(STARTER_SPECIALTIES_BY_CATEGORY['UI/UX Desainer'].includes('Figma'));
});

test('mandatory 50% Escrow deposit enforces sufficient wallet balance while Manual requires Rp 0', () => {
  const manualReq = calculateEscrowDepositRequirement(10_000_000, 'manual_external');
  assert.equal(manualReq.isRequired, false);
  assert.equal(manualReq.requiredAmount, 0);

  const escrowReq = calculateEscrowDepositRequirement(10_000_000, 'auto_escrow');
  assert.equal(escrowReq.isRequired, true);
  assert.equal(escrowReq.requiredPercent, 50);
  assert.equal(escrowReq.requiredAmount, 5_000_000);

  const insufficient = validateEscrowDepositWallet(2_000_000, 10_000_000, 'auto_escrow');
  assert.equal(insufficient.allowed, false);
  assert.equal(insufficient.shortfall, 3_000_000);

  const sufficient = validateEscrowDepositWallet(5_000_000, 10_000_000, 'auto_escrow');
  assert.equal(sufficient.allowed, true);
  assert.equal(sufficient.shortfall, 0);
});

test('calculateCancellationBreakdown applies 3% fee on Escrow total budget and 0% (free) on Manual', () => {
  const escrowCancel = calculateCancellationBreakdown({
    totalProjectBudget: 10_000_000,
    escrowDepositAmount: 5_000_000,
    paymentMethod: 'auto_escrow',
  });
  assert.equal(escrowCancel.feePercent, 3);
  assert.equal(escrowCancel.cancellationFeeAmount, 300_000);
  assert.equal(escrowCancel.refundAmount, 4_700_000);
  assert.equal(escrowCancel.isFree, false);

  const manualCancel = calculateCancellationBreakdown({
    totalProjectBudget: 10_000_000,
    escrowDepositAmount: 0,
    paymentMethod: 'manual_external',
  });
  assert.equal(manualCancel.feePercent, 0);
  assert.equal(manualCancel.cancellationFeeAmount, 0);
  assert.equal(manualCancel.refundAmount, 0);
  assert.equal(manualCancel.isFree, true);
});

test('validateFreelancerProfileCompleteness requires bio (>=15 chars) and >=1 skill', () => {
  assert.equal(validateFreelancerProfileCompleteness({ bio: '', skills: [] }).complete, false);
  assert.equal(
    validateFreelancerProfileCompleteness({ bio: 'Terlalu pendek', skills: ['React'] }).complete,
    false
  );
  assert.equal(
    validateFreelancerProfileCompleteness({
      bio: 'Senior Fullstack Engineer dengan pengalaman 5 tahun membangun SaaS dan API.',
      skills: [],
    }).complete,
    false
  );
  assert.equal(
    validateFreelancerProfileCompleteness({
      bio: 'Senior Fullstack Engineer dengan pengalaman 5 tahun membangun SaaS dan API.',
      skills: ['JavaScript', 'TypeScript'],
    }).complete,
    true
  );
});

test('canParticipateInProjectChat allows only creator and recruited freelancer', () => {
  assert.equal(
    canParticipateInProjectChat({
      currentUserId: 'fl_1',
      ownerId: 'owner_1',
    }).allowed,
    false
  );

  const recruitedViaBid = canParticipateInProjectChat({
    currentUserId: 'fl_1',
    ownerId: 'owner_1',
    assignedFreelancerId: 'fl_1',
  });
  assert.equal(recruitedViaBid.allowed, true);
  assert.equal(recruitedViaBid.senderRole, 'freelancer');

  const outsider = canParticipateInProjectChat({
    currentUserId: 'fl_other',
    ownerId: 'owner_1',
    assignedFreelancerId: 'fl_1',
  });
  assert.equal(outsider.allowed, false);

  const ownerViaDirect = canParticipateInProjectChat({
    currentUserId: 'owner_1',
    ownerId: 'owner_1',
    recruitedFreelancerId: 'fl_2',
    recruitmentStatus: 'accepted',
  });
  assert.equal(ownerViaDirect.allowed, true);
  assert.equal(ownerViaDirect.senderRole, 'creator');
  assert.match(buildProjectChatId('prj_123', 'fl_2'), /^[a-zA-Z0-9_-]+$/);
});

test('Project Boost credits match Starter=0, Pro=1, Scale=3, Unlimited=5 and filterProjects pins boosted projects to top', () => {
  assert.deepEqual(
    SUBSCRIPTION_PLANS.map((p) => [p.id, p.boostCredits, p.maxTeamAccounts, p.contractCredits]),
    [
      ['free', 0, 1, 0],
      ['starter_199k', 1, 3, 0],
      ['growth_329k', 3, 5, 1],
      ['unlimited_649k', 5, 10, 3],
    ]
  );

  assert.equal(getProjectBoostStatus('free', 0).allowed, false);
  assert.equal(getProjectBoostStatus('starter_199k', 0).remaining, 1);
  assert.equal(getProjectBoostStatus('starter_199k', 1).allowed, false);
  assert.equal(getProjectBoostStatus('growth_329k', 2).remaining, 1);
  assert.equal(getProjectBoostStatus('unlimited_649k', 4).remaining, 1);
  assert.equal(getProjectBoostStatus('unlimited_649k', 5).allowed, false);

  const sample = SAMPLE_TEST_PROJECTS.slice(0, 3).map((p, idx) => ({
    ...p,
    isBoosted: idx === 2,
    boostedAtMs: idx === 2 ? Date.now() : undefined,
    budgetMax: idx === 2 ? 1_000_000 : 90_000_000,
    bidsCount: idx === 2 ? 99 : 1,
    createdAtMs: idx === 2 ? 1000 : 999999999,
  }));

  for (const sortBy of ['newest', 'budget_high', 'fewest_bids'] as const) {
    const sorted = filterProjects(sample, {
      searchQuery: '',
      category: 'All',
      budgetRange: 'all',
      status: 'All',
      techStack: [],
      sortBy,
    });
    assert.equal(sorted[0].id, sample[2].id);
  }
});

test('Team Workspace capacity enforces Pro=3, Scale=5, Unlimited=10 accounts and validates partner inputs', () => {
  assert.equal(getTeamCapacityStatus('free', 0).eligible, false);
  assert.deepEqual(getTeamCapacityStatus('starter_199k', 2), {
    eligible: true,
    maxAccounts: 3,
    maxPartners: 2,
    usedAccounts: 3,
    remainingSlots: 0,
  });
  assert.equal(getTeamCapacityStatus('growth_329k', 1).remainingSlots, 3);
  assert.equal(getTeamCapacityStatus('unlimited_649k', 0).maxPartners, 9);

  assert.equal(
    validateTeamMemberInput({
      email: 'owner@prolab.id',
      name: 'Owner',
      roleLabel: 'PM',
      ownerEmail: 'owner@prolab.id',
      existingEmails: [],
      maxAccounts: 3,
    }).valid,
    false
  );

  assert.equal(
    validateTeamMemberInput({
      email: 'partner3@prolab.id',
      name: 'Partner 3',
      roleLabel: 'CTO',
      ownerEmail: 'owner@prolab.id',
      existingEmails: ['p1@prolab.id', 'p2@prolab.id'],
      maxAccounts: 3,
    }).valid,
    false
  );

  const ok = validateTeamMemberInput({
    email: 'Partner.One@Prolab.id',
    name: 'Nadia Putri',
    roleLabel: 'Project Manager',
    ownerEmail: 'owner@prolab.id',
    existingEmails: [],
    maxAccounts: 3,
  });
  assert.equal(ok.valid, true);
  assert.equal(ok.normalizedEmail, 'partner.one@prolab.id');
});

test('Auto Generate Contract enforces Scale=1, Unlimited=3 and builds clean formal contract without em/en dashes', () => {
  assert.equal(getContractQuotaStatus('free', 0).allowed, false);
  assert.equal(getContractQuotaStatus('starter_199k', 0).allowed, false);
  assert.equal(getContractQuotaStatus('growth_329k', 0).remaining, 1);
  assert.equal(getContractQuotaStatus('growth_329k', 1).allowed, false);
  assert.equal(getContractQuotaStatus('unlimited_649k', 2).remaining, 1);
  assert.equal(getContractQuotaStatus('unlimited_649k', 3).allowed, false);

  const generated = buildAutoProjectContract({
    projectCode: 'PRB-8821',
    projectTitle: 'Platform Inventory Gudang SaaS',
    projectDescription: 'Pengembangan aplikasi web inventory real-time untuk 8 cabang gudang.',
    ownerName: 'Dimas Pratama',
    clientEntityName: 'PT Nusantara Digital',
    freelancerName: 'Raka Pratama',
    roles: [
      {
        id: 'r1',
        roleType: 'Fullstack Developer',
        customRoleTitle: '',
        hourlyRate: 75_000,
        estimatedHours: 80,
        headcount: 1,
      },
    ],
    maxBidHourlyRate: 150_000,
    totalValue: 6_000_000,
    paymentMethod: 'auto_escrow',
    escrowDepositAmount: 3_000_000,
    deadlineDays: 30,
    jurisdictionCity: 'Jakarta Selatan',
    customClauses: 'Revisi maksimal 3 kali per milestone.',
    issuedDate: new Date('2026-11-28T10:00:00Z'),
  });

  assert.match(generated.contractNumber, /^CTR-20261128-PRB8821-\d{4}$/);
  assert.ok(generated.contractBody.includes('PT Nusantara Digital'));
  assert.ok(generated.contractBody.includes('Raka Pratama'));
  assert.ok(generated.contractBody.includes('biaya pembatalan 3%'));
  assert.ok(generated.contractBody.includes('Revisi maksimal 3 kali per milestone.'));
  assert.equal(/[—–]/.test(generated.contractBody), false);
});

test('isCreatorPublicProfile separates Creator UI from Freelancer UI including backwards-compatible self-view', () => {
  assert.equal(
    isCreatorPublicProfile({ uid: 'u1', accountRole: 'creator', freelanceEnabled: false }),
    true
  );
  assert.equal(
    isCreatorPublicProfile({ uid: 'u2', accountRole: 'freelancer', freelanceEnabled: true }),
    false
  );
  // Legacy profile without accountRole on publicProfiles still resolves as creator for the signed-in creator owner
  assert.equal(
    isCreatorPublicProfile(
      { uid: 'u3', freelanceEnabled: false },
      { currentUserUid: 'u3', currentUserAccountRole: 'creator' }
    ),
    true
  );
  assert.equal(
    isCreatorPublicProfile(
      { uid: 'u3', freelanceEnabled: false },
      { currentUserUid: 'other_user', currentUserAccountRole: 'creator' }
    ),
    false
  );
});

test('computeCreatorProfileStats aggregates open/active/completed projects and excludes blocked violations', () => {
  const stats = computeCreatorProfileStats([
    { status: 'open', totalEstimatedBudget: 12_000_000, paymentMethod: 'auto_escrow' },
    { status: 'in_progress', totalEstimatedBudget: 25_000_000, paymentMethod: 'auto_escrow' },
    { status: 'completed', totalEstimatedBudget: 18_000_000, paymentMethod: 'manual_external' },
    { status: 'cancelled', totalEstimatedBudget: 9_000_000, paymentMethod: 'auto_escrow' },
    { status: 'blocked_violation', totalEstimatedBudget: 999_000_000, paymentMethod: 'auto_escrow' },
  ]);

  assert.deepEqual(stats, {
    totalPublished: 4,
    openCount: 1,
    inProgressCount: 1,
    completedCount: 1,
    totalEstimatedBudget: 55_000_000,
    escrowProjectCount: 3,
    manualProjectCount: 1,
  });
});

test('validateCustomRoleTitle blocks Founder/Co-Founder/Pendiri except for matchboxdevelopment@gmail.com', () => {
  assert.equal(validateCustomRoleTitle('Founder', 'user@example.com').valid, false);
  assert.equal(validateCustomRoleTitle('CO Founder at Prolab', 'other@gmail.com').valid, false);
  assert.equal(validateCustomRoleTitle('Co-Founder & CEO', 'other@gmail.com').valid, false);
  assert.equal(validateCustomRoleTitle('Pendiri Startup', 'other@gmail.com').valid, false);
  assert.equal(validateCustomRoleTitle('Mobile Flutter Engineer', 'other@gmail.com').valid, true);

  assert.equal(validateCustomRoleTitle('CO Founder at Prolab', PROLAB_FOUNDER_EMAIL).valid, true);
  assert.equal(validateCustomRoleTitle('Founder', 'MatchboxDevelopment@gmail.com').valid, true);
});

test('isProlabTeamAccount identifies official Prolab Team account by email, uid, or flag', () => {
  assert.equal(isProlabTeamAccount({ email: PROLAB_FOUNDER_EMAIL }), true);
  assert.equal(isProlabTeamAccount({ uid: 'g27elhNVf3SnZDdzL14NExdO4IC3' }), true);
  assert.equal(isProlabTeamAccount({ uid: 'random_uid', isProlabTeam: true }), true);
  assert.equal(isProlabTeamAccount({ uid: 'random_uid', email: 'regular@gmail.com' }), false);
});


