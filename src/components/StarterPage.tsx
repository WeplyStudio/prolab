import React, { useState } from 'react';
import {
  AccountRole,
  MonthlyProjectVolumeId,
  StarterOnboardingInput,
  StarterSkillCategory,
} from '../types/prolab';
import {
  MONTHLY_PROJECT_VOLUME_OPTIONS,
  STARTER_SKILL_CATEGORIES,
  STARTER_SPECIALTIES_BY_CATEGORY,
  validateStarterOnboarding,
} from '../utils/marketplaceLogic';
import { useFirebaseAuth } from '../contexts/FirebaseAuthContext';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Check,
  Code2,
  FolderPlus,
  Loader2,
  LogIn,
  Megaphone,
  Palette,
  Plus,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const PENDING_STARTER_STORAGE_KEY = 'prolab_pending_starter';

interface StarterPageProps {
  onCompleted: (role: AccountRole) => void;
  onBackToLanding: () => void;
}

export const StarterPage: React.FC<StarterPageProps> = ({
  onCompleted,
  onBackToLanding,
}) => {
  const {
    firebaseUser,
    userPrivate,
    authLoading,
    signInWithGoogle,
    completeStarterOnboarding,
  } = useFirebaseAuth();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedRole, setSelectedRole] = useState<AccountRole | null>(
    userPrivate?.accountRole || null
  );
  const [monthlyVolume, setMonthlyVolume] = useState<MonthlyProjectVolumeId | null>(null);
  const [skillCategory, setSkillCategory] = useState<StarterSkillCategory | null>(null);
  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>([]);
  const [customSpecialty, setCustomSpecialty] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const totalSteps = selectedRole === 'creator' ? 2 : 3;

  const toggleSpecialty = (item: string) => {
    setErrorMsg(null);
    setSelectedSpecialties((prev) =>
      prev.includes(item)
        ? prev.filter((s) => s !== item)
        : prev.length < 8
        ? [...prev, item]
        : prev
    );
  };

  const handleAddCustomSpecialty = () => {
    const clean = customSpecialty.trim().slice(0, 40);
    if (!clean) return;
    setErrorMsg(null);
    if (!selectedSpecialties.includes(clean) && selectedSpecialties.length < 8) {
      setSelectedSpecialties((prev) => [...prev, clean]);
    }
    setCustomSpecialty('');
  };

  const handleNextFromStep1 = () => {
    if (!selectedRole) {
      setErrorMsg('Pilih peran Anda terlebih dahulu.');
      return;
    }
    setErrorMsg(null);
    setStep(2);
  };

  const handleNextFromStep2Freelancer = () => {
    if (!skillCategory) {
      setErrorMsg('Pilih bidang keahlian utama Anda terlebih dahulu.');
      return;
    }
    setErrorMsg(null);
    setStep(3);
  };

  const handleFinalize = async (payload: StarterOnboardingInput) => {
    setErrorMsg(null);
    const check = validateStarterOnboarding(payload);
    if (!check.valid || !check.targetRole) {
      setErrorMsg(check.error || 'Lengkapi pilihan Anda terlebih dahulu.');
      return;
    }

    if (!firebaseUser) {
      try {
        window.sessionStorage.setItem(PENDING_STARTER_STORAGE_KEY, JSON.stringify(payload));
      } catch {
        // Ignore storage errors
      }
      const ok = await signInWithGoogle();
      if (!ok) {
        setErrorMsg('Masuk dengan akun Google untuk menyimpan profil dan membuka dashboard.');
      }
      return;
    }

    setSubmitting(true);
    try {
      const targetRole = await completeStarterOnboarding(payload);
      try {
        window.sessionStorage.removeItem(PENDING_STARTER_STORAGE_KEY);
      } catch {
        // Ignore
      }
      onCompleted(targetRole);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Gagal menyimpan pengaturan akun awal.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitCreatorStep2 = () => {
    if (!monthlyVolume) {
      setErrorMsg('Pilih rata-rata jumlah proyek yang Anda buat setiap bulan.');
      return;
    }
    void handleFinalize({
      accountRole: 'creator',
      monthlyProjectVolume: monthlyVolume,
    });
  };

  const handleSubmitFreelancerStep3 = () => {
    if (!skillCategory) {
      setErrorMsg('Pilih bidang keahlian utama Anda terlebih dahulu.');
      setStep(2);
      return;
    }
    if (selectedSpecialties.length === 0) {
      setErrorMsg(`Pilih minimal 1 keahlian khusus di bidang ${skillCategory}.`);
      return;
    }
    void handleFinalize({
      accountRole: 'freelancer',
      primarySkillCategory: skillCategory,
      specialties: selectedSpecialties,
    });
  };

  const renderCategoryIcon = (cat: StarterSkillCategory) => {
    if (cat === 'Pemrograman') return <Code2 aria-hidden="true" className="w-5 h-5" />;
    if (cat === 'Marketing') return <Megaphone aria-hidden="true" className="w-5 h-5" />;
    return <Palette aria-hidden="true" className="w-5 h-5" />;
  };

  return (
    <section className="w-full min-h-[calc(100vh-140px)] bg-white dark:bg-[#0A0A0A] border-b border-[#E5E5E3] dark:border-white/[0.12] px-4 sm:px-8 lg:px-14">
      <div className="max-w-[1160px] mx-auto border-x border-[#E5E5E3] dark:border-white/[0.12] min-h-[calc(100vh-140px)] flex flex-col">
        {/* Top Progress Header */}
        <div className="p-6 sm:p-10 border-b border-[#E5E5E3] dark:border-white/[0.12] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="font-mono text-xs text-neutral-500 dark:text-neutral-400 mb-2">
              Langkah {step} dari {totalSteps}
            </div>
            <h1 className="text-2xl sm:text-3xl font-medium tracking-[-0.035em] text-[#0A0A0A] dark:text-white">
              Siapkan Ruang Kerja Prolab Anda
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {/* Step Progress Bars */}
            <div
              className="flex items-center gap-1.5"
              aria-label={`Progres langkah ${step} dari ${totalSteps}`}
            >
              {Array.from({ length: totalSteps }).map((_, idx) => {
                const barStep = idx + 1;
                const active = barStep <= step;
                return (
                  <span
                    key={barStep}
                    className={`h-1.5 w-10 transition-colors ${
                      active
                        ? 'bg-[#0A0A0A] dark:bg-white'
                        : 'bg-[#E5E5E3] dark:bg-white/15'
                    }`}
                  />
                );
              })}
            </div>
            <button
              type="button"
              onClick={onBackToLanding}
              className="min-h-[40px] px-3 py-2 border border-[#E5E5E3] dark:border-white/15 font-mono text-xs text-neutral-600 dark:text-neutral-300 hover:border-[#0A0A0A] dark:hover:border-white transition-colors"
            >
              Beranda
            </button>
          </div>
        </div>

        {/* Account Strip */}
        <div className="px-6 sm:px-10 py-3.5 border-b border-[#E5E5E3] dark:border-white/[0.12] bg-[#F7F7F5] dark:bg-[#111111] flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-neutral-600 dark:text-neutral-400">
          {firebaseUser ? (
            <span>
              Masuk sebagai{' '}
              <strong className="text-[#0A0A0A] dark:text-white">
                {userPrivate?.displayName || firebaseUser.displayName || firebaseUser.email}
              </strong>
            </span>
          ) : (
            <span>
              Jawab langkah singkat berikut lalu lanjutkan masuk dengan Google untuk membuka dashboard.
            </span>
          )}
          <span>
            {selectedRole === 'freelancer'
              ? 'Peran: Freelancer'
              : selectedRole === 'creator'
              ? 'Peran: Pembuat Proyek'
              : 'Pilih peran di bawah'}
          </span>
        </div>

        {/* Main Stepper Content */}
        <div className="flex-1 p-6 sm:p-10 lg:p-14 flex flex-col justify-between gap-8">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="starter-step-1"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.22 }}
                className="space-y-6"
              >
                <div className="max-w-2xl">
                  <h2 className="text-xl sm:text-2xl font-medium tracking-[-0.03em] text-[#0A0A0A] dark:text-white mb-2">
                    Apa tujuan utama Anda di Prolab?
                  </h2>
                  <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    Pilih peran yang sesuai agar dashboard, fitur proyek, dan ruang kerja Anda langsung dikonfigurasi dengan tepat.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRole('freelancer');
                      setErrorMsg(null);
                    }}
                    aria-pressed={selectedRole === 'freelancer'}
                    className={`text-left p-6 sm:p-8 border transition-colors flex flex-col justify-between gap-6 ${
                      selectedRole === 'freelancer'
                        ? 'border-[#0A0A0A] dark:border-white bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A]'
                        : 'border-[#E5E5E3] dark:border-white/15 bg-white dark:bg-[#0A0A0A] text-[#0A0A0A] dark:text-white hover:border-[#0A0A0A] dark:hover:border-white'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div
                        className={`w-11 h-11 border flex items-center justify-center ${
                          selectedRole === 'freelancer'
                            ? 'border-white/25 dark:border-black/25'
                            : 'border-[#E5E5E3] dark:border-white/15'
                        }`}
                      >
                        <Briefcase aria-hidden="true" className="w-5 h-5" />
                      </div>
                      {selectedRole === 'freelancer' && (
                        <Check aria-hidden="true" className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <div className="text-lg font-medium tracking-[-0.02em] mb-1.5">
                        Menjadi Freelancer
                      </div>
                      <p
                        className={`text-xs sm:text-sm leading-relaxed ${
                          selectedRole === 'freelancer'
                            ? 'text-neutral-300 dark:text-neutral-700'
                            : 'text-neutral-600 dark:text-neutral-400'
                        }`}
                      >
                        Pasang bid pada proyek tersedia, tampilkan profil keahlian ke perekrut, terima pembayaran, dan chat dengan klien setelah direkrut.
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRole('creator');
                      setErrorMsg(null);
                    }}
                    aria-pressed={selectedRole === 'creator'}
                    className={`text-left p-6 sm:p-8 border transition-colors flex flex-col justify-between gap-6 ${
                      selectedRole === 'creator'
                        ? 'border-[#0A0A0A] dark:border-white bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A]'
                        : 'border-[#E5E5E3] dark:border-white/15 bg-white dark:bg-[#0A0A0A] text-[#0A0A0A] dark:text-white hover:border-[#0A0A0A] dark:hover:border-white'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div
                        className={`w-11 h-11 border flex items-center justify-center ${
                          selectedRole === 'creator'
                            ? 'border-white/25 dark:border-black/25'
                            : 'border-[#E5E5E3] dark:border-white/15'
                        }`}
                      >
                        <FolderPlus aria-hidden="true" className="w-5 h-5" />
                      </div>
                      {selectedRole === 'creator' && (
                        <Check aria-hidden="true" className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <div className="text-lg font-medium tracking-[-0.02em] mb-1.5">
                        Membuat Proyek
                      </div>
                      <p
                        className={`text-xs sm:text-sm leading-relaxed ${
                          selectedRole === 'creator'
                            ? 'text-neutral-300 dark:text-neutral-700'
                            : 'text-neutral-600 dark:text-neutral-400'
                        }`}
                      >
                        Publikasikan proyek dengan open bidding atau rekrut langsung, kelola deposit Escrow minimal 50%, dan koordinasi tim lewat chat proyek.
                      </p>
                    </div>
                  </button>
                </div>
              </motion.div>
            )}

            {step === 2 && selectedRole === 'creator' && (
              <motion.div
                key="starter-step-2-creator"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.22 }}
                className="space-y-6"
              >
                <div className="max-w-2xl">
                  <h2 className="text-xl sm:text-2xl font-medium tracking-[-0.03em] text-[#0A0A0A] dark:text-white mb-2">
                    Berapa rata-rata proyek yang Anda buat setiap bulan?
                  </h2>
                  <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    Setelah memilih jumlah proyek bulanan, Anda akan langsung diarahkan ke Dashboard Pembuat Proyek.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {MONTHLY_PROJECT_VOLUME_OPTIONS.map((opt) => {
                    const active = monthlyVolume === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setMonthlyVolume(opt.id);
                          setErrorMsg(null);
                        }}
                        aria-pressed={active}
                        className={`text-left p-6 border transition-colors flex flex-col justify-between gap-4 ${
                          active
                            ? 'border-[#0A0A0A] dark:border-white bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A]'
                            : 'border-[#E5E5E3] dark:border-white/15 bg-white dark:bg-[#0A0A0A] text-[#0A0A0A] dark:text-white hover:border-[#0A0A0A] dark:hover:border-white'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-mono text-sm font-medium">{opt.label}</span>
                          {active && <Check aria-hidden="true" className="w-4 h-4 shrink-0" />}
                        </div>
                        <p
                          className={`text-xs leading-relaxed ${
                            active
                              ? 'text-neutral-300 dark:text-neutral-700'
                              : 'text-neutral-600 dark:text-neutral-400'
                          }`}
                        >
                          {opt.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {step === 2 && selectedRole === 'freelancer' && (
              <motion.div
                key="starter-step-2-freelancer"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.22 }}
                className="space-y-6"
              >
                <div className="max-w-2xl">
                  <h2 className="text-xl sm:text-2xl font-medium tracking-[-0.03em] text-[#0A0A0A] dark:text-white mb-2">
                    Apa bidang keahlian utama Anda?
                  </h2>
                  <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    Pilih kategori utama keahlian Anda untuk menentukan spesialisasi teknis pada langkah berikutnya.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {STARTER_SKILL_CATEGORIES.map((cat) => {
                    const active = skillCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          if (skillCategory !== cat.id) {
                            setSkillCategory(cat.id);
                            setSelectedSpecialties([]);
                          }
                          setErrorMsg(null);
                        }}
                        aria-pressed={active}
                        className={`text-left p-6 border transition-colors flex flex-col justify-between gap-6 ${
                          active
                            ? 'border-[#0A0A0A] dark:border-white bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A]'
                            : 'border-[#E5E5E3] dark:border-white/15 bg-white dark:bg-[#0A0A0A] text-[#0A0A0A] dark:text-white hover:border-[#0A0A0A] dark:hover:border-white'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div
                            className={`w-10 h-10 border flex items-center justify-center ${
                              active
                                ? 'border-white/25 dark:border-black/25'
                                : 'border-[#E5E5E3] dark:border-white/15'
                            }`}
                          >
                            {renderCategoryIcon(cat.id)}
                          </div>
                          {active && <Check aria-hidden="true" className="w-5 h-5" />}
                        </div>
                        <div>
                          <div className="text-base font-medium mb-1.5">{cat.title}</div>
                          <p
                            className={`text-xs leading-relaxed ${
                              active
                                ? 'text-neutral-300 dark:text-neutral-700'
                                : 'text-neutral-600 dark:text-neutral-400'
                            }`}
                          >
                            {cat.subtitle}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {step === 3 && selectedRole === 'freelancer' && skillCategory && (
              <motion.div
                key="starter-step-3-freelancer"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.22 }}
                className="space-y-6"
              >
                <div className="max-w-2xl">
                  <div className="font-mono text-xs text-neutral-500 dark:text-neutral-400 mb-1.5">
                    Bidang: {skillCategory}
                  </div>
                  <h2 className="text-xl sm:text-2xl font-medium tracking-[-0.03em] text-[#0A0A0A] dark:text-white mb-2">
                    Pilih keahlian khusus Anda
                  </h2>
                  <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    Pilih minimal 1 keahlian khusus (maksimal 8). Keahlian ini akan langsung tampil di profil freelancer Anda dan dapat dilihat pembuat proyek.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {STARTER_SPECIALTIES_BY_CATEGORY[skillCategory].map((spec) => {
                    const active = selectedSpecialties.includes(spec);
                    return (
                      <button
                        key={spec}
                        type="button"
                        onClick={() => toggleSpecialty(spec)}
                        aria-pressed={active}
                        className={`min-h-[46px] px-4 py-3 border text-left font-mono text-xs transition-colors flex items-center justify-between gap-2 ${
                          active
                            ? 'border-[#0A0A0A] dark:border-white bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A]'
                            : 'border-[#E5E5E3] dark:border-white/15 bg-white dark:bg-[#0A0A0A] text-[#0A0A0A] dark:text-white hover:border-[#0A0A0A] dark:hover:border-white'
                        }`}
                      >
                        <span className="truncate">{spec}</span>
                        {active && <Check aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {/* Custom Specialty Input */}
                <div className="pt-2 max-w-md">
                  <label
                    htmlFor="custom-starter-specialty"
                    className="block font-mono text-xs text-neutral-600 dark:text-neutral-400 mb-2"
                  >
                    Tambah keahlian khusus lainnya (opsional)
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="custom-starter-specialty"
                      type="text"
                      value={customSpecialty}
                      onChange={(e) => setCustomSpecialty(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddCustomSpecialty();
                        }
                      }}
                      placeholder={
                        skillCategory === 'Pemrograman'
                          ? 'Contoh: Next.js, Laravel, Flutter'
                          : skillCategory === 'Marketing'
                          ? 'Contoh: TikTok Ads, Funnel B2B'
                          : 'Contoh: Spline 3D, Design Ops'
                      }
                      className="flex-1 min-h-[44px] px-3.5 py-2 border border-[#E5E5E3] dark:border-white/15 bg-white dark:bg-[#0A0A0A] text-sm text-[#0A0A0A] dark:text-white focus:outline-none focus:border-[#0A0A0A] dark:focus:border-white"
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomSpecialty}
                      className="min-h-[44px] px-4 py-2 border border-[#0A0A0A] dark:border-white font-mono text-xs text-[#0A0A0A] dark:text-white hover:bg-[#0A0A0A] hover:text-white dark:hover:bg-white dark:hover:text-[#0A0A0A] transition-colors inline-flex items-center gap-1.5"
                    >
                      <Plus aria-hidden="true" className="w-3.5 h-3.5" />
                      <span>Tambah</span>
                    </button>
                  </div>
                </div>

                {selectedSpecialties.length > 0 && (
                  <div className="text-xs font-mono text-neutral-600 dark:text-neutral-400">
                    Terpilih ({selectedSpecialties.length}/8): {selectedSpecialties.join(', ')}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Error Notice + Action Bar */}
          <div className="space-y-4 pt-6 border-t border-[#E5E5E3] dark:border-white/[0.12]">
            {errorMsg && (
              <div
                role="alert"
                className="p-3.5 border border-red-600/40 bg-red-50 dark:bg-red-950/30 text-xs text-red-700 dark:text-red-300"
              >
                {errorMsg}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setStep((prev) => (prev === 3 ? 2 : 1));
                  }}
                  disabled={submitting}
                  className="min-h-[46px] px-5 py-2.5 border border-[#E5E5E3] dark:border-white/15 hover:border-[#0A0A0A] dark:hover:border-white font-mono text-xs text-[#0A0A0A] dark:text-white transition-colors inline-flex items-center gap-2"
                >
                  <ArrowLeft aria-hidden="true" className="w-4 h-4" />
                  <span>Kembali</span>
                </button>
              ) : (
                <div />
              )}

              {step === 1 && (
                <button
                  type="button"
                  onClick={handleNextFromStep1}
                  className="min-h-[46px] px-6 py-2.5 bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] hover:opacity-90 font-mono text-xs font-medium transition-opacity inline-flex items-center gap-2"
                >
                  <span>Lanjut</span>
                  <ArrowRight aria-hidden="true" className="w-4 h-4" />
                </button>
              )}

              {step === 2 && selectedRole === 'creator' && (
                <button
                  type="button"
                  onClick={handleSubmitCreatorStep2}
                  disabled={submitting || authLoading}
                  className="min-h-[46px] px-6 py-2.5 bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] hover:opacity-90 disabled:opacity-50 font-mono text-xs font-medium transition-opacity inline-flex items-center gap-2"
                >
                  {submitting || authLoading ? (
                    <Loader2 aria-hidden="true" className="w-4 h-4 animate-spin" />
                  ) : !firebaseUser ? (
                    <LogIn aria-hidden="true" className="w-4 h-4" />
                  ) : (
                    <ArrowRight aria-hidden="true" className="w-4 h-4" />
                  )}
                  <span>
                    {firebaseUser
                      ? 'Masuk ke Dashboard Pembuat Proyek'
                      : 'Masuk dengan Google & Buka Dashboard'}
                  </span>
                </button>
              )}

              {step === 2 && selectedRole === 'freelancer' && (
                <button
                  type="button"
                  onClick={handleNextFromStep2Freelancer}
                  className="min-h-[46px] px-6 py-2.5 bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] hover:opacity-90 font-mono text-xs font-medium transition-opacity inline-flex items-center gap-2"
                >
                  <span>Pilih Keahlian Khusus</span>
                  <ArrowRight aria-hidden="true" className="w-4 h-4" />
                </button>
              )}

              {step === 3 && selectedRole === 'freelancer' && (
                <button
                  type="button"
                  onClick={handleSubmitFreelancerStep3}
                  disabled={submitting || authLoading}
                  className="min-h-[46px] px-6 py-2.5 bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] hover:opacity-90 disabled:opacity-50 font-mono text-xs font-medium transition-opacity inline-flex items-center gap-2"
                >
                  {submitting || authLoading ? (
                    <Loader2 aria-hidden="true" className="w-4 h-4 animate-spin" />
                  ) : !firebaseUser ? (
                    <LogIn aria-hidden="true" className="w-4 h-4" />
                  ) : (
                    <ArrowRight aria-hidden="true" className="w-4 h-4" />
                  )}
                  <span>
                    {firebaseUser
                      ? 'Masuk ke Dashboard Freelancer'
                      : 'Masuk dengan Google & Buka Dashboard'}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
