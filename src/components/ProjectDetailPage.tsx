import React, { useState, useEffect } from 'react';
import { ArrowLeft, ArrowUpRight, Check } from 'lucide-react';
import { motion } from 'motion/react';
import {
  AccountRole,
  BidFormInput,
  PaymentAgreementMethod,
  Project,
} from '../types/prolab';
import {
  calculateEscrowBreakdown,
  formatBudgetRange,
  formatRupiah,
  MAX_BID_HOURLY_RATE_MAX_IDR,
  MAX_BID_HOURLY_RATE_MIN_EXCLUSIVE_IDR,
  MIN_HOURLY_RATE_IDR,
  validateBidForm,
} from '../utils/marketplaceLogic';

interface ProjectDetailPageProps {
  project: Project;
  allProjects: Project[];
  currentUserUid?: string | null;
  currentUserAccountRole?: AccountRole | null;
  onBack: () => void;
  onSelectProject: (project: Project) => void;
  onOpenBidderProfile?: (id: string, name: string) => void;
  onSubmitBid: (projectId: string, bid: BidFormInput) => Promise<void> | void;
  hasUserBid: boolean;
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const ProjectDetailPage: React.FC<ProjectDetailPageProps> = ({
  project,
  allProjects,
  currentUserUid,
  currentUserAccountRole,
  onBack,
  onSelectProject,
  onOpenBidderProfile,
  onSubmitBid,
  hasUserBid,
}) => {
  const isOwnProject = Boolean(
    project.ownerId && currentUserUid && project.ownerId === currentUserUid
  );
  const isCreatorAccount = currentUserAccountRole === 'creator';
  const bidRestrictedReason = isOwnProject
    ? 'Anda adalah pemilik proyek ini sehingga tidak dapat mengajukan bid pada proyek sendiri.'
    : isCreatorAccount
    ? 'Akun dengan role Pembuat Proyek tidak dapat mengajukan bid. Pengajuan bid hanya tersedia untuk akun Freelancer.'
    : null;
  const effectiveMaxHourly = Math.min(
    MAX_BID_HOURLY_RATE_MAX_IDR,
    project.maxBidHourlyRate && project.maxBidHourlyRate > MAX_BID_HOURLY_RATE_MIN_EXCLUSIVE_IDR
      ? project.maxBidHourlyRate
      : MAX_BID_HOURLY_RATE_MAX_IDR
  );

  const [roleName, setRoleName] = useState<string>('Fullstack Developer');
  const [hourlyRateInput, setHourlyRateInput] = useState<string>('50000');
  const [hoursInput, setHoursInput] = useState<string>('40');
  const [durationInput, setDurationInput] = useState<string>('');
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentAgreementMethod>('auto_escrow');
  const [mutualAgreementAccepted, setMutualAgreementAccepted] = useState<boolean>(true);
  const [coverLetter, setCoverLetter] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedSuccess, setSubmittedSuccess] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);

  useEffect(() => {
    const defaultRole =
      project.roles && project.roles.length > 0
        ? project.roles[0].roleType === 'Lainnya' && project.roles[0].customRoleTitle
          ? project.roles[0].customRoleTitle
          : project.roles[0].roleType
        : 'Fullstack Developer';
    const rawHourly =
      project.roles && project.roles.length > 0
        ? Math.max(MIN_HOURLY_RATE_IDR, project.roles[0].hourlyRate)
        : 50_000;
    const clampedHourly = Math.min(effectiveMaxHourly, rawHourly);
    const defaultHours =
      project.roles && project.roles.length > 0
        ? project.roles[0].estimatedHours
        : Math.max(20, Math.round((project.budgetMin + project.budgetMax) / 2 / clampedHourly));

    setRoleName(defaultRole);
    setHourlyRateInput(String(clampedHourly));
    setHoursInput(String(defaultHours));
    setDurationInput(String(project.deadlineDays));
    setPaymentMethod(project.paymentMethod || 'auto_escrow');
    setMutualAgreementAccepted(true);
    setCoverLetter('');
    setErrorMessage(null);
    setSubmittedSuccess(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [project, effectiveMaxHourly]);

  const numericHourlyRate = Number(hourlyRateInput.replace(/[^0-9]/g, '')) || 0;
  const numericHours = Number(hoursInput.replace(/[^0-9]/g, '')) || 0;
  const numericAmount = numericHourlyRate * numericHours;
  const numericDuration = Number(durationInput.replace(/[^0-9]/g, '')) || 0;
  const projectEscrowFeePercent = project.feeRatePercent ?? 5;
  const effectiveFeePercent =
    paymentMethod === 'manual_external' ? 0 : projectEscrowFeePercent;
  const escrowBreakdown = calculateEscrowBreakdown(numericAmount, effectiveFeePercent);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const bidPayload: BidFormInput = {
      amount: numericAmount,
      hourlyRate: numericHourlyRate,
      estimatedHours: numericHours,
      roleName,
      durationDays: numericDuration,
      coverLetter,
      milestoneCommit: mutualAgreementAccepted,
      paymentMethod,
      mutualAgreementAccepted,
    };
    const validation = validateBidForm(bidPayload, {
      budgetMin: project.budgetMin,
      budgetMax: project.budgetMax,
      maxBidHourlyRate: effectiveMaxHourly,
    });
    if (!validation.valid) {
      const firstError =
        Object.values(validation.errors)[0] ||
        'Mohon periksa kembali input Anda.';
      setErrorMessage(firstError);
      return;
    }

    setErrorMessage(null);
    setSubmitting(true);
    try {
      await onSubmitBid(project.id, bidPayload);
      setSubmittedSuccess(true);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Gagal mengirim proposal bid.'
      );
    } finally {
      setSubmitting(false);
    }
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
            <span>Kembali</span>
          </button>

          <div className="font-mono text-xs text-neutral-400 dark:text-neutral-500">
            {project.code}
          </div>
        </motion.div>

        {/* Main 12-Column Geometric Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#E5E5E3] dark:divide-white/[0.12] items-start">
          {/* Left 7 Columns */}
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
                {project.clientName} · {project.clientLocation} · Biaya Platform{' '}
                {effectiveFeePercent}% ·{' '}
                {project.paymentMethod === 'manual_external'
                  ? 'Pembayaran Manual / Luar Prolab Tersedia'
                  : 'Otomatis Prolab Escrow'}
              </div>
            </div>

            {/* 2. Key Metrics Strip (Includes Max Hourly Bid Cap) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 bg-[#F7F7F5]/40 dark:bg-[#111111]/40">
              <div className="p-5 sm:p-6 border-b sm:border-b-0 border-r border-[#E5E5E3] dark:border-white/[0.12]">
                <div className="font-mono text-[11px] text-neutral-400 dark:text-neutral-500 mb-1">
                  Budget Estimasi
                </div>
                <div className="font-mono text-xs sm:text-sm font-medium text-[#0A0A0A] dark:text-white tabular-nums">
                  {formatBudgetRange(project.budgetMin, project.budgetMax)}
                </div>
              </div>

              <div className="p-5 sm:p-6 border-b sm:border-b-0 sm:border-r border-[#E5E5E3] dark:border-white/[0.12]">
                <div className="font-mono text-[11px] text-neutral-400 dark:text-neutral-500 mb-1">
                  Batas Maks. Bid/Jam
                </div>
                <div className="font-mono text-xs sm:text-sm font-semibold text-[#0A0A0A] dark:text-white tabular-nums">
                  {formatRupiah(effectiveMaxHourly)}/j
                </div>
              </div>

              <div className="p-5 sm:p-6 border-r border-[#E5E5E3] dark:border-white/[0.12]">
                <div className="font-mono text-[11px] text-neutral-400 dark:text-neutral-500 mb-1">
                  Durasi
                </div>
                <div className="font-mono text-xs sm:text-sm font-medium text-[#0A0A0A] dark:text-white tabular-nums">
                  {project.deadlineDays} Hari
                </div>
              </div>

              <div className="p-5 sm:p-6">
                <div className="font-mono text-[11px] text-neutral-400 dark:text-neutral-500 mb-1">
                  Proposal
                </div>
                <div className="font-mono text-xs sm:text-sm font-medium text-[#0A0A0A] dark:text-white tabular-nums">
                  {project.bidsCount} Bids
                </div>
              </div>
            </div>

            {/* Role Requirements */}
            {project.roles && project.roles.length > 0 && (
              <div className="p-8 sm:p-12 space-y-4">
                <h2 className="font-mono text-xs text-neutral-400 dark:text-neutral-500">
                  ROLE YANG DIBUTUHKAN &amp; TARIF PER JAM
                </h2>
                <div className="border border-[#E5E5E3] dark:border-white/[0.12] divide-y divide-[#E5E5E3] dark:divide-white/[0.12]">
                  {project.roles.map((r) => (
                    <div
                      key={r.id}
                      className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-2"
                    >
                      <div>
                        <div className="text-sm font-medium text-[#0A0A0A] dark:text-white">
                          {r.roleType === 'Lainnya' && r.customRoleTitle
                            ? r.customRoleTitle
                            : r.roleType}
                        </div>
                        <div className="font-mono text-xs text-neutral-500">
                          {r.headcount} orang · Estimasi {r.estimatedHours} jam kerja
                        </div>
                      </div>
                      <div className="font-mono text-xs font-semibold text-[#0A0A0A] dark:text-white tabular-nums">
                        {formatRupiah(r.hourlyRate)} / jam
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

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
                      {String(idx + 1).padStart(2, '0')}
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
                02 / Tahapan Milestone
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
                          {ms.percentage}%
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

            {/* 5. Recent Bids Ledger (With Clickable /profile/:id:slug links) */}
            <div className="p-8 sm:p-12">
              <h2 className="font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-5">
                03 / Riwayat Proposal ({project.recentBids.length})
              </h2>
              {project.recentBids.length === 0 ? (
                <p className="text-xs text-neutral-500 dark:text-neutral-400 py-6 border-y border-[#E5E5E3] dark:border-white/[0.12]">
                  Belum ada proposal terbuka. Jadilah talenta pertama yang mengajukan penawaran.
                </p>
              ) : (
                <div className="border border-[#E5E5E3] dark:border-white/[0.12] divide-y divide-[#E5E5E3] dark:divide-white/[0.12]">
                  {project.recentBids.map((bid) => (
                    <div key={bid.id} className="p-5 sm:p-6">
                      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                        <div>
                          {bid.bidderId && onOpenBidderProfile ? (
                            <button
                              type="button"
                              onClick={() =>
                                onOpenBidderProfile(bid.bidderId!, bid.freelancerName)
                              }
                              className="text-sm font-medium text-[#0A0A0A] dark:text-white hover:underline underline-offset-4"
                            >
                              {bid.freelancerName}
                            </button>
                          ) : (
                            <span className="text-sm font-medium text-[#0A0A0A] dark:text-white">
                              {bid.freelancerName}
                            </span>
                          )}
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
                Batas Tarif Bid: Min. Rp 20.000 s/d Maks. {formatRupiah(effectiveMaxHourly)} / Jam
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
                  Proposal Anda telah tercatat dengan pilihan metode pembayaran yang diajukan.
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

            {bidRestrictedReason ? (
              <div
                role="status"
                className="p-5 border border-[#E5E5E3] dark:border-white/[0.16] bg-white dark:bg-[#0A0A0A] space-y-2"
              >
                <div className="font-mono text-xs font-medium text-[#0A0A0A] dark:text-white">
                  {isOwnProject ? 'PROYEK MILIK ANDA' : 'KHUSUS AKUN FREELANCER'}
                </div>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
                  {bidRestrictedReason}
                </p>
              </div>
            ) : (
            <form onSubmit={handleFormSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="page-bid-role"
                  className="block font-mono text-xs text-neutral-500 dark:text-neutral-400 mb-2"
                >
                  Role yang Dilamar
                </label>
                {project.roles && project.roles.length > 0 ? (
                  <select
                    id="page-bid-role"
                    value={roleName}
                    onChange={(e) => setRoleName(e.target.value)}
                    className="w-full min-h-[44px] px-4 bg-white dark:bg-[#0A0A0A] border border-[#E5E5E3] dark:border-white/[0.16] font-mono text-xs text-[#0A0A0A] dark:text-white focus:outline-none"
                  >
                    {project.roles.map((r) => {
                      const label =
                        r.roleType === 'Lainnya' && r.customRoleTitle
                          ? r.customRoleTitle
                          : r.roleType;
                      return (
                        <option key={r.id} value={label}>
                          {label} ({formatRupiah(r.hourlyRate)}/jam)
                        </option>
                      );
                    })}
                  </select>
                ) : (
                  <input
                    id="page-bid-role"
                    type="text"
                    value={roleName}
                    onChange={(e) => setRoleName(e.target.value)}
                    className="w-full min-h-[44px] px-4 bg-white dark:bg-[#0A0A0A] border border-[#E5E5E3] dark:border-white/[0.16] text-xs text-[#0A0A0A] dark:text-white focus:outline-none"
                  />
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                <div>
                  <label
                    htmlFor="page-bid-hourly"
                    className="block font-mono text-xs text-neutral-500 dark:text-neutral-400 mb-2"
                  >
                    Tarif / Jam (Rp)
                  </label>
                  <input
                    id="page-bid-hourly"
                    type="number"
                    min={MIN_HOURLY_RATE_IDR}
                    max={effectiveMaxHourly}
                    step={5000}
                    value={hourlyRateInput}
                    onChange={(e) => setHourlyRateInput(e.target.value)}
                    className="w-full min-h-[44px] px-4 py-2 bg-white dark:bg-[#0A0A0A] border border-[#E5E5E3] dark:border-white/[0.16] focus:border-[#0A0A0A] dark:focus:border-white font-mono text-sm text-[#0A0A0A] dark:text-white focus:outline-none"
                    required
                  />
                  <div className="font-mono text-[10px] text-neutral-400 mt-1">
                    Maks. {formatRupiah(effectiveMaxHourly)}/jam
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="page-bid-hours"
                    className="block font-mono text-xs text-neutral-500 dark:text-neutral-400 mb-2"
                  >
                    Estimasi Jam Kerja
                  </label>
                  <input
                    id="page-bid-hours"
                    type="number"
                    min={1}
                    max={2000}
                    value={hoursInput}
                    onChange={(e) => setHoursInput(e.target.value)}
                    className="w-full min-h-[44px] px-4 py-2 bg-white dark:bg-[#0A0A0A] border border-[#E5E5E3] dark:border-white/[0.16] focus:border-[#0A0A0A] dark:focus:border-white font-mono text-sm text-[#0A0A0A] dark:text-white focus:outline-none"
                    required
                  />
                </div>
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
                  className="w-full min-h-[44px] px-4 py-2 bg-white dark:bg-[#0A0A0A] border border-[#E5E5E3] dark:border-white/[0.16] focus:border-[#0A0A0A] dark:focus:border-white font-mono text-sm text-[#0A0A0A] dark:text-white focus:outline-none"
                  placeholder="30"
                  required
                />
              </div>

              {/* Payment Method Choice */}
              <div>
                <div className="block font-mono text-xs text-neutral-500 dark:text-neutral-400 mb-2">
                  Pilihan Penerimaan Pembayaran
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('auto_escrow')}
                    className={`p-3 text-left border font-mono text-[11px] transition-colors ${
                      paymentMethod === 'auto_escrow'
                        ? 'border-[#0A0A0A] dark:border-white bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A]'
                        : 'border-[#E5E5E3] dark:border-white/[0.16] bg-white dark:bg-[#0A0A0A] text-neutral-600 dark:text-neutral-300'
                    }`}
                  >
                    Otomatis (Prolab Escrow)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('manual_external')}
                    className={`p-3 text-left border font-mono text-[11px] transition-colors ${
                      paymentMethod === 'manual_external'
                        ? 'border-[#0A0A0A] dark:border-white bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A]'
                        : 'border-[#E5E5E3] dark:border-white/[0.16] bg-white dark:bg-[#0A0A0A] text-neutral-600 dark:text-neutral-300'
                    }`}
                  >
                    Manual / Luar Prolab
                  </button>
                </div>
              </div>

              {/* Clean Hairline Fee Breakdown */}
              <div className="py-4 border-y border-[#E5E5E3] dark:border-white/[0.12] space-y-2 text-xs">
                <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400">
                  <span>
                    Total Penawaran ({formatRupiah(numericHourlyRate)}/jam x {numericHours}j)
                  </span>
                  <span className="font-mono tabular-nums">
                    {formatRupiah(escrowBreakdown.grossAmount)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400">
                  <span>
                    {paymentMethod === 'manual_external'
                      ? 'Potongan Platform (0% · Manual)'
                      : `Potongan Escrow (${effectiveFeePercent}%)`}
                  </span>
                  <span className="font-mono tabular-nums">
                    - {formatRupiah(escrowBreakdown.platformFee)}
                  </span>
                </div>
                <div className="pt-2 border-t border-[#E5E5E3] dark:border-white/[0.1] flex items-center justify-between font-medium text-[#0A0A0A] dark:text-white">
                  <span>Estimasi Diterima Bersih</span>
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

              <label className="flex items-start gap-2.5 text-xs text-neutral-600 dark:text-neutral-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={mutualAgreementAccepted}
                  onChange={(e) => setMutualAgreementAccepted(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#0A0A0A] dark:accent-white"
                />
                <span>
                  Saya menyetujui metode pembayaran{' '}
                  {paymentMethod === 'auto_escrow'
                    ? 'Otomatis via Prolab Escrow'
                    : 'Manual / Pihak Luar Prolab berdasarkan persetujuan bersama pemilik proyek'}
                  .
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="min-h-[48px] w-full px-6 py-3 bg-[#0A0A0A] dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 disabled:opacity-50 text-white dark:text-[#0A0A0A] font-mono text-xs font-medium transition-colors flex items-center justify-between"
              >
                <span>
                  {submitting
                    ? 'Mengirim Proposal Bid...'
                    : hasUserBid
                    ? 'Perbarui Proposal Bid'
                    : 'Kirim Proposal Bid'}
                </span>
                <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
              </button>
            </form>
            )}
          </motion.div>
        </div>

        {/* Other Open Tenders Strip */}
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
