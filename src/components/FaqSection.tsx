import React, { useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const FAQ_ITEMS = [
  {
    id: 'faq-01',
    code: '01',
    question: 'Bagaimana dana diamankan di Rekening Bersama (Escrow)?',
    answer:
      'Anggaran proyek disimpan pada Virtual Account kustodian terpisah dan hanya dicairkan ke Talenta secara bertahap (30% · 45% · 25%) setelah deliverable tiap milestone disetujui.',
  },
  {
    id: 'faq-02',
    code: '02',
    question: 'Berapa potongan komisi untuk Klien dan Talenta?',
    answer:
      'Menayangkan proyek Rp 0 (gratis bagi Klien). Prolab hanya memotong komisi flat 5% saat dana milestone dicairkan ke Talenta.',
  },
  {
    id: 'faq-03',
    code: '03',
    question: 'Bagaimana jika terjadi sengketa teknis?',
    answer:
      'Tim auditor Principal Engineer memeriksa riwayat commit Git dan kesesuaian spesifikasi awal untuk memutuskan proporsi pencairan secara objektif dalam 48 jam.',
  },
  {
    id: 'faq-04',
    code: '04',
    question: 'Apakah hak milik source code berpindah sepenuhnya ke Klien?',
    answer:
      'Ya, 100% hak kekayaan intelektual atas source code dan desain beralih ke Klien segera setelah milestone terakhir dilunasi.',
  },
];

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const FaqSection: React.FC = () => {
  const [openId, setOpenId] = useState<string | null>('faq-01');

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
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

        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#E5E5E3] dark:divide-white/[0.12] bg-white dark:bg-[#0A0A0A]">
          {/* Left 5 Columns: Spacious Editorial Header Cell */}
          <motion.div
            initial={{ opacity: 0, y: 22, filter: 'blur(4px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.55, ease: EASE_OUT }}
            className="lg:col-span-5 p-8 sm:p-12 bg-[#F7F7F5]/40 dark:bg-[#111111]/40 flex flex-col justify-between"
          >
            <div>
              <p className="font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-3">
                06 / FAQ
              </p>
              <h2
                id="faq-heading"
                className="text-3xl sm:text-4xl font-medium tracking-[-0.035em] text-[#0A0A0A] dark:text-white leading-[1.1]"
              >
                Frequently Asked Questions
              </h2>
            </div>

            <p className="mt-8 text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
              Panduan singkat mekanisme Rekening Bersama, komisi, dan hak milik kode.
            </p>
          </motion.div>

          {/* Right 7 Columns: Spacious Hairline Accordion */}
          <div className="lg:col-span-7 divide-y divide-[#E5E5E3] dark:divide-white/[0.12]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openId === item.id;
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 18, filter: 'blur(3px)' }}
                  whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  viewport={{ once: false, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.05, ease: EASE_OUT }}
                  className="p-7 sm:p-10"
                >
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenId(isOpen ? null : item.id)}
                      className="w-full min-h-[44px] flex items-start justify-between gap-6 text-left group"
                    >
                      <div className="flex items-baseline gap-4">
                        <span className="font-mono text-xs text-neutral-400 dark:text-neutral-500 shrink-0">
                          {item.code}
                        </span>
                        <span className="text-base font-medium tracking-[-0.015em] text-[#0A0A0A] dark:text-white group-hover:opacity-75 transition-opacity">
                          {item.question}
                        </span>
                      </div>
                      <span className="mt-1 text-[#0A0A0A] dark:text-white shrink-0">
                        {isOpen ? (
                          <Minus aria-hidden="true" className="w-4 h-4" />
                        ) : (
                          <Plus aria-hidden="true" className="w-4 h-4" />
                        )}
                      </span>
                    </button>
                  </h3>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.24, ease: EASE_OUT }}
                        className="overflow-hidden"
                      >
                        <p className="pt-4 pl-8 pr-6 text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
