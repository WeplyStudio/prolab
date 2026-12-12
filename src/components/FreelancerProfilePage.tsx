import React, { useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  BadgeCheck,
  Briefcase,
  Building2,
  CheckCircle2,
  Crown,
  FolderOpen,
  MapPin,
  Pencil,
  ShieldCheck,
  Star,
  UserCheck,
  UserX,
  Zap,
} from 'lucide-react';
import {
  AccountRole,
  FirestoreProjectRecord,
  FreelancerReviewRecord,
  ProjectHistoryItem,
  PublicFreelancerProfile,
  SubscriptionPlanId,
  TalentProfile,
} from '../types/prolab';
import {
  computeCreatorProfileStats,
  formatCompactRupiah,
  formatRupiah,
  getFreelancerBadges,
  getFreelancerPlanSpec,
  getSubscriptionPlanSpec,
  isCreatorPublicProfile,
  isProlabTeamAccount,
  PRO_BADGE_THRESHOLD_IDR,
  VIP_BADGE_THRESHOLD_IDR,
} from '../utils/marketplaceLogic';
import { ProlabTeamBadge } from './ProlabTeamBadge';

interface FreelancerProfilePageProps {
  profileId: string;
  profileSlug: string;
  publicProfiles: PublicFreelancerProfile[];
  showcaseTalents: TalentProfile[];
  liveReviews: FreelancerReviewRecord[];
  allFirestoreProjects?: FirestoreProjectRecord[];
  currentUserUid?: string | null;
  currentUserAccountRole?: AccountRole | null;
  currentUserCreatorPlan?: SubscriptionPlanId | null;
  onBack: () => void;
  onRecruitDirect: (freelancerUidOrId: string) => void;
  onOpenOtherProfile: (id: string, nameOrSlug: string) => void;
  onEditCreatorProfile?: () => void;
  onOpenProjectCode?: (code: string) => void;
  onExploreProJob?: () => void;
}

