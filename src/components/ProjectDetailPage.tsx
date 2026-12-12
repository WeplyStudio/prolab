import React, { useState, useEffect } from 'react';
import { ArrowLeft, ArrowUpRight, Check } from 'lucide-react';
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
        Object.values(validation.errors)[0] || 'Mohon periksa kembali input Anda.';
      setErrorMessage(firstError);
      return;
    }

    setErrorMessage(null);
    setSubmitting(true);
    try {
      await onSubmitBid(project.id, bidPayload);
      setSubmittedSuccess(true);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal mengirim proposal bid.');
    } finally {
      setSubmitting(false);
    }
  };

  const otherProjects = allProjects.filter((p) => p.id !== project.id).slice(0, 3);

  return (
    <div className="max-w-[1040px] mx-auto px-6 py-8 space-y-6">
      {/* Top Breadcrumb Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-full px-4 py-2 bg-[var(--surface)] border border-[var(--line)] text-[13.5px] font-medium text-[var(--ink)] hover:opacity-80 transition-opacity"
        >
          <ArrowLeft aria-hidden="true" className="w-4 h-4" />
          <span>Kembali</span>
        </button>

        <span className="rounded-full px-3.5 py-1 bg-[var(--soft)] font-mono text-[12px] text-[var(--ink)]">
          {project.code}
        </span>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-5 items-start">
        {/* Left Specification Column */}
        <div className="space-y-4">
          {/* Header Card */}
          <div className="bg-[var(--surface)] border border-[var(--line)] rounded-[24px] p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between gap-3 text-[13px] text-[var(--mute)]">
              <span>
                <span className="font-mono">{project.code}</span> · {project.category}
              </span>
              <span className="rounded-full px-3 py-0.5 bg-[var(--soft)] text-[var(--ink)] font-medium text-[12px]">
                {project.status}
              </span>
            </div>

            <h1 className="font-normal text-[clamp(26px,3.6vw,38px)] tracking-[-0.03em] text-[var(--ink)] leading-[1.12]">
              {project.title}
            </h1>

            <div className="text-[13.5px] text-[var(--mute)]">
              {project.clientName} · {project.clientLocation} · Biaya Platform{' '}
              {effectiveFeePercent}% ·{' '}
              {project.paymentMethod === 'manual_external'
                ? 'Pembayaran Manual / Luar Prolab Tersedia'
                : 'Otomatis Prolab Escrow'}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[14px] p-3.5">
                <div className="text-[11.5px] text-[var(--mute)] mb-1">Budget Estimasi</div>
                <div className="text-[13.5px] font-medium text-[var(--ink)] tabular-nums">
                  {formatBudgetRange(project.budgetMin, project.budgetMax)}
                </div>
              </div>
              <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[14px] p-3.5">
                <div className="text-[11.5px] text-[var(--mute)] mb-1">Maks. Bid/Jam</div>
                <div className="text-[13.5px] font-medium text-[var(--ink)] tabular-nums">
                  {formatRupiah(effectiveMaxHourly)}/j
                </div>
              </div>
              <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[14px] p-3.5">
                <div className="text-[11.5px] text-[var(--mute)] mb-1">Durasi</div>
                <div className="text-[13.5px] font-medium text-[var(--ink)] tabular-nums">
                  {project.deadlineDays} Hari
                </div>
              </div>
              <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[14px] p-3.5">
                <div className="text-[11.5px] text-[var(--mute)] mb-1">Proposal</div>
                <div className="text-[13.5px] font-medium text-[var(--ink)] tabular-nums">
                  {project.bidsCount} Bids
                </div>
              </div>
            </div>
          </div>

          {/* Roles Card */}
          {project.roles && project.roles.length > 0 && (
            <div className="bg-[var(--surface)] border border-[var(--line)] rounded-[24px] p-6 sm:p-8 space-y-4">
              <h2 className="text-[15px] font-medium text-[var(--ink)]">
                Role yang Dibutuhkan &amp; Tarif per Jam
              </h2>
              <div className="space-y-2.5">
                {project.roles.map((r) => (
                  <div
                    key={r.id}
                    className="p-4 rounded-[16px] bg-[var(--bg)] border border-[var(--line)] flex flex-wrap items-center justify-between gap-2"
                  >
                    <div>
                      <div className="text-[14.5px] font-medium text-[var(--ink)]">
                        {r.roleType === 'Lainnya' && r.customRoleTitle
                          ? r.customRoleTitle
                          : r.roleType}
                      </div>
                      <div className="text-[12.5px] text-[var(--mute)]">
                        {r.headcount} orang · Estimasi {r.estimatedHours} jam kerja
                      </div>
                    </div>
                    <div className="text-[14px] font-medium text-[var(--ink)] tabular-nums">
                      {formatRupiah(r.hourlyRate)} / jam
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Description & Scope */}
          <div className="bg-[var(--surface)] border border-[var(--line)] rounded-[24px] p-6 sm:p-8 space-y-5">
            <h2 className="text-[15px] font-medium text-[var(--ink)]">Spesifikasi Teknis</h2>
            <p className="text-[14.5px] text-[var(--mute)] leading-relaxed">{project.description}</p>

            <ul className="divide-y divide-[var(--line)] border-t border-[var(--line)]">
              {project.scopeDetails.map((item, idx) => (
                <li
                  key={item}
                  className="py-3.5 flex items-start gap-3 text-[13.5px] text-[var(--mute)]"
                >
                  <span className="font-mono text-[12px] text-[#ff6a3d] font-medium shrink-0 mt-0.5">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {project.techStack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full px-3 py-1 bg-[var(--bg)] border border-[var(--line)] text-[12px] text-[var(--mute)]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Milestones Card */}
          <div className="bg-[var(--surface)] border border-[var(--line)] rounded-[24px] p-6 sm:p-8 space-y-4">
            <h2 className="text-[15px] font-medium text-[var(--ink)]">Tahapan Milestone</h2>
            <div className="space-y-2.5">
              {project.milestones.map((ms) => {
                const estMilestoneValue = Math.round((numericAmount * ms.percentage) / 100);
                return (
                  <div
                    key={ms.title}
                    className="p-4 rounded-[16px] bg-[var(--bg)] border border-[var(--line)] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <div className="text-[14px] font-medium text-[var(--ink)]">{ms.title}</div>
                      <div className="text-[12.5px] text-[var(--mute)] mt-0.5">{ms.deliverable}</div>
                    </div>
                    <div className="sm:text-right shrink-0">
                      <div className="text-[13px] font-medium text-[#ff6a3d]">{ms.percentage}%</div>
                      <div className="text-[13px] text-[var(--ink)] tabular-nums">
                        {formatRupiah(estMilestoneValue)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Bids Card */}
          <div className="bg-[var(--surface)] border border-[var(--line)] rounded-[24px] p-6 sm:p-8 space-y-4">
            <h2 className="text-[15px] font-medium text-[var(--ink)]">
              Riwayat Proposal ({project.recentBids.length})
            </h2>
            {project.recentBids.length === 0 ? (
              <p className="text-[13.5px] text-[var(--mute)] py-4">
                Belum ada proposal terbuka. Jadilah talenta pertama yang mengajukan penawaran.
              </p>
            ) : (
              <div className="space-y-2.5">
                {project.recentBids.map((bid) => (
                  <div
                    key={bid.id}
                    className="p-4 rounded-[16px] bg-[var(--bg)] border border-[var(--line)] space-y-1.5"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        {bid.bidderId && onOpenBidderProfile ? (
                          <button
                            type="button"
                            onClick={() =>
                              onOpenBidderProfile(bid.bidderId!, bid.freelancerName)
                            }
                            className="text-[14px] font-medium text-[var(--ink)] hover:underline underline-offset-4"
                          >
                            {bid.freelancerName}
                          </button>
                        ) : (
                          <span className="text-[14px] font-medium text-[var(--ink)]">
                            {bid.freelancerName}
                          </span>
                        )}
                        <span className="text-[12px] text-[var(--mute)] ml-2">
                          {bid.freelancerRole}
                        </span>
                      </div>
                      <div className="text-[13px] font-medium text-[var(--ink)] tabular-nums">
                        {formatRupiah(bid.amount)} · {bid.durationDays} Hari
                      </div>
                    </div>
                    <p className="text-[13px] text-[var(--mute)] leading-relaxed">
                      {bid.proposalSnippet}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Sticky Bid Submission Card */}
        <div className="lg:sticky lg:top-24 bg-[var(--surface)] border border-[var(--line)] rounded-[24px] p-6 sm:p-8 space-y-5">
          <div className="pb-4 border-b border-[var(--line)]">
            <div className="text-[12px] text-[var(--mute)] mb-1">
              Batas Tarif Bid: Min. Rp 20.000 s/d Maks. {formatRupiah(effectiveMaxHourly)} / Jam
            </div>
            <h2 className="text-[20px] font-medium tracking-[-0.02em] text-[var(--ink)]">
              Place Bid pada {project.code}
            </h2>
          </div>

          {(submittedSuccess || hasUserBid) && (
            <div
              role="status"
              className="p-4 rounded-[16px] border border-[var(--ink)] bg-[var(--bg)] text-[13px] text-[var(--ink)]"
            >
              <div className="font-medium mb-1 flex items-center gap-1.5">
                <Check aria-hidden="true" className="w-4 h-4 text-[#ff6a3d]" />
                <span>Proposal Terkirim</span>
              </div>
              <p className="text-[var(--mute)] leading-relaxed">
                Proposal Anda telah tercatat dengan pilihan metode pembayaran yang diajukan.
              </p>
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="p-3.5 rounded-[14px] border border-[#ff6a3d]/40 bg-[#ff6a3d]/10 text-[13px] text-[#ff6a3d] font-medium"
            >
              {errorMessage}
            </div>
          )}

          {bidRestrictedReason ? (
            <div
              role="status"
              className="p-5 rounded-[18px] border border-[var(--line)] bg-[var(--bg)] space-y-2"
            >
              <div className="text-[13px] font-medium text-[#ff6a3d]">
                {isOwnProject ? 'Proyek Milik Anda' : 'Khusus Akun Freelancer'}
              </div>
              <p className="text-[13.5px] text-[var(--mute)] leading-relaxed">
                {bidRestrictedReason}
              </p>
            </div>
          ) : (
            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="page-bid-role"
                  className="block text-[13px] font-medium text-[var(--mute)] mb-1.5"
                >
                  Role yang Dilamar
                </label>
                {project.roles && project.roles.length > 0 ? (
                  <select
                    id="page-bid-role"
                    value={roleName}
                    onChange={(e) => setRoleName(e.target.value)}
                    className="w-full min-h-[44px] px-4 rounded-[14px] bg-[var(--bg)] border border-[var(--line)] text-[13.5px] text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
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
                    className="w-full min-h-[44px] px-4 rounded-[14px] bg-[var(--bg)] border border-[var(--line)] text-[13.5px] text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                  />
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="page-bid-hourly"
                    className="block text-[13px] font-medium text-[var(--mute)] mb-1.5"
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
                    className="w-full min-h-[44px] px-4 py-2 rounded-[14px] bg-[var(--bg)] border border-[var(--line)] focus:border-[var(--ink)] font-mono text-[14px] text-[var(--ink)] focus:outline-none"
                    required
                  />
                  <div className="text-[11.5px] text-[var(--mute)] mt-1">
                    Maks. {formatRupiah(effectiveMaxHourly)}/jam
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="page-bid-hours"
                    className="block text-[13px] font-medium text-[var(--mute)] mb-1.5"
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
                    className="w-full min-h-[44px] px-4 py-2 rounded-[14px] bg-[var(--bg)] border border-[var(--line)] focus:border-[var(--ink)] font-mono text-[14px] text-[var(--ink)] focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="page-bid-duration"
                  className="block text-[13px] font-medium text-[var(--mute)] mb-1.5"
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
                  className="w-full min-h-[44px] px-4 py-2 rounded-[14px] bg-[var(--bg)] border border-[var(--line)] focus:border-[var(--ink)] font-mono text-[14px] text-[var(--ink)] focus:outline-none"
                  placeholder="30"
                  required
                />
              </div>

              <div>
                <div className="block text-[13px] font-medium text-[var(--mute)] mb-1.5">
                  Pilihan Penerimaan Pembayaran
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('auto_escrow')}
                    className={`p-3 rounded-[14px] text-left border text-[12.5px] font-medium transition-colors ${
                      paymentMethod === 'auto_escrow'
                        ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]'
                        : 'border-[var(--line)] bg-[var(--bg)] text-[var(--mute)] hover:text-[var(--ink)]'
                    }`}
                  >
                    Otomatis (Prolab Escrow)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('manual_external')}
                    className={`p-3 rounded-[14px] text-left border text-[12.5px] font-medium transition-colors ${
                      paymentMethod === 'manual_external'
                        ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]'
                        : 'border-[var(--line)] bg-[var(--bg)] text-[var(--mute)] hover:text-[var(--ink)]'
                    }`}
                  >
                    Manual / Luar Prolab
                  </button>
                </div>
              </div>

              <div className="py-3.5 border-y border-[var(--line)] space-y-2 text-[13px]">
                <div className="flex items-center justify-between text-[var(--mute)]">
                  <span>
                    Total Penawaran ({formatRupiah(numericHourlyRate)}/j x {numericHours}j)
                  </span>
                  <span className="tabular-nums">{formatRupiah(escrowBreakdown.grossAmount)}</span>
                </div>
                <div className="flex items-center justify-between text-[var(--mute)]">
                  <span>
                    {paymentMethod === 'manual_external'
                      ? 'Potongan Platform (0% · Manual)'
                      : `Potongan Escrow (${effectiveFeePercent}%)`}
                  </span>
                  <span className="tabular-nums">- {formatRupiah(escrowBreakdown.platformFee)}</span>
                </div>
                <div className="pt-2 border-t border-[var(--line)] flex items-center justify-between font-medium text-[var(--ink)]">
                  <span>Estimasi Diterima Bersih</span>
                  <span className="tabular-nums">{formatRupiah(escrowBreakdown.netPayout)}</span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="page-bid-cover"
                  className="block text-[13px] font-medium text-[var(--mute)] mb-1.5"
                >
                  Rencana Eksekusi &amp; Portofolio
                </label>
                <textarea
                  id="page-bid-cover"
                  rows={4}
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Jelaskan arsitektur teknis dan pengalaman relevan..."
                  className="w-full p-4 rounded-[16px] bg-[var(--bg)] border border-[var(--line)] focus:border-[var(--ink)] text-[13.5px] text-[var(--ink)] placeholder:text-[var(--mute)] focus:outline-none leading-relaxed"
                  required
                />
              </div>

              <label className="flex items-start gap-2.5 text-[12.5px] text-[var(--mute)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={mutualAgreementAccepted}
                  onChange={(e) => setMutualAgreementAccepted(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[var(--ink)]"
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
                className="min-h-[46px] w-full px-6 py-3 rounded-full bg-[var(--btn)] text-[var(--btnink)] hover:opacity-85 disabled:opacity-50 text-[14px] font-medium transition-opacity flex items-center justify-between"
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
        </div>
      </div>

      {/* Other Open Tenders */}
      {otherProjects.length > 0 && (
        <div className="pt-8 space-y-4">
          <h2 className="text-[18px] font-medium text-[var(--ink)]">Tender Terbuka Lainnya</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {otherProjects.map((other) => (
              <div
                key={other.id}
                className="bg-[var(--surface)] border border-[var(--line)] rounded-[20px] p-6 flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="text-[12px] text-[var(--mute)] mb-2">{other.category}</div>
                  <h3 className="text-[16px] font-medium text-[var(--ink)]">
                    <button
                      type="button"
                      onClick={() => onSelectProject(other)}
                      className="text-left hover:underline underline-offset-4"
                    >
                      {other.title}
                    </button>
                  </h3>
                </div>
                <div className="pt-4 border-t border-[var(--line)] flex items-center justify-between text-[13px]">
                  <span className="font-medium text-[var(--ink)] tabular-nums">
                    {formatBudgetRange(other.budgetMin, other.budgetMax)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectProject(other)}
                    className="rounded-full px-3 py-1 bg-[var(--soft)] text-[var(--ink)] font-medium inline-flex items-center gap-1 hover:opacity-80"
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
  );
};
