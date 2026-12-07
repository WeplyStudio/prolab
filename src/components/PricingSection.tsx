import React from 'react';
import { ArrowUpRight, BadgeCheck, Check } from 'lucide-react';
import { motion } from 'motion/react';
import { FreelancerSubscriptionPlanId } from '../types/prolab';
import { FREELANCER_SUBSCRIPTION_PLANS } from '../utils/marketplaceLogic';

interface PricingSectionProps {
  onOpenProlabMake: () => void;
  onSelectFreelancerPlan: (planId: FreelancerSubscriptionPlanId) => void;
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const PricingSection: React.FC<PricingSectionProps> = ({
  onOpenProlabMake,
  onSelectFreelancerPlan,
}) => {
  return (
    <section
      id="pricing"
      aria-labelledby="pricing-heading"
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

        {/* 1. Spacious 2-Column Geometric Section Header (Freelancer Focus) */}
        <motion.div
          initial={{ opacity: 0, y: 22, filter: 'blur(4px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: false, amount: 0.25 }}
          transition={{ duration: 0.55, ease: EASE_OUT }}
          className="grid grid-cols-1 lg:grid-cols-12 border-b border-[#E5E5E3] dark:border-white/[0.12]"
        >
          <div className="lg:col-span-7 p-8 sm:p-12 lg:border-r border-b lg:border-b-0 border-[#E5E5E3] dark:border-white/[0.12]">
            <p className="font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-3">
              04 / Pricing
            </p>
            <h2
              id="pricing-heading"
              className="text-3xl sm:text-4xl font-medium tracking-[-0.035em] text-[#0A0A0A] dark:text-white leading-[1.1]"
            >
              Paket Freelancer
            </h2>
          </div>

          <div className="lg:col-span-5 p-8 sm:p-12 flex flex-col justify-center gap-4 bg-[#F7F7F5]/40 dark:bg-[#111111]/40">
            <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
              Tingkatkan peluang menang proyek hingga 50% dengan Badge Terverifikasi.
            </p>
          </div>
        </motion.div>

        {/* 2. 3-Column Geometric Freelancer Subscription Grid (79K / 199K / 399K) */}
        <div className="bg-white dark:bg-[#0A0A0A] grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E5E5E3] dark:divide-white/[0.12]">
          {FREELANCER_SUBSCRIPTION_PLANS.map((plan, idx) => {
            const isHighlighted = plan.id === 'freelancer_199k';
            return (
              <motion.article
                key={plan.id}
                initial={{ opacity: 0, y: 20, filter: 'blur(4px)' }}
                whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                viewport={{ once: false, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.06, ease: EASE_OUT }}
                className={`p-8 sm:p-10 flex flex-col justify-between gap-8 ${
                  isHighlighted
                    ? 'bg-[#F7F7F5] dark:bg-[#141414]'
                    : 'bg-white dark:bg-[#0A0A0A]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-mono text-xs text-neutral-500 dark:text-neutral-400">
                      {plan.name}
                    </span>
                    <span className="font-mono text-[10px] px-2 py-0.5 border border-[#0A0A0A] dark:border-white text-[#0A0A0A] dark:text-white inline-flex items-center gap-1">
                      <BadgeCheck aria-hidden="true" className="w-3 h-3" />
                      <span>VERIFIED</span>
                    </span>
                  </div>

                  <div className="flex items-baseline gap-2 mb-2">
                    <span className="font-mono text-4xl sm:text-5xl font-medium tracking-[-0.04em] text-[#0A0A0A] dark:text-white tabular-nums">
                      {plan.priceLabel}
                    </span>
                    <span className="font-mono text-xs text-neutral-400 dark:text-neutral-500">
                      / bulan
                    </span>
                  </div>

                  <div className="font-mono text-xs font-semibold text-[#0A0A0A] dark:text-white pb-5 mb-5 border-b border-[#E5E5E3] dark:border-white/[0.12]">
                    {plan.winRateLabel}
                  </div>

                  <div className="space-y-3 text-xs sm:text-sm text-neutral-600 dark:text-neutral-300">
                    {plan.features.map((feat) => (
                      <div key={feat} className="flex items-start gap-2.5">
                        <Check
                          aria-hidden="true"
                          className="w-4 h-4 text-[#0A0A0A] dark:text-white shrink-0 mt-0.5"
                        />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-5 border-t border-[#E5E5E3] dark:border-white/[0.1]">
                  <button
                    type="button"
                    onClick={() => onSelectFreelancerPlan(plan.id)}
                    className={`min-h-[46px] w-full px-5 py-3 font-mono text-xs font-medium transition-colors flex items-center justify-between ${
                      isHighlighted
                        ? 'bg-[#0A0A0A] dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-[#0A0A0A]'
                        : 'border border-[#0A0A0A] dark:border-white text-[#0A0A0A] dark:text-white hover:bg-[#0A0A0A] hover:text-white dark:hover:bg-white dark:hover:text-[#0A0A0A]'
                    }`}
                  >
                    <span>Pilih Paket</span>
                    <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* 3. ProlabMake Cross-Link Bar for Project Creators */}
        <div className="border-t border-[#E5E5E3] dark:border-white/[0.12] bg-[#F7F7F5]/60 dark:bg-[#111111]/60 p-6 sm:px-12 sm:py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="font-mono text-[11px] text-neutral-400">
              PEMBUAT PROYEK
            </div>
            <div className="text-sm sm:text-base font-medium text-[#0A0A0A] dark:text-white mt-0.5">
              Paket khusus klien tersedia di Prolab.
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenProlabMake}
            className="min-h-[44px] px-5 py-2.5 bg-[#0A0A0A] dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-[#0A0A0A] font-mono text-xs font-medium transition-colors inline-flex items-center gap-2 shrink-0"
          >
            <span>Prolab</span>
            <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
