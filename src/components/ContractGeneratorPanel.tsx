import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Loader2,
  Lock,
  Printer,
} from 'lucide-react';
import { useFirebaseAuth } from '../contexts/FirebaseAuthContext';
import { FirestoreProjectRecord, ProjectContractRecord } from '../types/prolab';
import {
  formatRupiah,
  getContractQuotaStatus,
  getSubscriptionPlanSpec,
} from '../utils/marketplaceLogic';

interface ContractGeneratorPanelProps {
  myOwnedProjects: FirestoreProjectRecord[];
  preselectedProjectId?: string | null;
  onUpgradePlan: () => void;
  onFeedback: (type: 'success' | 'error', text: string) => void;
}

export const ContractGeneratorPanel: React.FC<ContractGeneratorPanelProps> = ({
  myOwnedProjects,
  preselectedProjectId,
  onUpgradePlan,
  onFeedback,
}) => {
  const {
    userPrivate,
    myProjectContracts,
    generateProjectContract,
    finalizeProjectContract,
  } = useFirebaseAuth();

  const planSpec = getSubscriptionPlanSpec(userPrivate?.subscriptionPlan || 'free');
  const quota = getContractQuotaStatus(
    userPrivate?.subscriptionPlan || 'free',
    userPrivate?.contractsGeneratedCount || 0
  );

  const eligibleProjects = useMemo(
    () => myOwnedProjects.filter((p) => p.status !== 'blocked_violation'),
    [myOwnedProjects]
  );

  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [clientEntityName, setClientEntityName] = useState(
    userPrivate?.displayName || ''
  );
  const [jurisdictionCity, setJurisdictionCity] = useState('Jakarta');
  const [customClauses, setCustomClauses] = useState('');
  const [generating, setGenerating] = useState(false);
  const [finalizingId, setFinalizingId] = useState<string | null>(null);
  const [activePreviewId, setActivePreviewId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedProjectId && eligibleProjects.some((p) => p.id === preselectedProjectId)) {
      setSelectedProjectId(preselectedProjectId);
    } else if (!selectedProjectId && eligibleProjects.length > 0) {
      setSelectedProjectId(eligibleProjects[0].id);
    }
  }, [preselectedProjectId, eligibleProjects, selectedProjectId]);

  useEffect(() => {
    if (!clientEntityName && userPrivate?.displayName) {
      setClientEntityName(userPrivate.displayName);
    }
  }, [clientEntityName, userPrivate?.displayName]);

  const activeContract: ProjectContractRecord | null = useMemo(() => {
    if (myProjectContracts.length === 0) return null;
    return (
      myProjectContracts.find((c) => c.id === activePreviewId) || myProjectContracts[0]
    );
  }, [myProjectContracts, activePreviewId]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    const project = eligibleProjects.find((p) => p.id === selectedProjectId);
    if (!project) {
      onFeedback('error', 'Buat minimal 1 proyek terlebih dahulu untuk meng-generate kontrak.');
      return;
    }
    setGenerating(true);
    try {
      const created = await generateProjectContract({
        project,
        clientEntityName,
        jurisdictionCity,
        customClauses,
      });
      setActivePreviewId(created.id);
      setCustomClauses('');
      onFeedback(
        'success',
        `Kontrak ${created.contractNumber} berhasil dibuat otomatis untuk proyek ${created.projectCode}.`
      );
    } catch (err) {
      onFeedback(
        'error',
        err instanceof Error ? err.message : 'Gagal membuat kontrak proyek otomatis.'
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleFinalize = async (contractId: string) => {
    setFinalizingId(contractId);
    try {
      await finalizeProjectContract(contractId);
      onFeedback('success', 'Kontrak resmi difinalisasi (status Issued) dan terkunci permanen.');
    } catch (err) {
      onFeedback(
        'error',
        err instanceof Error ? err.message : 'Gagal memfinalisasi kontrak.'
      );
    } finally {
      setFinalizingId(null);
    }
  };

  const handleCopyContract = async (contract: ProjectContractRecord) => {
    try {
      await navigator.clipboard.writeText(contract.contractBody);
      setCopiedId(contract.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      onFeedback('error', 'Gagal menyalin teks kontrak ke clipboard.');
    }
  };

  const handleDownloadContract = (contract: ProjectContractRecord) => {
    const blob = new Blob([contract.contractBody], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${contract.contractNumber}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div className="border border-[#E5E5E3] dark:border-white/[0.12] bg-white dark:bg-[#0A0A0A]">
        <div className="p-6 sm:p-8 border-b border-[#E5E5E3] dark:border-white/[0.12] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="font-mono text-[11px] text-neutral-400 mb-1">
              AUTO GENERATE CONTRACT · PERJANJIAN PROYEK
            </div>
            <h2 className="text-xl font-medium tracking-[-0.025em] text-[#0A0A0A] dark:text-white">
              Generator Kontrak Proyek ({quota.used}/{quota.total} Terpakai)
            </h2>
            <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1">
              Terbitkan dokumen perjanjian proyek resmi mencakup ruang lingkup, tarif, mekanisme Escrow/Manual, dan transfer hak kekayaan intelektual 100%.
            </p>
          </div>
          <div className="font-mono text-xs px-3.5 py-2 border border-[#E5E5E3] dark:border-white/[0.16] bg-[#F7F7F5] dark:bg-[#111111] shrink-0">
            Paket {planSpec.name}: <strong className="text-[#0A0A0A] dark:text-white">{planSpec.contractLabel}</strong>
          </div>
        </div>

        {!quota.eligible ? (
          <div className="p-6 sm:p-8 bg-[#F7F7F5]/60 dark:bg-[#111111]/60 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="inline-flex items-center gap-2 font-mono text-xs font-medium text-[#0A0A0A] dark:text-white">
                <Lock aria-hidden="true" className="w-4 h-4" />
                <span>Tersedia Khusus Paket Scale &amp; Unlimited</span>
              </div>
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                Fitur Auto Generate Contract tidak tersedia pada paket Starter dan Pro. Upgrade ke paket <strong>Scale</strong> (1 kontrak perjanjian) atau <strong>Unlimited</strong> (hingga 3 kontrak perjanjian) untuk mengaktifkan generator kontrak otomatis.
              </p>
            </div>
            <button
              type="button"
              onClick={onUpgradePlan}
              className="min-h-[44px] px-5 py-2.5 bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] font-mono text-xs font-medium inline-flex items-center gap-2 shrink-0"
            >
              <span>Upgrade ke Scale / Unlimited</span>
              <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <form onSubmit={(e) => void handleGenerate(e)} className="p-6 sm:p-8 space-y-5">
            {!quota.allowed && (
              <div className="p-4 border border-[#0A0A0A] dark:border-white bg-[#F7F7F5] dark:bg-[#111111] flex flex-wrap items-center justify-between gap-3 text-xs">
                <span className="text-[#0A0A0A] dark:text-white">
                  Kuota Auto Generate Contract pada paket {planSpec.name} telah habis ({quota.used}/{quota.total}).
                </span>
                {userPrivate?.subscriptionPlan !== 'unlimited_649k' && (
                  <button
                    type="button"
                    onClick={onUpgradePlan}
                    className="font-mono font-medium underline underline-offset-4 text-[#0A0A0A] dark:text-white"
                  >
                    Upgrade ke Unlimited (3 Kontrak)
                  </button>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="contract-project-select"
                  className="block font-mono text-xs text-neutral-500 mb-1.5"
                >
                  Pilih Proyek
                </label>
                <select
                  id="contract-project-select"
                  value={selectedProjectId}
                  onChange={(e) => setSelectedProjectId(e.target.value)}
                  disabled={eligibleProjects.length === 0 || !quota.allowed}
                  className="w-full min-h-[44px] px-3 py-2 border border-[#E5E5E3] dark:border-white/15 bg-white dark:bg-[#0A0A0A] text-sm text-[#0A0A0A] dark:text-white"
                >
                  {eligibleProjects.length === 0 ? (
                    <option value="">Belum ada proyek aktif</option>
                  ) : (
                    eligibleProjects.map((proj) => (
                      <option key={proj.id} value={proj.id}>
                        {proj.code} - {proj.title}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label
                  htmlFor="contract-entity-input"
                  className="block font-mono text-xs text-neutral-500 mb-1.5"
                >
                  Nama Entitas / Klien (Pihak Pertama)
                </label>
                <input
                  id="contract-entity-input"
                  type="text"
                  value={clientEntityName}
                  onChange={(e) => setClientEntityName(e.target.value)}
                  placeholder="PT / CV / Nama Pemilik Proyek"
                  required
                  disabled={!quota.allowed}
                  className="w-full min-h-[44px] px-3 py-2 border border-[#E5E5E3] dark:border-white/15 bg-white dark:bg-[#0A0A0A] text-sm text-[#0A0A0A] dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="contract-city-input"
                  className="block font-mono text-xs text-neutral-500 mb-1.5"
                >
                  Domisili Hukum / Kota
                </label>
                <input
                  id="contract-city-input"
                  type="text"
                  value={jurisdictionCity}
                  onChange={(e) => setJurisdictionCity(e.target.value)}
                  placeholder="Jakarta"
                  required
                  disabled={!quota.allowed}
                  className="w-full min-h-[44px] px-3 py-2 border border-[#E5E5E3] dark:border-white/15 bg-white dark:bg-[#0A0A0A] text-sm text-[#0A0A0A] dark:text-white"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="contract-clauses-input"
                className="block font-mono text-xs text-neutral-500 mb-1.5"
              >
                Pasal / Ketentuan Khusus Tambahan (Opsional)
              </label>
              <textarea
                id="contract-clauses-input"
                rows={3}
                value={customClauses}
                onChange={(e) => setCustomClauses(e.target.value)}
                disabled={!quota.allowed}
                placeholder="Contoh: Maksimal 3 kali revisi minor per milestone, laporan progres wajib dikirim setiap hari Jumat..."
                className="w-full p-3 border border-[#E5E5E3] dark:border-white/15 bg-white dark:bg-[#0A0A0A] text-sm text-[#0A0A0A] dark:text-white"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <span className="font-mono text-xs text-neutral-500">
                Sisa kuota generate: <strong className="text-[#0A0A0A] dark:text-white">{quota.remaining} kontrak</strong>
              </span>
              <button
                type="submit"
                disabled={generating || !quota.allowed || eligibleProjects.length === 0}
                className="min-h-[44px] px-6 py-2.5 bg-[#0A0A0A] dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-[#0A0A0A] font-mono text-xs font-medium inline-flex items-center gap-2 disabled:opacity-40"
              >
                {generating ? (
                  <Loader2 aria-hidden="true" className="w-4 h-4 animate-spin" />
                ) : (
                  <FileText aria-hidden="true" className="w-4 h-4" />
                )}
                <span>Generate Kontrak Otomatis</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Generated Contracts Archive + Live Document Viewer */}
      {myProjectContracts.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#E5E5E3] dark:border-white/[0.12] bg-white dark:bg-[#0A0A0A]">
          {/* Left list */}
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#E5E5E3] dark:border-white/[0.12] divide-y divide-[#E5E5E3] dark:divide-white/[0.12]">
            <div className="p-4 bg-[#F7F7F5]/60 dark:bg-[#111111]/60 font-mono text-xs text-neutral-500">
              ARSIP KONTRAK ({myProjectContracts.length})
            </div>
            {myProjectContracts.map((ctr) => {
              const selected = activeContract?.id === ctr.id;
              return (
                <button
                  key={ctr.id}
                  type="button"
                  onClick={() => setActivePreviewId(ctr.id)}
                  className={`w-full text-left p-4 transition-colors space-y-1.5 ${
                    selected
                      ? 'bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A]'
                      : 'hover:bg-[#F7F7F5]/60 dark:hover:bg-[#111111]/60 text-[#0A0A0A] dark:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                    <span>{ctr.contractNumber}</span>
                    <span className="uppercase">{ctr.status === 'issued' ? 'RESMI' : 'DRAFT'}</span>
                  </div>
                  <div className="text-sm font-medium line-clamp-1">{ctr.projectTitle}</div>
                  <div
                    className={`font-mono text-[11px] ${
                      selected ? 'opacity-75' : 'text-neutral-500'
                    }`}
                  >
                    {formatRupiah(ctr.totalValue)} · {ctr.freelancerName}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right preview */}
          {activeContract && (
            <div className="lg:col-span-8 p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#E5E5E3] dark:border-white/[0.12]">
                <div>
                  <div className="font-mono text-xs text-neutral-500">
                    {activeContract.contractNumber} · {activeContract.projectCode}
                  </div>
                  <h3 className="text-lg font-medium text-[#0A0A0A] dark:text-white mt-0.5">
                    {activeContract.projectTitle}
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleCopyContract(activeContract)}
                    className="min-h-[38px] px-3 py-1.5 border border-[#E5E5E3] dark:border-white/15 hover:border-[#0A0A0A] dark:hover:border-white font-mono text-xs text-[#0A0A0A] dark:text-white inline-flex items-center gap-1.5"
                  >
                    {copiedId === activeContract.id ? (
                      <>
                        <Check aria-hidden="true" className="w-3.5 h-3.5" />
                        <span>Disalin</span>
                      </>
                    ) : (
                      <>
                        <Copy aria-hidden="true" className="w-3.5 h-3.5" />
                        <span>Salin</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadContract(activeContract)}
                    className="min-h-[38px] px-3 py-1.5 border border-[#E5E5E3] dark:border-white/15 hover:border-[#0A0A0A] dark:hover:border-white font-mono text-xs text-[#0A0A0A] dark:text-white inline-flex items-center gap-1.5"
                  >
                    <Download aria-hidden="true" className="w-3.5 h-3.5" />
                    <span>Unduh</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="min-h-[38px] px-3 py-1.5 border border-[#E5E5E3] dark:border-white/15 hover:border-[#0A0A0A] dark:hover:border-white font-mono text-xs text-[#0A0A0A] dark:text-white inline-flex items-center gap-1.5"
                  >
                    <Printer aria-hidden="true" className="w-3.5 h-3.5" />
                    <span>Cetak</span>
                  </button>
                  {activeContract.status === 'draft' ? (
                    <button
                      type="button"
                      onClick={() => void handleFinalize(activeContract.id)}
                      disabled={finalizingId === activeContract.id}
                      className="min-h-[38px] px-3.5 py-1.5 bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] font-mono text-xs font-medium inline-flex items-center gap-1.5"
                    >
                      <CheckCircle2 aria-hidden="true" className="w-3.5 h-3.5" />
                      <span>Finalisasi Resmi</span>
                    </button>
                  ) : (
                    <span className="min-h-[38px] px-3 py-1.5 border border-[#0A0A0A] dark:border-white font-mono text-xs font-medium text-[#0A0A0A] dark:text-white inline-flex items-center gap-1.5">
                      <CheckCircle2 aria-hidden="true" className="w-3.5 h-3.5" />
                      <span>Kontrak Resmi (Issued)</span>
                    </span>
                  )}
                </div>
              </div>

              <pre className="p-5 sm:p-6 border border-[#E5E5E3] dark:border-white/[0.12] bg-[#FBFBF9] dark:bg-[#111111] font-mono text-xs leading-relaxed text-[#0A0A0A] dark:text-neutral-200 whitespace-pre-wrap overflow-x-auto">
                {activeContract.contractBody}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
