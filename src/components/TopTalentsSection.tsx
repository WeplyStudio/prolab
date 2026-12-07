import React from 'react';
import { ArrowUpRight, Award, BadgeCheck, Check, Crown, Star } from 'lucide-react';
import { motion } from 'motion/react';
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

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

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
      className="w-full scroll-mt-16 border-b border-[#E5E5E3] dark:border-white/[0.12] px-4 sm:px-8 lg:px-14"
    >
      <div className="max-w-[1160px] mx-auto border-x border-[#E5E5E3] dark:border-white/[0.12] relative">
        {/* Geometric Crosshair Intersection Markers */}
        <span
          aria-hidden="true"
          className="hidden sm:block absolute -bottom-[9px] -left-[5px] font-mono text-xs text-neutral-400 dark:text-neutral-600 select-none pointer-events-none z-10"
        >
          +
        </span>
        <span
          aria-hidden="true"
          className="hidden sm:block absolute -bottom-[9px] -right-[5px] font-mono text-xs text-neutral-400 dark:text-neutral-600 select-none pointer-events-none z-10"
        >
          +
        </span>

        {/* 1. Spacious 2-Column Geometric Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 22, filter: 'blur(4px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: false, amount: 0.25 }}
          transition={{ duration: 0.55, ease: EASE_OUT }}
          className="grid grid-cols-1 lg:grid-cols-12 border-b border-[#E5E5E3] dark:border-white/[0.12]"
        >
          <div className="lg:col-span-7 p-8 sm:p-12 lg:border-r border-b lg:border-b-0 border-[#E5E5E3] dark:border-white/[0.12]">
            <p className="font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-3">
              02 / Talents
            </p>
            <h2
              id="talents-heading"
              className="text-3xl sm:text-4xl font-medium tracking-[-0.035em] text-[#0A0A0A] dark:text-white leading-[1.1]"
            >
              Verified Talents
            </h2>
          </div>

          <div className="lg:col-span-5 p-8 sm:p-12 flex items-center bg-[#F7F7F5]/40 dark:bg-[#111111]/40">
            <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
              Tinjau pengalaman, riwayat proyek, rating, serta lencana PRO dan VIP dari talenta terdaftar.
            </p>
          </div>
        </motion.div>

        {/* 2. Spacious 2-Column Geometric Directory */}
        {talents.length === 0 ? (
          <div className="bg-white dark:bg-[#0A0A0A] p-10 sm:p-16 text-center space-y-2">
            <h3 className="text-lg font-medium text-[#0A0A0A] dark:text-white">
              Belum ada talenta publik yang terdaftar
            </h3>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 max-w-md mx-auto">
              Profil freelancer yang aktif dari akun Prolab akan tampil otomatis di direktori ini.
            </p>
          </div>
        ) : (
          <div className="bg-white dark:bg-[#0A0A0A] grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 divide-[#E5E5E3] dark:divide-white/[0.12]">
            {talents.map((talent, idx) => {
              const isInvited = invitedTalentIds.includes(talent.id);
              const isProlabTeam = isProlabTeamAccount({
                uid: talent.id,
                isProlabTeam: talent.isProlabTeam,
              });
              const badges = getFreelancerBadges({
                freelancerPlan: talent.freelancerPlan,
                totalProjectEarnings: talent.totalProjectEarnings,
              });
              const totalRows = Math.ceil(talents.length / 2);
              const isLastRow = Math.floor(idx / 2) === totalRows - 1;

              return (
                <motion.article
                  key={talent.id}
                  initial={{ opacity: 0, y: 24, filter: 'blur(4px)' }}
                  whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  viewport={{ once: false, amount: 0.18 }}
                  transition={{ duration: 0.5, delay: (idx % 2) * 0.08, ease: EASE_OUT }}
                  className={`p-8 sm:p-12 flex flex-col justify-between gap-8 hover:bg-[#F7F7F5]/50 dark:hover:bg-white/[0.015] transition-colors border-[#E5E5E3] dark:border-white/[0.12] ${
                    !isLastRow ? 'md:border-b' : ''
                  } ${idx % 2 === 0 ? 'md:border-r' : ''}`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-4">
                      <span>
                        {talent.location} · {talent.experienceYears} Thn ·{' '}
                        <span
                          className={
                            talent.available
                              ? 'text-[#0A0A0A] dark:text-white'
                              : 'text-neutral-400 dark:text-neutral-500'
                          }
                        >
                          {talent.available ? 'FREELANCE AKTIF' : 'FREELANCE NONAKTIF'}
                        </span>
                      </span>
                      <span className="text-[#0A0A0A] dark:text-white font-medium inline-flex items-center gap-1">
                        <Star aria-hidden="true" className="w-3.5 h-3.5 fill-current" />
                        <span>
                          {talent.ratingCount > 0
                            ? `${talent.rating.toFixed(1)} (${talent.ratingCount})`
                            : 'Baru'}
                        </span>
                      </span>
                    </div>

                    {/* Earned Special Badges */}
                    {badges.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {badges.map((badge) => (
                          <span
                            key={badge.id}
                            className={`font-mono text-[10px] px-2 py-0.5 border inline-flex items-center gap-1 ${
                              badge.id === 'vip_1b'
                                ? 'bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] border-[#0A0A0A] dark:border-white font-semibold'
                                : 'border-[#0A0A0A] dark:border-white text-[#0A0A0A] dark:text-white'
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

                    <h3 className="text-xl font-medium tracking-[-0.025em] text-[#0A0A0A] dark:text-white flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => onOpenProfile(talent.id, talent.slug)}
                        className="text-left hover:underline underline-offset-4"
                      >
                        {talent.name}
                      </button>
                      {isProlabTeam && <ProlabTeamBadge ownerName={talent.name} size="sm" />}
                    </h3>
                    <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1 mb-4">
                      {talent.role}
                    </p>

                    <div className="font-mono text-xs text-neutral-400 dark:text-neutral-500 truncate">
                      {talent.skills.join(' · ')}
                    </div>
                  </div>

                  <div className="pt-5 border-t border-[#E5E5E3] dark:border-white/[0.1] flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="font-mono text-sm sm:text-base font-medium text-[#0A0A0A] dark:text-white tabular-nums">
                        {formatRupiah(talent.hourlyRate)} / jam
                      </div>
                      <div className="font-mono text-[11px] text-neutral-400">
                        Total Proyek: {formatCompactRupiah(talent.totalProjectEarnings)}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onOpenProfile(talent.id, talent.slug)}
                        className="min-h-[38px] px-3 py-1.5 border border-[#0A0A0A] dark:border-white text-xs font-mono font-medium text-[#0A0A0A] dark:text-white hover:bg-[#0A0A0A] hover:text-white dark:hover:bg-white dark:hover:text-[#0A0A0A] transition-colors inline-flex items-center gap-1"
                      >
                        <span>Lihat Profil</span>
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
                        aria-label={
                          !talent.available
                            ? `Mode freelance ${talent.name} sedang nonaktif`
                            : isInvited
                            ? `Undangan Tender Terkirim ke ${talent.name}`
                            : `Undang Bid Proyek ${talent.name}`
                        }
                        onClick={() => {
                          if (!talent.available) return;
                          onInviteTalent(talent);
                        }}
                        className="min-h-[38px] px-2 text-xs font-mono font-medium text-neutral-500 hover:text-[#0A0A0A] dark:hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-1"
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
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
