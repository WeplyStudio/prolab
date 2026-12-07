import React, { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';
import {
  DigitalProduct,
  FilterState,
  FreelancerSubscriptionPlanId,
  Project,
  ProjectCategory,
  TalentProfile,
} from '../types/prolab';
import { HeroSection } from './HeroSection';
import { ProjectExplorer } from './ProjectExplorer';
import { TopTalentsSection } from './TopTalentsSection';
import { ProductsMarketplace } from './ProductsMarketplace';
import { PricingSection } from './PricingSection';

interface ProJobPageProps {
  projects: Project[];
  totalProjectsCount: number;
  filters: FilterState;
  onUpdateFilters: (partial: Partial<FilterState>) => void;
  onResetFilters: () => void;
  onSelectProject: (project: Project) => void;
  userBidProjectIds: string[];
  products: DigitalProduct[];
  purchasedProductIds: string[];
  onPurchaseProduct: (product: DigitalProduct) => void;
  talents: TalentProfile[];
  invitedTalentIds: string[];
  onInviteTalent: (talent: TalentProfile) => void;
  onOpenProfile: (id: string, slugOrName: string) => void;
  onSelectFreelancerPlan: (planId: FreelancerSubscriptionPlanId) => void;
  onBackToRecruiterLanding: () => void;
  onOpenFreelanceMode: () => void;
  onOpenPostProject: () => void;
  totalEscrowProtected: number;
}

const GridSpacer: React.FC = () => (
  <div
    aria-hidden="true"
    className="w-full border-b border-[#E5E5E3] dark:border-white/[0.12] px-4 sm:px-8 lg:px-14"
  >
    <div className="max-w-[1160px] mx-auto border-x border-[#E5E5E3] dark:border-white/[0.12] h-12 sm:h-16 relative overflow-hidden">
      <motion.span
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: false, amount: 0.4 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="absolute bottom-0 left-0 right-0 h-[1px] bg-[#0A0A0A]/25 dark:bg-white/25 origin-left block"
      />
    </div>
  </div>
);

export const ProJobPage: React.FC<ProJobPageProps> = ({
  projects,
  totalProjectsCount,
  filters,
  onUpdateFilters,
  onResetFilters,
  onSelectProject,
  userBidProjectIds,
  products,
  purchasedProductIds,
  onPurchaseProduct,
  talents,
  invitedTalentIds,
  onInviteTalent,
  onOpenProfile,
  onSelectFreelancerPlan,
  onBackToRecruiterLanding,
  onOpenFreelanceMode,
  onOpenPostProject,
  totalEscrowProtected,
}) => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const jumpToExplorer = () => {
    const el = document.getElementById('explore-projects');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="w-full">
      {/* Minimalist Top Context Bar */}
      <div className="w-full border-b border-[#E5E5E3] dark:border-white/[0.12] px-4 sm:px-8 lg:px-14 bg-[#F7F7F5]/60 dark:bg-[#111111]/60">
        <div className="max-w-[1160px] mx-auto border-x border-[#E5E5E3] dark:border-white/[0.12] px-6 sm:px-12 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToRecruiterLanding}
            className="min-h-[38px] inline-flex items-center gap-2 font-mono text-xs text-[#0A0A0A] dark:text-white hover:opacity-70 transition-opacity"
          >
            <ArrowLeft aria-hidden="true" className="w-4 h-4" />
            <span>Kembali</span>
          </button>

          <div className="font-mono text-xs text-neutral-500 dark:text-neutral-400">
            <strong className="text-[#0A0A0A] dark:text-white">ProJob</strong>
          </div>
        </div>
      </div>

      {/* 1. ProJob Freelancer Hero & Search */}
      <HeroSection
        searchQuery={filters.searchQuery}
        onSearchChange={(val) => onUpdateFilters({ searchQuery: val })}
        selectedCategory={filters.category}
        onSelectCategory={(cat: ProjectCategory) => onUpdateFilters({ category: cat })}
        activeProjectsCount={projects.length}
        totalProjectsCount={totalProjectsCount}
        totalEscrowProtected={totalEscrowProtected}
        talentsCount={talents.length}
        onOpenProlabMake={onBackToRecruiterLanding}
        onOpenFreelanceMode={onOpenFreelanceMode}
        onJumpToExplorer={jumpToExplorer}
      />

      <GridSpacer />

      {/* 2. Project Cards & Filter Explorer (Moved from Landing Page) */}
      <ProjectExplorer
        projects={projects}
        totalProjectsCount={totalProjectsCount}
        filters={filters}
        onUpdateFilters={onUpdateFilters}
        onResetFilters={onResetFilters}
        onSelectProject={onSelectProject}
        userBidProjectIds={userBidProjectIds}
        onOpenPostProject={onOpenPostProject}
      />

      <GridSpacer />

      {/* 3. Freelancer Profile Directory Cards (Moved from Landing Page) */}
      <TopTalentsSection
        talents={talents}
        invitedTalentIds={invitedTalentIds}
        onInviteTalent={onInviteTalent}
        onOpenProfile={onOpenProfile}
      />

      <GridSpacer />

      {/* 4. Ready-Made Digital Products */}
      <ProductsMarketplace
        products={products}
        purchasedProductIds={purchasedProductIds}
        onPurchaseProduct={onPurchaseProduct}
      />

      <GridSpacer />

      {/* 5. Freelancer Subscription Plans (79K / 199K / 399K) */}
      <PricingSection
        onOpenProlabMake={onBackToRecruiterLanding}
        onSelectFreelancerPlan={onSelectFreelancerPlan}
      />

      <GridSpacer />
    </div>
  );
};
