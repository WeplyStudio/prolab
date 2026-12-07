import React, { useEffect } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  BadgeCheck,
  Check,
  Crown,
  ShieldAlert,
} from 'lucide-react';
import { motion } from 'motion/react';
import { SubscriptionPlanId, TalentProfile } from '../types/prolab';
import {
  formatCompactRupiah,
  formatRupiah,
  getFreelancerBadges,
  SUBSCRIPTION_PLANS,
} from '../utils/marketplaceLogic';

interface ProlabMakePageProps {
  talents: TalentProfile[];
  onBackToFreelancerLanding: () => void;
  onOpenCreateProject: () => void;
  onSelectCreatorPlan: (planId: SubscriptionPlanId) => void;
  onOpenTalentProfile: (id: string, slugOrName: string) => void;
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const ProlabMakePage: React.FC<ProlabMakePageProps> = ({
  talents,
  onBackToFreelancerLanding,
  onOpenCreateProject,
  onSelectCreatorPlan,
  onOpenTalentProfile,
}) => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const scrollToPricing = () => {
    const el = document.getElementById('make-pricing');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="w-full">
      {/* Top Route Strip */}
      <div className="w-full border-b border-[#E5E5E3] dark:border-white/[0.12] px-4 sm:px-8 lg:px-14 bg-[#F7F7F5]/60 dark:bg-[#111111]/60">
        <div className="max-w-[1160px] mx-auto border-x border-[#E5E5E3] dark:border-white/[0.12] px-6 sm:px-12 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToFreelancerLanding}
            className="min-h-[38px] inline-flex items-center gap-2 font-mono text-xs text-[#0A0A0A] dark:text-white hover:opacity-70 transition-opacity"
          >
            <ArrowLeft aria-hidden="true" className="w-4 h-4" />
            <span>Kembali</span>
          </button>

          <div className="font-mono text-xs text-neutral-500 dark:text-neutral-400">
            <strong className="text-[#0A0A0A] dark:text-white">ProlabMake</strong>
          </div>
        </div>
      </div>

      {/* 1. ProlabMake Hero Section */}
      <section className="w-full border-b border-[#E5E5E3] dark:border-white/[0.12] px-4 sm:px-8 lg:px-14 overflow-hidden">
        <div className="max-w-[1160px] mx-auto border-x border-[#E5E5E3] dark:border-white/[0.12] relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE_OUT }}
              className="lg:col-span-7 p-8 sm:p-12 lg:p-16 flex flex-col justify-between gap-10 border-b lg:border-b-0 lg:border-r border-[#E5E5E3] dark:border-white/[0.12]"
            >
              <div>
                <div className="font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-4">
                  PROLABMAKE
                </div>
                <h1
                  style={{ textWrap: 'balance' }}
                  className="text-4xl sm:text-5xl lg:text-[52px] font-medium tracking-[-0.04em] text-[#0A0A0A] dark:text-white leading-[1.06] mb-6"
                >
                  Buat Proyek, Atur Batas Gaji, Rekrut Talenta.
                </h1>
                <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-400 leading-[1.65] max-w-xl">
                  Tentukan role tim, pasang batas gaji bid hingga Rp 500K/jam, dan pilih pembayaran Manual 0% atau Escrow mulai 0,75%.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenCreateProject}
                  className="min-h-[48px] px-6 py-3 bg-[#0A0A0A] dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-[#0A0A0A] font-mono text-xs font-semibold transition-colors inline-flex items-center gap-2"
                >
                  <span>Buat Proyek</span>
                  <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={scrollToPricing}
                  className="min-h-[48px] px-6 py-3 border border-[#0A0A0A] dark:border-white text-[#0A0A0A] dark:text-white hover:bg-[#F7F7F5] dark:hover:bg-[#161616] font-mono text-xs font-medium transition-colors"
                >
                  Lihat Harga
                </button>
              </div>
            </motion.div>

