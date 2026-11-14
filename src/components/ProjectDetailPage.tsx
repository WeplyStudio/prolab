import React, { useState, useEffect } from 'react';
import { ArrowLeft, ArrowUpRight, Check } from 'lucide-react';
import { motion } from 'motion/react';
import { BidFormInput, Project } from '../types/prolab';
import {
  calculateEscrowBreakdown,
  formatBudgetRange,
  formatCompactRupiah,
  formatRupiah,
  validateBidForm,
} from '../utils/marketplaceLogic';

interface ProjectDetailPageProps {
  project: Project;
  allProjects: Project[];
  onBack: () => void;
  onSelectProject: (project: Project) => void;
  onSubmitBid: (projectId: string, bid: BidFormInput) => void;
  hasUserBid: boolean;
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const ProjectDetailPage: React.FC<ProjectDetailPageProps> = ({
  project,
  allProjects,
  onBack,
  onSelectProject,
  onSubmitBid,
  hasUserBid,
}) => {
  const [amountInput, setAmountInput] = useState<string>('');
  const [durationInput, setDurationInput] = useState<string>('');
  const [coverLetter, setCoverLetter] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedSuccess, setSubmittedSuccess] = useState<boolean>(false);

  useEffect(() => {
    const suggestedMid = Math.round((project.budgetMin + project.budgetMax) / 2);
    setAmountInput(String(suggestedMid));
    setDurationInput(String(project.deadlineDays));
    setCoverLetter('');
    setErrorMessage(null);
    setSubmittedSuccess(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [project]);

  const numericAmount = Number(amountInput.replace(/[^0-9]/g, '')) || 0;
  const numericDuration = Number(durationInput.replace(/[^0-9]/g, '')) || 0;
  const escrowBreakdown = calculateEscrowBreakdown(numericAmount);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const bidPayload: BidFormInput = {
      amount: numericAmount,
      durationDays: numericDuration,
      coverLetter,
      milestoneCommit: true,
    };
    const validation = validateBidForm(bidPayload, project);
    if (!validation.valid) {
      const firstError =
        Object.values(validation.errors)[0] ||
        'Mohon periksa kembali input Anda.';
      setErrorMessage(firstError);
      return;
    }

    setErrorMessage(null);
    onSubmitBid(project.id, bidPayload);
    setSubmittedSuccess(true);
  };

  const otherProjects = allProjects
    .filter((p) => p.id !== project.id)
    .slice(0, 3);

  return (
    <div className="w-full border-b border-[#E5E5E3] dark:border-white/[0.12] px-4 sm:px-8 lg:px-14">
      <div className="max-w-[1160px] mx-auto border-x border-[#E5E5E3] dark:border-white/[0.12] bg-white dark:bg-[#0A0A0A]">
        {/* Top Breadcrumb & Route Indicator Bar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE_OUT }}
          className="px-8 sm:px-12 py-4 flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E3] dark:border-white/[0.12] bg-[#F7F7F5]/60 dark:bg-[#111111]/60"
        >
          <button
            type="button"
            onClick={onBack}
            className="min-h-[40px] inline-flex items-center gap-2 font-mono text-xs text-[#0A0A0A] dark:text-white hover:opacity-70 transition-opacity"
          >
            <ArrowLeft aria-hidden="true" className="w-4 h-4" />
            <span>Kembali ke Daftar Proyek</span>
          </button>

          <div className="font-mono text-xs text-neutral-400 dark:text-neutral-500">
            /project/{project.code.toLowerCase()}
          </div>
        </motion.div>

        {/* Main 12-Column Geometric Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#E5E5E3] dark:divide-white/[0.12] items-start">
          {/* Left 7 Columns: Full Tender Specification, Milestones & Bid Ledger */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE_OUT }}
            className="lg:col-span-7 divide-y divide-[#E5E5E3] dark:divide-white/[0.12]"
          >
            {/* 1. Tender Header */}
            <div className="p-8 sm:p-12">
              <div className="flex items-center justify-between gap-3 font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-4">
                <span>
                  {project.code} · {project.category}
                </span>
                <span className="text-[#0A0A0A] dark:text-white font-medium">
                  {project.status}
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-medium tracking-[-0.035em] text-[#0A0A0A] dark:text-white leading-[1.12] mb-4">
                {project.title}
              </h1>

              <div className="font-mono text-xs text-neutral-500 dark:text-neutral-400">
                {project.clientName} · {project.clientLocation} · Escrow{' '}
                {formatCompactRupiah(project.clientTotalSpent)}
              </div>
            </div>

            {/* 2. Key Metrics Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E5E5E3] dark:divide-white/[0.12] bg-[#F7F7F5]/40 dark:bg-[#111111]/40">
              <div className="p-6 sm:p-8">
                <div className="font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-1.5">
                  Budget
                </div>
                <div className="font-mono text-sm sm:text-base font-medium text-[#0A0A0A] dark:text-white tabular-nums">
                  {formatBudgetRange(project.budgetMin, project.budgetMax)}
                </div>
              </div>

              <div className="p-6 sm:p-8">
                <div className="font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-1.5">
                  Durasi
                </div>
                <div className="font-mono text-sm sm:text-base font-medium text-[#0A0A0A] dark:text-white tabular-nums">
                  {project.deadlineDays} Hari
                </div>
              </div>

              <div className="p-6 sm:p-8">
                <div className="font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-1.5">
                  Proposal
                </div>
                <div className="font-mono text-sm sm:text-base font-medium text-[#0A0A0A] dark:text-white tabular-nums">
                  {project.bidsCount} Bids
                </div>
              </div>
            </div>

            {/* 3. Full Description & Scope Details */}
            <div className="p-8 sm:p-12 space-y-5">
              <h2 className="font-mono text-xs text-neutral-400 dark:text-neutral-500">
                01 / Spesifikasi Teknis
              </h2>
              <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-300 leading-relaxed">
                {project.description}
              </p>

              <ul className="border-t border-[#E5E5E3] dark:border-white/[0.12] divide-y divide-[#E5E5E3] dark:divide-white/[0.12]">
                {project.scopeDetails.map((item, idx) => (
                  <li
                    key={item}
                    className="py-4 flex items-start gap-3 text-xs sm:text-sm text-neutral-600 dark:text-neutral-300"
                  >
                    <span className="font-mono text-xs text-[#0A0A0A] dark:text-white font-medium shrink-0 mt-0.5">
                      0{idx + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2 font-mono text-xs text-neutral-400 dark:text-neutral-500">
                {project.techStack.join(' · ')}
              </div>
            </div>

            {/* 4. Automated Escrow Milestone Breakdown */}
            <div className="p-8 sm:p-12">
              <h2 className="font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-5">
                02 / Tahapan Milestone Escrow
              </h2>
              <div className="border border-[#E5E5E3] dark:border-white/[0.12] divide-y divide-[#E5E5E3] dark:divide-white/[0.12]">
                {project.milestones.map((ms) => {
                  const estMilestoneValue = Math.round(
                    (numericAmount * ms.percentage) / 100
                  );
                  return (
                    <div
                      key={ms.title}
                      className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <div className="text-sm font-medium text-[#0A0A0A] dark:text-white">
                          {ms.title}
                        </div>
                        <div className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                          {ms.deliverable}
                        </div>
                      </div>
                      <div className="sm:text-right shrink-0">
                        <div className="font-mono text-xs font-medium text-[#0A0A0A] dark:text-white">
                          {ms.percentage}% Escrow
                        </div>
                        <div className="font-mono text-xs text-neutral-500 dark:text-neutral-400 tabular-nums mt-0.5">
                          {formatRupiah(estMilestoneValue)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 5. Recent Bids Ledger */}
            <div className="p-8 sm:p-12">
              <h2 className="font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-5">
                03 / Riwayat Proposal ({project.recentBids.length})
              </h2>
              {project.recentBids.length === 0 ? (
                <p className="text-xs text-neutral-500 dark:text-neutral-400 py-6 border-y border-[#E5E5E3] dark:border-white/[0.12]">
                  Belum ada proposal terbuka. Jadilah engineer pertama yang mengajukan penawaran.
                </p>
              ) : (
                <div className="border border-[#E5E5E3] dark:border-white/[0.12] divide-y divide-[#E5E5E3] dark:divide-white/[0.12]">
                  {project.recentBids.map((bid) => (
                    <div key={bid.id} className="p-5 sm:p-6">
                      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                        <div>
                          <span className="text-sm font-medium text-[#0A0A0A] dark:text-white">
                            {bid.freelancerName}
                          </span>
                          <span className="font-mono text-xs text-neutral-400 dark:text-neutral-500 ml-2">
                            {bid.freelancerRole}
                          </span>
                        </div>
                        <div className="font-mono text-xs font-medium text-[#0A0A0A] dark:text-white tabular-nums">
                          {formatRupiah(bid.amount)} · {bid.durationDays} Hari
                        </div>
                      </div>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
                        {bid.proposalSnippet}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>

          {/* Right 5 Columns: Direct On-Page Bid Submission Form */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: EASE_OUT }}
            className="lg:col-span-5 lg:sticky lg:top-20 p-8 sm:p-12 bg-[#F7F7F5]/35 dark:bg-[#111111]/35"
          >
            <div className="pb-5 mb-6 border-b border-[#E5E5E3] dark:border-white/[0.12]">
              <div className="font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-1.5">
                Pengajuan Proposal
              </div>
              <h2 className="text-xl font-medium tracking-[-0.025em] text-[#0A0A0A] dark:text-white">
                Place Bid pada {project.code}
              </h2>
            </div>

            {(submittedSuccess || hasUserBid) && (
              <div
                role="status"
                className="mb-6 p-4 border border-[#0A0A0A] dark:border-white bg-white dark:bg-[#0A0A0A] text-xs text-[#0A0A0A] dark:text-white"
              >
                <div className="font-mono font-medium mb-1 flex items-center gap-1.5">
                  <Check aria-hidden="true" className="w-3.5 h-3.5" />
                  <span>Proposal Terkirim</span>
                </div>
                <p className="text-neutral-500 dark:text-neutral-400 leading-relaxed">
                  Proposal Anda telah tercatat di antrean evaluasi klien.
                </p>
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="mb-6 p-3.5 border border-[#0A0A0A] dark:border-white bg-white dark:bg-[#0A0A0A] text-xs text-[#0A0A0A] dark:text-white font-medium"
              >
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="page-bid-amount"
                  className="block font-mono text-xs text-neutral-500 dark:text-neutral-400 mb-2"
                >
                  Nominal Penawaran (Rp)
                </label>
                <input
                  id="page-bid-amount"
                  type="number"
                  min={100000}
                  step={50000}
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  className="w-full min-h-[46px] px-4 py-2.5 bg-white dark:bg-[#0A0A0A] border border-[#E5E5E3] dark:border-white/[0.16] focus:border-[#0A0A0A] dark:focus:border-white font-mono text-sm text-[#0A0A0A] dark:text-white focus:outline-none"
                  placeholder="24000000"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="page-bid-duration"
                  className="block font-mono text-xs text-neutral-500 dark:text-neutral-400 mb-2"
                >
                  Durasi Pengerjaan (Hari)
                </label>
                <input
                  id="page-bid-duration"
                  type="number"
                  min={1}
                  max={365}
                  value={durationInput}
                  onChange={(e) => setDurationInput(e.target.value)}
                  className="w-full min-h-[46px] px-4 py-2.5 bg-white dark:bg-[#0A0A0A] border border-[#E5E5E3] dark:border-white/[0.16] focus:border-[#0A0A0A] dark:focus:border-white font-mono text-sm text-[#0A0A0A] dark:text-white focus:outline-none"
                  placeholder="30"
                  required
                />
              </div>

              {/* Clean Hairline Escrow Fee Breakdown */}
              <div className="py-4 border-y border-[#E5E5E3] dark:border-white/[0.12] space-y-2 text-xs">
                <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400">
                  <span>Nilai Bid</span>
                  <span className="font-mono tabular-nums">
                    {formatRupiah(escrowBreakdown.grossAmount)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400">
                  <span>Komisi Escrow (5%)</span>
                  <span className="font-mono tabular-nums">
                    - {formatRupiah(escrowBreakdown.platformFee)}
                  </span>
                </div>
                <div className="pt-2 border-t border-[#E5E5E3] dark:border-white/[0.1] flex items-center justify-between font-medium text-[#0A0A0A] dark:text-white">
                  <span>Diterima Bersih</span>
                  <span className="font-mono tabular-nums">
                    {formatRupiah(escrowBreakdown.netPayout)}
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="page-bid-cover"
                  className="block font-mono text-xs text-neutral-500 dark:text-neutral-400 mb-2"
                >
                  Rencana Eksekusi &amp; Portofolio
                </label>
                <textarea
                  id="page-bid-cover"
                  rows={4}
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Jelaskan arsitektur teknis dan pengalaman relevan..."
                  className="w-full p-4 bg-white dark:bg-[#0A0A0A] border border-[#E5E5E3] dark:border-white/[0.16] focus:border-[#0A0A0A] dark:focus:border-white text-xs sm:text-sm text-[#0A0A0A] dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none leading-relaxed"
                  required
                />
              </div>

              <button
                type="submit"
                className="min-h-[48px] w-full px-6 py-3 bg-[#0A0A0A] dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-[#0A0A0A] font-mono text-xs font-medium transition-colors flex items-center justify-between"
              >
                <span>
                  {hasUserBid ? 'Perbarui Proposal Bid' : 'Kirim Proposal Bid'}
                </span>
                <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        </div>

        {/* Other Open Tenders Strip at Bottom of Detail Page */}
        {otherProjects.length > 0 && (
          <div className="border-t border-[#E5E5E3] dark:border-white/[0.12]">
            <div className="px-8 sm:px-12 py-4 bg-[#F7F7F5]/60 dark:bg-[#111111]/60 border-b border-[#E5E5E3] dark:border-white/[0.12] font-mono text-xs text-neutral-400 dark:text-neutral-500">
              Tender Terbuka Lainnya
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E5E5E3] dark:divide-white/[0.12]">
              {otherProjects.map((other) => (
                <div
                  key={other.id}
                  className="p-8 sm:p-10 flex flex-col justify-between gap-6 hover:bg-[#F7F7F5]/50 dark:hover:bg-white/[0.015] transition-colors"
                >
                  <div>
                    <div className="font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-3">
                      {other.category}
                    </div>
                    <h3 className="text-base font-medium text-[#0A0A0A] dark:text-white">
                      <button
                        type="button"
                        onClick={() => onSelectProject(other)}
                        className="text-left hover:underline underline-offset-4"
                      >
                        {other.title}
                      </button>
                    </h3>
                  </div>
                  <div className="pt-4 border-t border-[#E5E5E3] dark:border-white/[0.1] flex items-center justify-between font-mono text-xs">
                    <span className="font-medium text-[#0A0A0A] dark:text-white">
                      {formatBudgetRange(other.budgetMin, other.budgetMax)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectProject(other)}
                      className="min-h-[40px] px-2 -mr-2 text-[#0A0A0A] dark:text-white hover:opacity-70 inline-flex items-center gap-1"
                    >
                      <span>Lihat</span>
                      <ArrowUpRight aria-hidden="true" className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
