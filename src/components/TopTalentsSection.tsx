import React from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import { motion } from 'motion/react';
import { TalentProfile } from '../types/prolab';
import { formatRupiah } from '../utils/marketplaceLogic';

interface TopTalentsSectionProps {
  talents: TalentProfile[];
  invitedTalentIds: string[];
  onInviteTalent: (talent: TalentProfile) => void;
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const TopTalentsSection: React.FC<TopTalentsSectionProps> = ({
  talents,
  invitedTalentIds,
  onInviteTalent,
}) => {
  return (
    <section
      id="top-talents"
      aria-labelledby="talents-heading"
      className="w-full border-b border-[#E5E5E3] dark:border-white/[0.12] px-4 sm:px-8 lg:px-14"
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
              04 / Talents
            </p>
            <h2
              id="talents-heading"
              className="text-3xl sm:text-4xl font-medium tracking-[-0.035em] text-[#0A0A0A] dark:text-white leading-[1.1]"
            >
              Verified Engineering Directory
            </h2>
          </div>

          <div className="lg:col-span-5 p-8 sm:p-12 flex items-center bg-[#F7F7F5]/40 dark:bg-[#111111]/40">
            <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
              Engineer dan desainer produk dengan rekam jejak penyelesaian milestone terverifikasi.
            </p>
          </div>
        </motion.div>

        {/* 2. Spacious 2-Column Geometric Directory (Zero Bio Clutter) */}
        <div className="bg-white dark:bg-[#0A0A0A] grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 divide-[#E5E5E3] dark:divide-white/[0.12]">
          {talents.map((talent, idx) => {
            const isInvited = invitedTalentIds.includes(talent.id);

            return (
              <motion.article
                key={talent.id}
                initial={{ opacity: 0, y: 24, filter: 'blur(4px)' }}
                whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                viewport={{ once: false, amount: 0.18 }}
                transition={{ duration: 0.5, delay: (idx % 2) * 0.08, ease: EASE_OUT }}
                className={`p-8 sm:p-12 flex flex-col justify-between gap-10 hover:bg-[#F7F7F5]/50 dark:hover:bg-white/[0.015] transition-colors border-[#E5E5E3] dark:border-white/[0.12] ${
                  idx < 2 ? 'md:border-b' : ''
                } ${idx % 2 === 0 ? 'md:border-r' : ''}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-4 font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-4">
                    <span>{talent.location}</span>
                    <span className="text-[#0A0A0A] dark:text-white font-medium">
                      {talent.onTimeRate} On-Time
                    </span>
                  </div>

                  <h3 className="text-xl font-medium tracking-[-0.025em] text-[#0A0A0A] dark:text-white">
                    {talent.name}
                  </h3>
                  <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1 mb-5">
                    {talent.role}
                  </p>

                  <div className="font-mono text-xs text-neutral-400 dark:text-neutral-500 truncate">
                    {talent.skills.join(' · ')}
                  </div>
                </div>

                <div className="pt-5 border-t border-[#E5E5E3] dark:border-white/[0.1] flex items-center justify-between gap-4">
                  <div className="font-mono text-sm sm:text-base font-medium text-[#0A0A0A] dark:text-white tabular-nums">
                    {formatRupiah(talent.minProjectRate)}
                  </div>

                  <button
                    type="button"
                    aria-label={
                      isInvited
                        ? `Undangan Tender Terkirim ke ${talent.name}`
                        : `Undang Bid Proyek ${talent.name}`
                    }
                    onClick={() => onInviteTalent(talent)}
                    className="min-h-[40px] px-2 -mr-2 text-xs font-mono font-medium text-[#0A0A0A] dark:text-white hover:opacity-70 transition-opacity inline-flex items-center gap-1.5"
                  >
                    {isInvited ? (
                      <>
                        <Check aria-hidden="true" className="w-3.5 h-3.5" />
                        <span>Terkirim</span>
                      </>
                    ) : (
                      <>
                        <span>Undang Bid</span>
                        <ArrowUpRight aria-hidden="true" className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