            {/* Right 2x2 Architectural Spec Grid */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2">
              <div className="p-8 flex flex-col justify-between border-b sm:border-r border-[#E5E5E3] dark:border-white/[0.12]">
                <span className="font-mono text-[11px] text-neutral-400">Batas Gaji Bid</span>
                <div className="font-mono text-2xl sm:text-3xl font-medium tracking-[-0.03em] text-[#0A0A0A] dark:text-white my-5 tabular-nums">
                  &gt;30K - 500K
                </div>
                <span className="text-xs text-neutral-500">
                  Tarif per jam terkontrol
                </span>
              </div>

              <div className="p-8 flex flex-col justify-between border-b border-[#E5E5E3] dark:border-white/[0.12] bg-[#F7F7F5]/50 dark:bg-[#111111]/50">
                <span className="font-mono text-[11px] text-neutral-400">Fee Escrow / Manual</span>
                <div className="font-mono text-2xl sm:text-3xl font-medium tracking-[-0.03em] text-[#0A0A0A] dark:text-white my-5 tabular-nums">
                  0,75% / 0%
                </div>
                <span className="text-xs text-neutral-500">
                  Escrow mulai 0,75% · Manual 0%
                </span>
              </div>

              <div className="p-8 flex flex-col justify-between border-b sm:border-b-0 sm:border-r border-[#E5E5E3] dark:border-white/[0.12] bg-[#F7F7F5]/50 dark:bg-[#111111]/50">
                <span className="font-mono text-[11px] text-neutral-400">Verifikasi Talenta</span>
                <div className="font-mono text-2xl sm:text-3xl font-medium tracking-[-0.03em] text-[#0A0A0A] dark:text-white my-5">
                  PRO &amp; VIP
                </div>
                <span className="text-xs text-neutral-500">
                  Riwayat proyek &amp; rating transparan
                </span>
              </div>

              <div className="p-8 bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] flex flex-col justify-between gap-5">
                <div className="text-lg font-medium leading-snug">
                  Fee Escrow mulai 0,75% dan kuota tanpa batas.
                </div>
                <button
                  type="button"
                  onClick={scrollToPricing}
                  className="min-h-[42px] pt-4 border-t border-white/20 dark:border-black/15 flex items-center justify-between font-mono text-xs font-medium"
                >
                  <span>Lihat Paket</span>
                  <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Alur Kerja Pembuat Proyek */}
      <section className="w-full border-b border-[#E5E5E3] dark:border-white/[0.12] px-4 sm:px-8 lg:px-14">
        <div className="max-w-[1160px] mx-auto border-x border-[#E5E5E3] dark:border-white/[0.12]">
          <div className="p-8 sm:p-12 border-b border-[#E5E5E3] dark:border-white/[0.12]">
            <p className="font-mono text-xs text-neutral-400 mb-2">
              01 / WORKFLOW PROLABMAKE
            </p>
            <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.03em] text-[#0A0A0A] dark:text-white">
              Empat Langkah Rekrutmen Proyek yang Terukur
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 divide-[#E5E5E3] dark:divide-white/[0.12]">
            {[
              {
                num: '01',
                title: 'Atur Role & Batas Gaji Bid',
                desc: 'Pilih Frontend, Backend, Fullstack, UI/UX, Marketing, atau 1 orang saja. Pasang batas maksimal gaji bid di atas Rp 30.000/jam hingga Rp 500.000/jam.',
              },
              {
                num: '02',
                title: 'Tinjau Profil & Lencana Talenta',
                desc: 'Periksa pengalaman, riwayat nilai proyek, rating klien, serta badge Terverifikasi, PRO (>100 Jt), atau VIP (>1 M).',
              },
              {
                num: '03',
                title: 'Open Bid atau Rekrut Langsung',
                desc: 'Pilih Pembayaran Manual gratis 0% fee atau Escrow (Rekber) mulai 0,75% di Unlimited hingga 5,0% / 3,5% di Starter.',
              },
              {
                num: '04',
                title: 'Selesaikan & Beri Rating',
                desc: 'Setelah proyek tuntas, tandai selesai di Dashboard dan berikan rating 1-5 bintang serta ulasan yang tercatat permanen pada profil freelancer.',
              },
            ].map((step, idx) => (
              <div
                key={step.num}
                className={`p-6 sm:p-8 space-y-3 bg-white dark:bg-[#0A0A0A] border-[#E5E5E3] dark:border-white/[0.12] ${
                  idx % 2 === 0 ? 'md:border-r' : 'md:border-r-0'
                } ${idx < 2 ? 'md:border-b lg:border-b-0' : ''} ${
                  idx < 3 ? 'lg:border-r' : 'lg:border-r-0'
                }`}
              >
                <div className="font-mono text-xs text-neutral-400">{step.num}</div>
                <h3 className="text-base font-medium text-[#0A0A0A] dark:text-white">
                  {step.title}
                </h3>
                <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Pricing Khusus Pembuat Proyek (ProlabMake) */}
      <section
        id="make-pricing"
        aria-labelledby="make-pricing-heading"
        className="w-full scroll-mt-20 border-b border-[#E5E5E3] dark:border-white/[0.12] px-4 sm:px-8 lg:px-14"
      >
        <div className="max-w-[1160px] mx-auto border-x border-[#E5E5E3] dark:border-white/[0.12]">
          <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-[#E5E5E3] dark:border-white/[0.12]">
            <div className="lg:col-span-7 p-8 sm:p-12 lg:border-r border-b lg:border-b-0 border-[#E5E5E3] dark:border-white/[0.12]">
              <p className="font-mono text-xs text-neutral-400 mb-3">
                02 / PRICING
              </p>
              <h2
                id="make-pricing-heading"
                className="text-3xl sm:text-4xl font-medium tracking-[-0.035em] text-[#0A0A0A] dark:text-white leading-[1.1]"
              >
                Paket ProlabMake
              </h2>
            </div>

            <div className="lg:col-span-5 p-8 sm:p-12 flex items-center bg-[#F7F7F5]/40 dark:bg-[#111111]/40">
              <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
                Pembayaran Manual 0% di semua paket. Escrow mulai 0,75% flat di paket Unlimited.
              </p>
            </div>
          </div>

          {/* 4-Column Pricing Cards */}
          <div className="bg-white dark:bg-[#0A0A0A] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 divide-[#E5E5E3] dark:divide-white/[0.12] border-b border-[#E5E5E3] dark:border-white/[0.12]">
            {SUBSCRIPTION_PLANS.map((plan, idx) => {
              const isHighlighted = plan.id === 'growth_329k';
              return (
                <article
                  key={plan.id}
                  className={`p-6 sm:p-8 flex flex-col justify-between gap-8 border-[#E5E5E3] dark:border-white/[0.12] ${
                    idx % 2 === 0 ? 'md:border-r' : 'md:border-r-0'
                  } ${idx < 2 ? 'md:border-b lg:border-b-0' : ''} ${
                    idx < 3 ? 'lg:border-r' : 'lg:border-r-0'
                  } ${
                    isHighlighted
                      ? 'bg-[#F7F7F5] dark:bg-[#141414]'
                      : 'bg-white dark:bg-[#0A0A0A]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="font-mono text-xs font-semibold text-[#0A0A0A] dark:text-white">
                        {plan.name}
                      </span>
                    </div>
                    <div className="text-[11px] text-neutral-500 dark:text-neutral-400 mb-4">
                      {plan.targetAudience}
                    </div>

                    <div className="flex items-baseline gap-1.5 mb-2">
                      <span className="font-mono text-2xl sm:text-3xl font-medium tracking-[-0.04em] text-[#0A0A0A] dark:text-white tabular-nums">
                        {plan.priceLabel}
                      </span>
                      <span className="font-mono text-[11px] text-neutral-400">
                        {plan.priceMonthly > 0 ? '/ bulan' : '/ selamanya'}
                      </span>
                    </div>

                    <div className="font-mono text-xs font-medium text-[#0A0A0A] dark:text-white pb-4 mb-4 border-b border-[#E5E5E3] dark:border-white/[0.12]">
                      {plan.quotaLabel}
                    </div>

                    <div className="space-y-2 pb-4 mb-4 border-b border-[#E5E5E3] dark:border-white/[0.12] text-xs">
                      <div>
                        <span className="font-mono text-[10px] text-neutral-400 block">
                          FEE ESCROW (REKBER)
                        </span>
                        <span className="font-mono text-xs font-medium text-[#0A0A0A] dark:text-white">
                          {plan.escrowFeeSummary}
                        </span>
                      </div>
                      <div>
                        <span className="font-mono text-[10px] text-neutral-400 block">
                          PEMBAYARAN MANUAL
                        </span>
                        <span className="text-xs text-neutral-600 dark:text-neutral-300">
                          {plan.manualPaymentLabel}
                        </span>
                      </div>
                      <div className="pt-1.5 grid grid-cols-1 gap-1.5 border-t border-[#E5E5E3]/70 dark:border-white/[0.08]">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] text-neutral-400">BOOST</span>
                          <span className="font-mono text-[11px] font-medium text-[#0A0A0A] dark:text-white">
                            {plan.boostCredits > 0 ? `${plan.boostCredits} kredit` : '-'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] text-neutral-400">TEAM</span>
                          <span className="font-mono text-[11px] font-medium text-[#0A0A0A] dark:text-white">
                            {plan.maxTeamAccounts >= 3 ? `Maks ${plan.maxTeamAccounts} akun` : 'Solo'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] text-neutral-400">AUTO CONTRACT</span>
                          <span className="font-mono text-[11px] font-medium text-[#0A0A0A] dark:text-white">
                            {plan.contractCredits > 0 ? `${plan.contractCredits} kontrak` : '-'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2.5 text-xs text-neutral-600 dark:text-neutral-300">
                      {plan.features.map((feat) => (
                        <div key={feat} className="flex items-start gap-2">
                          <Check
                            aria-hidden="true"
                            className="w-3.5 h-3.5 text-[#0A0A0A] dark:text-white shrink-0 mt-0.5"
                          />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-5 border-t border-[#E5E5E3] dark:border-white/[0.1]">
                    <button
                      type="button"
                      onClick={() => onSelectCreatorPlan(plan.id)}
                      className={`min-h-[44px] w-full px-4 py-2.5 font-mono text-xs font-medium transition-colors flex items-center justify-between ${
                        plan.priceMonthly > 0
                          ? 'bg-[#0A0A0A] dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-[#0A0A0A]'
                          : 'border border-[#0A0A0A] dark:border-white text-[#0A0A0A] dark:text-white hover:bg-[#0A0A0A] hover:text-white dark:hover:bg-white dark:hover:text-[#0A0A0A]'
                      }`}
                    >
                      <span>
                        {plan.priceMonthly === 0 ? 'Mulai Gratis' : `Pilih ${plan.name}`}
                      </span>
                      <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Full 6-Aspect Comparison Matrix Table */}
          <div className="overflow-x-auto bg-white dark:bg-[#0A0A0A]">
            <table className="w-full min-w-[780px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E5E3] dark:border-white/[0.12] bg-[#F7F7F5]/60 dark:bg-[#111111]">
                  <th className="py-4 px-6 font-mono text-xs font-medium text-neutral-500 w-[18%]">
                    Aspek
                  </th>
                  {SUBSCRIPTION_PLANS.map((plan) => (
                    <th
                      key={plan.id}
                      className="py-4 px-5 font-mono text-xs font-semibold text-[#0A0A0A] dark:text-white border-l border-[#E5E5E3] dark:border-white/[0.12] w-[20.5%]"
                    >
                      {plan.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E3] dark:divide-white/[0.12] text-xs">
                <tr>
                  <td className="py-4 px-6 font-medium text-[#0A0A0A] dark:text-white align-top">
                    Harga Langganan
                  </td>
                  {SUBSCRIPTION_PLANS.map((plan) => (
                    <td
                      key={plan.id}
                      className="py-4 px-5 border-l border-[#E5E5E3] dark:border-white/[0.12] align-top"
                    >
                      <span className="font-mono font-semibold text-[#0A0A0A] dark:text-white">
                        {plan.priceLabel}
                      </span>{' '}
                      <span className="text-neutral-500">
                        {plan.priceMonthly > 0 ? '/ bulan' : '/ selamanya'}
                      </span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-4 px-6 font-medium text-[#0A0A0A] dark:text-white align-top">
                    Target Utama
                  </td>
                  {SUBSCRIPTION_PLANS.map((plan) => (
                    <td
                      key={plan.id}
                      className="py-4 px-5 border-l border-[#E5E5E3] dark:border-white/[0.12] text-neutral-600 dark:text-neutral-300 align-top"
                    >
                      {plan.targetAudience}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-4 px-6 font-medium text-[#0A0A0A] dark:text-white align-top">
                    Kuota Proyek
                  </td>
                  {SUBSCRIPTION_PLANS.map((plan) => (
                    <td
                      key={plan.id}
                      className="py-4 px-5 border-l border-[#E5E5E3] dark:border-white/[0.12] font-mono text-[#0A0A0A] dark:text-white align-top"
                    >
                      {plan.quotaLabel}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-4 px-6 font-medium text-[#0A0A0A] dark:text-white align-top">
                    Fee Escrow (Rekber)
                  </td>
                  {SUBSCRIPTION_PLANS.map((plan) => (
                    <td
                      key={plan.id}
                      className="py-4 px-5 border-l border-[#E5E5E3] dark:border-white/[0.12] align-top text-neutral-700 dark:text-neutral-300"
                    >
                      {plan.id === 'free' ? (
                        <div className="space-y-1">
                          <div>
                            <strong className="font-mono text-[#0A0A0A] dark:text-white">5,0%</strong>{' '}
                            Open Bidding
                          </div>
                          <div>
                            <strong className="font-mono text-[#0A0A0A] dark:text-white">3,5%</strong>{' '}
                            Rekrut Langsung
                          </div>
                        </div>
                      ) : (
                        <span className="font-mono font-medium text-[#0A0A0A] dark:text-white">
                          {plan.escrowFeeSummary}
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-4 px-6 font-medium text-[#0A0A0A] dark:text-white align-top">
                    Pembayaran Manual
                  </td>
                  {SUBSCRIPTION_PLANS.map((plan) => (
                    <td
                      key={plan.id}
                      className="py-4 px-5 border-l border-[#E5E5E3] dark:border-white/[0.12] text-neutral-600 dark:text-neutral-300 align-top"
                    >
                      {plan.manualPaymentLabel}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-4 px-6 font-medium text-[#0A0A0A] dark:text-white align-top">
                    Project Boost
                  </td>
                  {SUBSCRIPTION_PLANS.map((plan) => (
                    <td
                      key={plan.id}
                      className="py-4 px-5 border-l border-[#E5E5E3] dark:border-white/[0.12] font-mono text-[#0A0A0A] dark:text-white align-top"
                    >
                      {plan.boostLabel}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-4 px-6 font-medium text-[#0A0A0A] dark:text-white align-top">
                    Fitur Team
                  </td>
                  {SUBSCRIPTION_PLANS.map((plan) => (
                    <td
                      key={plan.id}
                      className="py-4 px-5 border-l border-[#E5E5E3] dark:border-white/[0.12] font-mono text-[#0A0A0A] dark:text-white align-top"
                    >
                      {plan.teamLabel}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-4 px-6 font-medium text-[#0A0A0A] dark:text-white align-top">
                    Auto Generate Contract
                  </td>
                  {SUBSCRIPTION_PLANS.map((plan) => (
                    <td
                      key={plan.id}
                      className="py-4 px-5 border-l border-[#E5E5E3] dark:border-white/[0.12] font-mono text-[#0A0A0A] dark:text-white align-top"
                    >
                      {plan.contractLabel}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-4 px-6 font-medium text-[#0A0A0A] dark:text-white align-top">
                    Benefit Utama
                  </td>
                  {SUBSCRIPTION_PLANS.map((plan) => (
                    <td
                      key={plan.id}
                      className="py-4 px-5 border-l border-[#E5E5E3] dark:border-white/[0.12] text-neutral-600 dark:text-neutral-300 align-top"
                    >
                      <ul className="space-y-2">
                        {plan.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-1.5 leading-relaxed">
                            <span aria-hidden="true" className="text-[#0A0A0A] dark:text-white">
                              •
                            </span>
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 4. Kebijakan Moderasi Konten Anti Judi & Pornografi */}
      <section className="w-full border-b border-[#E5E5E3] dark:border-white/[0.12] px-4 sm:px-8 lg:px-14">
        <div className="max-w-[1160px] mx-auto border-x border-[#E5E5E3] dark:border-white/[0.12] grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#E5E5E3] dark:divide-white/[0.12]">
          <div className="lg:col-span-5 p-8 sm:p-12 bg-[#F7F7F5]/50 dark:bg-[#111111]/50 space-y-3">
            <div className="font-mono text-xs text-neutral-500 inline-flex items-center gap-1.5">
              <ShieldAlert aria-hidden="true" className="w-4 h-4 text-[#0A0A0A] dark:text-white" />
              <span>03 / KEAMANAN &amp; MODERASI OTOMATIS</span>
            </div>
            <h2 className="text-2xl font-medium tracking-[-0.03em] text-[#0A0A0A] dark:text-white">
              Zero Tolerance untuk Konten Perjudian &amp; Pornografi
            </h2>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
              Setiap proyek yang diajukan di ProlabMake dipindai secara otomatis untuk menjaga ekosistem profesional yang aman dan legal.
            </p>
          </div>

          <div className="lg:col-span-7 p-8 sm:p-12 grid grid-cols-1 sm:grid-cols-2 gap-6 bg-white dark:bg-[#0A0A0A]">
            <div className="p-5 border border-[#E5E5E3] dark:border-white/[0.14] space-y-2">
              <div className="font-mono text-xs font-semibold text-[#0A0A0A] dark:text-white">
                PELANGGARAN PERTAMA
              </div>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                Proyek langsung diblokir, peringatan keras muncul pada akun, dan kuota proyek bulanan Anda tetap berkurang 1 meskipun proyek tidak berjalan.
              </p>
            </div>
            <div className="p-5 border border-[#0A0A0A] dark:border-white space-y-2">
              <div className="font-mono text-xs font-semibold text-[#0A0A0A] dark:text-white">
                PELANGGARAN BERULANG BULAN BERIKUTNYA
              </div>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                Sistem mengirim email pemberitahuan penghapusan akun 3 hari sejak email diterima, dan email diblacklist permanen dari seluruh layanan Prolab dalam role apa pun.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Preview Freelancer Profiles (/profile/id:slug) */}
      <section className="w-full border-b border-[#E5E5E3] dark:border-white/[0.12] px-4 sm:px-8 lg:px-14">
        <div className="max-w-[1160px] mx-auto border-x border-[#E5E5E3] dark:border-white/[0.12]">
          <div className="p-8 sm:p-12 border-b border-[#E5E5E3] dark:border-white/[0.12] flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="font-mono text-xs text-neutral-400 mb-2">
                04 / INSPEKSI PROFIL TALENTA
              </div>
              <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.03em] text-[#0A0A0A] dark:text-white">
                Periksa Pengalaman, Riwayat Proyek &amp; Badge Sebelum Merekrut
              </h2>
            </div>
            <button
              type="button"
              onClick={onOpenCreateProject}
              className="font-mono text-xs text-[#0A0A0A] dark:text-white underline underline-offset-4"
            >
              Rekrut Tim
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 divide-[#E5E5E3] dark:divide-white/[0.12]">
            {talents.map((t, idx) => {
              const badges = getFreelancerBadges({
                freelancerPlan: t.freelancerPlan,
                totalProjectEarnings: t.totalProjectEarnings,
              });
              return (
                <article
                  key={t.id}
                  className={`p-6 sm:p-7 flex flex-col justify-between gap-6 bg-white dark:bg-[#0A0A0A] border-[#E5E5E3] dark:border-white/[0.12] ${
                    idx % 2 === 0 ? 'md:border-r' : 'md:border-r-0'
                  } ${idx < 2 ? 'md:border-b lg:border-b-0' : ''} ${
                    idx < 3 ? 'lg:border-r' : 'lg:border-r-0'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-1.5">
                      {badges.map((b) => (
                        <span
                          key={b.id}
                          className={`font-mono text-[10px] px-1.5 py-0.5 border inline-flex items-center gap-1 ${
                            b.id === 'vip_1b'
                              ? 'bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] border-[#0A0A0A] dark:border-white font-semibold'
                              : 'border-[#0A0A0A] dark:border-white text-[#0A0A0A] dark:text-white'
                          }`}
                        >
                          {b.id === 'vip_1b' ? (
                            <Crown aria-hidden="true" className="w-2.5 h-2.5" />
                          ) : b.id === 'pro_100m' ? (
                            <Award aria-hidden="true" className="w-2.5 h-2.5" />
                          ) : (
                            <BadgeCheck aria-hidden="true" className="w-2.5 h-2.5" />
                          )}
                          <span>{b.shortLabel}</span>
                        </span>
                      ))}
                    </div>

                    <div>
                      <h3 className="text-base font-medium text-[#0A0A0A] dark:text-white">
                        {t.name}
                      </h3>
                      <p className="text-xs text-neutral-500 mt-0.5">{t.role}</p>
                    </div>

                    <div className="font-mono text-[11px] text-neutral-500 space-y-1">
                      <div>Pengalaman: {t.experienceYears} Tahun</div>
                      <div>Total Proyek: {formatCompactRupiah(t.totalProjectEarnings)}</div>
                      <div>Tarif: {formatRupiah(t.hourlyRate)}/jam</div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenTalentProfile(t.id, t.slug)}
                    className="min-h-[40px] w-full px-3.5 py-2 border border-[#0A0A0A] dark:border-white text-[#0A0A0A] dark:text-white hover:bg-[#0A0A0A] hover:text-white dark:hover:bg-white dark:hover:text-[#0A0A0A] font-mono text-xs transition-colors flex items-center justify-between"
                  >
                    <span>Lihat Profil</span>
                    <ArrowUpRight aria-hidden="true" className="w-3.5 h-3.5" />
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
