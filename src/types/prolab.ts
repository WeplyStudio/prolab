export type ProjectCategory =
  | 'All'
  | 'Web Dev'
  | 'Mobile Apps'
  | 'UI/UX'
  | 'Automation/API'
  | 'AI Integration';

export type ProjectStatus = 'Open Bidding' | 'Urgent' | 'Fixed Price';

export type BudgetRangeId = 'all' | 'under_10m' | '10m_30m' | 'above_30m';

export interface ProjectMilestone {
  title: string;
  percentage: number;
  deliverable: string;
}

export interface BidItem {
  id: string;
  freelancerName: string;
  freelancerRole: string;
  amount: number;
  durationDays: number;
  proposalSnippet: string;
  submittedAt: string;
  rating: number;
}

export interface Project {
  id: string;
  code: string;
  title: string;
  category: Exclude<ProjectCategory, 'All'>;
  description: string;
  scopeDetails: string[];
  techStack: string[];
  budgetMin: number;
  budgetMax: number;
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
  name: string;
  initials: string;
  role: string;
  location: string;
  category: Exclude<ProjectCategory, 'All'>;
  skills: string[];
  completedProjects: number;
  onTimeRate: string;
  minProjectRate: number;
  rating: number;
  bio: string;
  available: boolean;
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
  durationDays: number;
  coverLetter: string;
  milestoneCommit: boolean;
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

export interface EscrowTransaction {
  id: string;
  referenceCode: string;
  projectTitle: string;
  type: 'Escrow Lock' | 'Milestone Release' | 'Product License';
  amount: number;
  status: 'Locked in Escrow' | 'Released' | 'Completed';
  date: string;
}
