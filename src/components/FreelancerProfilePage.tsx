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
import { motion } from 'motion/react';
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

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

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
      <section className="w-full border-b border-[#E5E5E3] dark:border-white/[0.12] px-4 sm:px-8 lg:px-14">
        <div className="max-w-[1160px] mx-auto border-x border-[#E5E5E3] dark:border-white/[0.12] bg-white dark:bg-[#0A0A0A] p-12 sm:p-20 text-center space-y-5">
          <div className="font-mono text-xs text-neutral-400">404 / PROFIL TIDAK DITEMUKAN</div>
          <h1 className="text-2xl sm:text-3xl font-medium tracking-[-0.03em] text-[#0A0A0A] dark:text-white">
            Profil Tidak Tersedia
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 max-w-md mx-auto">
            Profil yang Anda cari mungkin belum diaktifkan atau tidak lagi tersedia di direktori Prolab.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] px-6 py-2.5 bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] font-mono text-xs font-medium inline-flex items-center gap-2"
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
      <div className="w-full border-b border-[#E5E5E3] dark:border-white/[0.12] px-4 sm:px-8 lg:px-14">
        <div className="max-w-[1160px] mx-auto border-x border-[#E5E5E3] dark:border-white/[0.12] bg-white dark:bg-[#0A0A0A]">
          {/* Top Breadcrumb Bar */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE_OUT }}
            className="px-6 sm:px-12 py-4 border-b border-[#E5E5E3] dark:border-white/[0.12] bg-[#F7F7F5]/60 dark:bg-[#111111]/60 flex flex-wrap items-center justify-between gap-4"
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
              Profil Pembuat Proyek
            </div>
          </motion.div>

          {/* Creator Identity & Client Stats Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-[#E5E5E3] dark:border-white/[0.12]">
            {/* Left 7 Cols: Creator / Company Identity & Bio */}
            <div className="lg:col-span-7 p-8 sm:p-12 lg:border-r border-b lg:border-b-0 border-[#E5E5E3] dark:border-white/[0.12] space-y-6">
              <div className="flex flex-wrap items-start gap-5 sm:gap-6">
                {resolved.photoURL ? (
                  <img
                    src={resolved.photoURL}
                    alt={resolved.name}
                    referrerPolicy="no-referrer"
                    className="w-24 h-24 sm:w-28 sm:h-28 object-cover border border-[#0A0A0A] dark:border-white shrink-0"
                  />
                ) : (
                  <div className="w-24 h-24 sm:w-28 sm:h-28 bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] font-mono text-2xl font-semibold flex items-center justify-center shrink-0">
                    {resolved.initials}
                  </div>
                )}

                <div className="flex-1 min-w-[200px]">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="font-mono text-[10px] px-2 py-0.5 border border-[#0A0A0A] dark:border-white bg-[#0A0A0A] text-white dark:bg-white dark:text-[#0A0A0A] font-semibold">
                      PEMBUAT PROYEK
                    </span>

                    {isVerifiedClient && (
                      <span
                        title="Klien aktif berlangganan paket ProlabMake terverifikasi."
                        className="font-mono text-[10px] px-2 py-0.5 border border-[#0A0A0A] dark:border-white text-[#0A0A0A] dark:text-white font-semibold inline-flex items-center gap-1"
                      >
                        <BadgeCheck aria-hidden="true" className="w-3 h-3" />
                        <span>VERIFIED CLIENT</span>
                      </span>
                    )}

                    <span className="font-mono text-[10px] px-2 py-0.5 border border-[#E5E5E3] dark:border-white/[0.16] text-neutral-500 dark:text-neutral-400">
                      Paket {planSpec.name}
                    </span>
                  </div>

                  <h1 className="text-2xl sm:text-4xl font-medium tracking-[-0.035em] text-[#0A0A0A] dark:text-white leading-tight inline-flex items-center gap-2.5 flex-wrap">
                    <span>{resolved.name}</span>
                    {resolved.isProlabTeam && <ProlabTeamBadge ownerName={resolved.name} />}
                  </h1>

                  <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-400 mt-1">
                    {resolved.companyName || 'Pembuat Proyek Independen'}
                  </p>

                  <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-500">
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

              <div className="pt-5 border-t border-[#E5E5E3] dark:border-white/[0.12] space-y-2">
                <div className="font-mono text-[11px] text-neutral-400">
                  TENTANG PEMBUAT PROYEK / PERUSAHAAN
                </div>
                <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                  {resolved.bio}
                </p>
              </div>

              <div className="pt-4 border-t border-[#E5E5E3] dark:border-white/[0.12] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-neutral-500">
                <span className="inline-flex items-center gap-1.5 text-[#0A0A0A] dark:text-white font-medium">
                  <ShieldCheck aria-hidden="true" className="w-3.5 h-3.5" />
                  <span>Proteksi Escrow Deposit 50%</span>
                </span>
                <span>Fee Escrow: {planSpec.escrowFeeSummary}</span>
              </div>
            </div>

            {/* Right 5 Cols: 2x2 Client Metrics + Action Area */}
            <div className="lg:col-span-5 flex flex-col justify-between bg-[#F7F7F5]/40 dark:bg-[#111111]/40">
              <div className="grid grid-cols-2 border-b border-[#E5E5E3] dark:border-white/[0.12]">
                <div className="p-6 border-r border-b border-[#E5E5E3] dark:border-white/[0.12]">
                  <div className="font-mono text-[11px] text-neutral-400 mb-1">
                    Proyek Dipublikasikan
                  </div>
                  <div className="font-mono text-lg sm:text-xl font-semibold text-[#0A0A0A] dark:text-white tabular-nums">
                    {resolved.stats.totalPublished} Proyek
                  </div>
                  <div className="text-xs text-neutral-500 mt-1">
                    {resolved.stats.openCount} terbuka untuk bid
                  </div>
                </div>

                <div className="p-6 border-b border-[#E5E5E3] dark:border-white/[0.12]">
                  <div className="font-mono text-[11px] text-neutral-400 mb-1">
                    Proyek Selesai
                  </div>
                  <div className="font-mono text-lg sm:text-xl font-semibold text-[#0A0A0A] dark:text-white tabular-nums">
                    {resolved.stats.completedCount} Selesai
                  </div>
                  <div className="text-xs text-neutral-500 mt-1">
                    {resolved.stats.inProgressCount} sedang berjalan
                  </div>
                </div>

                <div className="p-6 border-r border-[#E5E5E3] dark:border-white/[0.12]">
                  <div className="font-mono text-[11px] text-neutral-400 mb-1">
                    Total Anggaran Proyek
                  </div>
                  <div className="font-mono text-lg sm:text-xl font-semibold text-[#0A0A0A] dark:text-white tabular-nums">
                    {formatCompactRupiah(resolved.stats.totalEstimatedBudget)}
                  </div>
                  <div className="text-xs text-neutral-500 mt-1">
                    Estimasi nilai tender aktif &amp; selesai
                  </div>
                </div>

                <div className="p-6">
                  <div className="font-mono text-[11px] text-neutral-400 mb-1">
                    Skema Pembayaran
                  </div>
                  <div className="font-mono text-lg sm:text-xl font-semibold text-[#0A0A0A] dark:text-white">
                    Escrow &amp; Manual
                  </div>
                  <div className="text-xs text-neutral-500 mt-1">
                    {resolved.stats.escrowProjectCount} Escrow · {resolved.stats.manualProjectCount} Manual
                  </div>
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-2.5">
                {resolved.isOwnProfile && onEditCreatorProfile ? (
                  <>
                    <button
                      type="button"
                      onClick={onEditCreatorProfile}
                      className="min-h-[48px] w-full px-6 py-3 bg-[#0A0A0A] dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-[#0A0A0A] font-mono text-xs font-semibold transition-colors flex items-center justify-between"
                    >
                      <span>Edit Profil Pembuat Proyek</span>
                      <Pencil aria-hidden="true" className="w-4 h-4" />
                    </button>
                    <p className="text-xs text-neutral-400 dark:text-neutral-500 leading-relaxed">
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
                      className="min-h-[48px] w-full px-6 py-3 bg-[#0A0A0A] dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-[#0A0A0A] font-mono text-xs font-semibold transition-colors flex items-center justify-between"
                    >
                      <span>Lihat Proyek Terbuka ({resolved.openProjects.length})</span>
                      <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
                    </button>
                    <p className="text-xs text-neutral-400 dark:text-neutral-500 leading-relaxed">
                      Tinjau riwayat proyek sebelum mengajukan bid sesuai batas tarif proyek.
                    </p>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={onExploreProJob || onBack}
                      className="min-h-[48px] w-full px-6 py-3 bg-[#0A0A0A] dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-[#0A0A0A] font-mono text-xs font-semibold transition-colors flex items-center justify-between"
                    >
                      <span>Jelajahi Proyek Terbuka Lainnya</span>
                      <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
                    </button>
                    <p className="text-xs text-neutral-400 dark:text-neutral-500 leading-relaxed">
                      Pembuat proyek ini belum memiliki tender terbuka saat ini.
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Creator 2-Column Content: Open Projects + Active/Completed History */}
          <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#E5E5E3] dark:divide-white/[0.12]">
            {/* Left 6 Cols: Open Projects Available for Bidding */}
            <div id="creator-open-projects" className="lg:col-span-6 p-8 sm:p-12 space-y-6">
              <div>
                <div className="font-mono text-xs text-neutral-400 mb-1 inline-flex items-center gap-1.5">
                  <FolderOpen aria-hidden="true" className="w-3.5 h-3.5" />
                  <span>01 / PROYEK TERBUKA ({resolved.openProjects.length})</span>
                </div>
                <h2 className="text-xl font-medium tracking-[-0.025em] text-[#0A0A0A] dark:text-white">
                  Tender Proyek Sedang Dibuka
                </h2>
              </div>

              {resolved.openProjects.length === 0 ? (
                <div className="p-6 border border-[#E5E5E3] dark:border-white/[0.12] text-xs text-neutral-500 leading-relaxed">
                  Belum ada proyek terbuka yang sedang menerima bid dari pembuat proyek ini.
                </div>
              ) : (
                <div className="border border-[#E5E5E3] dark:border-white/[0.12] divide-y divide-[#E5E5E3] dark:divide-white/[0.12]">
                  {resolved.openProjects.map((prj) => (
                    <div key={prj.id} className="p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                        <div className="flex items-center gap-2 text-neutral-400">
                          <span>{prj.code}</span>
                          <span>·</span>
                          <span>{prj.category}</span>
                          {prj.isBoosted && (
                            <span className="px-1.5 py-0.5 bg-[#0A0A0A] text-white dark:bg-white dark:text-[#0A0A0A] text-[10px] inline-flex items-center gap-1">
                              <Zap aria-hidden="true" className="w-2.5 h-2.5" />
                              <span>BOOSTED</span>
                            </span>
                          )}
                        </div>
                        <span className="text-[#0A0A0A] dark:text-white font-semibold tabular-nums">
                          {formatRupiah(prj.totalEstimatedBudget)}
                        </span>
                      </div>

                      <h3 className="text-sm sm:text-base font-medium text-[#0A0A0A] dark:text-white">
                        {prj.title}
                      </h3>

                      <p className="text-xs text-neutral-500 dark:text-neutral-400 line-clamp-2 leading-relaxed">
                        {prj.description}
                      </p>

                      <div className="pt-2 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] text-neutral-500">
                        <span>
                          Maks. Bid {formatRupiah(prj.maxBidHourlyRate)}/jam ·{' '}
                          {prj.paymentMethod === 'auto_escrow' ? 'Escrow' : 'Manual'} · {prj.bidsCount} bid
                        </span>
                        {onOpenProjectCode && (
                          <button
                            type="button"
                            onClick={() => onOpenProjectCode(prj.code)}
                            className="inline-flex items-center gap-1 text-[#0A0A0A] dark:text-white font-medium hover:underline underline-offset-4"
                          >
                            <span>Lihat Detail</span>
                            <ArrowUpRight aria-hidden="true" className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right 6 Cols: In-Progress & Completed Client Project History */}
            <div className="lg:col-span-6 p-8 sm:p-12 space-y-6">
              <div>
                <div className="font-mono text-xs text-neutral-400 mb-1 inline-flex items-center gap-1.5">
                  <CheckCircle2 aria-hidden="true" className="w-3.5 h-3.5" />
                  <span>02 / RIWAYAT PROYEK BERJALAN &amp; SELESAI ({resolved.activeOrCompletedProjects.length})</span>
                </div>
                <h2 className="text-xl font-medium tracking-[-0.025em] text-[#0A0A0A] dark:text-white">
                  Rekam Jejak Kolaborasi Klien
                </h2>
              </div>

              {resolved.activeOrCompletedProjects.length === 0 ? (
                <div className="p-6 border border-[#E5E5E3] dark:border-white/[0.12] text-xs text-neutral-500 leading-relaxed">
                  Belum ada proyek yang sedang berjalan atau selesai. Proyek akan muncul otomatis di sini setelah freelancer terpilih mulai bekerja atau menyelesaikan deliverable.
                </div>
              ) : (
                <div className="border border-[#E5E5E3] dark:border-white/[0.12] divide-y divide-[#E5E5E3] dark:divide-white/[0.12]">
                  {resolved.activeOrCompletedProjects.map((prj) => (
                    <div key={prj.id} className="p-5 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                        <span
                          className={`px-2 py-0.5 border ${
                            prj.status === 'completed'
                              ? 'border-[#0A0A0A] dark:border-white bg-[#0A0A0A] text-white dark:bg-white dark:text-[#0A0A0A]'
                              : 'border-[#0A0A0A] dark:border-white text-[#0A0A0A] dark:text-white'
                          }`}
                        >
                          {prj.status === 'completed' ? 'SELESAI' : 'BERJALAN'}
                        </span>
                        <span className="text-[#0A0A0A] dark:text-white font-semibold tabular-nums">
                          {formatRupiah(prj.totalEstimatedBudget)}
                        </span>
                      </div>

                      <h3 className="text-sm sm:text-base font-medium text-[#0A0A0A] dark:text-white">
                        {prj.title}
                      </h3>

                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-neutral-500">
                        <span>
                          {prj.category} · {prj.paymentMethod === 'auto_escrow' ? 'Escrow Prolab' : 'Pembayaran Manual'}
                        </span>
                        {prj.assignedFreelancerName && (
                          <span className="text-[#0A0A0A] dark:text-white">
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
    <div className="w-full border-b border-[#E5E5E3] dark:border-white/[0.12] px-4 sm:px-8 lg:px-14">
      <div className="max-w-[1160px] mx-auto border-x border-[#E5E5E3] dark:border-white/[0.12] bg-white dark:bg-[#0A0A0A]">
        {/* Top Breadcrumb Bar */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: EASE_OUT }}
          className="px-6 sm:px-12 py-4 border-b border-[#E5E5E3] dark:border-white/[0.12] bg-[#F7F7F5]/60 dark:bg-[#111111]/60 flex flex-wrap items-center justify-between gap-4"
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
            Profil Talenta
          </div>
        </motion.div>

        {/* Profile Identity & Action Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-[#E5E5E3] dark:border-white/[0.12]">
          {/* Left 7 Cols: Identity, Badges & Bio */}
          <div className="lg:col-span-7 p-8 sm:p-12 lg:border-r border-b lg:border-b-0 border-[#E5E5E3] dark:border-white/[0.12] space-y-6">
            <div className="flex flex-wrap items-start gap-5 sm:gap-6">
              {resolved.photoURL ? (
                <img
                  src={resolved.photoURL}
                  alt={resolved.name}
                  referrerPolicy="no-referrer"
                  className="w-24 h-24 sm:w-28 sm:h-28 object-cover border border-[#0A0A0A] dark:border-white shrink-0"
                />
              ) : (
                <div className="w-24 h-24 sm:w-28 sm:h-28 bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] font-mono text-2xl font-semibold flex items-center justify-center shrink-0">
                  {resolved.initials}
                </div>
              )}

              <div className="flex-1 min-w-[200px]">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span
                    className={`font-mono text-[10px] px-2 py-0.5 border inline-flex items-center gap-1 ${
                      resolved.freelanceEnabled
                        ? 'border-[#0A0A0A] dark:border-white text-[#0A0A0A] dark:text-white font-semibold'
                        : 'border-[#E5E5E3] dark:border-white/[0.16] text-neutral-400'
                    }`}
                  >
                    {resolved.freelanceEnabled ? (
                      <>
                        <UserCheck aria-hidden="true" className="w-3 h-3" />
                        <span>FREELANCE AKTIF</span>
                      </>
                    ) : (
                      <>
                        <UserX aria-hidden="true" className="w-3 h-3" />
                        <span>FREELANCE NONAKTIF</span>
                      </>
                    )}
                  </span>

                  {activePlanSpec && (
                    <span className="font-mono text-[10px] px-2 py-0.5 border border-[#E5E5E3] dark:border-white/[0.16] text-neutral-500 dark:text-neutral-400">
                      {activePlanSpec.name}
                    </span>
                  )}
                </div>

                <h1 className="text-2xl sm:text-4xl font-medium tracking-[-0.035em] text-[#0A0A0A] dark:text-white leading-tight inline-flex items-center gap-2.5 flex-wrap">
                  <span>{resolved.name}</span>
                  {resolved.isProlabTeam && <ProlabTeamBadge ownerName={resolved.name} />}
                </h1>
                <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-400 mt-1">
                  {resolved.role}
                </p>
                <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                  <MapPin aria-hidden="true" className="w-3.5 h-3.5" />
                  <span>{resolved.location}</span>
                  <span>·</span>
                  <span>
                    <span className="font-mono text-[#0A0A0A] dark:text-white">{resolved.experienceYears}</span> Tahun Pengalaman
                  </span>
                </div>
              </div>
            </div>

            {/* Special Earned Badges Row (Prolab Team, Verified Premium, Highest Tier PRO/VIP) with Hover Tooltips */}
            <div className="pt-4 border-t border-[#E5E5E3] dark:border-white/[0.12] space-y-3">
              <div className="font-mono text-[11px] text-neutral-400">
                LENCANA &amp; STATUS VERIFIKASI PROLAB
              </div>
              {badges.length === 0 && !resolved.isProlabTeam ? (
                <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
                  Belum memiliki lencana khusus. Tersedia saat berlangganan Freelancer atau total nilai proyek di atas Rp 100 Juta.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2.5 items-center">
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
                        className={`relative group/tier cursor-help px-3 py-1.5 border font-mono text-xs inline-flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A] dark:focus-visible:ring-white ${
                          isVip
                            ? 'bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] border-[#0A0A0A] dark:border-white font-semibold'
                            : isPro
                            ? 'border-[#0A0A0A] dark:border-white bg-[#F7F7F5] dark:bg-[#161616] text-[#0A0A0A] dark:text-white font-semibold'
                            : 'border-[#0A0A0A] dark:border-white text-[#0A0A0A] dark:text-white'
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
                          className="pointer-events-none opacity-0 group-hover/tier:opacity-100 group-focus-visible/tier:opacity-100 transition-opacity duration-150 absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-30 w-60 px-3 py-2 bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] text-[11px] font-sans font-normal leading-snug border border-[#0A0A0A] dark:border-white"
                        >
                          {badge.description}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
              {resolved.bio}
            </p>

            {/* Skills Matrix */}
            <div className="flex flex-wrap gap-2">
              {resolved.skills.map((skill) => (
                <span
                  key={skill}
                  className="px-3 py-1 border border-[#E5E5E3] dark:border-white/[0.14] font-mono text-xs text-[#0A0A0A] dark:text-white"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Right 5 Cols: Metrics 2x2 + Balanced Spec Summary + Direct Recruitment CTA */}
          <div className="lg:col-span-5 flex flex-col justify-between bg-[#F7F7F5]/40 dark:bg-[#111111]/40">
            <div>
              <div className="grid grid-cols-2 border-b border-[#E5E5E3] dark:border-white/[0.12]">
                <div className="p-6 border-r border-b border-[#E5E5E3] dark:border-white/[0.12]">
                  <div className="font-mono text-[11px] text-neutral-400 mb-1">Tarif / Jam</div>
                  <div className="font-mono text-lg sm:text-xl font-semibold text-[#0A0A0A] dark:text-white tabular-nums">
                    {formatRupiah(resolved.hourlyRate)}
                  </div>
                  <div className="text-xs text-neutral-500 mt-1">
                    Min. kontrak fleksibel
                  </div>
                </div>

                <div className="p-6 border-b border-[#E5E5E3] dark:border-white/[0.12]">
                  <div className="font-mono text-[11px] text-neutral-400 mb-1">Rating Klien</div>
                  <div className="font-mono text-lg sm:text-xl font-semibold text-[#0A0A0A] dark:text-white tabular-nums inline-flex items-center gap-1.5">
                    <Star aria-hidden="true" className="w-4 h-4 fill-current" />
                    <span>
                      {resolved.ratingCount > 0 ? resolved.ratingAverage.toFixed(1) : 'Baru'}
                    </span>
                  </div>
                  <div className="text-xs text-neutral-500 mt-1">
                    <span className="font-mono text-[#0A0A0A] dark:text-white">{resolved.ratingCount}</span> ulasan terverifikasi
                  </div>
                </div>

                <div className="p-6 border-r border-[#E5E5E3] dark:border-white/[0.12]">
                  <div className="font-mono text-[11px] text-neutral-400 mb-1">
                    Total Nilai Proyek
                  </div>
                  <div className="font-mono text-lg sm:text-xl font-semibold text-[#0A0A0A] dark:text-white tabular-nums">
                    {formatCompactRupiah(resolved.totalProjectEarnings)}
                  </div>
                  <div className="text-xs text-neutral-500 mt-1">
                    {resolved.totalProjectEarnings > VIP_BADGE_THRESHOLD_IDR
                      ? 'Tier tertinggi Badge VIP'
                      : resolved.totalProjectEarnings > PRO_BADGE_THRESHOLD_IDR
                      ? 'Tier Badge PRO aktif'
                      : 'Menuju Badge PRO'}
                  </div>
                </div>

                <div className="p-6">
                  <div className="font-mono text-[11px] text-neutral-400 mb-1">
                    Proyek Selesai
                  </div>
                  <div className="font-mono text-lg sm:text-xl font-semibold text-[#0A0A0A] dark:text-white tabular-nums">
                    {resolved.completedProjects} Proyek
                  </div>
                  <div className="text-xs text-neutral-500 mt-1">
                    <span className="font-mono text-[#0A0A0A] dark:text-white">{resolved.onTimeRate}</span> tepat waktu
                  </div>
                </div>
              </div>

              {/* Structured Readiness Summary (eliminates awkward whitespace) */}
              <dl className="divide-y divide-[#E5E5E3] dark:divide-white/[0.12] border-b border-[#E5E5E3] dark:border-white/[0.12] text-xs">
                <div className="px-6 py-3.5 flex items-center justify-between gap-4">
                  <dt className="font-mono text-[11px] text-neutral-400">Status Rekrutmen</dt>
                  <dd className="font-medium text-[#0A0A0A] dark:text-white">
                    {resolved.freelanceEnabled ? 'Tersedia untuk proyek baru' : 'Sementara nonaktif'}
                  </dd>
                </div>
                <div className="px-6 py-3.5 flex items-center justify-between gap-4">
                  <dt className="font-mono text-[11px] text-neutral-400">Opsi Pembayaran</dt>
                  <dd className="text-neutral-600 dark:text-neutral-300">
                    Escrow Prolab · Manual 0%
                  </dd>
                </div>
              </dl>
            </div>

            <div className="p-6 sm:p-8 space-y-2.5">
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
                      className="min-h-[48px] w-full px-6 py-3 bg-[#0A0A0A] dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 disabled:opacity-40 disabled:cursor-not-allowed text-white dark:text-[#0A0A0A] font-mono text-xs font-semibold transition-colors flex items-center justify-between"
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
                      <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
                    </button>
                    <p className="text-xs text-neutral-400 dark:text-neutral-500 leading-relaxed">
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

        {/* Main 2-Column Content: Project History + Client Ratings */}
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#E5E5E3] dark:divide-white/[0.12]">
          {/* Left 6 Cols: Completed Project History */}
          <div className="lg:col-span-6 p-8 sm:p-12 space-y-6">
            <div>
              <div className="font-mono text-xs text-neutral-400 mb-1 inline-flex items-center gap-1.5">
                <Briefcase aria-hidden="true" className="w-3.5 h-3.5" />
                <span>01 / RIWAYAT PROYEK SELESAI ({resolved.projectHistory.length})</span>
              </div>
              <h2 className="text-xl font-medium tracking-[-0.025em] text-[#0A0A0A] dark:text-white">
                Rekam Jejak Proyek Terverifikasi
              </h2>
            </div>

            {resolved.projectHistory.length === 0 ? (
              <div className="p-6 border border-[#E5E5E3] dark:border-white/[0.12] text-xs text-neutral-500">
                Belum ada riwayat proyek selesai tercatat. Riwayat akan bertambah otomatis saat pemilik proyek menyelesaikan proyek dan memberikan rating.
              </div>
            ) : (
              <div className="border border-[#E5E5E3] dark:border-white/[0.12] divide-y divide-[#E5E5E3] dark:divide-white/[0.12]">
                {resolved.projectHistory.map((item) => (
                  <div key={`${item.projectId}-${item.completedAtLabel}`} className="p-5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-neutral-400">
                      <span>{item.completedAtLabel}</span>
                      <span className="text-[#0A0A0A] dark:text-white font-semibold tabular-nums">
                        {formatRupiah(item.projectValue)}
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-medium text-[#0A0A0A] dark:text-white">
                      {item.projectTitle}
                    </h3>
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-neutral-500">
                      <span>
                        {item.roleName} · {item.clientName}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#0A0A0A] dark:text-white font-medium">
                        <Star aria-hidden="true" className="w-3 h-3 fill-current" />
                        <span>{item.rating.toFixed(1)}</span>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right 6 Cols: Client Ratings & Reviews History */}
          <div className="lg:col-span-6 p-8 sm:p-12 space-y-6">
            <div>
              <div className="font-mono text-xs text-neutral-400 mb-1 inline-flex items-center gap-1.5">
                <Star aria-hidden="true" className="w-3.5 h-3.5" />
                <span>02 / RIWAYAT RATING &amp; ULASAN ({resolved.reviews.length})</span>
              </div>
              <h2 className="text-xl font-medium tracking-[-0.025em] text-[#0A0A0A] dark:text-white">
                Penilaian dari Pembuat Proyek
              </h2>
            </div>

            {resolved.reviews.length === 0 ? (
              <div className="p-6 border border-[#E5E5E3] dark:border-white/[0.12] text-xs text-neutral-500">
                Belum ada ulasan dari pemilik proyek. Rating hanya dapat diberikan setelah proyek atau kontrak rekrut langsung selesai.
              </div>
            ) : (
              <div className="border border-[#E5E5E3] dark:border-white/[0.12] divide-y divide-[#E5E5E3] dark:divide-white/[0.12]">
                {resolved.reviews.map((rev) => (
                  <article key={rev.id} className="p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-medium text-[#0A0A0A] dark:text-white">
                          {rev.reviewerName}
                        </div>
                        <div className="font-mono text-[11px] text-neutral-400">
                          {rev.projectTitle} ·{' '}
                          {rev.sourceType === 'direct_recruitment'
                            ? 'Rekrut Langsung'
                            : 'Open Bidding'}
                        </div>
                      </div>
                      <div className="px-2.5 py-1 border border-[#0A0A0A] dark:border-white font-mono text-xs font-semibold text-[#0A0A0A] dark:text-white inline-flex items-center gap-1">
                        <Star aria-hidden="true" className="w-3 h-3 fill-current" />
                        <span>{rev.rating}.0 / 5</span>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                      "{rev.comment}"
                    </p>

                    <div className="font-mono text-[11px] text-neutral-400">
                      Nilai Proyek: {formatRupiah(rev.projectValue)}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Explore Other Talents Strip */}
        {otherTalents.length > 0 && (
          <div className="border-t border-[#E5E5E3] dark:border-white/[0.12]">
            <div className="px-8 sm:px-12 py-4 bg-[#F7F7F5]/60 dark:bg-[#111111]/60 border-b border-[#E5E5E3] dark:border-white/[0.12] font-mono text-xs text-neutral-400">
              Profil Freelancer Terverifikasi Lainnya
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E5E5E3] dark:divide-white/[0.12]">
              {otherTalents.map((t) => {
                const tBadges = getFreelancerBadges({
                  freelancerPlan: t.freelancerPlan,
                  totalProjectEarnings: t.totalProjectEarnings,
                });
                return (
                  <div
                    key={t.id}
                    className="p-6 sm:p-8 flex flex-col justify-between gap-5 hover:bg-[#F7F7F5]/50 dark:hover:bg-white/[0.015] transition-colors"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-1.5">
                        {tBadges.map((b) => (
                          <span
                            key={b.id}
                            className="font-mono text-[10px] px-1.5 py-0.5 border border-[#0A0A0A] dark:border-white text-[#0A0A0A] dark:text-white"
                          >
                            {b.shortLabel}
                          </span>
                        ))}
                      </div>
                      <h3 className="text-base font-medium text-[#0A0A0A] dark:text-white flex items-center gap-1.5 flex-wrap">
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
                      <p className="text-xs text-neutral-500">{t.role}</p>
                    </div>
                    <div className="pt-4 border-t border-[#E5E5E3] dark:border-white/[0.1] flex items-center justify-between font-mono text-xs">
                      <span className="tabular-nums text-[#0A0A0A] dark:text-white">
                        {formatRupiah(t.hourlyRate)}/jam
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenOtherProfile(t.id, t.slug)}
                        className="inline-flex items-center gap-1 text-[#0A0A0A] dark:text-white hover:opacity-70"
                      >
                        <span>Lihat Profil</span>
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
    </div>
  );
};
