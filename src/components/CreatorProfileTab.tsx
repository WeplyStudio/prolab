import React, { useEffect, useMemo, useState } from 'react';
import {
  BadgeCheck,
  Building2,
  CheckCircle2,
  ExternalLink,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { useFirebaseAuth } from '../contexts/FirebaseAuthContext';
import { FirestoreProjectRecord } from '../types/prolab';
import {
  computeCreatorProfileStats,
  CREATOR_INDUSTRY_OPTIONS,
  formatCompactRupiah,
  getContractQuotaStatus,
  getMonthlyQuotaStatus,
  getProjectBoostStatus,
  getSubscriptionPlanSpec,
  getTeamCapacityStatus,
} from '../utils/marketplaceLogic';

interface CreatorProfileTabProps {
  myOwnedProjects: FirestoreProjectRecord[];
  onOpenPublicProfile: () => void;
  onJumpToSubscription: () => void;
  onFeedback: (type: 'success' | 'error', text: string) => void;
}

export const CreatorProfileTab: React.FC<CreatorProfileTabProps> = ({
  myOwnedProjects,
  onOpenPublicProfile,
  onJumpToSubscription,
  onFeedback,
}) => {
  const {
    firebaseUser,
    userPrivate,
    myPublicProfile,
    myOwnedTeam,
    projectsCreatedThisMonth,
    updateMyCreatorProfile,
  } = useFirebaseAuth();

  const [displayName, setDisplayName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [industry, setIndustry] = useState(CREATOR_INDUSTRY_OPTIONS[0]);
  const [location, setLocation] = useState('Jakarta, Indonesia');
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDisplayName(
      myPublicProfile?.displayName ||
        userPrivate?.displayName ||
        firebaseUser?.displayName ||
        ''
    );
    setCompanyName(myPublicProfile?.companyName || '');
    setIndustry(myPublicProfile?.industry || CREATOR_INDUSTRY_OPTIONS[0]);
    setLocation(myPublicProfile?.location || 'Jakarta, Indonesia');
    setBio(myPublicProfile?.bio || '');
  }, [myPublicProfile, userPrivate?.displayName, firebaseUser?.displayName]);

  const activePlanId = userPrivate?.subscriptionPlan || 'free';
  const activePlan = getSubscriptionPlanSpec(activePlanId);
  const isVerifiedClient = activePlanId !== 'free';

  const quotaStatus = useMemo(
    () => getMonthlyQuotaStatus(activePlanId, projectsCreatedThisMonth),
    [activePlanId, projectsCreatedThisMonth]
  );
  const boostStatus = useMemo(
    () => getProjectBoostStatus(activePlanId, userPrivate?.boostCreditsUsed || 0),
    [activePlanId, userPrivate?.boostCreditsUsed]
  );
  const teamStatus = useMemo(
    () => getTeamCapacityStatus(activePlanId, myOwnedTeam?.members.length || 0),
    [activePlanId, myOwnedTeam?.members.length]
  );
  const contractStatus = useMemo(
    () => getContractQuotaStatus(activePlanId, userPrivate?.contractsGeneratedCount || 0),
    [activePlanId, userPrivate?.contractsGeneratedCount]
  );
  const projectStats = useMemo(
    () => computeCreatorProfileStats(myOwnedProjects),
    [myOwnedProjects]
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateMyCreatorProfile({
        displayName,
        companyName,
        industry,
        location,
        bio,
      });
      onFeedback('success', 'Profil Pembuat Proyek berhasil diperbarui.');
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Gagal memperbarui profil pembuat proyek.';
      onFeedback('error', msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E5E5E3] dark:border-white/[0.12]">
        <div>
          <div className="font-mono text-xs text-neutral-500 mb-1">
            IDENTITAS KLIEN &amp; PERUSAHAAN
          </div>
          <h2 className="text-2xl font-medium tracking-[-0.03em] text-[#0A0A0A] dark:text-white">
            Profil Pembuat Proyek
          </h2>
          <p className="text-xs text-neutral-500 mt-1 max-w-2xl">
            Informasi ini tampil pada halaman profil publik klien agar freelancer dapat mengenal latar belakang bisnis dan riwayat proyek Anda sebelum mengajukan penawaran.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenPublicProfile}
          className="min-h-[42px] px-4 py-2 border border-[#0A0A0A] dark:border-white text-[#0A0A0A] dark:text-white hover:bg-[#0A0A0A] hover:text-white dark:hover:bg-white dark:hover:text-[#0A0A0A] font-mono text-xs inline-flex items-center gap-2 transition-colors self-start sm:self-auto"
        >
          <ExternalLink aria-hidden="true" className="w-3.5 h-3.5" />
          <span>Lihat Profil Publik</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left 7 Cols: Creator Identity Form (No hourly rate, no freelance mode) */}
        <form onSubmit={handleSave} className="lg:col-span-7 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="creator-display-name"
                className="block font-mono text-[11px] text-neutral-500 mb-1.5"
              >
                NAMA PEMILIK PROYEK / PIC *
              </label>
              <input
                id="creator-display-name"
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Nama lengkap Anda"
                className="w-full min-h-[44px] px-3.5 py-2.5 border border-[#E5E5E3] dark:border-white/[0.16] bg-white dark:bg-[#0A0A0A] text-sm text-[#0A0A0A] dark:text-white focus:outline-none focus:border-[#0A0A0A] dark:focus:border-white"
              />
            </div>

            <div>
              <label
                htmlFor="creator-company-name"
                className="block font-mono text-[11px] text-neutral-500 mb-1.5"
              >
                NAMA PERUSAHAAN / BRAND / STUDIO
              </label>
              <input
                id="creator-company-name"
                type="text"
                maxLength={100}
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Contoh: PT Nusantara Digital (opsional)"
                className="w-full min-h-[44px] px-3.5 py-2.5 border border-[#E5E5E3] dark:border-white/[0.16] bg-white dark:bg-[#0A0A0A] text-sm text-[#0A0A0A] dark:text-white focus:outline-none focus:border-[#0A0A0A] dark:focus:border-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="creator-industry"
                className="block font-mono text-[11px] text-neutral-500 mb-1.5"
              >
                BIDANG INDUSTRI
              </label>
              <select
                id="creator-industry"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 border border-[#E5E5E3] dark:border-white/[0.16] bg-white dark:bg-[#0A0A0A] text-sm text-[#0A0A0A] dark:text-white focus:outline-none focus:border-[#0A0A0A] dark:focus:border-white"
              >
                {CREATOR_INDUSTRY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="creator-location"
                className="block font-mono text-[11px] text-neutral-500 mb-1.5"
              >
                LOKASI / DOMISILI
              </label>
              <input
                id="creator-location"
                type="text"
                maxLength={80}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Contoh: Jakarta Selatan, Indonesia"
                className="w-full min-h-[44px] px-3.5 py-2.5 border border-[#E5E5E3] dark:border-white/[0.16] bg-white dark:bg-[#0A0A0A] text-sm text-[#0A0A0A] dark:text-white focus:outline-none focus:border-[#0A0A0A] dark:focus:border-white"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="creator-bio"
                className="font-mono text-[11px] text-neutral-500"
              >
                TENTANG PERUSAHAAN / PROFIL PEMBUAT PROYEK
              </label>
              <span className="font-mono text-[11px] text-neutral-400">
                {bio.length}/400
              </span>
            </div>
            <textarea
              id="creator-bio"
              rows={5}
              maxLength={400}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Ceritakan secara singkat produk, tim, atau jenis proyek digital yang sedang Anda bangun agar talenta terbaik tertarik berkolaborasi."
              className="w-full px-3.5 py-2.5 border border-[#E5E5E3] dark:border-white/[0.16] bg-white dark:bg-[#0A0A0A] text-sm text-[#0A0A0A] dark:text-white focus:outline-none focus:border-[#0A0A0A] dark:focus:border-white leading-relaxed"
            />
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="min-h-[46px] px-6 py-2.5 bg-[#0A0A0A] dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 disabled:opacity-50 text-white dark:text-[#0A0A0A] font-mono text-xs font-medium inline-flex items-center gap-2 transition-colors"
            >
              <CheckCircle2 aria-hidden="true" className="w-4 h-4" />
              <span>{saving ? 'Menyimpan...' : 'Simpan Profil Pembuat Proyek'}</span>
            </button>
          </div>
        </form>

        {/* Right 5 Cols: Live Client Summary & Plan Perks */}
        <div className="lg:col-span-5 space-y-5">
          <div className="border border-[#E5E5E3] dark:border-white/[0.12] bg-[#FBFBF9] dark:bg-[#101010]">
            <div className="p-5 border-b border-[#E5E5E3] dark:border-white/[0.12] space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 font-mono text-[10px] font-semibold bg-[#0A0A0A] text-white dark:bg-white dark:text-[#0A0A0A]">
                  PEMBUAT PROYEK
                </span>
                {isVerifiedClient && (
                  <span className="px-2 py-0.5 font-mono text-[10px] font-semibold border border-[#0A0A0A] dark:border-white text-[#0A0A0A] dark:text-white inline-flex items-center gap-1">
                    <BadgeCheck aria-hidden="true" className="w-3 h-3" />
                    <span>VERIFIED CLIENT</span>
                  </span>
                )}
              </div>
              <div className="text-base font-medium text-[#0A0A0A] dark:text-white">
                {companyName.trim() || displayName.trim() || 'Pembuat Proyek Prolab'}
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-neutral-500">
                <span className="inline-flex items-center gap-1">
                  <Building2 aria-hidden="true" className="w-3 h-3" />
                  <span>{industry}</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin aria-hidden="true" className="w-3 h-3" />
                  <span>{location || 'Indonesia'}</span>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 divide-x divide-y divide-[#E5E5E3] dark:divide-white/[0.12]">
              <div className="p-4">
                <div className="font-mono text-[10px] text-neutral-400">PROYEK DIBUAT</div>
                <div className="font-mono text-base font-semibold text-[#0A0A0A] dark:text-white mt-0.5 tabular-nums">
                  {projectStats.totalPublished} Proyek
                </div>
              </div>
              <div className="p-4">
                <div className="font-mono text-[10px] text-neutral-400">PROYEK SELESAI</div>
                <div className="font-mono text-base font-semibold text-[#0A0A0A] dark:text-white mt-0.5 tabular-nums">
                  {projectStats.completedCount} Selesai
                </div>
              </div>
              <div className="p-4">
                <div className="font-mono text-[10px] text-neutral-400">ESTIMASI ANGGARAN</div>
                <div className="font-mono text-base font-semibold text-[#0A0A0A] dark:text-white mt-0.5 tabular-nums">
                  {formatCompactRupiah(projectStats.totalEstimatedBudget)}
                </div>
              </div>
              <div className="p-4">
                <div className="font-mono text-[10px] text-neutral-400">PROYEK TERBUKA</div>
                <div className="font-mono text-base font-semibold text-[#0A0A0A] dark:text-white mt-0.5 tabular-nums">
                  {projectStats.openCount} Aktif
                </div>
              </div>
            </div>
          </div>

          <div className="border border-[#E5E5E3] dark:border-white/[0.12] p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="font-mono text-xs font-semibold text-[#0A0A0A] dark:text-white inline-flex items-center gap-1.5">
                <ShieldCheck aria-hidden="true" className="w-4 h-4" />
                <span>Paket Pembuat Proyek: {activePlan.name}</span>
              </div>
              <button
                type="button"
                onClick={onJumpToSubscription}
                className="font-mono text-[11px] underline underline-offset-4 text-[#0A0A0A] dark:text-white hover:opacity-70"
              >
                Kelola Paket
              </button>
            </div>

            <dl className="divide-y divide-[#E5E5E3] dark:divide-white/[0.12] text-xs font-mono">
              <div className="py-2 flex items-center justify-between gap-2">
                <dt className="text-neutral-500">Kuota Bulan Ini</dt>
                <dd className="text-[#0A0A0A] dark:text-white">
                  {quotaStatus.isUnlimited
                    ? `${quotaStatus.used} / Unlimited`
                    : `${quotaStatus.used} / ${quotaStatus.limit}`}
                </dd>
              </div>
              <div className="py-2 flex items-center justify-between gap-2">
                <dt className="text-neutral-500">Fee Escrow</dt>
                <dd className="text-[#0A0A0A] dark:text-white">{activePlan.escrowFeeSummary}</dd>
              </div>
              <div className="py-2 flex items-center justify-between gap-2">
                <dt className="text-neutral-500">Project Boost</dt>
                <dd className="text-[#0A0A0A] dark:text-white">
                  {boostStatus.total > 0
                    ? `${boostStatus.remaining} / ${boostStatus.total} kredit tersisa`
                    : 'Mulai paket Pro'}
                </dd>
              </div>
              <div className="py-2 flex items-center justify-between gap-2">
                <dt className="text-neutral-500">Kapasitas Tim</dt>
                <dd className="text-[#0A0A0A] dark:text-white">
                  {teamStatus.eligible
                    ? `${teamStatus.usedAccounts} / ${teamStatus.maxAccounts} akun`
                    : 'Solo (1 akun)'}
                </dd>
              </div>
              <div className="py-2 flex items-center justify-between gap-2">
                <dt className="text-neutral-500">Auto Contract</dt>
                <dd className="text-[#0A0A0A] dark:text-white">
                  {contractStatus.total > 0
                    ? `${contractStatus.remaining} / ${contractStatus.total} kredit tersisa`
                    : 'Mulai paket Scale'}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
};
