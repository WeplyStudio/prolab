import React, { useState, useEffect } from 'react';
import { Search, X, ArrowUpRight } from 'lucide-react';
import { DigitalProduct, Project, TalentProfile } from '../types/prolab';
import { formatBudgetRange, formatRupiah } from '../utils/marketplaceLogic';

interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  projects: Project[];
  products: DigitalProduct[];
  talents: TalentProfile[];
  onSelectProject: (project: Project) => void;
  onJumpToSection: (sectionId: string) => void;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  isOpen,
  onClose,
  projects,
  products,
  talents,
  onSelectProject,
  onJumpToSection,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();

  const matchedProjects = projects
    .filter(
      (p) =>
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.techStack.some((t) => t.toLowerCase().includes(q)) ||
        p.code.toLowerCase().includes(q)
    )
    .slice(0, 4);

  const matchedProducts = products
    .filter(
      (prd) =>
        !q ||
        prd.title.toLowerCase().includes(q) ||
        prd.techStack.some((t) => t.toLowerCase().includes(q))
    )
    .slice(0, 2);

  const matchedTalents = talents
    .filter(
      (tal) =>
        !q ||
        tal.name.toLowerCase().includes(q) ||
        tal.role.toLowerCase().includes(q) ||
        tal.skills.some((s) => s.toLowerCase().includes(q))
    )
    .slice(0, 2);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="command-palette-label"
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 p-4 bg-black/70 backdrop-blur-[4px]"
    >
      <div className="bg-[var(--surface)] border border-[var(--line)] rounded-[24px] max-w-xl w-full overflow-hidden shadow-2xl text-[var(--ink)]">
        <div className="px-5 pt-4 pb-3 border-b border-[var(--line)]">
          <div className="flex items-center justify-between mb-2">
            <label
              id="command-palette-label"
              htmlFor="command-search-input"
              className="text-xs font-medium text-[var(--mute)]"
            >
              Pencarian Cepat Prolab (Proyek, Produk, atau Talenta)
            </label>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup pencarian cepat"
              className="w-9 h-9 rounded-full inline-flex items-center justify-center border border-[var(--line)] text-[var(--mute)] hover:text-[var(--ink)] hover:border-[var(--ink)] transition-colors"
            >
              <X aria-hidden="true" className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center">
            <Search aria-hidden="true" className="w-4 h-4 text-[#ff6a3d] mr-3 shrink-0" />
            <input
              id="command-search-input"
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ketik proyek, tech stack (Next.js, Flutter), atau nama talenta..."
              className="w-full min-h-[40px] bg-transparent text-sm text-[var(--ink)] placeholder:text-[var(--mute)] focus:outline-none"
            />
          </div>
        </div>

        <div className="max-h-[420px] overflow-y-auto p-3.5 space-y-4">
          {/* Matched Projects */}
          <div>
            <div className="px-2.5 pb-1.5 text-[11px] font-mono text-[var(--mute)]">
              Proyek Aktif ({matchedProjects.length})
            </div>
            {matchedProjects.length === 0 ? (
              <p className="px-2.5 py-2 text-xs text-[var(--mute)]">
                Tidak ada proyek dengan kata kunci tersebut. Ketik kata kunci lain.
              </p>
            ) : (
              <div className="space-y-1">
                {matchedProjects.map((prj) => (
                  <button
                    key={prj.id}
                    type="button"
                    onClick={() => {
                      onSelectProject(prj);
                      onClose();
                    }}
                    className="w-full min-h-[48px] text-left px-3.5 py-2.5 rounded-[14px] hover:bg-[var(--bg)] flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-[var(--ink)] truncate">
                        {prj.title}
                      </div>
                      <div className="text-[11px] text-[var(--mute)] font-mono mt-0.5 tabular-nums">
                        {prj.code} · {formatBudgetRange(prj.budgetMin, prj.budgetMax)}
                      </div>
                    </div>
                    <ArrowUpRight aria-hidden="true" className="w-3.5 h-3.5 text-[var(--mute)] shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Matched Ready-Made Products */}
          {matchedProducts.length > 0 && (
            <div>
              <div className="px-2.5 pb-1.5 text-[11px] font-mono text-[var(--mute)]">
                Produk Digital &amp; Source Code
              </div>
              <div className="space-y-1">
                {matchedProducts.map((prd) => (
                  <button
                    key={prd.id}
                    type="button"
                    onClick={() => {
                      onJumpToSection('ready-made-products');
                      onClose();
                    }}
                    className="w-full min-h-[48px] text-left px-3.5 py-2 rounded-[14px] hover:bg-[var(--bg)] flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-[var(--ink)] truncate">
                        {prd.title}
                      </div>
                      <div className="text-[11px] font-mono text-[#ff6a3d] tabular-nums">
                        {formatRupiah(prd.price)}
                      </div>
                    </div>
                    <ArrowUpRight aria-hidden="true" className="w-3.5 h-3.5 text-[var(--mute)] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Matched Talents */}
          {matchedTalents.length > 0 && (
            <div>
              <div className="px-2.5 pb-1.5 text-[11px] font-mono text-[var(--mute)]">
                Talenta Terverifikasi
              </div>
              <div className="space-y-1">
                {matchedTalents.map((tal) => (
                  <button
                    key={tal.id}
                    type="button"
                    onClick={() => {
                      onJumpToSection('top-talents');
                      onClose();
                    }}
                    className="w-full min-h-[44px] text-left px-3.5 py-2 rounded-[14px] hover:bg-[var(--bg)] flex items-center justify-between gap-3 transition-colors"
                  >
                    <div>
                      <div className="text-xs font-medium text-[var(--ink)]">
                        {tal.name}, <span className="text-[var(--mute)]">{tal.role}</span>
                      </div>
                    </div>
                    <span className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400 tabular-nums">
                      {tal.onTimeRate}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
