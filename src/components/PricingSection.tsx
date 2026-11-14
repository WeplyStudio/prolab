import React from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import { motion } from 'motion/react';

interface PricingSectionProps {
  onOpenPostProject: () => void;
  onJumpToExplorer: () => void;
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const PricingSection: React.FC<PricingSectionProps> = ({
  onOpenPostProject,
  onJumpToExplorer,
}) => {
  return (
    <section
      id="pricing"
      aria-labelledby="pricing-heading"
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
              05 / Pricing
            </p>
            <h2
              id="pricing-heading"
              className="text-3xl sm:text-4xl font-medium tracking-[-0.035em] text-[#0A0A0A] dark:text-white leading-[1.1]"
            >
              Pay Only When Milestones Ship
            </h2>
          </div>

          <div className="lg:col-span-5 p-8 sm:p-12 flex items-center bg-[#F7F7F5]/40 dark:bg-[#111111]/40">
            <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
              Tanpa biaya langganan bulanan. Komisi hanya dipotong saat deliverable disetujui.
            </p>
          </div>
        </motion.div>

        {/* 2. Spacious 2-Column Asymmetric Pricing Split */}
        <div className="bg-white dark:bg-[#0A0A0A] grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#E5E5E3] dark:divide-white/[0.12]">
          {/* Tier 01 (Span 7): Standard Marketplace & Escrow */}
          <motion.article
            initial={{ opacity: 0, y: 24, filter: 'blur(4px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.55, ease: EASE_OUT }}
            className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-between gap-10"
          >
            <div>
              <div className="font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-4">
                Standard Marketplace
              </div>

              <div className="flex flex-wrap items-baseline gap-4 mb-6">
                <span className="font-mono text-4xl sm:text-5xl font-medium tracking-[-0.04em] text-[#0A0A0A] dark:text-white tabular-nums">
                  Rp 0
                </span>
                <span className="font-mono text-xs text-neutral-500 dark:text-neutral-400">
                  Biaya Posting · Flat <strong className="text-[#0A0A0A] dark:text-white">5%</strong> Komisi Milestone
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-[#E5E5E3] dark:border-white/[0.1] text-sm text-neutral-600 dark:text-neutral-300">
                <div className="flex items-start gap-2.5">
                  <Check aria-hidden="true" className="w-4 h-4 text-[#0A0A0A] dark:text-white shrink-0 mt-0.5" />
                  <span>Proteksi Escrow 3 Tahap</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Check aria-hidden="true" className="w-4 h-4 text-[#0A0A0A] dark:text-white shrink-0 mt-0.5" />
                  <span>Pencairan BI-FAST Instan</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Check aria-hidden="true" className="w-4 h-4 text-[#0A0A0A] dark:text-white shrink-0 mt-0.5" />
                  <span>100% Hak Milik Source Code</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Check aria-hidden="true" className="w-4 h-4 text-[#0A0A0A] dark:text-white shrink-0 mt-0.5" />
                  <span>Garansi Produk 14 Hari</span>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-[#E5E5E3] dark:border-white/[0.1] flex items-center justify-between gap-4">
              <span className="font-mono text-xs text-neutral-400 dark:text-neutral-500">
                Refund 100% jika tender batal
              </span>
              <button
                type="button"
                onClick={onOpenPostProject}
                className="min-h-[44px] px-6 py-2.5 bg-[#0A0A0A] dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-[#0A0A0A] font-mono text-xs font-medium transition-colors inline-flex items-center gap-2"
              >
                <span>Post a Project</span>
                <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
              </button>
            </div>
          </motion.article>

          {/* Tier 02 (Span 5): Enterprise Procurement */}
          <motion.article
            initial={{ opacity: 0, y: 24, filter: 'blur(4px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.1, ease: EASE_OUT }}
            className="lg:col-span-5 p-8 sm:p-12 bg-[#F7F7F5]/50 dark:bg-[#111111]/50 flex flex-col justify-between gap-10"
          >
            <div>
              <div className="font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-4">
                Enterprise Procurement
              </div>

              <div className="flex items-baseline gap-2 mb-6">
                <span className="font-mono text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[#0A0A0A] dark:text-white tabular-nums">
                  Rp 15 Jt
                </span>
                <span className="font-mono text-xs text-neutral-400 dark:text-neutral-500">
                  / min kontrak
                </span>
              </div>

              <div className="space-y-3 pt-6 border-t border-[#E5E5E3] dark:border-white/[0.1] text-sm text-neutral-600 dark:text-neutral-300">
                <div className="flex items-start gap-2.5">
                  <Check aria-hidden="true" className="w-4 h-4 text-neutral-500 shrink-0 mt-0.5" />
                  <span>Faktur Pajak PPN 11% &amp; PKS</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Check aria-hidden="true" className="w-4 h-4 text-neutral-500 shrink-0 mt-0.5" />
                  <span>NDA Dua Arah &amp; Audit Kode</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Check aria-hidden="true" className="w-4 h-4 text-neutral-500 shrink-0 mt-0.5" />
                  <span>Dedicated Account Manager</span>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-[#E5E5E3] dark:border-white/[0.1] flex items-center justify-between gap-4">
              <span className="font-mono text-xs text-neutral-400 dark:text-neutral-500">
                SLA Korporat
              </span>
              <button
                type="button"
                onClick={onJumpToExplorer}
                className="min-h-[44px] px-2 -mr-2 font-mono text-xs font-medium text-[#0A0A0A] dark:text-white hover:opacity-70 transition-opacity inline-flex items-center gap-1.5"
              >
                <span>Lihat Tender</span>
                <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
              </button>
            </div>
          </motion.article>
        </div>
      </div>
    </section>
  );
};
