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
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 p-4 bg-black/80"
    >
      <div className="bg-white dark:bg-[#12141D] border border-slate-300 dark:border-white/15 rounded-xl max-w-xl w-full overflow-hidden shadow-2xl">
        <div className="px-4 pt-3 pb-2 border-b border-slate-200 dark:border-white/[0.08]">
          <div className="flex items-center justify-between mb-1.5">
            <label
              id="command-palette-label"
              htmlFor="command-search-input"
              className="text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Pencarian Cepat Prolab (Proyek, Produk, atau Talenta)
            </label>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup pencarian cepat"
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg"
            >
              <X aria-hidden="true" className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center">
            <Search aria-hidden="true" className="w-4 h-4 text-[#3B82F6] mr-3 shrink-0" />
            <input
              id="command-search-input"
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ketik proyek, tech stack (Next.js, Flutter), atau nama talenta..."
              className="w-full min-h-[40px] bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="max-h-[420px] overflow-y-auto p-3 space-y-4">
          {/* Matched Projects */}
          <div>
            <div className="px-2 pb-1.5 text-[11px] font-mono text-slate-500 dark:text-slate-400">
              Proyek Aktif ({matchedProjects.length})
            </div>
            {matchedProjects.length === 0 ? (
              <p className="px-2 py-2 text-xs text-slate-500">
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
                    className="w-full min-h-[48px] text-left px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.05] flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                        {prj.title}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                        {prj.code} · {formatBudgetRange(prj.budgetMin, prj.budgetMax)}
                      </div>
                    </div>
                    <ArrowUpRight aria-hidden="true" className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Matched Ready-Made Products */}
          {matchedProducts.length > 0 && (
            <div>
              <div className="px-2 pb-1.5 text-[11px] font-mono text-slate-500 dark:text-slate-400">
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
                    className="w-full min-h-[48px] text-left px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.05] flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                        {prd.title}
                      </div>
                      <div className="text-[11px] font-mono text-[#3B82F6]">
                        {formatRupiah(prd.price)}
                      </div>
                    </div>
                    <ArrowUpRight aria-hidden="true" className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Matched Talents */}
          {matchedTalents.length > 0 && (
            <div>
              <div className="px-2 pb-1.5 text-[11px] font-mono text-slate-500 dark:text-slate-400">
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
                    className="w-full min-h-[44px] text-left px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.05] flex items-center justify-between gap-3 transition-colors"
                  >
                    <div>
                      <div className="text-xs font-medium text-slate-800 dark:text-slate-200">
                        {tal.name}, <span className="text-slate-500 dark:text-slate-400">{tal.role}</span>
                      </div>
                    </div>
                    <span className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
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
