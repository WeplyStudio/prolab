import React, { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';

interface BentoEscrowSectionProps {
  onExploreProducts: () => void;
  onOpenEscrowWallet: () => void;
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const BentoEscrowSection: React.FC<BentoEscrowSectionProps> = ({
  onOpenEscrowWallet,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  // Scroll-driven geometric transformations for the 3 architectural wireframes
  const innerCubeY = useTransform(scrollYProgress, [0, 0.5, 1], [10, -8, 10]);
  const orbitalRotateCw = useTransform(scrollYProgress, [0, 1], [-35, 45]);
  const orbitalRotateCcw = useTransform(scrollYProgress, [0, 1], [35, -45]);
  const torusRotate = useTransform(scrollYProgress, [0, 1], [-28, 32]);
  const torusScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.92, 1.04, 0.94]);

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      aria-labelledby="bento-escrow-heading"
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

        {/* 1. ElevenLabs "Safety, built in"-Inspired Spacious 2-Column Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 22, filter: 'blur(4px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: false, amount: 0.25 }}
          transition={{ duration: 0.55, ease: EASE_OUT }}
          className="grid grid-cols-1 lg:grid-cols-12 border-b border-[#E5E5E3] dark:border-white/[0.12] relative overflow-hidden"
        >
          <div className="lg:col-span-7 p-8 sm:p-12 lg:border-r border-b lg:border-b-0 border-[#E5E5E3] dark:border-white/[0.12] flex flex-col justify-between gap-6">
            <div>
              <div className="font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-3">
                03 / Escrow
              </div>
              <h2
                id="bento-escrow-heading"
                className="text-3xl sm:text-4xl font-medium tracking-[-0.035em] text-[#0A0A0A] dark:text-white leading-[1.1]"
              >
                Escrow Safety, built in
              </h2>
            </div>

            <div>
              <button
                type="button"
                onClick={onOpenEscrowWallet}
                className="min-h-[40px] px-5 py-2 rounded-none bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] font-mono text-xs font-medium hover:opacity-85 transition-opacity inline-flex items-center gap-1.5"
              >
                <span>Buka Ledger Escrow</span>
                <ArrowUpRight aria-hidden="true" className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 p-8 sm:p-12 flex items-center bg-[#F7F7F5]/40 dark:bg-[#111111]/40">
            <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
              Dana proyek dikunci pada brankas Virtual Account terpisah dan dicairkan otomatis dalam 3 tahapan milestone (30% · 45% · 25%) saat deliverable disetujui.
            </p>
          </div>
        </motion.div>

        {/* 2. Spacious 3-Column Geometric Wireframe Grid with Scroll-Driven Geometry */}
        <div className="bg-white dark:bg-[#0A0A0A] grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E5E5E3] dark:divide-white/[0.12]">
          {/* Column 1: Wireframe Isometric Cube (Custody Vault) */}
          <motion.div
            initial={{ opacity: 0, y: 26, filter: 'blur(4px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.02, ease: EASE_OUT }}
            className="p-8 sm:p-12 flex flex-col justify-between gap-10 group"
          >
            <div className="h-52 flex items-center justify-center">
              <svg
                aria-hidden="true"
                viewBox="0 0 160 140"
                className="w-36 h-32 stroke-[#0A0A0A] dark:stroke-white fill-none overflow-visible"
                strokeWidth="1"
              >
                <motion.polygon
                  points="80,14 134,45 134,105 80,136 26,105 26,45"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: false, amount: 0.3 }}
                  transition={{ duration: 0.9, ease: EASE_OUT }}
                />
                <line x1="80" y1="14" x2="80" y2="75" strokeDasharray="3 3" />
                <line x1="80" y1="75" x2="134" y2="105" strokeDasharray="3 3" />
                <line x1="80" y1="75" x2="26" y2="105" strokeDasharray="3 3" />
                <line x1="26" y1="45" x2="80" y2="76" />
                <line x1="134" y1="45" x2="80" y2="76" />
                <line x1="80" y1="76" x2="80" y2="136" />

                {/* Scroll-linked floating inner vault core */}
                <motion.g style={{ y: innerCubeY }}>
                  <polygon
                    points="80,40 108,56 108,88 80,104 52,88 52,56"
                    strokeOpacity="0.65"
                  />
                  <line x1="52" y1="56" x2="80" y2="72" strokeOpacity="0.65" />
                  <line x1="108" y1="56" x2="80" y2="72" strokeOpacity="0.65" />
                  <line x1="80" y1="72" x2="80" y2="104" strokeOpacity="0.65" />
                </motion.g>
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-medium tracking-[-0.02em] text-[#0A0A0A] dark:text-white mb-2">
                Rekening Bersama Otomatis
              </h3>
              <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
                Dana diamankan di Virtual Account terpisah hingga deliverable terverifikasi.
              </p>
            </div>
          </motion.div>

          {/* Column 2: Wireframe Concentric Milestone Rings (Scroll-Rotated) */}
          <motion.div
            initial={{ opacity: 0, y: 26, filter: 'blur(4px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.1, ease: EASE_OUT }}
            className="p-8 sm:p-12 flex flex-col justify-between gap-10 group"
          >
            <div className="h-52 flex items-center justify-center">
              <motion.svg
                aria-hidden="true"
                viewBox="0 0 160 140"
                style={{ rotate: orbitalRotateCw }}
                className="w-36 h-32 stroke-[#0A0A0A] dark:stroke-white fill-none"
                strokeWidth="1"
              >
                <ellipse cx="80" cy="70" rx="54" ry="22" />
                <ellipse cx="80" cy="70" rx="54" ry="22" transform="rotate(60 80 70)" />
                <ellipse cx="80" cy="70" rx="54" ry="22" transform="rotate(120 80 70)" />
                <motion.circle
                  cx="80"
                  cy="70"
                  r="28"
                  style={{ rotate: orbitalRotateCcw, transformOrigin: '80px 70px' }}
                  strokeDasharray="3 3"
                  strokeOpacity="0.65"
                />
                <circle cx="80" cy="70" r="4" className="fill-[#0A0A0A] dark:fill-white" />
              </motion.svg>
            </div>
            <div>
              <h3 className="text-lg font-medium tracking-[-0.02em] text-[#0A0A0A] dark:text-white mb-2">
                Live Milestone Tracker
              </h3>
              <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
                Pencairan bertahap 30%, 45%, dan 25% mengikuti progres staging dan Git.
              </p>
            </div>
          </motion.div>

          {/* Column 3: Wireframe Architectural Torus / Audit Grid (Scroll-Scaled & Rotated) */}
          <motion.div
            initial={{ opacity: 0, y: 26, filter: 'blur(4px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.18, ease: EASE_OUT }}
            className="p-8 sm:p-12 flex flex-col justify-between gap-10 group"
          >
            <div className="h-52 flex items-center justify-center">
              <motion.svg
                aria-hidden="true"
                viewBox="0 0 160 140"
                style={{ rotate: torusRotate, scale: torusScale }}
                className="w-36 h-32 stroke-[#0A0A0A] dark:stroke-white fill-none"
                strokeWidth="1"
              >
                <motion.circle
                  cx="80"
                  cy="70"
                  r="46"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: false, amount: 0.3 }}
                  transition={{ duration: 0.9, ease: EASE_OUT }}
                />
                <circle cx="80" cy="70" r="32" strokeOpacity="0.65" />
                <circle cx="80" cy="70" r="18" />
                <ellipse cx="80" cy="70" rx="46" ry="18" strokeDasharray="2 2" />
                <ellipse cx="80" cy="70" rx="18" ry="46" strokeDasharray="2 2" />
                <line x1="34" y1="70" x2="126" y2="70" strokeOpacity="0.35" />
                <line x1="80" y1="24" x2="80" y2="116" strokeOpacity="0.35" />
              </motion.svg>
            </div>
            <div>
              <h3 className="text-lg font-medium tracking-[-0.02em] text-[#0A0A0A] dark:text-white mb-2">
                Arbitrase &amp; Lisensi Kode
              </h3>
              <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
                Audit kode independen dalam 48 jam serta peralihan hak milik source code 100%.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
