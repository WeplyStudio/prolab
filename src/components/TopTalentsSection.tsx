import React from 'react';
import { ArrowUpRight, Award, BadgeCheck, Check, Crown, Star } from 'lucide-react';
import { TalentProfile } from '../types/prolab';
import {
  formatCompactRupiah,
  formatRupiah,
  getFreelancerBadges,
  isProlabTeamAccount,
} from '../utils/marketplaceLogic';
import { ProlabTeamBadge } from './ProlabTeamBadge';

interface TopTalentsSectionProps {
  talents: TalentProfile[];
  invitedTalentIds: string[];
  onInviteTalent: (talent: TalentProfile) => void;
  onOpenProfile: (id: string, slugOrName: string) => void;
}

const handleSpotlightMove = (e: React.MouseEvent<HTMLElement>) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
};

export const TopTalentsSection: React.FC<TopTalentsSectionProps> = ({
  talents,
  invitedTalentIds,
  onInviteTalent,
  onOpenProfile,
}) => {
  return (
    <section
      id="top-talents"
      aria-labelledby="talents-heading"
      className="max-w-[1040px] mx-auto px-6 pt-20 scroll-mt-20"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end mb-9">
        <h2
          id="talents-heading"
          className="font-normal text-[clamp(28px,3.6vw,38px)] leading-[1.12] tracking-[-0.03em] text-[var(--ink)]"
        >
          Direktori talenta terverifikasi
        </h2>
        <p className="text-[var(--mute)] max-w-[420px] text-[15px]">
          Tinjau pengalaman, riwayat proyek, rating, serta lencana PRO dan VIP dari talenta terdaftar.
        </p>
      </div>

      {talents.length === 0 ? (
        <div className="bg-[var(--surface)] border border-[var(--line)] rounded-[24px] p-10 sm:p-14 text-center space-y-2">
          <h3 className="text-[18px] font-medium text-[var(--ink)]">
            Belum ada talenta publik yang terdaftar
          </h3>
          <p className="text-[14px] text-[var(--mute)] max-w-md mx-auto">
            Profil freelancer yang aktif dari akun Prolab akan tampil otomatis di direktori ini.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {talents.map((talent) => {
            const isInvited = invitedTalentIds.includes(talent.id);
            const isProlabTeam = isProlabTeamAccount({
              uid: talent.id,
              isProlabTeam: talent.isProlabTeam,
            });
            const badges = getFreelancerBadges({
              freelancerPlan: talent.freelancerPlan,
              totalProjectEarnings: talent.totalProjectEarnings,
            });

            return (
              <article
                key={talent.id}
                onMouseMove={handleSpotlightMove}
                className="prolab-spotlight bg-[var(--surface)] border border-[var(--line)] rounded-[20px] p-6 sm:p-7 flex flex-col justify-between gap-6"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-[var(--mute)]">
                    <span>
                      {talent.location} · {talent.experienceYears} Thn ·{' '}
                      <span
                        className={
                          talent.available
                            ? 'text-[#ff6a3d] font-medium'
                            : 'text-[var(--mute)]'
                        }
                      >
                        {talent.available ? 'Freelance Aktif' : 'Nonaktif'}
                      </span>
                    </span>
                    <span className="text-[var(--ink)] font-medium inline-flex items-center gap-1 tabular-nums">
                      <Star aria-hidden="true" className="w-3.5 h-3.5 fill-current text-[#ff6a3d]" />
                      <span>
                        {talent.ratingCount > 0
                          ? `${talent.rating.toFixed(1)} (${talent.ratingCount})`
                          : 'Baru'}
                      </span>
                    </span>
                  </div>

                  {badges.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {badges.map((badge) => (
                        <span
                          key={badge.id}
                          className={`rounded-full text-[11px] px-2.5 py-0.5 font-medium inline-flex items-center gap-1 ${
                            badge.id === 'vip_1b'
                              ? 'bg-[var(--ink)] text-[var(--bg)]'
                              : 'bg-[var(--soft)] text-[var(--ink)]'
                          }`}
                        >
                          {badge.id === 'vip_1b' ? (
                            <Crown aria-hidden="true" className="w-3 h-3" />
                          ) : badge.id === 'pro_100m' ? (
                            <Award aria-hidden="true" className="w-3 h-3" />
                          ) : (
                            <BadgeCheck aria-hidden="true" className="w-3 h-3" />
                          )}
                          <span>{badge.shortLabel}</span>
                        </span>
                      ))}
                    </div>
                  )}

                  <div>
                    <h3 className="text-[20px] font-medium tracking-[-0.025em] text-[var(--ink)] flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => onOpenProfile(talent.id, talent.slug)}
                        className="text-left hover:underline underline-offset-4"
                      >
                        {talent.name}
                      </button>
                      {isProlabTeam && <ProlabTeamBadge ownerName={talent.name} size="sm" />}
                    </h3>
                    <p className="text-[14px] text-[var(--mute)] mt-0.5">{talent.role}</p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {talent.skills.slice(0, 5).map((sk) => (
                      <span
                        key={sk}
                        className="rounded-full px-3 py-0.5 bg-[var(--bg)] border border-[var(--line)] text-[12px] text-[var(--mute)]"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="text-[15px] font-medium text-[var(--ink)] tabular-nums">
                      {formatRupiah(talent.hourlyRate)} / jam
                    </div>
                    <div className="text-[12px] text-[var(--mute)] tabular-nums">
                      Total Proyek: {formatCompactRupiah(talent.totalProjectEarnings)}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenProfile(talent.id, talent.slug)}
                      className="rounded-full px-4 py-2 bg-[var(--bg)] border border-[var(--line)] text-[13px] font-medium text-[var(--ink)] hover:opacity-80 transition-opacity inline-flex items-center gap-1"
                    >
                      <span>Profil</span>
                      <ArrowUpRight aria-hidden="true" className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      disabled={!talent.available}
                      title={
                        talent.available
                          ? `Rekrut langsung ${talent.name}`
                          : `${talent.name} sedang menonaktifkan mode freelance`
                      }
                      onClick={() => {
                        if (!talent.available) return;
                        onInviteTalent(talent);
                      }}
                      className="rounded-full px-4 py-2 bg-[var(--btn)] text-[var(--btnink)] text-[13px] font-medium hover:opacity-85 disabled:opacity-35 disabled:cursor-not-allowed transition-opacity inline-flex items-center gap-1"
                    >
                      {!talent.available ? (
                        <span>Nonaktif</span>
                      ) : isInvited ? (
                        <>
                          <Check aria-hidden="true" className="w-3.5 h-3.5" />
                          <span>Terkirim</span>
                        </>
                      ) : (
                        <span>Rekrut</span>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
