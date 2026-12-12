import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';

interface BentoEscrowSectionProps {
  onExploreProducts: () => void;
  onOpenEscrowWallet: () => void;
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const BentoEscrowSection: React.FC<BentoEscrowSectionProps> = ({
  onOpenEscrowWallet,
}) => {
  return (
    <section
      id="how-it-works"
      aria-labelledby="bento-escrow-heading"
      className="max-w-[1040px] mx-auto px-6 pt-24 scroll-mt-20"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.65, ease: EASE_OUT }}
        className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 items-end mb-9"
      >
        <h2
          id="bento-escrow-heading"
          className="font-normal text-[clamp(28px,3.6vw,38px)] leading-[1.12] tracking-[-0.03em] text-[var(--ink)]"
        >
          Escrow yang aman sejak awal
        </h2>
        <p className="text-[var(--mute)] max-w-[420px] text-[15px]">
          Dana proyek ditahan di Rekening Bersama dan dicairkan per tahap sesuai deliverable yang disetujui.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-[1.1fr_1fr] gap-3">
        {/* Left Dark Panel with Warm Coral Orb */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: EASE_OUT }}
          className="prolab-panel-dark rounded-[24px] p-8 min-h-[340px] flex flex-col justify-end gap-2.5"
        >
          <h3 className="relative font-normal text-[26px] tracking-[-0.025em] text-white">
            Rekening Bersama otomatis
          </h3>
          <p className="relative text-[#bdb9b1] max-w-[360px] text-[15px]">
            Dana disimpan di Virtual Account terpisah sampai deliverable disetujui.
          </p>
          <div className="relative pt-3">
            <button
              type="button"
              onClick={onOpenEscrowWallet}
              className="inline-flex items-center gap-2 rounded-full bg-white text-[#0c0c0c] px-4 py-2 text-[13.5px] font-medium hover:opacity-90 active:scale-[0.97] transition-all"
            >
              <span>Buka Dompet Escrow</span>
              <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
            </button>
          </div>
        </motion.div>

        {/* Right Clean Surface Schedule Panel */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, delay: 0.08, ease: EASE_OUT }}
          className="bg-[var(--surface)] border border-[var(--line)] rounded-[24px] p-8 min-h-[340px] flex flex-col justify-between gap-6"
        >
          <h3 className="font-normal text-[26px] tracking-[-0.025em] text-[var(--ink)]">
            Pencairan terverifikasi admin
          </h3>

          <div className="grid gap-3">
            <div className="flex justify-between items-center text-[13.5px] text-[var(--mute)] border-b border-[var(--line)] pb-3">
              <span>Deposit otomatis</span>
              <b className="font-medium text-[var(--ink)]">24/7</b>
            </div>
            <div className="flex justify-between items-center text-[13.5px] text-[var(--mute)] border-b border-[var(--line)] pb-3">
              <span>Pencairan manual admin</span>
              <b className="font-medium text-[var(--ink)] tabular-nums">06:00 - 23:00 WIB</b>
            </div>
            <div className="flex justify-between items-center text-[13.5px] text-[var(--mute)] pb-1">
              <span>Hak milik kode</span>
              <b className="font-medium text-[var(--ink)]">100% di tangan Anda</b>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
