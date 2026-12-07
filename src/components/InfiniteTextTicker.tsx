import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'motion/react';

const TICKER_ITEMS = [
  'AUTOMATED ESCROW VAULT',
  'ESCROW FEE FROM 0.75%',
  '0% MANUAL PAYMENT OPTION',
  '100% SOURCE CODE OWNERSHIP',
  '3-STAGE MILESTONE RELEASE',
  'VERIFIED PRO & VIP ENGINEERS',
];

export const InfiniteTextTicker: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const rawX = useTransform(scrollYProgress, [0, 1], [0, -140]);
  const smoothX = useSpring(rawX, { stiffness: 120, damping: 28 });

  const repeatedItems = [...TICKER_ITEMS, ...TICKER_ITEMS, ...TICKER_ITEMS];

  return (
    <div
      ref={containerRef}
      aria-label="Jaminan Ekosistem Prolab"
      className="w-full border-b border-[#E5E5E3] dark:border-white/[0.12] px-4 sm:px-8 lg:px-14"
    >
      <div className="max-w-[1160px] mx-auto border-x border-[#E5E5E3] dark:border-white/[0.12] bg-[#F7F7F5]/60 dark:bg-[#111111]/60 py-4 overflow-hidden select-none">
        <motion.div style={{ x: smoothX }}>
          <div className="prolab-marquee-track flex items-center gap-10 whitespace-nowrap w-max">
            {repeatedItems.map((item, idx) => (
              <div
                key={`${item}-${idx}`}
                className="inline-flex items-center gap-10 font-mono text-[11px] tracking-[0.1em] text-neutral-500 dark:text-neutral-400"
              >
                <span>{item}</span>
                <span
                  aria-hidden="true"
                  className="w-1 h-1 bg-[#0A0A0A] dark:bg-white inline-block"
                />
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};
