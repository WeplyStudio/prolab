import React, { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { DigitalProduct, ProjectCategory } from '../types/prolab';
import { formatRupiah } from '../utils/marketplaceLogic';

interface ProductsMarketplaceProps {
  products: DigitalProduct[];
  purchasedProductIds: string[];
  onPurchaseProduct: (product: DigitalProduct) => void;
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const ProductsMarketplace: React.FC<ProductsMarketplaceProps> = ({
  products,
  purchasedProductIds,
  onPurchaseProduct,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>('All');
  const [expandedProductId, setExpandedProductId] = useState<string | null>(null);

  const filteredProducts =
    selectedCategory === 'All'
      ? products
      : products.filter((p) => p.category === selectedCategory);

  return (
    <section
      id="ready-made-products"
      aria-labelledby="products-heading"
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
              03 / Products
            </p>
            <h2
              id="products-heading"
              className="text-3xl sm:text-4xl font-medium tracking-[-0.035em] text-[#0A0A0A] dark:text-white leading-[1.1]"
            >
              Ready-Made Digital Products
            </h2>
          </div>

          <div className="lg:col-span-5 p-8 sm:p-12 flex items-end bg-[#F7F7F5]/40 dark:bg-[#111111]/40">
            <div
              role="group"
              aria-label="Filter kategori produk digital"
              className="flex items-center gap-1.5 flex-wrap"
            >
              {(['All', 'Web Dev', 'Mobile Apps', 'UI/UX', 'Automation/API'] as ProjectCategory[]).map(
                (cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`min-h-[36px] px-3.5 py-1 text-xs font-mono transition-colors whitespace-nowrap shrink-0 border ${
                        active
                          ? 'bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] border-[#0A0A0A] dark:border-white font-medium'
                          : 'bg-white dark:bg-[#0A0A0A] text-neutral-500 dark:text-neutral-400 hover:text-[#0A0A0A] dark:hover:text-white border-[#E5E5E3] dark:border-white/[0.12]'
                      }`}
                    >
                      {cat === 'All' ? 'Semua' : cat}
                    </button>
                  );
                }
              )}
            </div>
          </div>
        </motion.div>

        {/* 2. Spacious 2x2 Geometric Product Grid */}
        <div className="bg-white dark:bg-[#0A0A0A] grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 divide-[#E5E5E3] dark:divide-white/[0.12]">
          {filteredProducts.map((product, index) => {
            const isPurchased = purchasedProductIds.includes(product.id);
            const isExpanded = expandedProductId === product.id;

            return (
              <motion.article
                key={product.id}
                initial={{ opacity: 0, y: 24, filter: 'blur(4px)' }}
                whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                viewport={{ once: false, amount: 0.18 }}
                transition={{ duration: 0.5, delay: (index % 2) * 0.08, ease: EASE_OUT }}
                className={`p-8 sm:p-12 flex flex-col justify-between gap-10 hover:bg-[#F7F7F5]/50 dark:hover:bg-white/[0.015] transition-colors border-[#E5E5E3] dark:border-white/[0.12] ${
                  index < filteredProducts.length - 2 ? 'md:border-b' : ''
                } ${index % 2 === 0 ? 'md:border-r' : ''}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 font-mono text-xs text-neutral-400 dark:text-neutral-500 mb-4">
                    <span>{product.category}</span>
                    <span>{product.code}</span>
                  </div>

                  <h3 className="text-xl font-medium tracking-[-0.025em] text-[#0A0A0A] dark:text-white mb-4 leading-snug">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedProductId(isExpanded ? null : product.id)
                      }
                      className="text-left hover:underline underline-offset-4 focus-visible:outline-none focus-visible:underline"
                    >
                      {product.title}
                    </button>
                  </h3>

                  <div className="font-mono text-xs text-neutral-400 dark:text-neutral-500">
                    {product.techStack.join(' · ')}
                  </div>

                  {/* Inline Expandable Deliverables Panel */}
                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.24, ease: EASE_OUT }}
                        className="overflow-hidden"
                      >
                        <ul className="mt-6 pt-5 border-t border-[#E5E5E3] dark:border-white/[0.1] space-y-2 text-xs text-neutral-600 dark:text-neutral-300">
                          {product.highlights.map((h) => (
                            <li key={h} className="flex items-start gap-2">
                              <Check
                                aria-hidden="true"
                                className="w-3.5 h-3.5 text-[#0A0A0A] dark:text-white shrink-0 mt-0.5"
                              />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Clean Bottom Footer */}
                <div className="pt-5 border-t border-[#E5E5E3] dark:border-white/[0.1] flex items-center justify-between gap-4">
                  <div className="font-mono text-base font-medium text-[#0A0A0A] dark:text-white tabular-nums">
                    {formatRupiah(product.price)}
                  </div>

                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      aria-label={`Spesifikasi ${product.code}`}
                      onClick={() =>
                        setExpandedProductId(isExpanded ? null : product.id)
                      }
                      className="min-h-[40px] px-2 text-xs font-mono text-neutral-500 dark:text-neutral-400 hover:text-[#0A0A0A] dark:hover:text-white transition-colors inline-flex items-center gap-1"
                    >
                      <span>Detail</span>
                      <ChevronDown
                        aria-hidden="true"
                        className={`w-3.5 h-3.5 transition-transform ${
                          isExpanded ? 'rotate-180 text-[#0A0A0A] dark:text-white' : ''
                        }`}
                      />
                    </button>

                    <button
                      type="button"
                      aria-label={
                        isPurchased
                          ? `Lisensi Aktif ${product.code}`
                          : `Beli via Escrow ${product.code}`
                      }
                      onClick={() => {
                        if (!isPurchased) {
                          onPurchaseProduct(product);
                        } else {
                          setExpandedProductId(isExpanded ? null : product.id);
                        }
                      }}
                      className="min-h-[40px] px-4 py-2 bg-[#0A0A0A] dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-[#0A0A0A] text-xs font-mono font-medium transition-colors inline-flex items-center gap-1.5"
                    >
                      {isPurchased ? (
                        <>
                          <Check aria-hidden="true" className="w-3.5 h-3.5" />
                          <span>Aktif</span>
                        </>
                      ) : (
                        <>
                          <span>Beli</span>
                          <ArrowUpRight aria-hidden="true" className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
