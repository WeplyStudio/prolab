import React from 'react';
import {
  RotateCcw,
  ArrowUpRight,
  Check,
  ChevronDown,
  Zap,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  BudgetRangeId,
  FilterState,
  Project,
  ProjectStatus,
} from '../types/prolab';
import { AVAILABLE_TECH_STACKS } from '../data/seedData';
import { formatBudgetRange } from '../utils/marketplaceLogic';

interface ProjectExplorerProps {
  projects: Project[];
  totalProjectsCount: number;
  filters: FilterState;
  onUpdateFilters: (partial: Partial<FilterState>) => void;
  onResetFilters: () => void;
  onSelectProject: (project: Project) => void;
  userBidProjectIds: string[];
  onOpenPostProject: () => void;
}

const BUDGET_RANGES: { id: BudgetRangeId; label: string }[] = [
  { id: 'all', label: 'Semua Budget' },
  { id: 'under_10m', label: '< Rp 10 Juta' },
  { id: '10m_30m', label: 'Rp 10 Jt - 30 Jt' },
  { id: 'above_30m', label: '> Rp 30 Juta' },
];

const STATUS_OPTIONS: (ProjectStatus | 'All')[] = [
  'All',
  'Open Bidding',
  'Urgent',
  'Fixed Price',
];

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const ProjectExplorer: React.FC<ProjectExplorerProps> = ({
  projects,
  totalProjectsCount,
  filters,
  onUpdateFilters,
  onResetFilters,
  onSelectProject,
  userBidProjectIds,
  onOpenPostProject,
}) => {
  const hasActiveFilters =
    filters.searchQuery.trim() !== '' ||
    filters.category !== 'All' ||
    filters.budgetRange !== 'all' ||
    filters.status !== 'All' ||
    filters.techStack.length > 0;

  const activeTechValue = filters.techStack.length > 0 ? filters.techStack[0] : 'ALL';

  const handleSelectTech = (val: string) => {
    if (val === 'ALL') {
      onUpdateFilters({ techStack: [] });
    } else {
      onUpdateFilters({ techStack: [val] });
    }
  };

  const featuredProject = projects.length > 0 ? projects[0] : null;
  const gridProjects = projects.length > 1 ? projects.slice(1) : [];

  return (
    <section
      id="explore-projects"
      aria-labelledby="explorer-heading"
      className="w-full scroll-mt-16 border-b border-[#E5E5E3] dark:border-white/[0.12] px-4 sm:px-8 lg:px-14"
    >
      <div className="max-w-[1160px] mx-auto border-x border-[#E5E5E3] dark:border-white/[0.12] relative">
        {/* Geometric Crosshair Intersection Markers */}
        <span
          aria-hidden="true"
          className="hidden sm:block absolute -bottom-[9px] -left-[5px] font-mono text-xs text-neutral-400 dark:text-neutral-600 select-none pointer-events-none z-10"
        >
          +
        </span>
        <span
          aria-hidden="true"
          className="hidden sm:block absolute -bottom-[9px] -right-[5px] font-mono text-xs text-neutral-400 dark:text-neutral-600 select-none pointer-events-none z-10"
        >
          +
        </span>

        {/* 1. Spacious 2-Column Geometric Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 22, filter: 'blur(4px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: false, amount: 0.25 }}
          transition={{ duration: 0.55, ease: EASE_OUT }}
          className="grid grid-cols-1 lg:grid-cols-12 border-b border-[#E5E5E3] dark:border-white/[0.12]"
        >
          <div className="lg:col-span-8 p-6 sm:p-10 lg:p-12 lg:border-r border-b lg:border-b-0 border-[#E5E5E3] dark:border-white/[0.12]">
            <div className="font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-3">
              01 / Projects
            </div>
            <h2
              id="explorer-heading"
              className="text-2xl sm:text-4xl font-medium tracking-[-0.035em] text-[#0A0A0A] dark:text-white leading-[1.1]"
            >
              Curated Engineering Tenders
            </h2>
          </div>

          <div className="lg:col-span-4 p-6 sm:p-10 lg:p-12 flex flex-col justify-between gap-4 bg-[#F7F7F5]/40 dark:bg-[#111111]/40">
            <span className="font-mono text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
              {projects.length} dari {totalProjectsCount} tender terbuka
            </span>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onOpenPostProject}
                className="min-h-[42px] px-4 py-2 bg-[#0A0A0A] dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-[#0A0A0A] text-xs font-mono font-medium inline-flex items-center gap-2 transition-colors"
              >
                <span>Buat Proyek</span>
                <ArrowUpRight aria-hidden="true" className="w-3.5 h-3.5" />
              </button>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="min-h-[42px] px-3.5 py-2 border border-[#E5E5E3] dark:border-white/[0.16] bg-white dark:bg-[#0A0A0A] text-xs font-mono text-[#0A0A0A] dark:text-white hover:border-[#0A0A0A] dark:hover:border-white inline-flex items-center gap-1.5 transition-colors"
                >
                  <RotateCcw aria-hidden="true" className="w-3.5 h-3.5" />
                  <span>Reset Filter</span>
                </button>
              )}
            </div>
          </div>
        </motion.div>

        {/* 2. Architectural Responsive Filter Bar (Zero Floating Slashes) */}
        <aside
          aria-label="Filter Proyek"
          className="border-b border-[#E5E5E3] dark:border-white/[0.12] bg-[#F7F7F5]/70 dark:bg-[#111111]/70 flex flex-col lg:flex-row lg:items-stretch justify-between"
        >
          {/* Left: Status Tabs */}
          <div className="px-4 sm:px-8 lg:px-10 py-3 flex items-center gap-1.5 flex-wrap border-b lg:border-b-0 border-[#E5E5E3] dark:border-white/[0.12]">
            {STATUS_OPTIONS.map((st) => {
              const active = filters.status === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => onUpdateFilters({ status: st })}
                  className={`min-h-[38px] px-3 sm:px-3.5 py-1.5 text-xs font-mono transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] font-medium'
                      : 'text-neutral-500 dark:text-neutral-400 hover:text-[#0A0A0A] dark:hover:text-white'
                  }`}
                >
                  {st === 'All' ? 'Semua' : st}
                </button>
              );
            })}
          </div>

          {/* Right: Crisp Hairline Select Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:flex lg:items-stretch divide-y sm:divide-y-0 sm:divide-x divide-[#E5E5E3] dark:divide-white/[0.12] lg:border-l border-[#E5E5E3] dark:border-white/[0.12] text-xs font-mono">
            {/* Budget Select */}
            <div className="relative flex items-center justify-between lg:justify-start gap-2 px-4 sm:px-5 py-2.5 lg:py-0 min-h-[44px]">
              <label
                htmlFor="filter-budget"
                className="text-neutral-400 dark:text-neutral-500 shrink-0"
              >
                Budget
              </label>
              <div className="relative flex items-center">
                <select
                  id="filter-budget"
                  value={filters.budgetRange}
                  onChange={(e) =>
                    onUpdateFilters({ budgetRange: e.target.value as BudgetRangeId })
                  }
                  className="appearance-none bg-transparent pr-6 py-1 text-right lg:text-left text-[#0A0A0A] dark:text-white font-medium focus:outline-none cursor-pointer"
                >
                  {BUDGET_RANGES.map((range) => (
                    <option
                      key={range.id}
                      value={range.id}
                      className="bg-white dark:bg-[#0A0A0A] text-[#0A0A0A] dark:text-white"
                    >
                      {range.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="w-3.5 h-3.5 text-neutral-400 pointer-events-none absolute right-0"
                />
              </div>
            </div>

            {/* Stack Select */}
            <div className="relative flex items-center justify-between lg:justify-start gap-2 px-4 sm:px-5 py-2.5 lg:py-0 min-h-[44px]">
              <label
                htmlFor="filter-stack"
                className="text-neutral-400 dark:text-neutral-500 shrink-0"
              >
                Stack
              </label>
              <div className="relative flex items-center">
                <select
                  id="filter-stack"
                  value={activeTechValue}
                  onChange={(e) => handleSelectTech(e.target.value)}
                  className="appearance-none bg-transparent pr-6 py-1 text-right lg:text-left text-[#0A0A0A] dark:text-white font-medium focus:outline-none cursor-pointer"
                >
                  <option
                    value="ALL"
                    className="bg-white dark:bg-[#0A0A0A] text-[#0A0A0A] dark:text-white"
                  >
                    Semua Stack
                  </option>
                  {AVAILABLE_TECH_STACKS.map((tech) => (
                    <option
                      key={tech}
                      value={tech}
                      className="bg-white dark:bg-[#0A0A0A] text-[#0A0A0A] dark:text-white"
                    >
                      {tech}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="w-3.5 h-3.5 text-neutral-400 pointer-events-none absolute right-0"
                />
              </div>
            </div>

            {/* Sort Select */}
            <div className="relative flex items-center justify-between lg:justify-start gap-2 px-4 sm:px-5 py-2.5 lg:py-0 min-h-[44px]">
              <label
                htmlFor="sort-projects"
                className="text-neutral-400 dark:text-neutral-500 shrink-0"
              >
                Sort
              </label>
              <div className="relative flex items-center">
                <select
                  id="sort-projects"
                  value={filters.sortBy}
                  onChange={(e) =>
                    onUpdateFilters({
                      sortBy: e.target.value as FilterState['sortBy'],
                    })
                  }
                  className="appearance-none bg-transparent pr-6 py-1 text-right lg:text-left text-[#0A0A0A] dark:text-white font-medium focus:outline-none cursor-pointer"
                >
                  <option
                    value="newest"
                    className="bg-white dark:bg-[#0A0A0A] text-[#0A0A0A] dark:text-white"
                  >
                    Terbaru
                  </option>
                  <option
                    value="budget_high"
                    className="bg-white dark:bg-[#0A0A0A] text-[#0A0A0A] dark:text-white"
                  >
                    Budget Tertinggi
                  </option>
                  <option
                    value="fewest_bids"
                    className="bg-white dark:bg-[#0A0A0A] text-[#0A0A0A] dark:text-white"
                  >
                    Bid Terendah
                  </option>
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="w-3.5 h-3.5 text-neutral-400 pointer-events-none absolute right-0"
                />
              </div>
            </div>
          </div>
        </aside>

        {/* 3. Contiguous Spacious Project Showcase Grid */}
        <div className="bg-white dark:bg-[#0A0A0A]">
          {projects.length === 0 ? (
            <div className="p-10 sm:p-16 text-center">
              <h3 className="text-lg font-medium text-[#0A0A0A] dark:text-white mb-2">
                {totalProjectsCount === 0
                  ? 'Belum ada tender proyek terbuka saat ini'
                  : 'Tidak ada proyek yang sesuai dengan filter saat ini'}
              </h3>
              <p className="text-sm text-neutral-500 dark:text-neutral-400 max-w-md mx-auto mb-6">
                {totalProjectsCount === 0
                  ? 'Proyek live yang dipublikasikan oleh pembuat proyek Prolab akan tampil otomatis di sini. Mulai buat proyek pertama Anda sekarang.'
                  : 'Kombinasi filter kategori, rentang anggaran, atau teknologi belum menemukan proyek aktif. Reset filter atau buat tender baru.'}
              </p>
              <div className="flex items-center justify-center gap-3 flex-wrap">
                {totalProjectsCount > 0 && (
                  <button
                    type="button"
                    onClick={onResetFilters}
                    className="min-h-[44px] px-5 py-2.5 bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] text-xs font-mono font-medium transition-colors"
                  >
                    Reset Semua Filter
                  </button>
                )}
                <button
                  type="button"
                  onClick={onOpenPostProject}
                  className={`min-h-[44px] px-5 py-2.5 text-xs font-mono font-medium transition-colors ${
                    totalProjectsCount === 0
                      ? 'bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A]'
                      : 'border border-[#E5E5E3] dark:border-white/[0.16] text-[#0A0A0A] dark:text-white'
                  }`}
                >
                  Buat Proyek Baru
                </button>
              </div>
            </div>
          ) : (
            <div>
              {/* Flagship Featured Project Row */}
              {featuredProject && (
                <motion.article
                  initial={{ opacity: 0, y: 24, filter: 'blur(4px)' }}
                  whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  viewport={{ once: false, amount: 0.2 }}
                  transition={{ duration: 0.55, ease: EASE_OUT }}
                  className="grid grid-cols-1 lg:grid-cols-12 border-b border-[#E5E5E3] dark:border-white/[0.12] hover:bg-[#F7F7F5]/50 dark:hover:bg-white/[0.015] transition-colors"
                >
                  <div className="lg:col-span-8 p-6 sm:p-10 lg:p-12 lg:border-r border-b lg:border-b-0 border-[#E5E5E3] dark:border-white/[0.12] flex flex-col justify-between gap-6">
                    <div>
                      <div className="flex items-center justify-between gap-2 font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-4 flex-wrap">
                        <div className="flex items-center gap-2 flex-wrap">
                          {featuredProject.isBoosted && (
                            <span className="px-2 py-0.5 bg-[#0A0A0A] text-white dark:bg-white dark:text-[#0A0A0A] font-semibold inline-flex items-center gap-1">
                              <Zap aria-hidden="true" className="w-3 h-3" />
                              <span>BOOSTED</span>
                            </span>
                          )}
                          <span>
                            {featuredProject.code} · {featuredProject.category}
                          </span>
                        </div>
                        <span className="text-[#0A0A0A] dark:text-white font-medium">
                          {featuredProject.status}
                        </span>
                      </div>

                      <h3 className="text-xl sm:text-3xl font-medium tracking-[-0.03em] text-[#0A0A0A] dark:text-white leading-snug mb-3">
                        <button
                          type="button"
                          onClick={() => onSelectProject(featuredProject)}
                          className="text-left hover:underline underline-offset-4 focus-visible:outline-none focus-visible:underline"
                        >
                          {featuredProject.title}
                        </button>
                      </h3>

                      <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed line-clamp-2 max-w-2xl">
                        {featuredProject.description}
                      </p>
                    </div>

                    <div className="font-mono text-xs text-neutral-400 dark:text-neutral-500">
                      {featuredProject.techStack.join(' · ')}
                    </div>
                  </div>

                  {/* Right 4 Columns: Spacious Budget & Action Cell */}
                  <div className="lg:col-span-4 p-6 sm:p-10 lg:p-12 flex flex-col justify-between gap-6 sm:gap-8 bg-[#F7F7F5]/35 dark:bg-[#111111]/35">
                    <div>
                      <div className="font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-2">
                        Estimasi Budget
                      </div>
                      <div className="font-mono text-lg sm:text-2xl font-medium text-[#0A0A0A] dark:text-white tabular-nums">
                        {formatBudgetRange(
                          featuredProject.budgetMin,
                          featuredProject.budgetMax
                        )}
                      </div>
                      <div className="font-mono text-xs text-neutral-400 dark:text-neutral-500 mt-2 tabular-nums">
                        {featuredProject.deadlineDays} Hari · {featuredProject.bidsCount} Bids
                      </div>
                    </div>

                    <button
                      type="button"
                      aria-label={
                        userBidProjectIds.includes(featuredProject.id)
                          ? `Bid Terkirim untuk ${featuredProject.code}`
                          : `Place Bid ${featuredProject.code}`
                      }
                      onClick={() => onSelectProject(featuredProject)}
                      className="min-h-[46px] w-full px-5 py-3 bg-[#0A0A0A] dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-[#0A0A0A] text-xs font-mono font-medium transition-colors flex items-center justify-between"
                    >
                      {userBidProjectIds.includes(featuredProject.id) ? (
                        <>
                          <span>Lihat &amp; Perbarui Bid</span>
                          <Check aria-hidden="true" className="w-4 h-4" />
                        </>
                      ) : (
                        <>
                          <span>Place Bid</span>
                          <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>
                </motion.article>
              )}

              {/* 3-Column Spacious Geometric Grid */}
              {gridProjects.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 divide-y md:divide-y-0 divide-[#E5E5E3] dark:divide-white/[0.12]">
                  {gridProjects.map((project, idx) => {
                    const hasUserBid = userBidProjectIds.includes(project.id);
                    const totalCells = gridProjects.length + 1;
                    const mdRows = Math.ceil(totalCells / 2);
                    const lgRows = Math.ceil(totalCells / 3);
                    const isLastMdRow = Math.floor(idx / 2) === mdRows - 1;
                    const isLastLgRow = Math.floor(idx / 3) === lgRows - 1;
                    const mdBorderRight = idx % 2 === 0 ? 'md:border-r' : 'md:border-r-0';
                    const lgBorderRight = (idx + 1) % 3 !== 0 ? 'lg:border-r' : 'lg:border-r-0';
                    const mdBorderBottom = !isLastMdRow ? 'md:border-b' : 'md:border-b-0';
                    const lgBorderBottom = !isLastLgRow ? 'lg:border-b' : 'lg:border-b-0';

                    return (
                      <motion.article
                        key={project.id}
                        initial={{ opacity: 0, y: 24, filter: 'blur(4px)' }}
                        whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                        viewport={{ once: false, amount: 0.15 }}
                        transition={{ duration: 0.5, delay: (idx % 3) * 0.06, ease: EASE_OUT }}
                        className={`p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-8 sm:gap-10 hover:bg-[#F7F7F5]/50 dark:hover:bg-white/[0.015] transition-colors border-[#E5E5E3] dark:border-white/[0.12] ${mdBorderRight} ${lgBorderRight} ${mdBorderBottom} ${lgBorderBottom}`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-4 flex-wrap">
                            <div className="flex items-center gap-2 flex-wrap">
                              {project.isBoosted && (
                                <span className="px-2 py-0.5 bg-[#0A0A0A] text-white dark:bg-white dark:text-[#0A0A0A] font-semibold inline-flex items-center gap-1">
                                  <Zap aria-hidden="true" className="w-3 h-3" />
                                  <span>BOOSTED</span>
                                </span>
                              )}
                              <span>{project.category}</span>
                            </div>
                            <span
                              className={
                                project.status === 'Urgent'
                                  ? 'text-[#0A0A0A] dark:text-white font-medium'
                                  : ''
                              }
                            >
                              {project.status}
                            </span>
                          </div>

                          <h3 className="text-lg font-medium tracking-[-0.02em] text-[#0A0A0A] dark:text-white leading-snug mb-4">
                            <button
                              type="button"
                              onClick={() => onSelectProject(project)}
                              className="text-left hover:underline underline-offset-4 focus-visible:outline-none focus-visible:underline"
                            >
                              {project.title}
                            </button>
                          </h3>

                          <div className="font-mono text-xs text-neutral-400 dark:text-neutral-500 truncate">
                            {project.techStack.join(' · ')}
                          </div>
                        </div>

                        <div className="pt-5 border-t border-[#E5E5E3] dark:border-white/[0.1] flex items-center justify-between gap-3">
                          <div className="font-mono text-xs sm:text-sm font-medium text-[#0A0A0A] dark:text-white tabular-nums">
                            {formatBudgetRange(project.budgetMin, project.budgetMax)}
                          </div>

                          <button
                            type="button"
                            aria-label={
                              hasUserBid
                                ? `Bid Terkirim untuk ${project.code}`
                                : `Place Bid ${project.code}`
                            }
                            onClick={() => onSelectProject(project)}
                            className="min-h-[40px] px-2 -mr-2 text-xs font-mono font-medium text-[#0A0A0A] dark:text-white hover:opacity-70 transition-opacity shrink-0 inline-flex items-center gap-1"
                          >
                            {hasUserBid ? (
                              <>
                                <Check aria-hidden="true" className="w-3.5 h-3.5" />
                                <span>Bid Terkirim</span>
                              </>
                            ) : (
                              <>
                                <span>Place Bid</span>
                                <ArrowUpRight aria-hidden="true" className="w-3.5 h-3.5" />
                              </>
                            )}
                          </button>
                        </div>
                      </motion.article>
                    );
                  })}

                  {/* Contiguous Final Cell: Post a New Tender */}
                  <motion.div
                    initial={{ opacity: 0, y: 24, filter: 'blur(4px)' }}
                    whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    viewport={{ once: false, amount: 0.15 }}
                    transition={{ duration: 0.5, delay: 0.12, ease: EASE_OUT }}
                    className={`p-6 sm:p-8 lg:p-10 bg-[#F7F7F5]/60 dark:bg-[#111111]/60 flex flex-col justify-between gap-8 sm:gap-10 border-[#E5E5E3] dark:border-white/[0.12] ${
                      gridProjects.length % 2 === 0 ? 'md:border-r' : 'md:border-r-0'
                    } ${(gridProjects.length + 1) % 3 !== 0 ? 'lg:border-r' : 'lg:border-r-0'}`}
                  >
                    <div>
                      <div className="font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-4">
                        Custom Tender
                      </div>
                      <h3 className="text-lg font-medium tracking-[-0.02em] text-[#0A0A0A] dark:text-white leading-snug">
                        Punya spesifikasi proyek kustom untuk tim Anda?
                      </h3>
                    </div>

                    <div className="pt-5 border-t border-[#E5E5E3] dark:border-white/[0.1]">
                      <button
                        type="button"
                        onClick={onOpenPostProject}
                        className="min-h-[40px] w-full flex items-center justify-between font-mono text-xs font-medium text-[#0A0A0A] dark:text-white hover:opacity-70 transition-opacity"
                      >
                        <span>Post a Project</span>
                        <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