export const FreelancerProfilePage: React.FC<FreelancerProfilePageProps> = ({
  profileId,
  profileSlug,
  publicProfiles,
  showcaseTalents,
  liveReviews,
  allFirestoreProjects = [],
  currentUserUid,
  currentUserAccountRole,
  currentUserCreatorPlan,
  onBack,
  onRecruitDirect,
  onOpenOtherProfile,
  onEditCreatorProfile,
  onOpenProjectCode,
  onExploreProJob,
}) => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [profileId, profileSlug]);

  const resolved = useMemo(() => {
    const liveMatch = publicProfiles.find(
      (p) => p.uid === profileId || p.slug === profileSlug
    );
    if (liveMatch) {
      const creatorMode = isCreatorPublicProfile(liveMatch, {
        currentUserUid,
        currentUserAccountRole,
      });

      const initials = liveMatch.displayName
        .split(' ')
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

      if (creatorMode) {
        const isOwnProfile = Boolean(currentUserUid && currentUserUid === liveMatch.uid);
        const effectivePlan: SubscriptionPlanId =
          liveMatch.creatorPlan ||
          (isOwnProfile && currentUserCreatorPlan ? currentUserCreatorPlan : 'free');
        const ownerProjects = allFirestoreProjects
          .filter((p) => p.ownerId === liveMatch.uid && p.status !== 'blocked_violation')
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        const openProjects = ownerProjects.filter(
          (p) => p.status === 'open' && (p.visibility === 'public' || isOwnProfile)
        );
        const activeOrCompletedProjects = ownerProjects.filter(
          (p) => p.status === 'in_progress' || p.status === 'completed'
        );

        return {
          kind: 'creator' as const,
          id: liveMatch.uid,
          slug: liveMatch.slug,
          name: liveMatch.displayName,
          initials,
          photoURL: liveMatch.photoURL,
          companyName: liveMatch.companyName || '',
          industry: liveMatch.industry || 'Proyek Digital',
          location: liveMatch.location || 'Indonesia',
          bio:
            liveMatch.bio ||
            'Pembuat proyek terdaftar di Prolab. Membuka kolaborasi proyek digital melalui skema pembayaran Escrow maupun Manual sesuai kesepakatan bersama.',
          creatorPlan: effectivePlan,
          isProlabTeam: isProlabTeamAccount({
            uid: liveMatch.uid,
            isProlabTeam: liveMatch.isProlabTeam,
          }),
          isOwnProfile,
          ownerProjects,
          openProjects,
          activeOrCompletedProjects,
          stats: computeCreatorProfileStats(ownerProjects),
        };
      }

      const reviews = liveReviews.filter((r) => r.freelancerId === liveMatch.uid);
      const roleLabel =
        liveMatch.freelanceRole === 'Lainnya' && liveMatch.customRoleTitle
          ? liveMatch.customRoleTitle
          : liveMatch.freelanceRole;
      return {
        kind: 'freelancer' as const,
        id: liveMatch.uid,
        slug: liveMatch.slug,
        name: liveMatch.displayName,
        initials,
        photoURL: liveMatch.photoURL,
        role: roleLabel,
        location: liveMatch.location,
        bio:
          liveMatch.bio ||
          'Freelancer terdaftar di Prolab. Siap membantu pengerjaan proyek sesuai ruang lingkup yang disepakati.',
        skills: liveMatch.skills,
        experienceYears: liveMatch.experienceYears || 2,
        hourlyRate: liveMatch.hourlyRate,
        freelanceEnabled: liveMatch.freelanceEnabled,
        freelancerPlan: liveMatch.freelancerPlan,
        isVerifiedPremium: liveMatch.isVerifiedPremium,
        isProlabTeam: isProlabTeamAccount({
          uid: liveMatch.uid,
          isProlabTeam: liveMatch.isProlabTeam,
        }),
        totalProjectEarnings: liveMatch.totalProjectEarnings,
        completedProjects: liveMatch.completedProjects,
        onTimeRate: liveMatch.onTimeRate,
        ratingAverage: liveMatch.ratingAverage,
        ratingCount: liveMatch.ratingCount,
        projectHistory: liveMatch.projectHistory as ProjectHistoryItem[],
        reviews,
        isLiveUser: true,
      };
    }

    const seedMatch = showcaseTalents.find(
      (t) => t.id === profileId || t.slug === profileSlug
    );
    if (seedMatch) {
      const mergedReviews = [
        ...liveReviews.filter((r) => r.freelancerId === seedMatch.id),
        ...seedMatch.reviews,
      ];
      return {
        kind: 'freelancer' as const,
        id: seedMatch.id,
        slug: seedMatch.slug,
        name: seedMatch.name,
        initials: seedMatch.initials,
        photoURL: '',
        role: seedMatch.role,
        location: seedMatch.location,
        bio: seedMatch.bio,
        skills: seedMatch.skills,
        experienceYears: seedMatch.experienceYears,
        hourlyRate: seedMatch.hourlyRate,
        freelanceEnabled: seedMatch.available,
        freelancerPlan: seedMatch.freelancerPlan,
        isVerifiedPremium: seedMatch.freelancerPlan !== 'free',
        isProlabTeam: isProlabTeamAccount({
          uid: seedMatch.id,
          isProlabTeam: seedMatch.isProlabTeam,
        }),
        totalProjectEarnings: seedMatch.totalProjectEarnings,
        completedProjects: seedMatch.completedProjects,
        onTimeRate: seedMatch.onTimeRate,
        ratingAverage: seedMatch.rating,
        ratingCount: seedMatch.ratingCount,
        projectHistory: seedMatch.projectHistory,
        reviews: mergedReviews,
        isLiveUser: false,
      };
    }

    return null;
  }, [
    profileId,
    profileSlug,
    publicProfiles,
    showcaseTalents,
    liveReviews,
    allFirestoreProjects,
    currentUserUid,
    currentUserAccountRole,
    currentUserCreatorPlan,
  ]);

  if (!resolved) {
    return (
      <section className="max-w-[1040px] mx-auto px-6 py-14">
        <div className="bg-[var(--surface)] border border-[var(--line)] rounded-[24px] p-12 text-center space-y-5">
          <div className="text-[13px] font-medium text-[#ff6a3d]">404 / Profil tidak ditemukan</div>
          <h1 className="font-normal text-[28px] tracking-[-0.03em] text-[var(--ink)]">
            Profil Tidak Tersedia
          </h1>
          <p className="text-[14.5px] text-[var(--mute)] max-w-md mx-auto">
            Profil yang Anda cari mungkin belum diaktifkan atau tidak lagi tersedia di direktori Prolab.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="rounded-full px-6 py-2.5 bg-[var(--btn)] text-[var(--btnink)] text-[13.5px] font-medium inline-flex items-center gap-2 hover:opacity-85 transition-opacity"
          >
            <ArrowLeft aria-hidden="true" className="w-4 h-4" />
            <span>Kembali</span>
          </button>
        </div>
      </section>
    );
  }

  // =========================================================================
  // BRANCH A: DEDICATED CREATOR (PEMBUAT PROYEK) PUBLIC PROFILE UI
  // Zero hourly rate, zero freelance badges, zero "Rekrut Langsung" button.
  // =========================================================================
  if (resolved.kind === 'creator') {
    const planSpec = getSubscriptionPlanSpec(resolved.creatorPlan);
    const isVerifiedClient = resolved.creatorPlan !== 'free';

    return (
      <div className="max-w-[1040px] mx-auto px-6 py-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-full px-4 py-2 bg-[var(--surface)] border border-[var(--line)] text-[13.5px] font-medium text-[var(--ink)] hover:opacity-80 transition-opacity"
          >
            <ArrowLeft aria-hidden="true" className="w-4 h-4" />
            <span>Kembali</span>
          </button>

          <span className="rounded-full px-3.5 py-1 bg-[var(--soft)] text-[12.5px] font-medium text-[var(--ink)]">
            Profil Pembuat Proyek
          </span>
        </div>

        {/* Top Split Card */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-4">
          <div className="bg-[var(--surface)] border border-[var(--line)] rounded-[24px] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start gap-5">
              {resolved.photoURL ? (
                <img
                  src={resolved.photoURL}
                  alt={resolved.name}
                  referrerPolicy="no-referrer"
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover border border-[var(--line)] shrink-0"
                />
              ) : (
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[var(--ink)] text-[var(--bg)] text-2xl font-medium flex items-center justify-center shrink-0">
                  {resolved.initials}
                </div>
              )}

              <div className="flex-1 min-w-[200px]">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="rounded-full px-2.5 py-0.5 bg-[var(--ink)] text-[var(--bg)] text-[11px] font-medium">
                    Pembuat Proyek
                  </span>

                  {isVerifiedClient && (
                    <span
                      title="Klien aktif berlangganan paket Prolab terverifikasi."
                      className="rounded-full px-2.5 py-0.5 bg-[#ff6a3d]/12 text-[#ff6a3d] text-[11px] font-medium inline-flex items-center gap-1"
                    >
                      <BadgeCheck aria-hidden="true" className="w-3 h-3" />
                      <span>Verified Client</span>
                    </span>
                  )}

                  <span className="rounded-full px-2.5 py-0.5 bg-[var(--soft)] text-[var(--mute)] text-[11px] font-medium">
                    Paket {planSpec.name}
                  </span>
                </div>

                <h1 className="font-normal text-[clamp(26px,3.4vw,36px)] tracking-[-0.03em] text-[var(--ink)] leading-tight inline-flex items-center gap-2.5 flex-wrap">
                  <span>{resolved.name}</span>
                  {resolved.isProlabTeam && <ProlabTeamBadge ownerName={resolved.name} />}
                </h1>

                <p className="text-[15px] text-[var(--mute)] mt-1">
                  {resolved.companyName || 'Pembuat Proyek Independen'}
                </p>

                <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-[var(--mute)]">
                  <span className="inline-flex items-center gap-1.5">
                    <Building2 aria-hidden="true" className="w-3.5 h-3.5" />
                    <span>{resolved.industry}</span>
                  </span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin aria-hidden="true" className="w-3.5 h-3.5" />
                    <span>{resolved.location}</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-5 border-t border-[var(--line)] space-y-2">
              <div className="text-[12px] font-medium text-[var(--mute)]">
                Tentang Pembuat Proyek / Perusahaan
              </div>
              <p className="text-[14.5px] text-[var(--ink)]/85 leading-relaxed">{resolved.bio}</p>
            </div>

            <div className="pt-4 border-t border-[var(--line)] flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-[var(--mute)]">
              <span className="inline-flex items-center gap-1.5 text-[var(--ink)] font-medium">
                <ShieldCheck aria-hidden="true" className="w-4 h-4 text-[#ff6a3d]" />
                <span>Proteksi Escrow Deposit 50%</span>
              </span>
              <span>Fee Escrow: {planSpec.escrowFeeSummary}</span>
            </div>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--line)] rounded-[24px] p-6 flex flex-col justify-between gap-5">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-[16px] bg-[var(--bg)] border border-[var(--line)]">
                <div className="text-[12px] text-[var(--mute)] mb-1">Proyek Publik</div>
                <div className="text-[19px] font-medium text-[var(--ink)] tabular-nums">
                  {resolved.stats.totalPublished} Proyek
                </div>
                <div className="text-[12px] text-[var(--mute)] mt-0.5">
                  {resolved.stats.openCount} terbuka
                </div>
              </div>

              <div className="p-4 rounded-[16px] bg-[var(--bg)] border border-[var(--line)]">
                <div className="text-[12px] text-[var(--mute)] mb-1">Proyek Selesai</div>
                <div className="text-[19px] font-medium text-[var(--ink)] tabular-nums">
                  {resolved.stats.completedCount} Selesai
                </div>
                <div className="text-[12px] text-[var(--mute)] mt-0.5">
                  {resolved.stats.inProgressCount} berjalan
                </div>
              </div>

              <div className="p-4 rounded-[16px] bg-[var(--bg)] border border-[var(--line)]">
                <div className="text-[12px] text-[var(--mute)] mb-1">Total Anggaran</div>
                <div className="text-[19px] font-medium text-[var(--ink)] tabular-nums">
                  {formatCompactRupiah(resolved.stats.totalEstimatedBudget)}
                </div>
                <div className="text-[12px] text-[var(--mute)] mt-0.5">Nilai tender</div>
              </div>

              <div className="p-4 rounded-[16px] bg-[var(--bg)] border border-[var(--line)]">
                <div className="text-[12px] text-[var(--mute)] mb-1">Pembayaran</div>
                <div className="text-[16px] font-medium text-[var(--ink)]">Escrow &amp; Manual</div>
                <div className="text-[12px] text-[var(--mute)] mt-0.5">
                  {resolved.stats.escrowProjectCount} Escrow · {resolved.stats.manualProjectCount} Manual
                </div>
              </div>
            </div>

            <div className="space-y-2">
              {resolved.isOwnProfile && onEditCreatorProfile ? (
                <>
                  <button
                    type="button"
                    onClick={onEditCreatorProfile}
                    className="w-full rounded-full py-3 px-5 bg-[var(--btn)] text-[var(--btnink)] text-[14px] font-medium hover:opacity-85 transition-opacity flex items-center justify-between"
                  >
                    <span>Edit Profil Pembuat Proyek</span>
                    <Pencil aria-hidden="true" className="w-4 h-4" />
                  </button>
                  <p className="text-[12.5px] text-[var(--mute)] leading-relaxed">
                    Lengkapi nama perusahaan, industri, dan deskripsi bisnis agar freelancer makin percaya saat mengirim proposal.
                  </p>
                </>
              ) : resolved.openProjects.length > 0 ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      const el = document.getElementById('creator-open-projects');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="w-full rounded-full py-3 px-5 bg-[var(--btn)] text-[var(--btnink)] text-[14px] font-medium hover:opacity-85 transition-opacity flex items-center justify-between"
                  >
                    <span>Lihat Proyek Terbuka ({resolved.openProjects.length})</span>
                    <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
                  </button>
                  <p className="text-[12.5px] text-[var(--mute)] leading-relaxed">
                    Tinjau riwayat proyek sebelum mengajukan bid sesuai batas tarif proyek.
                  </p>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={onExploreProJob || onBack}
                    className="w-full rounded-full py-3 px-5 bg-[var(--btn)] text-[var(--btnink)] text-[14px] font-medium hover:opacity-85 transition-opacity flex items-center justify-between"
                  >
                    <span>Jelajahi Proyek Terbuka Lainnya</span>
                    <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
                  </button>
                  <p className="text-[12.5px] text-[var(--mute)] leading-relaxed">
                    Pembuat proyek ini belum memiliki tender terbuka saat ini.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Creator Bottom 2-Column Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div
            id="creator-open-projects"
            className="bg-[var(--surface)] border border-[var(--line)] rounded-[24px] p-6 sm:p-8 space-y-5"
          >
            <div>
              <div className="text-[12px] font-medium text-[#ff6a3d] mb-1 inline-flex items-center gap-1.5">
                <FolderOpen aria-hidden="true" className="w-3.5 h-3.5" />
                <span>Proyek Terbuka ({resolved.openProjects.length})</span>
              </div>
              <h2 className="text-[20px] font-medium tracking-[-0.02em] text-[var(--ink)]">
                Tender Proyek Sedang Dibuka
              </h2>
            </div>

            {resolved.openProjects.length === 0 ? (
              <div className="p-5 rounded-[16px] bg-[var(--bg)] border border-[var(--line)] text-[13.5px] text-[var(--mute)]">
                Belum ada proyek terbuka yang sedang menerima bid dari pembuat proyek ini.
              </div>
            ) : (
              <div className="space-y-3">
                {resolved.openProjects.map((prj) => (
                  <div
                    key={prj.id}
                    className="p-5 rounded-[18px] bg-[var(--bg)] border border-[var(--line)] space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                      <div className="flex items-center gap-2 text-[var(--mute)]">
                        <span className="font-mono">{prj.code}</span>
                        <span>·</span>
                        <span>{prj.category}</span>
                        {prj.isBoosted && (
                          <span className="rounded-full px-2 py-0.5 bg-[#ff6a3d] text-white text-[10.5px] font-medium inline-flex items-center gap-1">
                            <Zap aria-hidden="true" className="w-2.5 h-2.5" />
                            <span>BOOSTED</span>
                          </span>
                        )}
                      </div>
                      <span className="text-[var(--ink)] font-medium tabular-nums">
                        {formatRupiah(prj.totalEstimatedBudget)}
                      </span>
                    </div>

                    <h3 className="text-[16px] font-medium text-[var(--ink)]">{prj.title}</h3>
                    <p className="text-[13px] text-[var(--mute)] line-clamp-2">{prj.description}</p>

                    <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-[12.5px] text-[var(--mute)]">
                      <span>
                        Maks. Bid {formatRupiah(prj.maxBidHourlyRate)}/jam ·{' '}
                        {prj.paymentMethod === 'auto_escrow' ? 'Escrow' : 'Manual'} · {prj.bidsCount} bid
                      </span>
                      {onOpenProjectCode && (
                        <button
                          type="button"
                          onClick={() => onOpenProjectCode(prj.code)}
                          className="rounded-full px-3.5 py-1 bg-[var(--surface)] border border-[var(--line)] text-[var(--ink)] font-medium inline-flex items-center gap-1 hover:opacity-80"
                        >
                          <span>Lihat detail</span>
                          <ArrowUpRight aria-hidden="true" className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-[var(--surface)] border border-[var(--line)] rounded-[24px] p-6 sm:p-8 space-y-5">
            <div>
              <div className="text-[12px] font-medium text-[var(--mute)] mb-1 inline-flex items-center gap-1.5">
                <CheckCircle2 aria-hidden="true" className="w-3.5 h-3.5" />
                <span>Riwayat Proyek ({resolved.activeOrCompletedProjects.length})</span>
              </div>
              <h2 className="text-[20px] font-medium tracking-[-0.02em] text-[var(--ink)]">
                Rekam Jejak Kolaborasi Klien
              </h2>
            </div>

            {resolved.activeOrCompletedProjects.length === 0 ? (
              <div className="p-5 rounded-[16px] bg-[var(--bg)] border border-[var(--line)] text-[13.5px] text-[var(--mute)]">
                Belum ada proyek yang sedang berjalan atau selesai. Proyek akan muncul otomatis di sini setelah freelancer terpilih mulai bekerja atau menyelesaikan deliverable.
              </div>
            ) : (
              <div className="space-y-3">
                {resolved.activeOrCompletedProjects.map((prj) => (
                  <div
                    key={prj.id}
                    className="p-5 rounded-[18px] bg-[var(--bg)] border border-[var(--line)] space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-medium ${
                          prj.status === 'completed'
                            ? 'bg-[var(--ink)] text-[var(--bg)]'
                            : 'bg-[var(--soft)] text-[var(--ink)]'
                        }`}
                      >
                        {prj.status === 'completed' ? 'Selesai' : 'Berjalan'}
                      </span>
                      <span className="text-[var(--ink)] font-medium tabular-nums">
                        {formatRupiah(prj.totalEstimatedBudget)}
                      </span>
                    </div>

                    <h3 className="text-[16px] font-medium text-[var(--ink)]">{prj.title}</h3>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-[var(--mute)]">
                      <span>
                        {prj.category} ·{' '}
                        {prj.paymentMethod === 'auto_escrow' ? 'Escrow Prolab' : 'Pembayaran Manual'}
                      </span>
                      {prj.assignedFreelancerName && (
                        <span className="text-[var(--ink)]">
                          Pelaksana: {prj.assignedFreelancerName}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // BRANCH B: FREELANCER PUBLIC PROFILE UI
  // =========================================================================
  const badges = getFreelancerBadges({
    freelancerPlan: resolved.freelancerPlan,
    isVerifiedPremium: resolved.isVerifiedPremium,
    totalProjectEarnings: resolved.totalProjectEarnings,
  });

  const activePlanSpec = getFreelancerPlanSpec(resolved.freelancerPlan);
  const otherTalents = showcaseTalents.filter((t) => t.id !== resolved.id).slice(0, 3);

  return (
    <div className="max-w-[1040px] mx-auto px-6 py-8 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-full px-4 py-2 bg-[var(--surface)] border border-[var(--line)] text-[13.5px] font-medium text-[var(--ink)] hover:opacity-80 transition-opacity"
        >
          <ArrowLeft aria-hidden="true" className="w-4 h-4" />
          <span>Kembali</span>
        </button>

        <span className="rounded-full px-3.5 py-1 bg-[var(--soft)] text-[12.5px] font-medium text-[var(--ink)]">
          Profil Talenta
        </span>
      </div>

      {/* Identity & Metrics Split */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-4">
        <div className="bg-[var(--surface)] border border-[var(--line)] rounded-[24px] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start gap-5">
            {resolved.photoURL ? (
              <img
                src={resolved.photoURL}
                alt={resolved.name}
                referrerPolicy="no-referrer"
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover border border-[var(--line)] shrink-0"
              />
            ) : (
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[var(--ink)] text-[var(--bg)] text-2xl font-medium flex items-center justify-center shrink-0">
                {resolved.initials}
              </div>
            )}

            <div className="flex-1 min-w-[200px]">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium inline-flex items-center gap-1 ${
                    resolved.freelanceEnabled
                      ? 'bg-[#ff6a3d]/12 text-[#ff6a3d]'
                      : 'bg-[var(--soft)] text-[var(--mute)]'
                  }`}
                >
                  {resolved.freelanceEnabled ? (
                    <>
                      <UserCheck aria-hidden="true" className="w-3 h-3" />
                      <span>Freelance Aktif</span>
                    </>
                  ) : (
                    <>
                      <UserX aria-hidden="true" className="w-3 h-3" />
                      <span>Freelance Nonaktif</span>
                    </>
                  )}
                </span>

                {activePlanSpec && (
                  <span className="rounded-full px-2.5 py-0.5 bg-[var(--soft)] text-[var(--mute)] text-[11px] font-medium">
                    {activePlanSpec.name}
                  </span>
                )}
              </div>

              <h1 className="font-normal text-[clamp(26px,3.4vw,36px)] tracking-[-0.03em] text-[var(--ink)] leading-tight inline-flex items-center gap-2.5 flex-wrap">
                <span>{resolved.name}</span>
                {resolved.isProlabTeam && <ProlabTeamBadge ownerName={resolved.name} />}
              </h1>
              <p className="text-[15px] text-[var(--mute)] mt-1">{resolved.role}</p>
              <div className="mt-2 inline-flex items-center gap-1.5 text-[13px] text-[var(--mute)]">
                <MapPin aria-hidden="true" className="w-3.5 h-3.5" />
                <span>{resolved.location}</span>
                <span>·</span>
                <span>
                  <span className="font-medium text-[var(--ink)]">{resolved.experienceYears}</span> Tahun Pengalaman
                </span>
              </div>
            </div>
          </div>

          {/* Badges Row */}
          <div className="pt-4 border-t border-[var(--line)] space-y-2.5">
            <div className="text-[12px] font-medium text-[var(--mute)]">
              Lencana &amp; Status Verifikasi Prolab
            </div>
            {badges.length === 0 && !resolved.isProlabTeam ? (
              <p className="text-[13px] text-[var(--mute)] leading-relaxed">
                Belum memiliki lencana khusus. Tersedia saat berlangganan Freelancer atau total nilai proyek di atas Rp 100 Juta.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2 items-center">
                {resolved.isProlabTeam && (
                  <ProlabTeamBadge ownerName={resolved.name} size="sm" showLabel />
                )}
                {badges.map((badge) => {
                  const isVip = badge.id === 'vip_1b';
                  const isPro = badge.id === 'pro_100m';
                  return (
                    <div
                      key={badge.id}
                      tabIndex={0}
                      title={badge.description}
                      className={`relative group/tier cursor-help rounded-full px-3.5 py-1.5 text-[12px] font-medium inline-flex items-center gap-1.5 ${
                        isVip
                          ? 'bg-[var(--ink)] text-[var(--bg)]'
                          : isPro
                          ? 'bg-[#ff6a3d] text-white'
                          : 'bg-[var(--soft)] text-[var(--ink)]'
                      }`}
                    >
                      {isVip ? (
                        <Crown aria-hidden="true" className="w-3.5 h-3.5" />
                      ) : isPro ? (
                        <Award aria-hidden="true" className="w-3.5 h-3.5" />
                      ) : (
                        <BadgeCheck aria-hidden="true" className="w-3.5 h-3.5" />
                      )}
                      <span>{badge.label}</span>

                      <span
                        role="tooltip"
                        className="pointer-events-none opacity-0 group-hover/tier:opacity-100 group-focus-visible/tier:opacity-100 transition-opacity duration-150 absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-30 w-60 rounded-[14px] px-3 py-2 bg-[var(--ink)] text-[var(--bg)] text-[11.5px] font-normal leading-snug"
                      >
                        {badge.description}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <p className="text-[14.5px] text-[var(--ink)]/85 leading-relaxed">{resolved.bio}</p>

          <div className="flex flex-wrap gap-2">
            {resolved.skills.map((skill) => (
              <span
                key={skill}
                className="rounded-full px-3.5 py-1 bg-[var(--bg)] border border-[var(--line)] text-[12.5px] text-[var(--ink)]"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* Metrics & Recruit Card */}
        <div className="bg-[var(--surface)] border border-[var(--line)] rounded-[24px] p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-[16px] bg-[var(--bg)] border border-[var(--line)]">
                <div className="text-[12px] text-[var(--mute)] mb-1">Tarif / Jam</div>
                <div className="text-[18px] font-medium text-[var(--ink)] tabular-nums">
                  {formatRupiah(resolved.hourlyRate)}
                </div>
                <div className="text-[12px] text-[var(--mute)] mt-0.5">Min. kontrak fleksibel</div>
              </div>

              <div className="p-4 rounded-[16px] bg-[var(--bg)] border border-[var(--line)]">
                <div className="text-[12px] text-[var(--mute)] mb-1">Rating Klien</div>
                <div className="text-[18px] font-medium text-[var(--ink)] tabular-nums inline-flex items-center gap-1.5">
                  <Star aria-hidden="true" className="w-4 h-4 fill-current text-[#ff6a3d]" />
                  <span>
                    {resolved.ratingCount > 0 ? resolved.ratingAverage.toFixed(1) : 'Baru'}
                  </span>
                </div>
                <div className="text-[12px] text-[var(--mute)] mt-0.5">
                  {resolved.ratingCount} ulasan
                </div>
              </div>

              <div className="p-4 rounded-[16px] bg-[var(--bg)] border border-[var(--line)]">
                <div className="text-[12px] text-[var(--mute)] mb-1">Total Proyek</div>
                <div className="text-[18px] font-medium text-[var(--ink)] tabular-nums">
                  {formatCompactRupiah(resolved.totalProjectEarnings)}
                </div>
                <div className="text-[12px] text-[var(--mute)] mt-0.5">
                  {resolved.totalProjectEarnings > VIP_BADGE_THRESHOLD_IDR
                    ? 'Tier tertinggi VIP'
                    : resolved.totalProjectEarnings > PRO_BADGE_THRESHOLD_IDR
                    ? 'Tier PRO aktif'
                    : 'Menuju PRO'}
                </div>
              </div>

              <div className="p-4 rounded-[16px] bg-[var(--bg)] border border-[var(--line)]">
                <div className="text-[12px] text-[var(--mute)] mb-1">Selesai</div>
                <div className="text-[18px] font-medium text-[var(--ink)] tabular-nums">
                  {resolved.completedProjects} Proyek
                </div>
                <div className="text-[12px] text-[var(--mute)] mt-0.5">
                  {resolved.onTimeRate} tepat waktu
                </div>
              </div>
            </div>

            <dl className="divide-y divide-[var(--line)] border-y border-[var(--line)] text-[13px]">
              <div className="py-3 flex items-center justify-between gap-4">
                <dt className="text-[var(--mute)]">Status Rekrutmen</dt>
                <dd className="font-medium text-[var(--ink)]">
                  {resolved.freelanceEnabled ? 'Tersedia untuk proyek baru' : 'Sementara nonaktif'}
                </dd>
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <dt className="text-[var(--mute)]">Opsi Pembayaran</dt>
                <dd className="text-[var(--ink)]">Escrow Prolab · Manual 0%</dd>
              </div>
            </dl>
          </div>

          <div className="space-y-2">
            {(() => {
              const isOwnFreelancerProfile = Boolean(
                currentUserUid && currentUserUid === resolved.id
              );
              const isViewerFreelancer = currentUserAccountRole === 'freelancer';
              const canRecruitHere =
                resolved.freelanceEnabled && !isOwnFreelancerProfile && !isViewerFreelancer;

              return (
                <>
                  <button
                    type="button"
                    disabled={!canRecruitHere}
                    onClick={() => {
                      if (!canRecruitHere) return;
                      onRecruitDirect(resolved.id);
                    }}
                    className="w-full rounded-full py-3 px-5 bg-[var(--btn)] text-[var(--btnink)] hover:opacity-85 disabled:opacity-35 disabled:cursor-not-allowed text-[13.5px] font-medium transition-opacity flex items-center justify-between"
                  >
                    <span>
                      {!resolved.freelanceEnabled
                        ? 'Mode Freelance Sedang Nonaktif'
                        : isOwnFreelancerProfile
                        ? 'Profil Freelancer Anda'
                        : isViewerFreelancer
                        ? 'Khusus Akun Pembuat Proyek'
                        : 'Rekrut Langsung (Escrow mulai 0,75% · Manual 0%)'}
                    </span>
                    <ArrowUpRight aria-hidden="true" className="w-4 h-4 shrink-0" />
                  </button>
                  <p className="text-[12px] text-[var(--mute)] leading-relaxed">
                    {!resolved.freelanceEnabled
                      ? 'Talenta ini sedang menonaktifkan penerimaan tawaran rekrut langsung.'
                      : isOwnFreelancerProfile
                      ? 'Anda sedang melihat tampilan publik profil freelancer Anda sendiri.'
                      : isViewerFreelancer
                      ? 'Masuk dengan akun Pembuat Proyek untuk mengirim tawaran rekrut langsung.'
                      : 'Mendukung pembayaran Escrow atau Manual dengan persetujuan bersama serta ulasan setelah proyek selesai.'}
                  </p>
                </>
              );
            })()}
          </div>
        </div>
      </div>

      {/* Bottom 2 Columns: History + Reviews */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-[var(--surface)] border border-[var(--line)] rounded-[24px] p-6 sm:p-8 space-y-5">
          <div>
            <div className="text-[12px] font-medium text-[#ff6a3d] mb-1 inline-flex items-center gap-1.5">
              <Briefcase aria-hidden="true" className="w-3.5 h-3.5" />
              <span>Riwayat Proyek Selesai ({resolved.projectHistory.length})</span>
            </div>
            <h2 className="text-[20px] font-medium tracking-[-0.02em] text-[var(--ink)]">
              Rekam Jejak Proyek Terverifikasi
            </h2>
          </div>

          {resolved.projectHistory.length === 0 ? (
            <div className="p-5 rounded-[16px] bg-[var(--bg)] border border-[var(--line)] text-[13.5px] text-[var(--mute)]">
              Belum ada riwayat proyek selesai tercatat. Riwayat akan bertambah otomatis saat pemilik proyek menyelesaikan proyek dan memberikan rating.
            </div>
          ) : (
            <div className="space-y-3">
              {resolved.projectHistory.map((item) => (
                <div
                  key={`${item.projectId}-${item.completedAtLabel}`}
                  className="p-5 rounded-[18px] bg-[var(--bg)] border border-[var(--line)] space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--mute)]">
                    <span>{item.completedAtLabel}</span>
                    <span className="text-[var(--ink)] font-medium tabular-nums">
                      {formatRupiah(item.projectValue)}
                    </span>
                  </div>
                  <h3 className="text-[15.5px] font-medium text-[var(--ink)]">{item.projectTitle}</h3>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-[var(--mute)]">
                    <span>
                      {item.roleName} · {item.clientName}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[var(--ink)] font-medium">
                      <Star aria-hidden="true" className="w-3.5 h-3.5 fill-current text-[#ff6a3d]" />
                      <span>{item.rating.toFixed(1)}</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[var(--surface)] border border-[var(--line)] rounded-[24px] p-6 sm:p-8 space-y-5">
          <div>
            <div className="text-[12px] font-medium text-[var(--mute)] mb-1 inline-flex items-center gap-1.5">
              <Star aria-hidden="true" className="w-3.5 h-3.5" />
              <span>Riwayat Rating &amp; Ulasan ({resolved.reviews.length})</span>
            </div>
            <h2 className="text-[20px] font-medium tracking-[-0.02em] text-[var(--ink)]">
              Penilaian dari Pembuat Proyek
            </h2>
          </div>

          {resolved.reviews.length === 0 ? (
            <div className="p-5 rounded-[16px] bg-[var(--bg)] border border-[var(--line)] text-[13.5px] text-[var(--mute)]">
              Belum ada ulasan dari pemilik proyek. Rating hanya dapat diberikan setelah proyek atau kontrak rekrut langsung selesai.
            </div>
          ) : (
            <div className="space-y-3">
              {resolved.reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="p-5 rounded-[18px] bg-[var(--bg)] border border-[var(--line)] space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-[14.5px] font-medium text-[var(--ink)]">
                        {rev.reviewerName}
                      </div>
                      <div className="text-[12px] text-[var(--mute)]">
                        {rev.projectTitle} ·{' '}
                        {rev.sourceType === 'direct_recruitment' ? 'Rekrut Langsung' : 'Open Bidding'}
                      </div>
                    </div>
                    <div className="rounded-full px-3 py-1 bg-[var(--soft)] text-[12px] font-medium text-[var(--ink)] inline-flex items-center gap-1">
                      <Star aria-hidden="true" className="w-3 h-3 fill-current text-[#ff6a3d]" />
                      <span>{rev.rating}.0 / 5</span>
                    </div>
                  </div>

                  <p className="text-[13.5px] text-[var(--ink)]/85 leading-relaxed">
                    "{rev.comment}"
                  </p>

                  <div className="text-[12px] text-[var(--mute)] tabular-nums">
                    Nilai Proyek: {formatRupiah(rev.projectValue)}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Other Talents */}
      {otherTalents.length > 0 && (
        <div className="pt-6 space-y-4">
          <h2 className="text-[18px] font-medium text-[var(--ink)]">
            Profil Freelancer Terverifikasi Lainnya
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {otherTalents.map((t) => {
              const tBadges = getFreelancerBadges({
                freelancerPlan: t.freelancerPlan,
                totalProjectEarnings: t.totalProjectEarnings,
              });
              return (
                <div
                  key={t.id}
                  className="bg-[var(--surface)] border border-[var(--line)] rounded-[20px] p-6 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-1.5">
                      {tBadges.map((b) => (
                        <span
                          key={b.id}
                          className="rounded-full px-2 py-0.5 bg-[var(--soft)] text-[11px] font-medium text-[var(--ink)]"
                        >
                          {b.shortLabel}
                        </span>
                      ))}
                    </div>
                    <h3 className="text-[16px] font-medium text-[var(--ink)] flex items-center gap-1.5 flex-wrap">
                      <button
                        type="button"
                        onClick={() => onOpenOtherProfile(t.id, t.slug)}
                        className="text-left hover:underline underline-offset-4"
                      >
                        {t.name}
                      </button>
                      {isProlabTeamAccount({ uid: t.id, isProlabTeam: t.isProlabTeam }) && (
                        <ProlabTeamBadge ownerName={t.name} size="sm" />
                      )}
                    </h3>
                    <p className="text-[13px] text-[var(--mute)]">{t.role}</p>
                  </div>
                  <div className="pt-4 border-t border-[var(--line)] flex items-center justify-between text-[13px]">
                    <span className="tabular-nums font-medium text-[var(--ink)]">
                      {formatRupiah(t.hourlyRate)}/jam
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenOtherProfile(t.id, t.slug)}
                      className="rounded-full px-3 py-1 bg-[var(--soft)] text-[var(--ink)] font-medium inline-flex items-center gap-1 hover:opacity-80"
                    >
                      <span>Profil</span>
                      <ArrowUpRight aria-hidden="true" className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
