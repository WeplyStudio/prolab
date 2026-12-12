import React, { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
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
    <div className="w-full pb-12">
      {/* Minimalist Top Context Bar */}
      <div className="max-w-[1040px] mx-auto px-6 pt-6 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackToRecruiterLanding}
          className="inline-flex items-center gap-2 rounded-full px-4 py-2 bg-[var(--surface)] border border-[var(--line)] text-[13.5px] font-medium text-[var(--ink)] hover:opacity-80 transition-opacity"
        >
          <ArrowLeft aria-hidden="true" className="w-4 h-4" />
          <span>Kembali ke Prolab</span>
        </button>

        <span className="rounded-full px-3.5 py-1.5 bg-[var(--soft)] text-[13px] font-medium text-[var(--ink)]">
          ProJob Hub
        </span>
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

      {/* 2. Project Cards & Filter Explorer */}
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

      {/* 3. Freelancer Profile Directory Cards */}
      <TopTalentsSection
        talents={talents}
        invitedTalentIds={invitedTalentIds}
        onInviteTalent={onInviteTalent}
        onOpenProfile={onOpenProfile}
      />

      {/* 4. Ready-Made Digital Products */}
      <ProductsMarketplace
        products={products}
        purchasedProductIds={purchasedProductIds}
        onPurchaseProduct={onPurchaseProduct}
      />

      {/* 5. Freelancer Subscription Plans (79K / 199K / 399K) */}
      <PricingSection
        onOpenProlabMake={onBackToRecruiterLanding}
        onSelectFreelancerPlan={onSelectFreelancerPlan}
      />
    </div>
  );
};
