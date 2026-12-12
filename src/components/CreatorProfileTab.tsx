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
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[var(--line)]">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--mute)] mb-1">
            Identitas Klien &amp; Perusahaan
          </div>
          <h2 className="text-2xl font-normal tracking-[-0.03em] text-[var(--ink)]">
            Profil Pembuat Proyek
          </h2>
          <p className="text-xs text-[var(--mute)] mt-1 max-w-2xl">
            Informasi ini tampil pada halaman profil publik klien agar freelancer dapat mengenal latar belakang bisnis dan riwayat proyek Anda sebelum mengajukan penawaran.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenPublicProfile}
          className="min-h-[42px] px-5 py-2 rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--ink)] text-xs font-medium inline-flex items-center gap-2 transition-colors self-start sm:self-auto"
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
                className="block text-xs font-medium text-[var(--ink)] mb-1.5"
              >
                Nama Pemilik Proyek / PIC *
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
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[14px] border border-[var(--line)] bg-[var(--bg)] text-sm text-[var(--ink)] placeholder:text-[var(--mute)] focus:outline-none focus:border-[var(--ink)]"
              />
            </div>

            <div>
              <label
                htmlFor="creator-company-name"
                className="block text-xs font-medium text-[var(--ink)] mb-1.5"
              >
                Nama Perusahaan / Brand / Studio
              </label>
              <input
                id="creator-company-name"
                type="text"
                maxLength={100}
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Contoh: PT Nusantara Digital (opsional)"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[14px] border border-[var(--line)] bg-[var(--bg)] text-sm text-[var(--ink)] placeholder:text-[var(--mute)] focus:outline-none focus:border-[var(--ink)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="creator-industry"
                className="block text-xs font-medium text-[var(--ink)] mb-1.5"
              >
                Bidang Industri
              </label>
              <select
                id="creator-industry"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[14px] border border-[var(--line)] bg-[var(--bg)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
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
                className="block text-xs font-medium text-[var(--ink)] mb-1.5"
              >
                Lokasi / Domisili
              </label>
              <input
                id="creator-location"
                type="text"
                maxLength={80}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Contoh: Jakarta Selatan, Indonesia"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[14px] border border-[var(--line)] bg-[var(--bg)] text-sm text-[var(--ink)] placeholder:text-[var(--mute)] focus:outline-none focus:border-[var(--ink)]"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="creator-bio"
                className="text-xs font-medium text-[var(--ink)]"
              >
                Tentang Perusahaan / Profil Pembuat Proyek
              </label>
              <span className="font-mono text-[11px] text-[var(--mute)] tabular-nums">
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
              className="w-full px-3.5 py-2.5 rounded-[16px] border border-[var(--line)] bg-[var(--bg)] text-sm text-[var(--ink)] placeholder:text-[var(--mute)] focus:outline-none focus:border-[var(--ink)] leading-relaxed"
            />
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="min-h-[46px] px-6 py-2.5 rounded-full bg-[var(--btn)] text-[var(--btnink)] hover:opacity-90 disabled:opacity-50 text-xs font-medium inline-flex items-center gap-2 transition-opacity"
            >
              <CheckCircle2 aria-hidden="true" className="w-4 h-4" />
              <span>{saving ? 'Menyimpan...' : 'Simpan Profil Pembuat Proyek'}</span>
            </button>
          </div>
        </form>

        {/* Right 5 Cols: Live Client Summary & Plan Perks */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-[20px] border border-[var(--line)] bg-[var(--bg)] overflow-hidden">
            <div className="p-5 border-b border-[var(--line)] space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[var(--ink)] text-[var(--bg)]">
                  Pembuat Proyek
                </span>
                {isVerifiedClient && (
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] inline-flex items-center gap-1">
                    <BadgeCheck aria-hidden="true" className="w-3 h-3 text-[#ff6a3d]" />
                    <span>Verified Client</span>
                  </span>
                )}
              </div>
              <div className="text-base font-medium text-[var(--ink)]">
                {companyName.trim() || displayName.trim() || 'Pembuat Proyek Prolab'}
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--mute)]">
                <span className="inline-flex items-center gap-1">
                  <Building2 aria-hidden="true" className="w-3.5 h-3.5" />
                  <span>{industry}</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin aria-hidden="true" className="w-3.5 h-3.5" />
                  <span>{location || 'Indonesia'}</span>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 divide-x divide-y divide-[var(--line)]">
              <div className="p-4">
                <div className="text-[11px] text-[var(--mute)]">Proyek Dibuat</div>
                <div className="font-mono text-base font-medium text-[var(--ink)] mt-0.5 tabular-nums">
                  {projectStats.totalPublished} Proyek
                </div>
              </div>
              <div className="p-4">
                <div className="text-[11px] text-[var(--mute)]">Proyek Selesai</div>
                <div className="font-mono text-base font-medium text-[var(--ink)] mt-0.5 tabular-nums">
                  {projectStats.completedCount} Selesai
                </div>
              </div>
              <div className="p-4">
                <div className="text-[11px] text-[var(--mute)]">Estimasi Anggaran</div>
                <div className="font-mono text-base font-medium text-[var(--ink)] mt-0.5 tabular-nums">
                  {formatCompactRupiah(projectStats.totalEstimatedBudget)}
                </div>
              </div>
              <div className="p-4">
                <div className="text-[11px] text-[var(--mute)]">Proyek Terbuka</div>
                <div className="font-mono text-base font-medium text-[var(--ink)] mt-0.5 tabular-nums">
                  {projectStats.openCount} Aktif
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-[20px] border border-[var(--line)] bg-[var(--bg)] p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-medium text-[var(--ink)] inline-flex items-center gap-1.5">
                <ShieldCheck aria-hidden="true" className="w-4 h-4 text-[#ff6a3d]" />
                <span>Paket Pembuat Proyek: {activePlan.name}</span>
              </div>
              <button
                type="button"
                onClick={onJumpToSubscription}
                className="text-xs font-medium underline underline-offset-4 text-[var(--ink)] hover:opacity-70"
              >
                Kelola Paket
              </button>
            </div>

            <dl className="divide-y divide-[var(--line)] text-xs">
              <div className="py-2.5 flex items-center justify-between gap-2">
                <dt className="text-[var(--mute)]">Kuota Bulan Ini</dt>
                <dd className="font-mono text-[var(--ink)] tabular-nums">
                  {quotaStatus.isUnlimited
                    ? `${quotaStatus.used} / Unlimited`
                    : `${quotaStatus.used} / ${quotaStatus.limit}`}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-2">
                <dt className="text-[var(--mute)]">Fee Escrow</dt>
                <dd className="font-mono text-[var(--ink)]">{activePlan.escrowFeeSummary}</dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-2">
                <dt className="text-[var(--mute)]">Project Boost</dt>
                <dd className="font-mono text-[var(--ink)] tabular-nums">
                  {boostStatus.total > 0
                    ? `${boostStatus.remaining} / ${boostStatus.total} kredit tersisa`
                    : 'Mulai paket Pro'}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-2">
                <dt className="text-[var(--mute)]">Kapasitas Tim</dt>
                <dd className="font-mono text-[var(--ink)] tabular-nums">
                  {teamStatus.eligible
                    ? `${teamStatus.usedAccounts} / ${teamStatus.maxAccounts} akun`
                    : 'Solo (1 akun)'}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-2">
                <dt className="text-[var(--mute)]">Auto Contract</dt>
                <dd className="font-mono text-[var(--ink)] tabular-nums">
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
