import {
  BidFormInput,
  BudgetRangeId,
  FilterState,
  NewProjectFormInput,
  Project,
} from '../types/prolab';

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
    // 1. Category filter
    if (filters.category !== 'All' && project.category !== filters.category) {
      return false;
    }

    // 2. Status filter
    if (filters.status !== 'All' && project.status !== filters.status) {
      return false;
    }

    // 3. Budget range filter
    if (!matchesBudgetRange(project, filters.budgetRange)) {
      return false;
    }

    // 4. Tech stack filter (if any selected, project must include at least one selected tag)
    if (filters.techStack.length > 0) {
      const projectTagsLower = project.techStack.map((t) => t.toLowerCase());
      const hasMatchingTag = filters.techStack.some((selectedTag) =>
        projectTagsLower.includes(selectedTag.toLowerCase())
      );
      if (!hasMatchingTag) return false;
    }

    // 5. Search query filter across title, description, techStack, code, and clientName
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

  // Sort results
  return [...filtered].sort((a, b) => {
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
 * Calculates Prolab Escrow service fee (5%) and net freelancer payout
 */
export function calculateEscrowBreakdown(bidAmount: number): {
  grossAmount: number;
  platformFee: number;
  netPayout: number;
} {
  const gross = Math.max(0, Math.round(bidAmount));
  const fee = Math.round(gross * 0.05);
  return {
    grossAmount: gross,
    platformFee: fee,
    netPayout: gross - fee,
  };
}

/**
 * Validates the bid drawer submission form
 */
export function validateBidForm(
  input: BidFormInput,
  project: Pick<Project, 'budgetMin' | 'budgetMax'>
): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  if (!input.amount || Number.isNaN(input.amount) || input.amount < 500_000) {
    errors.amount = 'Nominal bid minimal Rp 500.000.';
  } else if (input.amount > project.budgetMax * 2) {
    errors.amount = `Nominal bid melebihi batas wajar proyek (${formatRupiah(project.budgetMax * 2)}).`;
  }

  if (!input.durationDays || Number.isNaN(input.durationDays) || input.durationDays < 1 || input.durationDays > 365) {
    errors.durationDays = 'Estimasi pengerjaan harus antara 1 hingga 365 hari.';
  }

  const trimmedLetter = (input.coverLetter || '').trim();
  if (trimmedLetter.length < 20) {
    errors.coverLetter = 'Jelaskan pendekatan teknis & pengalaman relevan minimal 20 karakter.';
  }

  if (!input.milestoneCommit) {
    errors.milestoneCommit = 'Konfirmasi persetujuan skema pencairan bertahap (Milestone Escrow).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validates the Create / Post Project modal form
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

  if (!input.deadlineDays || Number.isNaN(input.deadlineDays) || input.deadlineDays < 1 || input.deadlineDays > 365) {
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
