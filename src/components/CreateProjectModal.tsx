import React, { useState, useEffect } from 'react';
import { X, Plus, AlertCircle, ShieldCheck } from 'lucide-react';
import {
  NewProjectFormInput,
  ProjectCategory,
  ProjectStatus,
} from '../types/prolab';
import { AVAILABLE_TECH_STACKS } from '../data/seedData';
import { formatRupiah, validateNewProjectForm } from '../utils/marketplaceLogic';

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateProject: (input: NewProjectFormInput) => void;
}

const CATEGORIES: Exclude<ProjectCategory, 'All'>[] = [
  'Web Dev',
  'Mobile Apps',
  'UI/UX',
  'Automation/API',
  'AI Integration',
];

const STATUSES: ProjectStatus[] = ['Open Bidding', 'Urgent', 'Fixed Price'];

export const CreateProjectModal: React.FC<CreateProjectModalProps> = ({
  isOpen,
  onClose,
  onCreateProject,
}) => {
  const [title, setTitle] = useState('');
  const [clientName, setClientName] = useState('');
  const [category, setCategory] = useState<Exclude<ProjectCategory, 'All'>>('Web Dev');
  const [status, setStatus] = useState<ProjectStatus>('Open Bidding');
  const [budgetMin, setBudgetMin] = useState('');
  const [budgetMax, setBudgetMax] = useState('');
  const [deadlineDays, setDeadlineDays] = useState('');
  const [techStack, setTechStack] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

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

  const toggleStack = (tech: string) => {
    setTechStack((prev) =>
      prev.includes(tech) ? prev.filter((t) => t !== tech) : [...prev, tech]
    );
  };

  const handleFillSample = () => {
    setTitle('Pembuatan Portal B2B Supplier & Rekonsiliasi e-Faktur Otomatis');
    setClientName('PT Nusantara Digital Korpora');
    setCategory('Web Dev');
    setStatus('Open Bidding');
    setBudgetMin('8000000');
    setBudgetMax('16000000');
    setDeadlineDays('21');
    setTechStack(['Next.js', 'TypeScript', 'PostgreSQL']);
    setDescription(
      'Membutuhkan web app portal vendor B2B dengan alur upload penawaran harga, persetujuan PO bertingkat, dan integrasi pembayaran Virtual Account otomatis.'
    );
    setErrors({});
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const input: NewProjectFormInput = {
      title: title.trim(),
      clientName: clientName.trim() || 'Klien Prolab Terverifikasi',
      category,
      status,
      budgetMin: Number(budgetMin),
      budgetMax: Number(budgetMax),
      deadlineDays: Number(deadlineDays),
      techStack,
      description: description.trim(),
    };

    const validation = validateNewProjectForm(input);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    onCreateProject(input);
    setTitle('');
    setClientName('');
    setBudgetMin('');
    setBudgetMax('');
    setDeadlineDays('');
    setTechStack([]);
    setDescription('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="post-project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-[4px] overflow-y-auto"
    >
      <div className="bg-[var(--surface)] border border-[var(--line)] rounded-[24px] max-w-2xl w-full p-6 sm:p-8 shadow-2xl my-8 text-[var(--ink)]">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--line)]">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.06em] text-[var(--mute)] mb-1">
              Tender Proyek Baru · Dilindungi Rekening Bersama
            </p>
            <h2
              id="post-project-modal-title"
              className="text-xl font-normal tracking-[-0.02em] text-[var(--ink)]"
            >
              Post a Project on Prolab
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal pembuatan proyek"
            className="w-10 h-10 rounded-full inline-flex items-center justify-center border border-[var(--line)] text-[var(--mute)] hover:text-[var(--ink)] hover:border-[var(--ink)] transition-colors"
          >
            <X aria-hidden="true" className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs text-[var(--mute)]">
              Lengkapi formulir tender di bawah atau gunakan contoh spesifikasi:
            </span>
            <button
              type="button"
              onClick={handleFillSample}
              className="min-h-[38px] px-4 py-1.5 rounded-full border border-[var(--line)] bg-[var(--bg)] text-xs font-medium text-[var(--ink)] hover:border-[var(--ink)] transition-colors"
            >
              Isi Contoh Spesifikasi
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="new-project-title"
                className="block text-xs font-medium text-[var(--ink)] mb-1.5"
              >
                Judul Proyek
              </label>
              <input
                id="new-project-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Masukkan judul proyek yang spesifik..."
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[14px] bg-[var(--bg)] border border-[var(--line)] focus:border-[var(--ink)] text-sm text-[var(--ink)] placeholder:text-[var(--mute)] focus:outline-none"
              />
              {errors.title && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400 flex items-center gap-1">
                  <AlertCircle aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.title}</span>
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="new-project-client"
                className="block text-xs font-medium text-[var(--ink)] mb-1.5"
              >
                Nama Perusahaan / Klien
              </label>
              <input
                id="new-project-client"
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Nama Organisasi Anda"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[14px] bg-[var(--bg)] border border-[var(--line)] focus:border-[var(--ink)] text-sm text-[var(--ink)] placeholder:text-[var(--mute)] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="new-project-category"
                className="block text-xs font-medium text-[var(--ink)] mb-1.5"
              >
                Kategori Proyek
              </label>
              <select
                id="new-project-category"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as Exclude<ProjectCategory, 'All'>)
                }
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[14px] bg-[var(--bg)] border border-[var(--line)] focus:border-[var(--ink)] text-sm text-[var(--ink)] focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="new-project-status"
                className="block text-xs font-medium text-[var(--ink)] mb-1.5"
              >
                Tipe &amp; Urgensi Tender
              </label>
              <select
                id="new-project-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[14px] bg-[var(--bg)] border border-[var(--line)] focus:border-[var(--ink)] text-sm text-[var(--ink)] focus:outline-none"
              >
                {STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="new-project-budget-min"
                className="block text-xs font-medium text-[var(--ink)] mb-1.5"
              >
                Budget Minimum (Rp)
              </label>
              <input
                id="new-project-budget-min"
                type="number"
                step="500000"
                value={budgetMin}
                onChange={(e) => setBudgetMin(e.target.value)}
                placeholder="Misal: 8000000"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[14px] bg-[var(--bg)] border border-[var(--line)] focus:border-[var(--ink)] font-mono text-sm text-[var(--ink)] placeholder:text-[var(--mute)] focus:outline-none"
              />
              {budgetMin && (
                <div className="text-[11px] font-mono text-[var(--mute)] mt-1 tabular-nums">
                  {formatRupiah(Number(budgetMin) || 0)}
                </div>
              )}
              {errors.budgetMin && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {errors.budgetMin}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="new-project-budget-max"
                className="block text-xs font-medium text-[var(--ink)] mb-1.5"
              >
                Budget Maksimum (Rp)
              </label>
              <input
                id="new-project-budget-max"
                type="number"
                step="500000"
                value={budgetMax}
                onChange={(e) => setBudgetMax(e.target.value)}
                placeholder="Misal: 16000000"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[14px] bg-[var(--bg)] border border-[var(--line)] focus:border-[var(--ink)] font-mono text-sm text-[var(--ink)] placeholder:text-[var(--mute)] focus:outline-none"
              />
              {budgetMax && (
                <div className="text-[11px] font-mono text-[var(--mute)] mt-1 tabular-nums">
                  {formatRupiah(Number(budgetMax) || 0)}
                </div>
              )}
              {errors.budgetMax && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {errors.budgetMax}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="new-project-deadline"
                className="block text-xs font-medium text-[var(--ink)] mb-1.5"
              >
                Target Selesai (Hari)
              </label>
              <input
                id="new-project-deadline"
                type="number"
                min="1"
                max="365"
                value={deadlineDays}
                onChange={(e) => setDeadlineDays(e.target.value)}
                placeholder="Misal: 21"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[14px] bg-[var(--bg)] border border-[var(--line)] focus:border-[var(--ink)] font-mono text-sm text-[var(--ink)] placeholder:text-[var(--mute)] focus:outline-none"
              />
              {errors.deadlineDays && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {errors.deadlineDays}
                </p>
              )}
            </div>
          </div>

          {/* Tech Stack Selector */}
          <div>
            <span className="block text-xs font-medium text-[var(--ink)] mb-2">
              Tech Stack &amp; Keahlian yang Dibutuhkan
            </span>
            <div
              role="group"
              aria-label="Pilih Tech Stack yang dibutuhkan"
              className="flex flex-wrap gap-1.5"
            >
              {AVAILABLE_TECH_STACKS.map((tech) => {
                const selected = techStack.includes(tech);
                return (
                  <button
                    key={tech}
                    type="button"
                    onClick={() => toggleStack(tech)}
                    className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs transition-colors border ${
                      selected
                        ? 'bg-[var(--btn)] text-[var(--btnink)] border-transparent font-medium'
                        : 'bg-[var(--bg)] text-[var(--ink)] border-[var(--line)] hover:border-[var(--ink)]'
                    }`}
                  >
                    {tech}
                  </button>
                );
              })}
            </div>
            {errors.techStack && (
              <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                {errors.techStack}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="new-project-description"
              className="block text-xs font-medium text-[var(--ink)] mb-1.5"
            >
              Deskripsi Ruang Lingkup &amp; Deliverable Proyek
            </label>
            <textarea
              id="new-project-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan masalah utama, fitur wajib, dan ekspektasi serah terima source code..."
              className="w-full px-3.5 py-2.5 rounded-[14px] bg-[var(--bg)] border border-[var(--line)] focus:border-[var(--ink)] text-sm text-[var(--ink)] placeholder:text-[var(--mute)] focus:outline-none"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400 flex items-center gap-1">
                <AlertCircle aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />
                <span>{errors.description}</span>
              </p>
            )}
          </div>

          <div className="rounded-[16px] bg-[var(--bg)] border border-[var(--line)] p-3.5 flex items-center gap-2.5 text-xs text-[var(--mute)]">
            <ShieldCheck aria-hidden="true" className="w-4 h-4 text-[#ff6a3d] shrink-0" />
            <span>
              Deposit Rekening Bersama dilakukan setelah Anda menyepakati pemenang tender dan jadwal milestone.
            </span>
          </div>

          <div className="pt-3 border-t border-[var(--line)] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-5 py-2 rounded-full border border-[var(--line)] hover:border-[var(--ink)] text-xs font-medium text-[var(--ink)] transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-6 py-2.5 rounded-full bg-[var(--btn)] text-[var(--btnink)] hover:opacity-90 text-xs font-medium inline-flex items-center gap-1.5 transition-opacity"
            >
              <Plus aria-hidden="true" className="w-4 h-4" />
              <span>Tayangkan Proyek Sekarang</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
