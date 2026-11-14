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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 overflow-y-auto"
    >
      <div className="bg-white dark:bg-[#0A0A0A] border border-[#0A0A0A] dark:border-white/[0.2] max-w-2xl w-full p-6 sm:p-8 shadow-2xl my-8">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E5E5E3] dark:border-white/[0.12]">
          <div>
            <p className="text-xs font-mono text-neutral-500 dark:text-neutral-400 mb-1">
              TENDER PROYEK BARU · DILINDUNGI REKENING BERSAMA
            </p>
            <h2
              id="post-project-modal-title"
              className="text-xl font-semibold text-[#0A0A0A] dark:text-white"
            >
              Post a Project on Prolab
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal pembuatan proyek"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center p-2 border border-[#E5E5E3] dark:border-white/[0.12] text-neutral-500 dark:text-neutral-400 hover:text-[#0A0A0A] dark:hover:text-white"
          >
            <X aria-hidden="true" className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs text-neutral-600 dark:text-neutral-400">
              Lengkapi formulir tender di bawah atau gunakan contoh spesifikasi:
            </span>
            <button
              type="button"
              onClick={handleFillSample}
              className="min-h-[38px] px-3 py-1.5 border border-[#0A0A0A] dark:border-white text-xs font-mono font-semibold text-[#0A0A0A] dark:text-white hover:bg-[#F7F7F5] dark:hover:bg-white/[0.08]"
            >
              Isi Contoh Spesifikasi
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="new-project-title"
                className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
              >
                Judul Proyek
              </label>
              <input
                id="new-project-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Masukkan judul proyek yang spesifik..."
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#F7F7F5] dark:bg-[#111111] border border-[#E5E5E3] dark:border-white/[0.14] focus:border-[#0A0A0A] dark:focus:border-white text-sm text-[#0A0A0A] dark:text-white placeholder:text-neutral-400 focus:outline-none"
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
                className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
              >
                Nama Perusahaan / Klien
              </label>
              <input
                id="new-project-client"
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Nama Organisasi Anda"
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#F7F7F5] dark:bg-[#111111] border border-[#E5E5E3] dark:border-white/[0.14] focus:border-[#0A0A0A] dark:focus:border-white text-sm text-[#0A0A0A] dark:text-white placeholder:text-neutral-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="new-project-category"
                className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
              >
                Kategori Proyek
              </label>
              <select
                id="new-project-category"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as Exclude<ProjectCategory, 'All'>)
                }
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#F7F7F5] dark:bg-[#111111] border border-[#E5E5E3] dark:border-white/[0.14] focus:border-[#0A0A0A] dark:focus:border-white text-sm text-[#0A0A0A] dark:text-white focus:outline-none"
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
                className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
              >
                Tipe &amp; Urgensi Tender
              </label>
              <select
                id="new-project-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#F7F7F5] dark:bg-[#111111] border border-[#E5E5E3] dark:border-white/[0.14] focus:border-[#0A0A0A] dark:focus:border-white text-sm text-[#0A0A0A] dark:text-white focus:outline-none"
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
                className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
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
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#F7F7F5] dark:bg-[#111111] border border-[#E5E5E3] dark:border-white/[0.14] focus:border-[#0A0A0A] dark:focus:border-white font-mono text-sm text-[#0A0A0A] dark:text-white placeholder:text-neutral-400 focus:outline-none"
              />
              {budgetMin && (
                <div className="text-[11px] font-mono text-neutral-500 mt-1">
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
                className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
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
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#F7F7F5] dark:bg-[#111111] border border-[#E5E5E3] dark:border-white/[0.14] focus:border-[#0A0A0A] dark:focus:border-white font-mono text-sm text-[#0A0A0A] dark:text-white placeholder:text-neutral-400 focus:outline-none"
              />
              {budgetMax && (
                <div className="text-[11px] font-mono text-neutral-500 mt-1">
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
                className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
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
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#F7F7F5] dark:bg-[#111111] border border-[#E5E5E3] dark:border-white/[0.14] focus:border-[#0A0A0A] dark:focus:border-white font-mono text-sm text-[#0A0A0A] dark:text-white placeholder:text-neutral-400 focus:outline-none"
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
            <span className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-2">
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
                    className={`min-h-[38px] px-3 py-1.5 font-mono text-xs transition-colors border ${
                      selected
                        ? 'bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] border-[#0A0A0A] dark:border-white font-semibold'
                        : 'bg-[#F7F7F5] dark:bg-[#111111] text-neutral-700 dark:text-neutral-300 border-[#E5E5E3] dark:border-white/[0.12]'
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
              className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
            >
              Deskripsi Ruang Lingkup &amp; Deliverable Proyek
            </label>
            <textarea
              id="new-project-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan masalah utama, fitur wajib, dan ekspektasi serah terima source code..."
              className="w-full px-3.5 py-2.5 bg-[#F7F7F5] dark:bg-[#111111] border border-[#E5E5E3] dark:border-white/[0.14] focus:border-[#0A0A0A] dark:focus:border-white text-sm text-[#0A0A0A] dark:text-white placeholder:text-neutral-400 focus:outline-none"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400 flex items-center gap-1">
                <AlertCircle aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />
                <span>{errors.description}</span>
              </p>
            )}
          </div>

          <div className="bg-[#F7F7F5] dark:bg-[#111111] border border-[#E5E5E3] dark:border-white/[0.12] p-3 flex items-center gap-2.5 text-xs text-neutral-700 dark:text-neutral-300">
            <ShieldCheck aria-hidden="true" className="w-4 h-4 text-[#0A0A0A] dark:text-white shrink-0" />
            <span>
              Deposit Rekening Bersama dilakukan setelah Anda menyepakati pemenang tender dan jadwal milestone.
            </span>
          </div>

          <div className="pt-3 border-t border-[#E5E5E3] dark:border-white/[0.12] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 border border-[#E5E5E3] dark:border-white/[0.14] text-xs font-mono font-medium text-neutral-700 dark:text-neutral-300"
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2.5 bg-[#0A0A0A] dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-xs font-mono font-semibold text-white dark:text-[#0A0A0A] inline-flex items-center gap-1.5"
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
