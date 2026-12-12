import React, { useMemo, useState } from 'react';
import {
  FirestoreProjectRecord,
  PaymentAgreementMethod,
} from '../types/prolab';
import {
  formatRupiah,
  MIN_HOURLY_RATE_IDR,
  validateFreelancerProfileCompleteness,
} from '../utils/marketplaceLogic';
import { useFirebaseAuth } from '../contexts/FirebaseAuthContext';
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Loader2,
  Send,
  Zap,
} from 'lucide-react';

interface FreelancerBidTabProps {
  onOpenProjectCode: (code: string) => void;
  onJumpToProfile: () => void;
  onFlashMessage: (msg: string) => void;
}

export const FreelancerBidTab: React.FC<FreelancerBidTabProps> = ({
  onOpenProjectCode,
  onJumpToProfile,
  onFlashMessage,
}) => {
  const {
    firebaseUser,
    firestoreProjects,
    myPublicProfile,
    submitProjectBid,
  } = useFirebaseAuth();

  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [roleName, setRoleName] = useState('Fullstack Developer');
  const [hourlyRate, setHourlyRate] = useState(50_000);
  const [estimatedHours, setEstimatedHours] = useState(20);
  const [paymentMethod, setPaymentMethod] = useState<PaymentAgreementMethod>('auto_escrow');
  const [mutualAgreed, setMutualAgreed] = useState(true);
  const [coverLetter, setCoverLetter] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedIds, setSubmittedIds] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const profileCheck = useMemo(
    () => validateFreelancerProfileCompleteness(myPublicProfile),
    [myPublicProfile]
  );

  const availableProjects = useMemo(() => {
    return firestoreProjects
      .filter(
        (p) =>
          p.status === 'open' &&
          p.visibility === 'public' &&
          p.ownerId !== firebaseUser?.uid
      )
      .sort(
        (a, b) =>
          Number(Boolean(b.isBoosted)) - Number(Boolean(a.isBoosted)) ||
          (b.boostedAtMs || b.createdAtMs) - (a.boostedAtMs || a.createdAtMs)
      );
  }, [firestoreProjects, firebaseUser?.uid]);

  const handleOpenBidBox = (proj: FirestoreProjectRecord) => {
    setSelectedProjectId(proj.id);
    setErrorMsg(null);
    const firstRole = proj.roles[0];
    setRoleName(
      firstRole
        ? firstRole.roleType === 'Lainnya' && firstRole.customRoleTitle
          ? firstRole.customRoleTitle
          : firstRole.roleType
        : myPublicProfile?.freelanceRole || 'Fullstack Developer'
    );
    const defaultRate = Math.min(
      proj.maxBidHourlyRate || 250_000,
      Math.max(MIN_HOURLY_RATE_IDR, myPublicProfile?.hourlyRate || firstRole?.hourlyRate || 50_000)
    );
    setHourlyRate(defaultRate);
    setEstimatedHours(firstRole?.estimatedHours || 20);
    setPaymentMethod(proj.paymentMethod || 'auto_escrow');
    setMutualAgreed(true);
    setCoverLetter('');
  };

  const handleSubmitBidForm = async (e: React.FormEvent, proj: FirestoreProjectRecord) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!profileCheck.complete) {
      setErrorMsg(
        profileCheck.message ||
          'Lengkapi Tentang Diri dan Keahlian di tab Profil sebelum memasang bid.'
      );
      return;
    }
    if (coverLetter.trim().length < 15) {
      setErrorMsg('Tuliskan ringkasan pengalaman dan pendekatan teknis minimal 15 karakter.');
      return;
    }
    if (!mutualAgreed) {
      setErrorMsg('Setujui skema pembayaran bersama terlebih dahulu.');
      return;
    }

    setSubmitting(true);
    try {
      await submitProjectBid({
        projectId: proj.id,
        projectOwnerId: proj.ownerId,
        roleName,
        hourlyRate,
        estimatedHours,
        paymentMethod,
        mutualAgreementAccepted: mutualAgreed,
        coverLetter,
        projectFeeRatePercent: proj.feeRatePercent,
        maxBidHourlyRate: proj.maxBidHourlyRate,
      });
      setSubmittedIds((prev) => [...prev, proj.id]);
      setSelectedProjectId(null);
      onFlashMessage(
        `Bid untuk "${proj.title}" sebesar ${formatRupiah(
          hourlyRate * estimatedHours
        )} berhasil dikirim. Chat akan otomatis terbuka jika pemilik proyek menerima bid Anda.`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal mengirim bid proyek.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Mandatory Profile Completeness Gate Banner */}
      {!profileCheck.complete && (
        <div className="p-5 rounded-[20px] border border-[var(--line)] bg-[var(--bg)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertCircle
              aria-hidden="true"
              className="w-5 h-5 text-[#ff6a3d] shrink-0 mt-0.5"
            />
            <div>
              <div className="font-medium text-sm text-[var(--ink)]">
                Lengkapi Profil Freelancer Anda Terlebih Dahulu
              </div>
              <p className="text-xs text-[var(--mute)] mt-1">
                {profileCheck.message}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onJumpToProfile}
            className="min-h-[42px] px-5 py-2 rounded-full bg-[var(--btn)] text-[var(--btnink)] text-xs font-medium shrink-0 hover:opacity-90 transition-opacity"
          >
            Isi Tentang Diri &amp; Keahlian
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-normal tracking-[-0.02em] text-[var(--ink)]">
            Proyek Tersedia untuk Bid ({availableProjects.length})
          </h3>
          <p className="text-xs text-[var(--mute)] mt-1">
            Ajukan penawaran sesuai batas gaji per jam proyek. Chat dengan pemilik proyek akan terbuka otomatis begitu Anda direkrut.
          </p>
        </div>
      </div>

      {availableProjects.length === 0 ? (
        <div className="p-8 rounded-[20px] border border-[var(--line)] bg-[var(--bg)] text-sm text-[var(--mute)]">
          Belum ada proyek terbuka dari pemilik proyek lain saat ini. Lengkapi profil Anda agar tetap muncul di pencarian rekrut langsung.
        </div>
      ) : (
        <div className="space-y-4">
          {availableProjects.map((proj) => {
            const isExpanded = selectedProjectId === proj.id;
            const alreadyBid = submittedIds.includes(proj.id);

            return (
              <div
                key={proj.id}
                className="rounded-[20px] border border-[var(--line)] bg-[var(--bg)] overflow-hidden"
              >
                <div className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="font-mono text-xs text-[var(--mute)] flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      {proj.isBoosted && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#ff6a3d] text-white font-sans font-medium inline-flex items-center gap-1">
                          <Zap aria-hidden="true" className="w-3 h-3" />
                          <span>Boosted</span>
                        </span>
                      )}
                      <span>{proj.code}</span>
                      <span>·</span>
                      <span>{proj.category}</span>
                      <span>·</span>
                      <span>Klien: {proj.ownerName}</span>
                      <span>·</span>
                      <span>
                        {proj.paymentMethod === 'auto_escrow'
                          ? `Escrow (Deposit ${proj.escrowDepositPercent || 50}% Terkunci)`
                          : 'Pembayaran Manual'}
                      </span>
                    </div>
                    <h4 className="text-base sm:text-lg font-medium text-[var(--ink)]">
                      {proj.title}
                    </h4>
                    <p className="text-sm text-[var(--mute)] line-clamp-2">
                      {proj.description}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {proj.roles.map((r) => (
                        <span
                          key={r.id}
                          className="font-mono text-[11px] px-3 py-1 rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)]"
                        >
                          {r.roleType === 'Lainnya' && r.customRoleTitle
                            ? r.customRoleTitle
                            : r.roleType}{' '}
                          ({formatRupiah(r.hourlyRate)}/jam)
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="lg:text-right space-y-2 shrink-0">
                    <div className="text-xs text-[var(--mute)]">
                      Batas Maks Bid
                    </div>
                    <div className="font-mono text-base font-medium tabular-nums text-[var(--ink)]">
                      {formatRupiah(proj.maxBidHourlyRate)} / jam
                    </div>
                    <div className="font-mono text-xs tabular-nums text-[var(--mute)]">
                      Estimasi Total: {formatRupiah(proj.totalEstimatedBudget)}
                    </div>
                    <div className="flex flex-wrap lg:justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => onOpenProjectCode(proj.code)}
                        className="min-h-[40px] px-4 py-2 rounded-full border border-[var(--line)] bg-[var(--surface)] hover:border-[var(--ink)] text-xs font-medium text-[var(--ink)] inline-flex items-center gap-1 transition-colors"
                      >
                        <span>Detail</span>
                        <ArrowUpRight aria-hidden="true" className="w-3.5 h-3.5" />
                      </button>
                      {alreadyBid ? (
                        <span className="min-h-[40px] px-4 py-2 rounded-full border border-emerald-600/30 bg-emerald-500/10 text-xs font-medium inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 aria-hidden="true" className="w-3.5 h-3.5" />
                          <span>Bid Terkirim</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            isExpanded ? setSelectedProjectId(null) : handleOpenBidBox(proj)
                          }
                          className="min-h-[40px] px-5 py-2 rounded-full bg-[var(--btn)] text-[var(--btnink)] hover:opacity-90 text-xs font-medium transition-opacity"
                        >
                          {isExpanded ? 'Tutup Form Bid' : 'Pasang Bid'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {isExpanded && (
                  <form
                    onSubmit={(e) => void handleSubmitBidForm(e, proj)}
                    className="p-5 sm:p-6 border-t border-[var(--line)] bg-[var(--surface)] space-y-4"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-[var(--ink)] mb-1.5">
                          Role yang Dilamar
                        </label>
                        <input
                          type="text"
                          value={roleName}
                          onChange={(e) => setRoleName(e.target.value)}
                          required
                          className="w-full min-h-[42px] px-3.5 py-2 rounded-[14px] border border-[var(--line)] bg-[var(--bg)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[var(--ink)] mb-1.5">
                          Tarif Anda / Jam (Maks {formatRupiah(proj.maxBidHourlyRate)})
                        </label>
                        <input
                          type="number"
                          min={MIN_HOURLY_RATE_IDR}
                          max={proj.maxBidHourlyRate}
                          step={5000}
                          value={hourlyRate}
                          onChange={(e) => setHourlyRate(Number(e.target.value))}
                          required
                          className="w-full min-h-[42px] px-3.5 py-2 rounded-[14px] border border-[var(--line)] bg-[var(--bg)] font-mono text-sm tabular-nums text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[var(--ink)] mb-1.5">
                          Estimasi Jam Kerja
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={2000}
                          value={estimatedHours}
                          onChange={(e) => setEstimatedHours(Number(e.target.value))}
                          required
                          className="w-full min-h-[42px] px-3.5 py-2 rounded-[14px] border border-[var(--line)] bg-[var(--bg)] font-mono text-sm tabular-nums text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('auto_escrow')}
                        className={`p-3.5 rounded-[14px] border text-left text-xs font-medium transition-colors ${
                          paymentMethod === 'auto_escrow'
                            ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]'
                            : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--ink)]'
                        }`}
                      >
                        Pembayaran Otomatis (Escrow Prolab)
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('manual_external')}
                        className={`p-3.5 rounded-[14px] border text-left text-xs font-medium transition-colors ${
                          paymentMethod === 'manual_external'
                            ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]'
                            : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--ink)]'
                        }`}
                      >
                        Pembayaran Manual / Luar Prolab (Persetujuan Bersama)
                      </button>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[var(--ink)] mb-1.5">
                        Proposal Singkat &amp; Pengalaman Relevan (min. 15 karakter)
                      </label>
                      <textarea
                        rows={3}
                        value={coverLetter}
                        onChange={(e) => setCoverLetter(e.target.value)}
                        required
                        placeholder="Jelaskan pendekatan pengerjaan, portofolio relevan, dan kesiapan jadwal Anda..."
                        className="w-full p-3.5 rounded-[14px] border border-[var(--line)] bg-[var(--bg)] text-sm text-[var(--ink)] placeholder:text-[var(--mute)] focus:outline-none focus:border-[var(--ink)]"
                      />
                    </div>

                    <label className="flex items-start gap-2.5 text-xs text-[var(--mute)] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={mutualAgreed}
                        onChange={(e) => setMutualAgreed(e.target.checked)}
                        className="mt-0.5 accent-[#ff6a3d]"
                      />
                      <span>
                        Saya menyepakati skema pembayaran yang dipilih bersama pemilik proyek. Total penawaran:{' '}
                        <strong className="font-mono tabular-nums text-[var(--ink)]">
                          {formatRupiah(hourlyRate * estimatedHours)}
                        </strong>
                      </span>
                    </label>

                    {errorMsg && (
                      <div className="p-3.5 rounded-[14px] border border-red-600/30 bg-red-50 dark:bg-red-950/30 text-xs text-red-700 dark:text-red-300">
                        {errorMsg}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="min-h-[44px] px-6 py-2.5 rounded-full bg-[var(--btn)] text-[var(--btnink)] hover:opacity-90 text-xs font-medium inline-flex items-center gap-2 transition-opacity"
                    >
                      {submitting ? (
                        <Loader2 aria-hidden="true" className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send aria-hidden="true" className="w-4 h-4" />
                      )}
                      <span>Kirim Proposal Bid</span>
                    </button>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
