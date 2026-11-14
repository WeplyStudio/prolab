import React, { useState, useEffect } from 'react';
import {
  X,
  ShieldCheck,
  Clock,
  Users,
  CheckCircle2,
  AlertCircle,
  Lock,
  Send,
  MapPin,
} from 'lucide-react';
import { BidFormInput, Project } from '../types/prolab';
import {
  calculateEscrowBreakdown,
  formatBudgetRange,
  formatRupiah,
  validateBidForm,
} from '../utils/marketplaceLogic';

interface BidDrawerProps {
  project: Project | null;
  onClose: () => void;
  onSubmitBid: (projectId: string, bidInput: BidFormInput) => void;
  hasUserBid: boolean;
}

export const BidDrawer: React.FC<BidDrawerProps> = ({
  project,
  onClose,
  onSubmitBid,
  hasUserBid,
}) => {
  const [amount, setAmount] = useState<string>('');
  const [durationDays, setDurationDays] = useState<string>('');
  const [coverLetter, setCoverLetter] = useState<string>('');
  const [milestoneCommit, setMilestoneCommit] = useState<boolean>(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [justSubmitted, setJustSubmitted] = useState<boolean>(false);

  useEffect(() => {
    if (project) {
      // Keep form fields empty on open with honest placeholders (R-23, R-38)
      setAmount('');
      setDurationDays('');
      setCoverLetter('');
      setMilestoneCommit(true);
      setErrors({});
      setJustSubmitted(false);
    }
  }, [project]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && project) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const numericAmount = Number(amount) || 0;
  const escrowBreakdown = calculateEscrowBreakdown(numericAmount);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formInput: BidFormInput = {
      amount: Number(amount),
      durationDays: Number(durationDays),
      coverLetter,
      milestoneCommit,
    };

    const validation = validateBidForm(formInput, project);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    onSubmitBid(project.id, formInput);
    setJustSubmitted(true);
  };

  const handleFillTemplate = () => {
    const midBudget = Math.round((project.budgetMin + project.budgetMax) / 2);
    setAmount(String(midBudget));
    setDurationDays(String(project.deadlineDays));
    setCoverLetter(
      `Halo tim ${project.clientName}, saya siap menangani proyek ${project.title} menggunakan stack ${project.techStack.join(
        ', '
      )}. Saya pernah menyelesaikan arsitektur serupa dengan garansi UAT bersih dan dokumentasi lengkap.`
    );
    setErrors({});
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="bid-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-black/80"
    >
      {/* Native Button Backdrop (No clickable div per R-39) */}
      <button
        type="button"
        aria-label="Tutup area latar belakang panel proyek"
        onClick={onClose}
        className="flex-1 bg-transparent border-0"
      />

      {/* Slide-over Panel */}
      <div className="w-full max-w-2xl bg-white dark:bg-[#12141D] border-l border-slate-200 dark:border-white/[0.1] h-full overflow-y-auto flex flex-col justify-between shadow-2xl">
        <div className="p-6 sm:p-7 space-y-6">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/[0.08]">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                <span className="font-mono text-[#3B82F6] font-semibold">
                  {project.code}
                </span>
                <span aria-hidden="true">·</span>
                <span>{project.category}</span>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                  {project.status}
                </span>
              </div>
              <h2
                id="bid-drawer-title"
                className="text-xl font-bold text-slate-900 dark:text-white leading-snug"
              >
                {project.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panel proyek"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center p-2 rounded-lg bg-slate-100 dark:bg-white/[0.05] hover:bg-slate-200 dark:hover:bg-white/[0.1] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors shrink-0"
            >
              <X aria-hidden="true" className="w-4 h-4" />
            </button>
          </div>

          {/* Key Budget & Client Summary Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 dark:bg-[#090A0F] border border-slate-200 dark:border-white/[0.08] rounded-xl p-4">
            <div className="sm:col-span-2">
              <div className="text-xs text-slate-500 dark:text-slate-400 mb-0.5">
                Range Budget Klien
              </div>
              <div className="font-mono text-base sm:text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                {formatBudgetRange(project.budgetMin, project.budgetMax)}
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 mt-1">
                <span>{project.clientName}</span>
                {project.verifiedClient && (
                  <span className="inline-flex items-center gap-1 text-[#3B82F6] font-medium">
                    <ShieldCheck aria-hidden="true" className="w-3.5 h-3.5" />
                    <span>Terverifikasi</span>
                  </span>
                )}
              </div>
            </div>

            <div className="flex sm:flex-col justify-between sm:justify-center sm:text-right border-t sm:border-t-0 sm:border-l border-slate-200 dark:border-white/[0.08] pt-3 sm:pt-0 sm:pl-3">
              <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center sm:justify-end gap-1">
                <MapPin aria-hidden="true" className="w-3 h-3" />
                <span>{project.clientLocation}</span>
              </div>
              <div className="font-mono text-xs text-slate-700 dark:text-slate-300 mt-1">
                <Users aria-hidden="true" className="w-3.5 h-3.5 inline mr-1 text-slate-500" />
                {project.bidsCount} Proposal ·{' '}
                <Clock aria-hidden="true" className="w-3.5 h-3.5 inline mr-1 text-slate-500" />
                {project.deadlineDays} Hari
              </div>
            </div>
          </div>

          {/* Full Description & Technical Scope */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Deskripsi &amp; Spesifikasi Teknis
            </h3>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {project.description}
            </p>
            <ul className="space-y-2 pt-1">
              {project.scopeDetails.map((detail) => (
                <li
                  key={detail}
                  className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300"
                >
                  <CheckCircle2
                    aria-hidden="true"
                    className="w-3.5 h-3.5 text-[#3B82F6] shrink-0 mt-0.5"
                  />
                  <span>{detail}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-1.5 pt-2">
              {project.techStack.map((tech) => (
                <span
                  key={tech}
                  className="font-mono text-xs text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-[#090A0F] border border-slate-200 dark:border-white/[0.08] px-2.5 py-1 rounded"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Escrow Milestone Plan */}
          {project.milestones.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Skema Pencairan Milestone (Rekening Bersama)
                </h3>
                <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold inline-flex items-center gap-1">
                  <Lock aria-hidden="true" className="w-3 h-3" />
                  <span>100% Dijamin Escrow</span>
                </span>
              </div>

              <div className="space-y-2">
                {project.milestones.map((m) => (
                  <div
                    key={m.title}
                    className="bg-slate-50 dark:bg-[#090A0F] border border-slate-200 dark:border-white/[0.07] rounded-lg p-3 flex items-start justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-white">
                        {m.title}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                        Deliverable: {m.deliverable}
                      </div>
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#3B82F6] shrink-0">
                      {m.percentage}% Dana
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bid / Proposal Submission Form */}
          <div className="pt-4 border-t border-slate-200 dark:border-white/[0.08]">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Ajukan Proposal &amp; Penawaran Bid
              </h3>
              <button
                type="button"
                onClick={handleFillTemplate}
                className="min-h-[40px] px-3 py-1.5 rounded-lg bg-[#3B82F6]/15 hover:bg-[#3B82F6]/25 text-xs font-semibold text-[#3B82F6]"
              >
                Isi Template Teknis Cepat
              </button>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mb-4">
              Dana penawaran Anda akan dikunci di Rekening Bersama Prolab sebelum pekerjaan dimulai.
            </p>

            {(justSubmitted || hasUserBid) && (
              <div
                role="status"
                className="mb-5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 flex items-start gap-3"
              >
                <CheckCircle2
                  aria-hidden="true"
                  className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5"
                />
                <div>
                  <div className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                    Proposal Bid Anda Telah Tercatat
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">
                    Klien ({project.clientName}) telah menerima notifikasi penawaran dan rincian tahapan milestone Anda.
                  </p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="bid-amount-input"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Nominal Penawaran Bid (Rp)
                  </label>
                  <input
                    id="bid-amount-input"
                    type="number"
                    step="250000"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Masukkan angka Rupiah, misal: 20000000"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-[#090A0F] border border-slate-300 dark:border-white/[0.1] focus:border-[#3B82F6] font-mono text-sm text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none"
                  />
                  {/* Quick budget preset buttons */}
                  <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setAmount(String(project.budgetMin))}
                      className="min-h-[36px] text-[11px] font-mono px-2.5 py-1 rounded bg-slate-100 dark:bg-white/[0.05] hover:bg-slate-200 dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-300"
                    >
                      Min: {formatRupiah(project.budgetMin)}
                    </button>
                    <button
                      type="button"
                      onClick={() => setAmount(String(project.budgetMax))}
                      className="min-h-[36px] text-[11px] font-mono px-2.5 py-1 rounded bg-slate-100 dark:bg-white/[0.05] hover:bg-slate-200 dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-300"
                    >
                      Max: {formatRupiah(project.budgetMax)}
                    </button>
                  </div>
                  {errors.amount && (
                    <p className="mt-1.5 text-xs text-rose-500 dark:text-rose-400 flex items-center gap-1">
                      <AlertCircle aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.amount}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="bid-duration-input"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Estimasi Durasi Pengerjaan (Hari Kerja)
                  </label>
                  <input
                    id="bid-duration-input"
                    type="number"
                    min="1"
                    max="365"
                    value={durationDays}
                    onChange={(e) => setDurationDays(e.target.value)}
                    placeholder={`Masukkan jumlah hari (target: ${project.deadlineDays})`}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-[#090A0F] border border-slate-300 dark:border-white/[0.1] focus:border-[#3B82F6] font-mono text-sm text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none"
                  />
                  <div className="text-[11px] text-slate-500 mt-2">
                    Target tenggat klien: {project.deadlineDays} hari
                  </div>
                  {errors.durationDays && (
                    <p className="mt-1.5 text-xs text-rose-500 dark:text-rose-400 flex items-center gap-1">
                      <AlertCircle aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.durationDays}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Real-time Escrow Net Calculation Box */}
              <div className="bg-slate-50 dark:bg-[#090A0F] border border-slate-200 dark:border-white/[0.07] rounded-lg p-3.5 grid grid-cols-3 gap-2 text-xs">
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Nilai Bid Kotor</div>
                  <div className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums mt-0.5">
                    {formatRupiah(escrowBreakdown.grossAmount)}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Proteksi Escrow (5%)</div>
                  <div className="font-mono text-slate-600 dark:text-slate-400 tabular-nums mt-0.5">
                    - {formatRupiah(escrowBreakdown.platformFee)}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Bersih Diterima</div>
                  <div className="font-mono font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums mt-0.5">
                    {formatRupiah(escrowBreakdown.netPayout)}
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="bid-cover-letter"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Pendekatan Teknis &amp; Portofolio Relevan
                </label>
                <textarea
                  id="bid-cover-letter"
                  rows={4}
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Tuliskan arsitektur solusi, pengalaman integrasi serupa, dan kesiapan jadwal..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-[#090A0F] border border-slate-300 dark:border-white/[0.1] focus:border-[#3B82F6] text-sm text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none"
                />
                {errors.coverLetter && (
                  <p className="mt-1.5 text-xs text-rose-500 dark:text-rose-400 flex items-center gap-1">
                    <AlertCircle aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.coverLetter}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="bid-milestone-commit"
                  className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300"
                >
                  <input
                    id="bid-milestone-commit"
                    type="checkbox"
                    checked={milestoneCommit}
                    onChange={(e) => setMilestoneCommit(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded border-slate-300 dark:border-white/20 bg-slate-50 dark:bg-[#090A0F] text-[#3B82F6] focus:ring-[#3B82F6]"
                  />
                  <span>
                    Saya menyetujui pencairan dana bertahap sesuai deliverable Milestone di Rekening Bersama Prolab.
                  </span>
                </label>
                {errors.milestoneCommit && (
                  <p className="mt-1 text-xs text-rose-500 dark:text-rose-400">
                    {errors.milestoneCommit}
                  </p>
                )}
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[44px] px-4 py-2.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/[0.1] text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 py-2.5 rounded-lg bg-gradient-to-r from-[#3B82F6] to-cyan-500 hover:from-[#2563EB] hover:to-cyan-600 text-xs sm:text-sm font-semibold text-white inline-flex items-center gap-2"
                >
                  <Send aria-hidden="true" className="w-3.5 h-3.5" />
                  <span>Kirim Proposal Bid</span>
                </button>
              </div>
            </form>
          </div>

          {/* Recent Bids List */}
          {project.recentBids.length > 0 && (
            <div className="pt-5 border-t border-slate-200 dark:border-white/[0.08] space-y-3">
              <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Proposal Talenta Terbaru ({project.recentBids.length}) [Contoh]
              </h3>
              <div className="space-y-2.5">
                {project.recentBids.map((bid) => (
                  <div
                    key={bid.id}
                    className="bg-slate-50 dark:bg-[#090A0F] border border-slate-200 dark:border-white/[0.07] rounded-lg p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="text-xs font-semibold text-slate-900 dark:text-white">
                        {bid.freelancerName}{' '}
                        <span className="text-slate-500 dark:text-slate-400 font-normal">
                          · {bid.freelancerRole}
                        </span>
                      </div>
                      <div className="font-mono text-xs font-semibold text-[#3B82F6] tabular-nums">
                        {formatRupiah(bid.amount)} ({bid.durationDays} hr)
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {bid.proposalSnippet}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
