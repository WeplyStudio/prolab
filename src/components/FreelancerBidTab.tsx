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
        <div className="p-5 border border-[#0A0A0A] dark:border-white bg-[#F7F7F5] dark:bg-[#111111] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertCircle
              aria-hidden="true"
              className="w-5 h-5 text-[#0A0A0A] dark:text-white shrink-0 mt-0.5"
            />
            <div>
              <div className="font-medium text-sm text-[#0A0A0A] dark:text-white">
                Lengkapi Profil Freelancer Anda Terlebih Dahulu
              </div>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
                {profileCheck.message}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onJumpToProfile}
            className="min-h-[42px] px-4 py-2 bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] font-mono text-xs font-medium shrink-0"
          >
            Isi Tentang Diri &amp; Keahlian
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-medium tracking-[-0.02em] text-[#0A0A0A] dark:text-white">
            Proyek Tersedia untuk Bid ({availableProjects.length})
          </h3>
          <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
            Ajukan penawaran sesuai batas gaji per jam proyek. Chat dengan pemilik proyek akan terbuka otomatis begitu Anda direkrut.
          </p>
        </div>
      </div>

      {availableProjects.length === 0 ? (
        <div className="p-8 border border-[#E5E5E3] dark:border-white/[0.12] bg-[#F7F7F5] dark:bg-[#111111] text-sm text-neutral-600 dark:text-neutral-400">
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
                className="border border-[#E5E5E3] dark:border-white/[0.12] bg-white dark:bg-[#0A0A0A]"
              >
                <div className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="font-mono text-xs text-neutral-500 dark:text-neutral-400 flex flex-wrap items-center gap-x-3 gap-y-1">
                      {proj.isBoosted && (
                        <span className="px-2 py-0.5 bg-[#0A0A0A] text-white dark:bg-white dark:text-[#0A0A0A] font-semibold inline-flex items-center gap-1">
                          <Zap aria-hidden="true" className="w-3 h-3" />
                          <span>BOOSTED</span>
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
                    <h4 className="text-base sm:text-lg font-medium text-[#0A0A0A] dark:text-white">
                      {proj.title}
                    </h4>
                    <p className="text-sm text-neutral-600 dark:text-neutral-400 line-clamp-2">
                      {proj.description}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {proj.roles.map((r) => (
                        <span
                          key={r.id}
                          className="font-mono text-[11px] px-2.5 py-1 border border-[#E5E5E3] dark:border-white/15 text-neutral-700 dark:text-neutral-300"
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
                    <div className="font-mono text-xs text-neutral-500 dark:text-neutral-400">
                      Batas Maks Bid
                    </div>
                    <div className="font-mono text-base font-medium tabular-nums text-[#0A0A0A] dark:text-white">
                      {formatRupiah(proj.maxBidHourlyRate)} / jam
                    </div>
                    <div className="font-mono text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
                      Estimasi Total: {formatRupiah(proj.totalEstimatedBudget)}
                    </div>
                    <div className="flex flex-wrap lg:justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => onOpenProjectCode(proj.code)}
                        className="min-h-[40px] px-3.5 py-2 border border-[#E5E5E3] dark:border-white/15 hover:border-[#0A0A0A] dark:hover:border-white font-mono text-xs text-[#0A0A0A] dark:text-white inline-flex items-center gap-1"
                      >
                        <span>Detail</span>
                        <ArrowUpRight aria-hidden="true" className="w-3.5 h-3.5" />
                      </button>
                      {alreadyBid ? (
                        <span className="min-h-[40px] px-3.5 py-2 border border-[#0A0A0A] dark:border-white font-mono text-xs inline-flex items-center gap-1.5 text-[#0A0A0A] dark:text-white">
                          <CheckCircle2 aria-hidden="true" className="w-3.5 h-3.5" />
                          <span>Bid Terkirim</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            isExpanded ? setSelectedProjectId(null) : handleOpenBidBox(proj)
                          }
                          className="min-h-[40px] px-4 py-2 bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] font-mono text-xs font-medium"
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
                    className="p-5 sm:p-6 border-t border-[#E5E5E3] dark:border-white/[0.12] bg-[#F7F7F5] dark:bg-[#111111] space-y-4"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block font-mono text-xs text-neutral-600 dark:text-neutral-400 mb-1.5">
                          Role yang Dilamar
                        </label>
                        <input
                          type="text"
                          value={roleName}
                          onChange={(e) => setRoleName(e.target.value)}
                          required
                          className="w-full min-h-[42px] px-3 py-2 border border-[#E5E5E3] dark:border-white/15 bg-white dark:bg-[#0A0A0A] text-sm text-[#0A0A0A] dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block font-mono text-xs text-neutral-600 dark:text-neutral-400 mb-1.5">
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
                          className="w-full min-h-[42px] px-3 py-2 border border-[#E5E5E3] dark:border-white/15 bg-white dark:bg-[#0A0A0A] font-mono text-sm tabular-nums text-[#0A0A0A] dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block font-mono text-xs text-neutral-600 dark:text-neutral-400 mb-1.5">
                          Estimasi Jam Kerja
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={2000}
                          value={estimatedHours}
                          onChange={(e) => setEstimatedHours(Number(e.target.value))}
                          required
                          className="w-full min-h-[42px] px-3 py-2 border border-[#E5E5E3] dark:border-white/15 bg-white dark:bg-[#0A0A0A] font-mono text-sm tabular-nums text-[#0A0A0A] dark:text-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('auto_escrow')}
                        className={`p-3 border text-left font-mono text-xs ${
                          paymentMethod === 'auto_escrow'
                            ? 'border-[#0A0A0A] dark:border-white bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A]'
                            : 'border-[#E5E5E3] dark:border-white/15 bg-white dark:bg-[#0A0A0A] text-[#0A0A0A] dark:text-white'
                        }`}
                      >
                        Pembayaran Otomatis (Escrow Prolab)
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('manual_external')}
                        className={`p-3 border text-left font-mono text-xs ${
                          paymentMethod === 'manual_external'
                            ? 'border-[#0A0A0A] dark:border-white bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A]'
                            : 'border-[#E5E5E3] dark:border-white/15 bg-white dark:bg-[#0A0A0A] text-[#0A0A0A] dark:text-white'
                        }`}
                      >
                        Pembayaran Manual / Luar Prolab (Persetujuan Bersama)
                      </button>
                    </div>

                    <div>
                      <label className="block font-mono text-xs text-neutral-600 dark:text-neutral-400 mb-1.5">
                        Proposal Singkat &amp; Pengalaman Relevan (min. 15 karakter)
                      </label>
                      <textarea
                        rows={3}
                        value={coverLetter}
                        onChange={(e) => setCoverLetter(e.target.value)}
                        required
                        placeholder="Jelaskan pendekatan pengerjaan, portofolio relevan, dan kesiapan jadwal Anda..."
                        className="w-full p-3 border border-[#E5E5E3] dark:border-white/15 bg-white dark:bg-[#0A0A0A] text-sm text-[#0A0A0A] dark:text-white"
                      />
                    </div>

                    <label className="flex items-start gap-2.5 text-xs text-neutral-700 dark:text-neutral-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={mutualAgreed}
                        onChange={(e) => setMutualAgreed(e.target.checked)}
                        className="mt-0.5 accent-[#0A0A0A]"
                      />
                      <span>
                        Saya menyepakati skema pembayaran yang dipilih bersama pemilik proyek. Total penawaran:{' '}
                        <strong className="font-mono tabular-nums">
                          {formatRupiah(hourlyRate * estimatedHours)}
                        </strong>
                      </span>
                    </label>

                    {errorMsg && (
                      <div className="p-3 border border-red-600/40 bg-red-50 dark:bg-red-950/30 text-xs text-red-700 dark:text-red-300">
                        {errorMsg}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="min-h-[44px] px-5 py-2.5 bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] font-mono text-xs font-medium inline-flex items-center gap-2"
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
