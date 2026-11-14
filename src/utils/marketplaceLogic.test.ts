import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatRupiah,
  formatBudgetRange,
  filterProjects,
  calculateEscrowBreakdown,
  validateBidForm,
  validateNewProjectForm,
} from './marketplaceLogic';
import { Project, FilterState } from '../types/prolab';

const sampleProjects: Project[] = [
  {
    id: 'p1',
    code: 'PRJ-8041',
    title: 'Sistem ERP Gudang & Integrasi QRIS',
    category: 'Web Dev',
    description: 'Membangun aplikasi manajemen stok multi-cabang dengan Node.js dan React.',
    scopeDetails: ['Multi-warehouse', 'Webhook QRIS'],
    techStack: ['Node.js', 'React', 'PostgreSQL'],
    budgetMin: 15_000_000,
    budgetMax: 25_000_000,
    status: 'Urgent',
    verifiedClient: true,
    clientName: 'PT Logistik Nusantara',
    clientLocation: 'Jakarta Selatan',
    clientTotalSpent: 128_000_000,
    bidsCount: 4,
    deadlineDays: 30,
    postedAgo: '2 jam lalu',
    createdAtMs: 2000,
    milestones: [],
    recentBids: [],
  },
  {
    id: 'p2',
    code: 'PRJ-8042',
    title: 'Redesign UI/UX Aplikasi Fintech Syariah',
    category: 'UI/UX',
    description: 'Audit UX dan pembuatan Design System di Figma untuk aplikasi mobile.',
    scopeDetails: ['Design system', 'Interactive prototype'],
    techStack: ['Figma', 'Design System'],
    budgetMin: 4_500_000,
    budgetMax: 8_000_000,
    status: 'Open Bidding',
    verifiedClient: true,
    clientName: 'Amanah Digital',
    clientLocation: 'Bandung',
    clientTotalSpent: 42_000_000,
    bidsCount: 9,
    deadlineDays: 14,
    postedAgo: '5 jam lalu',
    createdAtMs: 1000,
    milestones: [],
    recentBids: [],
  },
];

test('formatRupiah and formatBudgetRange format Indonesian Rupiah properly', () => {
  assert.equal(formatRupiah(3500000), 'Rp 3.500.000');
  assert.equal(formatBudgetRange(3500000, 7000000), 'Rp 3.500.000 - Rp 7.000.000');
  assert.equal(formatBudgetRange(5000000, 5000000), 'Rp 5.000.000');
});

test('filterProjects filters by category, status, tech stack, and search query', () => {
  const baseFilter: FilterState = {
    searchQuery: '',
    category: 'All',
    budgetRange: 'all',
    status: 'All',
    techStack: [],
    sortBy: 'newest',
  };

  assert.equal(filterProjects(sampleProjects, baseFilter).length, 2);

  const webOnly = filterProjects(sampleProjects, { ...baseFilter, category: 'Web Dev' });
  assert.equal(webOnly.length, 1);
  assert.equal(webOnly[0].id, 'p1');

  const under10m = filterProjects(sampleProjects, { ...baseFilter, budgetRange: 'under_10m' });
  assert.equal(under10m.length, 1);
  assert.equal(under10m[0].id, 'p2');

  const reactStack = filterProjects(sampleProjects, { ...baseFilter, techStack: ['React'] });
  assert.equal(reactStack.length, 1);
  assert.equal(reactStack[0].id, 'p1');

  const queryMatch = filterProjects(sampleProjects, { ...baseFilter, searchQuery: 'fintech' });
  assert.equal(queryMatch.length, 1);
  assert.equal(queryMatch[0].id, 'p2');
});

test('calculateEscrowBreakdown computes 5% escrow fee and 95% net payout', () => {
  const breakdown = calculateEscrowBreakdown(10_000_000);
  assert.equal(breakdown.grossAmount, 10_000_000);
  assert.equal(breakdown.platformFee, 500_000);
  assert.equal(breakdown.netPayout, 9_500_000);
});

test('validateBidForm catches invalid inputs and passes valid bids', () => {
  const invalidResult = validateBidForm(
    { amount: 100_000, durationDays: 0, coverLetter: 'Terlalu pendek', milestoneCommit: false },
    { budgetMin: 3_500_000, budgetMax: 7_000_000 }
  );
  assert.equal(invalidResult.valid, false);
  assert.ok(invalidResult.errors.amount);
  assert.ok(invalidResult.errors.durationDays);
  assert.ok(invalidResult.errors.coverLetter);
  assert.ok(invalidResult.errors.milestoneCommit);

  const validResult = validateBidForm(
    {
      amount: 5_500_000,
      durationDays: 14,
      coverLetter: 'Saya berpengalaman membangun arsitektur serupa menggunakan React dan Node.js.',
      milestoneCommit: true,
    },
    { budgetMin: 3_500_000, budgetMax: 7_000_000 }
  );
  assert.equal(validResult.valid, true);
});

test('validateNewProjectForm validates project creation inputs accurately', () => {
  const invalid = validateNewProjectForm({
    title: 'Web',
    category: 'Web Dev',
    description: 'Pendek',
    budgetMin: 5_000_000,
    budgetMax: 3_000_000,
    deadlineDays: 14,
    status: 'Open Bidding',
    techStack: [],
    clientName: 'PT Maju',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.title);
  assert.ok(invalid.errors.budgetMax);
  assert.ok(invalid.errors.techStack);

  const valid = validateNewProjectForm({
    title: 'Pembuatan Portal B2B Supplier & Invoice Otomatis',
    category: 'Web Dev',
    description: 'Membutuhkan dashboard supplier terintegrasi pembayaran virtual account dan e-Faktur.',
    budgetMin: 12_000_000,
    budgetMax: 20_000_000,
    deadlineDays: 30,
    status: 'Urgent',
    techStack: ['Next.js', 'PostgreSQL'],
    clientName: 'PT Maju Bersama',
  });
  assert.equal(valid.valid, true);
});
