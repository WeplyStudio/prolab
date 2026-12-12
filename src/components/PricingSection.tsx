import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { FreelancerSubscriptionPlanId } from '../types/prolab';
import { FREELANCER_SUBSCRIPTION_PLANS } from '../utils/marketplaceLogic';

interface PricingSectionProps {
  onOpenProlabMake: () => void;
  onSelectFreelancerPlan: (planId: FreelancerSubscriptionPlanId) => void;
}

const handleSpotlightMove = (e: React.MouseEvent<HTMLElement>) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
};

export const PricingSection: React.FC<PricingSectionProps> = ({
  onOpenProlabMake,
  onSelectFreelancerPlan,
}) => {
  return (
    <section
      id="pricing"
      aria-labelledby="pricing-heading"
      className="max-w-[1040px] mx-auto px-6 pt-20 scroll-mt-20"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end mb-9">
        <h2
          id="pricing-heading"
          className="font-normal text-[clamp(28px,3.6vw,38px)] leading-[1.12] tracking-[-0.03em] text-[var(--ink)]"
        >
          Paket Freelancer ProJob
        </h2>
        <p className="text-[var(--mute)] max-w-[420px] text-[15px]">
          Tingkatkan peluang menang proyek hingga 50% dengan Badge Terverifikasi.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {FREELANCER_SUBSCRIPTION_PLANS.map((plan) => {
          const isHighlighted = plan.id === 'freelancer_199k';
          return (
            <article
              key={plan.id}
              onMouseMove={handleSpotlightMove}
              className={`prolab-spotlight rounded-[20px] p-6 sm:p-7 flex flex-col justify-between gap-6 border ${
                isHighlighted
                  ? 'bg-[var(--ink)] text-[var(--bg)] border-[var(--ink)]'
                  : 'bg-[var(--surface)] text-[var(--ink)] border-[var(--line)]'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[15px] font-medium">{plan.name}</span>
                  <span
                    className={`rounded-full text-[11px] px-2.5 py-0.5 font-medium ${
                      isHighlighted
                        ? 'bg-[#ff6a3d] text-white'
                        : 'bg-[var(--soft)] text-[var(--ink)]'
                    }`}
                  >
                    Verified
                  </span>
                </div>

                <div className="text-[34px] tracking-[-0.035em] leading-none tabular-nums">
                  {plan.priceLabel}{' '}
                  <small
                    className={`text-[13px] tracking-normal ${
                      isHighlighted ? 'opacity-65' : 'text-[var(--mute)]'
                    }`}
                  >
                    / bulan
                  </small>
                </div>

                <div className="text-[13.5px] font-medium pb-4 border-b border-current/15">
                  {plan.winRateLabel}
                </div>

                <ul
                  className={`space-y-2 text-[13.5px] ${
                    isHighlighted ? 'opacity-80' : 'text-[var(--mute)]'
                  }`}
                >
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="w-[5px] h-[5px] rounded-full bg-current mt-2 shrink-0"
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onSelectFreelancerPlan(plan.id)}
                className={`w-full rounded-full py-2.5 px-5 text-[14px] font-medium transition-opacity hover:opacity-85 flex items-center justify-between ${
                  isHighlighted
                    ? 'bg-[var(--bg)] text-[var(--ink)]'
                    : 'bg-[var(--btn)] text-[var(--btnink)]'
                }`}
              >
                <span>Pilih paket</span>
                <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
              </button>
            </article>
          );
        })}
      </div>

      {/* Cross-Link Card */}
      <div className="mt-5 bg-[var(--soft)] border border-[var(--line)] rounded-[24px] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[12px] text-[var(--mute)] block">Pembuat Proyek</span>
          <div className="text-[16px] font-medium text-[var(--ink)] mt-0.5">
            Paket khusus klien &amp; pembangun proyek tersedia di halaman utama Prolab.
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenProlabMake}
          className="rounded-full px-5 py-2.5 bg-[var(--btn)] text-[var(--btnink)] text-[14px] font-medium hover:opacity-85 transition-opacity inline-flex items-center gap-2 shrink-0"
        >
          <span>Lihat paket klien</span>
          <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
};
