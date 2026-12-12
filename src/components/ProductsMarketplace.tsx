import React, { useState } from 'react';
import { ArrowUpRight, Check, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { DigitalProduct, ProjectCategory } from '../types/prolab';
import { formatRupiah } from '../utils/marketplaceLogic';

interface ProductsMarketplaceProps {
  products: DigitalProduct[];
  purchasedProductIds: string[];
  onPurchaseProduct: (product: DigitalProduct) => void;
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const handleSpotlightMove = (e: React.MouseEvent<HTMLElement>) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
};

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
      className="max-w-[1040px] mx-auto px-6 pt-20 scroll-mt-20"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end mb-9">
        <div>
          <h2
            id="products-heading"
            className="font-normal text-[clamp(28px,3.6vw,38px)] leading-[1.12] tracking-[-0.03em] text-[var(--ink)]"
          >
            Produk digital siap pakai
          </h2>
        </div>

        <div
          role="group"
          aria-label="Filter kategori produk digital"
          className="flex items-center md:justify-end gap-2 flex-wrap"
        >
          {(['All', 'Web Dev', 'Mobile Apps', 'UI/UX', 'Automation/API'] as ProjectCategory[]).map(
            (cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-[13px] font-medium border transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[var(--ink)] text-[var(--bg)] border-[var(--ink)]'
                      : 'bg-[var(--surface)] text-[var(--mute)] border-[var(--line)] hover:text-[var(--ink)]'
                  }`}
                >
                  {cat === 'All' ? 'Semua' : cat}
                </button>
              );
            }
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filteredProducts.map((product) => {
          const isPurchased = purchasedProductIds.includes(product.id);
          const isExpanded = expandedProductId === product.id;

          return (
            <article
              key={product.id}
              onMouseMove={handleSpotlightMove}
              className="prolab-spotlight bg-[var(--surface)] border border-[var(--line)] rounded-[20px] p-6 sm:p-7 flex flex-col justify-between gap-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[12px] text-[var(--mute)] mb-3">
                  <span>{product.category}</span>
                  <span className="font-mono">{product.code}</span>
                </div>

                <h3 className="text-[19px] font-medium tracking-[-0.02em] text-[var(--ink)] mb-3 leading-snug">
                  <button
                    type="button"
                    onClick={() => setExpandedProductId(isExpanded ? null : product.id)}
                    className="text-left hover:underline underline-offset-4"
                  >
                    {product.title}
                  </button>
                </h3>

                <div className="flex flex-wrap gap-1.5">
                  {product.techStack.map((t) => (
                    <span
                      key={t}
                      className="rounded-full px-3 py-0.5 bg-[var(--bg)] border border-[var(--line)] text-[12px] text-[var(--mute)]"
                    >
                      {t}
                    </span>
                  ))}
                </div>

                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: EASE_OUT }}
                      className="overflow-hidden"
                    >
                      <ul className="mt-5 pt-4 border-t border-[var(--line)] space-y-2 text-[13px] text-[var(--mute)]">
                        {product.highlights.map((h) => (
                          <li key={h} className="flex items-start gap-2">
                            <Check aria-hidden="true" className="w-3.5 h-3.5 text-[#ff6a3d] shrink-0 mt-0.5" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="pt-4 border-t border-[var(--line)] flex items-center justify-between gap-4">
                <div className="text-[16px] font-medium text-[var(--ink)] tabular-nums">
                  {formatRupiah(product.price)}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => setExpandedProductId(isExpanded ? null : product.id)}
                    className="rounded-full px-3.5 py-2 bg-[var(--bg)] border border-[var(--line)] text-[13px] font-medium text-[var(--mute)] hover:text-[var(--ink)] transition-colors inline-flex items-center gap-1"
                  >
                    <span>Detail</span>
                    <ChevronDown
                      aria-hidden="true"
                      className={`w-3.5 h-3.5 transition-transform ${
                        isExpanded ? 'rotate-180 text-[var(--ink)]' : ''
                      }`}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (!isPurchased) {
                        onPurchaseProduct(product);
                      } else {
                        setExpandedProductId(isExpanded ? null : product.id);
                      }
                    }}
                    className="rounded-full px-4 py-2 bg-[var(--btn)] text-[var(--btnink)] text-[13px] font-medium hover:opacity-85 transition-opacity inline-flex items-center gap-1.5"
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
            </article>
          );
        })}
      </div>
    </section>
  );
};
