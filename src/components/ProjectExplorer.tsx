import React from 'react';
import {
  RotateCcw,
  ArrowUpRight,
  Check,
  ChevronDown,
  Zap,
} from 'lucide-react';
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

const handleSpotlightMove = (e: React.MouseEvent<HTMLElement>) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
};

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
      className="max-w-[1040px] mx-auto px-6 pt-20 scroll-mt-20"
    >
      {/* Editorial Section Header */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end mb-8">
        <div>
          <h2
            id="explorer-heading"
            className="font-normal text-[clamp(28px,3.6vw,38px)] leading-[1.12] tracking-[-0.03em] text-[var(--ink)]"
          >
            Tender proyek terbuka
          </h2>
          <p className="text-[14px] text-[var(--mute)] mt-2 tabular-nums">
            {projects.length} dari {totalProjectsCount} proyek tersedia untuk dilamar.
          </p>
        </div>

        <div className="flex flex-wrap md:justify-end items-center gap-2.5">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 bg-[var(--surface)] border border-[var(--line)] text-[13px] font-medium text-[var(--ink)] hover:opacity-80 transition-opacity"
            >
              <RotateCcw aria-hidden="true" className="w-3.5 h-3.5" />
              <span>Reset filter</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenPostProject}
            className="inline-flex items-center gap-1.5 rounded-full px-5 py-2 bg-[var(--btn)] text-[var(--btnink)] text-[13.5px] font-medium hover:opacity-85 transition-opacity"
          >
            <span>Buat proyek</span>
            <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter Pill Bar */}
      <aside
        aria-label="Filter Proyek"
        className="bg-[var(--surface)] border border-[var(--line)] rounded-[20px] p-4 mb-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
      >
        <div className="flex items-center gap-2 flex-wrap">
          {STATUS_OPTIONS.map((st) => {
            const active = filters.status === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => onUpdateFilters({ status: st })}
                className={`rounded-full px-3.5 py-1.5 text-[13px] font-medium border transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[var(--ink)] text-[var(--bg)] border-[var(--ink)]'
                    : 'bg-[var(--bg)] text-[var(--mute)] border-[var(--line)] hover:text-[var(--ink)]'
                }`}
              >
                {st === 'All' ? 'Semua' : st}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[13px]">
          <div className="relative flex items-center bg-[var(--bg)] border border-[var(--line)] rounded-full px-3.5 py-1.5">
            <select
              id="filter-budget"
              aria-label="Filter Budget"
              value={filters.budgetRange}
              onChange={(e) =>
                onUpdateFilters({ budgetRange: e.target.value as BudgetRangeId })
              }
              className="appearance-none bg-transparent pr-5 text-[var(--ink)] font-medium focus:outline-none"
            >
              {BUDGET_RANGES.map((range) => (
                <option key={range.id} value={range.id} className="bg-[var(--surface)] text-[var(--ink)]">
                  {range.label}
                </option>
              ))}
            </select>
            <ChevronDown aria-hidden="true" className="w-3.5 h-3.5 text-[var(--mute)] pointer-events-none -ml-4" />
          </div>

          <div className="relative flex items-center bg-[var(--bg)] border border-[var(--line)] rounded-full px-3.5 py-1.5">
            <select
              id="filter-stack"
              aria-label="Filter Stack"
              value={activeTechValue}
              onChange={(e) => handleSelectTech(e.target.value)}
              className="appearance-none bg-transparent pr-5 text-[var(--ink)] font-medium focus:outline-none"
            >
              <option value="ALL" className="bg-[var(--surface)] text-[var(--ink)]">
                Semua Stack
              </option>
              {AVAILABLE_TECH_STACKS.map((tech) => (
                <option key={tech} value={tech} className="bg-[var(--surface)] text-[var(--ink)]">
                  {tech}
                </option>
              ))}
            </select>
            <ChevronDown aria-hidden="true" className="w-3.5 h-3.5 text-[var(--mute)] pointer-events-none -ml-4" />
          </div>

          <div className="relative flex items-center bg-[var(--bg)] border border-[var(--line)] rounded-full px-3.5 py-1.5">
            <select
              id="sort-projects"
              aria-label="Urutkan Proyek"
              value={filters.sortBy}
              onChange={(e) =>
                onUpdateFilters({
                  sortBy: e.target.value as FilterState['sortBy'],
                })
              }
              className="appearance-none bg-transparent pr-5 text-[var(--ink)] font-medium focus:outline-none"
            >
              <option value="newest" className="bg-[var(--surface)] text-[var(--ink)]">
                Terbaru
              </option>
              <option value="budget_high" className="bg-[var(--surface)] text-[var(--ink)]">
                Budget Tertinggi
              </option>
              <option value="fewest_bids" className="bg-[var(--surface)] text-[var(--ink)]">
                Bid Terendah
              </option>
            </select>
            <ChevronDown aria-hidden="true" className="w-3.5 h-3.5 text-[var(--mute)] pointer-events-none -ml-4" />
          </div>
        </div>
      </aside>

      {/* Project Cards */}
      {projects.length === 0 ? (
        <div className="bg-[var(--surface)] border border-[var(--line)] rounded-[24px] p-10 sm:p-14 text-center">
          <h3 className="text-[18px] font-medium text-[var(--ink)] mb-2">
            {totalProjectsCount === 0
              ? 'Belum ada tender proyek terbuka saat ini'
              : 'Tidak ada proyek yang sesuai dengan filter saat ini'}
          </h3>
          <p className="text-[14px] text-[var(--mute)] max-w-md mx-auto mb-6">
            {totalProjectsCount === 0
              ? 'Proyek live yang dipublikasikan oleh pembuat proyek Prolab akan tampil otomatis di sini. Mulai buat proyek pertama Anda sekarang.'
              : 'Kombinasi filter kategori, rentang anggaran, atau teknologi belum menemukan proyek aktif. Reset filter atau buat tender baru.'}
          </p>
          <div className="flex items-center justify-center gap-3 flex-wrap">
            {totalProjectsCount > 0 && (
              <button
                type="button"
                onClick={onResetFilters}
                className="rounded-full px-5 py-2.5 bg-[var(--btn)] text-[var(--btnink)] text-[13.5px] font-medium hover:opacity-85 transition-opacity"
              >
                Reset semua filter
              </button>
            )}
            <button
              type="button"
              onClick={onOpenPostProject}
              className="rounded-full px-5 py-2.5 bg-[var(--surface)] border border-[var(--line)] text-[var(--ink)] text-[13.5px] font-medium hover:opacity-85 transition-opacity"
            >
              Buat proyek baru
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Featured Project */}
          {featuredProject && (
            <article
              onMouseMove={handleSpotlightMove}
              className="prolab-spotlight bg-[var(--surface)] border border-[var(--line)] rounded-[24px] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-6 items-center"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-2 flex-wrap text-[12.5px] text-[var(--mute)]">
                  {featuredProject.isBoosted && (
                    <span className="rounded-full px-2.5 py-0.5 bg-[#ff6a3d] text-white text-[11px] font-medium inline-flex items-center gap-1">
                      <Zap aria-hidden="true" className="w-3 h-3" />
                      <span>BOOSTED</span>
                    </span>
                  )}
                  <span className="font-mono text-[12px]">{featuredProject.code}</span>
                  <span>·</span>
                  <span>{featuredProject.category}</span>
                  <span>·</span>
                  <span className="text-[var(--ink)] font-medium">{featuredProject.status}</span>
                </div>

                <h3 className="text-[22px] sm:text-[26px] font-normal tracking-[-0.025em] text-[var(--ink)] leading-snug">
                  <button
                    type="button"
                    onClick={() => onSelectProject(featuredProject)}
                    className="text-left hover:underline underline-offset-4"
                  >
                    {featuredProject.title}
                  </button>
                </h3>

                <p className="text-[14px] text-[var(--mute)] line-clamp-2 max-w-xl">
                  {featuredProject.description}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {featuredProject.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full px-3 py-1 bg-[var(--bg)] border border-[var(--line)] text-[12px] text-[var(--mute)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[20px] p-6 flex flex-col justify-between gap-5">
                <div>
                  <div className="text-[12px] text-[var(--mute)] mb-1">Estimasi Budget</div>
                  <div className="text-[22px] font-medium tracking-[-0.03em] text-[var(--ink)] tabular-nums">
                    {formatBudgetRange(featuredProject.budgetMin, featuredProject.budgetMax)}
                  </div>
                  <div className="text-[12.5px] text-[var(--mute)] mt-1 tabular-nums">
                    {featuredProject.deadlineDays} Hari · {featuredProject.bidsCount} Bids
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectProject(featuredProject)}
                  className="w-full rounded-full py-2.5 px-5 bg-[var(--btn)] text-[var(--btnink)] hover:opacity-85 text-[13.5px] font-medium transition-opacity inline-flex items-center justify-between"
                >
                  {userBidProjectIds.includes(featuredProject.id) ? (
                    <>
                      <span>Lihat &amp; perbarui bid</span>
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
            </article>
          )}

          {/* Grid Projects */}
          {gridProjects.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {gridProjects.map((project) => {
                const hasUserBid = userBidProjectIds.includes(project.id);
                return (
                  <article
                    key={project.id}
                    onMouseMove={handleSpotlightMove}
                    className="prolab-spotlight bg-[var(--surface)] border border-[var(--line)] rounded-[20px] p-6 flex flex-col justify-between gap-6"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 text-[12px] text-[var(--mute)]">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {project.isBoosted && (
                            <span className="rounded-full px-2 py-0.5 bg-[#ff6a3d] text-white text-[10.5px] font-medium inline-flex items-center gap-1">
                              <Zap aria-hidden="true" className="w-3 h-3" />
                              <span>BOOSTED</span>
                            </span>
                          )}
                          <span>{project.category}</span>
                        </div>
                        <span className="font-medium text-[var(--ink)]">{project.status}</span>
                      </div>

                      <h3 className="text-[17px] font-medium tracking-[-0.02em] text-[var(--ink)] leading-snug">
                        <button
                          type="button"
                          onClick={() => onSelectProject(project)}
                          className="text-left hover:underline underline-offset-4"
                        >
                          {project.title}
                        </button>
                      </h3>

                      <div className="text-[12.5px] text-[var(--mute)] truncate">
                        {project.techStack.join(' · ')}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[var(--line)] flex items-center justify-between gap-3">
                      <div className="text-[14px] font-medium text-[var(--ink)] tabular-nums">
                        {formatBudgetRange(project.budgetMin, project.budgetMax)}
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectProject(project)}
                        className="rounded-full px-3.5 py-1.5 bg-[var(--soft)] text-[var(--ink)] text-[12.5px] font-medium hover:opacity-80 transition-opacity inline-flex items-center gap-1 shrink-0"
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
                  </article>
                );
              })}

              {/* Post New Tender Card */}
              <div className="bg-[var(--soft)] border border-[var(--line)] rounded-[20px] p-6 flex flex-col justify-between gap-6">
                <div>
                  <span className="text-[12px] text-[var(--mute)] block mb-2">Custom Tender</span>
                  <h3 className="text-[17px] font-medium tracking-[-0.02em] text-[var(--ink)] leading-snug">
                    Punya spesifikasi proyek kustom untuk tim Anda?
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={onOpenPostProject}
                  className="w-full rounded-full py-2.5 px-4 bg-[var(--btn)] text-[var(--btnink)] text-[13px] font-medium hover:opacity-85 transition-opacity flex items-center justify-between"
                >
                  <span>Buat Proyek Baru</span>
                  <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
