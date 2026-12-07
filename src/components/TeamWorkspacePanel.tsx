import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Eye,
  Loader2,
  Plus,
  Save,
  Trash2,
  Users,
} from 'lucide-react';
import { useFirebaseAuth } from '../contexts/FirebaseAuthContext';
import { FirestoreProjectRecord, TeamMemberItem } from '../types/prolab';
import {
  formatRupiah,
  getSubscriptionPlanSpec,
  getTeamCapacityStatus,
  validateTeamMemberInput,
} from '../utils/marketplaceLogic';

interface TeamWorkspacePanelProps {
  isCreator: boolean;
  myOwnedProjects: FirestoreProjectRecord[];
  onUpgradePlan: () => void;
  onOpenProjectCode: (code: string) => void;
  onFeedback: (type: 'success' | 'error', text: string) => void;
}

function getProjectStatusLabel(status: FirestoreProjectRecord['status']): string {
  switch (status) {
    case 'open':
      return 'Terbuka (Mencari Talenta)';
    case 'in_progress':
      return 'Sedang Dikerjakan';
    case 'completed':
      return 'Selesai';
    case 'cancelled':
      return 'Dibatalkan';
    default:
      return 'Diblokir';
  }
}

export const TeamWorkspacePanel: React.FC<TeamWorkspacePanelProps> = ({
  isCreator,
  myOwnedProjects,
  onUpgradePlan,
  onOpenProjectCode,
  onFeedback,
}) => {
  const {
    firebaseUser,
    userPrivate,
    myOwnedTeam,
    memberTeams,
    teamSharedProjects,
    saveTeamWorkspace,
  } = useFirebaseAuth();

  const planSpec = getSubscriptionPlanSpec(userPrivate?.subscriptionPlan || 'free');
  const [teamName, setTeamName] = useState(myOwnedTeam?.name || 'Tim Proyek Utama');
  const [members, setMembers] = useState<TeamMemberItem[]>(myOwnedTeam?.members || []);
  const [partnerEmail, setPartnerEmail] = useState('');
  const [partnerName, setPartnerName] = useState('');
  const [partnerRole, setPartnerRole] = useState('Project Manager');
  const [localError, setLocalError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (myOwnedTeam) {
      setTeamName(myOwnedTeam.name);
      setMembers(myOwnedTeam.members);
    }
  }, [myOwnedTeam]);

  const capacity = getTeamCapacityStatus(
    userPrivate?.subscriptionPlan || 'free',
    members.length
  );

  const ownerEmail = userPrivate?.email || firebaseUser?.email || '';

  const handleAddMemberToDraft = (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    const check = validateTeamMemberInput({
      email: partnerEmail,
      name: partnerName,
      roleLabel: partnerRole,
      ownerEmail,
      existingEmails: members.map((m) => m.email),
      maxAccounts: capacity.maxAccounts,
    });
    if (!check.valid || !check.normalizedEmail) {
      setLocalError(check.error || 'Periksa kembali data partner tim.');
      return;
    }

    setMembers((prev) => [
      ...prev,
      {
        email: check.normalizedEmail!,
        name: partnerName.trim(),
        roleLabel: partnerRole.trim(),
        addedAtMs: Date.now(),
      },
    ]);
    setPartnerEmail('');
    setPartnerName('');
    setPartnerRole('Partner');
  };

  const handleRemoveMember = (emailToRemove: string) => {
    setMembers((prev) => prev.filter((m) => m.email !== emailToRemove));
  };

  const handleSaveTeam = async () => {
    setLocalError(null);
    setSaving(true);
    try {
      await saveTeamWorkspace({ name: teamName, members });
      onFeedback(
        'success',
        `Tim "${teamName.trim()}" tersimpan (${1 + members.length}/${capacity.maxAccounts} akun). Semua partner kini dapat memantau progres proyek Anda.`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menyimpan pengaturan tim.';
      setLocalError(msg);
      onFeedback('error', msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Creator Team Management */}
      {isCreator && (
        <div className="border border-[#E5E5E3] dark:border-white/[0.12] bg-white dark:bg-[#0A0A0A]">
          <div className="p-6 sm:p-8 border-b border-[#E5E5E3] dark:border-white/[0.12] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="font-mono text-[11px] text-neutral-400 mb-1">
                FITUR TEAM · MONITORING PROGRES PROYEK
              </div>
              <h2 className="text-xl font-medium tracking-[-0.025em] text-[#0A0A0A] dark:text-white">
                Kelola Tim Kolaborasi ({capacity.usedAccounts}/{capacity.maxAccounts} Akun)
              </h2>
              <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1">
                Tambahkan email Google partner atau manajer proyek agar dapat memantau progres pengerjaan freelancer secara real-time.
              </p>
            </div>
            <div className="font-mono text-xs px-3.5 py-2 border border-[#E5E5E3] dark:border-white/[0.16] bg-[#F7F7F5] dark:bg-[#111111] shrink-0">
              Paket {planSpec.name}: <strong className="text-[#0A0A0A] dark:text-white">{planSpec.teamLabel}</strong>
            </div>
          </div>

          {!capacity.eligible ? (
            <div className="p-6 sm:p-8 bg-[#F7F7F5]/60 dark:bg-[#111111]/60 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                <div className="inline-flex items-center gap-2 font-mono text-xs font-medium text-[#0A0A0A] dark:text-white">
                  <Users aria-hidden="true" className="w-4 h-4" />
                  <span>Fitur Team Terkunci pada Paket Starter (Gratis)</span>
                </div>
                <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  Upgrade ke paket <strong>Pro</strong> (hingga 3 akun dalam 1 tim), <strong>Scale</strong> (hingga 5 akun dalam 1 tim), atau <strong>Unlimited</strong> (hingga 10 akun dalam 1 tim) agar partner Anda bisa ikut mengawasi progres proyek freelancer.
                </p>
              </div>
              <button
                type="button"
                onClick={onUpgradePlan}
                className="min-h-[44px] px-5 py-2.5 bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] font-mono text-xs font-medium inline-flex items-center gap-2 shrink-0"
              >
                <span>Upgrade Paket</span>
                <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="p-6 sm:p-8 space-y-6">
              {/* Team Name + Save */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                <div className="md:col-span-8">
                  <label
                    htmlFor="team-name-input"
                    className="block font-mono text-xs text-neutral-500 mb-1.5"
                  >
                    Nama Tim
                  </label>
                  <input
                    id="team-name-input"
                    type="text"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    placeholder="Contoh: Tim Produk PT Nusantara"
                    className="w-full min-h-[44px] px-3.5 py-2 border border-[#E5E5E3] dark:border-white/15 bg-white dark:bg-[#0A0A0A] text-sm text-[#0A0A0A] dark:text-white"
                  />
                </div>
                <div className="md:col-span-4">
                  <button
                    type="button"
                    onClick={() => void handleSaveTeam()}
                    disabled={saving}
                    className="min-h-[44px] w-full px-5 py-2.5 bg-[#0A0A0A] dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-[#0A0A0A] font-mono text-xs font-medium inline-flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {saving ? (
                      <Loader2 aria-hidden="true" className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save aria-hidden="true" className="w-4 h-4" />
                    )}
                    <span>Simpan &amp; Sinkronkan Tim</span>
                  </button>
                </div>
              </div>

              {/* Member Slots Table */}
              <div className="border border-[#E5E5E3] dark:border-white/[0.12] divide-y divide-[#E5E5E3] dark:divide-white/[0.12]">
                {/* Owner Row */}
                <div className="p-4 flex flex-wrap items-center justify-between gap-3 bg-[#F7F7F5]/60 dark:bg-[#111111]/60">
                  <div>
                    <div className="text-sm font-medium text-[#0A0A0A] dark:text-white">
                      {userPrivate?.displayName || firebaseUser?.displayName || 'Pemilik Tim'}
                    </div>
                    <div className="font-mono text-xs text-neutral-500">{ownerEmail}</div>
                  </div>
                  <span className="font-mono text-[11px] px-2.5 py-1 border border-[#0A0A0A] dark:border-white text-[#0A0A0A] dark:text-white">
                    Pemilik Tim (Akun 1/{capacity.maxAccounts})
                  </span>
                </div>

                {members.length === 0 ? (
                  <div className="p-5 text-xs text-neutral-500">
                    Belum ada partner yang diundang. Anda masih memiliki{' '}
                    <strong className="text-[#0A0A0A] dark:text-white">
                      {capacity.remainingSlots} slot akun
                    </strong>{' '}
                    partner pada paket {planSpec.name}.
                  </div>
                ) : (
                  members.map((m, idx) => (
                    <div
                      key={m.email}
                      className="p-4 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <div className="text-sm font-medium text-[#0A0A0A] dark:text-white">
                          {m.name}{' '}
                          <span className="font-mono text-[11px] text-neutral-400">
                            · {m.roleLabel}
                          </span>
                        </div>
                        <div className="font-mono text-xs text-neutral-500">{m.email}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-[11px] text-neutral-400">
                          Akun {idx + 2}/{capacity.maxAccounts}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveMember(m.email)}
                          aria-label={`Hapus ${m.email}`}
                          className="min-h-[36px] px-2.5 py-1 border border-[#E5E5E3] dark:border-white/15 hover:border-[#0A0A0A] dark:hover:border-white text-xs text-neutral-600 dark:text-neutral-300 inline-flex items-center gap-1"
                        >
                          <Trash2 aria-hidden="true" className="w-3.5 h-3.5" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Add Partner Form */}
              {capacity.remainingSlots > 0 ? (
                <form
                  onSubmit={handleAddMemberToDraft}
                  className="p-5 border border-[#E5E5E3] dark:border-white/[0.12] bg-[#F7F7F5]/50 dark:bg-[#111111]/50 space-y-4"
                >
                  <div className="font-mono text-xs font-medium text-[#0A0A0A] dark:text-white">
                    Tambah Akun Partner ({capacity.remainingSlots} slot tersisa)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="email"
                      value={partnerEmail}
                      onChange={(e) => setPartnerEmail(e.target.value)}
                      placeholder="email.partner@gmail.com"
                      required
                      className="min-h-[42px] px-3 py-2 border border-[#E5E5E3] dark:border-white/15 bg-white dark:bg-[#0A0A0A] text-sm text-[#0A0A0A] dark:text-white"
                    />
                    <input
                      type="text"
                      value={partnerName}
                      onChange={(e) => setPartnerName(e.target.value)}
                      placeholder="Nama Partner"
                      required
                      className="min-h-[42px] px-3 py-2 border border-[#E5E5E3] dark:border-white/15 bg-white dark:bg-[#0A0A0A] text-sm text-[#0A0A0A] dark:text-white"
                    />
                    <input
                      type="text"
                      value={partnerRole}
                      onChange={(e) => setPartnerRole(e.target.value)}
                      placeholder="Peran (CTO / PM / Partner)"
                      required
                      className="min-h-[42px] px-3 py-2 border border-[#E5E5E3] dark:border-white/15 bg-white dark:bg-[#0A0A0A] text-sm text-[#0A0A0A] dark:text-white"
                    />
                  </div>
                  {localError && (
                    <div className="p-3 border border-[#0A0A0A] dark:border-white bg-white dark:bg-[#0A0A0A] text-xs text-[#0A0A0A] dark:text-white">
                      {localError}
                    </div>
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-neutral-500">
                      Setelah menambah partner, klik &quot;Simpan &amp; Sinkronkan Tim&quot; agar akses proyek langsung aktif.
                    </span>
                    <button
                      type="submit"
                      className="min-h-[40px] px-4 py-2 border border-[#0A0A0A] dark:border-white text-[#0A0A0A] dark:text-white hover:bg-[#0A0A0A] hover:text-white dark:hover:bg-white dark:hover:text-[#0A0A0A] font-mono text-xs font-medium inline-flex items-center gap-1.5"
                    >
                      <Plus aria-hidden="true" className="w-3.5 h-3.5" />
                      <span>Tambahkan ke Daftar</span>
                    </button>
                  </div>
                </form>
              ) : (
                <div className="p-4 border border-[#E5E5E3] dark:border-white/[0.12] bg-[#F7F7F5]/60 dark:bg-[#111111]/60 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <span className="text-neutral-600 dark:text-neutral-300">
                    Kapasitas tim Anda sudah mencapai batas maksimal paket {planSpec.name} ({capacity.maxAccounts} akun).
                  </span>
                  {userPrivate?.subscriptionPlan !== 'unlimited_649k' && (
                    <button
                      type="button"
                      onClick={onUpgradePlan}
                      className="font-mono text-xs font-medium underline underline-offset-4 text-[#0A0A0A] dark:text-white"
                    >
                      Upgrade Paket
                    </button>
                  )}
                </div>
              )}

              {/* Live Preview of Projects Shared with Team */}
              <div className="pt-4 border-t border-[#E5E5E3] dark:border-white/[0.12] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-mono text-xs font-medium text-[#0A0A0A] dark:text-white inline-flex items-center gap-2">
                    <Eye aria-hidden="true" className="w-3.5 h-3.5" />
                    <span>Progres Proyek yang Dapat Dipantau Tim ({myOwnedProjects.filter((p) => p.status !== 'blocked_violation').length})</span>
                  </div>
                  {myOwnedTeam && (
                    <span className="font-mono text-[11px] text-neutral-500 inline-flex items-center gap-1">
                      <CheckCircle2 aria-hidden="true" className="w-3.5 h-3.5" />
                      <span>Tersinkron ke {myOwnedTeam.memberEmails.length} partner</span>
                    </span>
                  )}
                </div>

                {myOwnedProjects.filter((p) => p.status !== 'blocked_violation').length === 0 ? (
                  <p className="text-xs text-neutral-500">
                    Belum ada proyek aktif. Setiap proyek yang Anda buat akan otomatis terlihat oleh anggota tim untuk pemantauan progres freelancer.
                  </p>
                ) : (
                  <div className="overflow-x-auto border border-[#E5E5E3] dark:border-white/[0.12]">
                    <table className="w-full min-w-[640px] text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-[#E5E5E3] dark:border-white/[0.12] bg-[#F7F7F5] dark:bg-[#111111] font-mono text-[11px] text-neutral-500">
                          <th className="py-3 px-4">Proyek</th>
                          <th className="py-3 px-4">Status Progres</th>
                          <th className="py-3 px-4">Freelancer</th>
                          <th className="py-3 px-4">Anggaran</th>
                          <th className="py-3 px-4">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5E5E3] dark:divide-white/[0.12]">
                        {myOwnedProjects
                          .filter((p) => p.status !== 'blocked_violation')
                          .map((proj) => (
                            <tr key={proj.id}>
                              <td className="py-3 px-4">
                                <div className="font-mono text-[11px] text-neutral-400">
                                  {proj.code}
                                </div>
                                <div className="font-medium text-[#0A0A0A] dark:text-white">
                                  {proj.title}
                                </div>
                              </td>
                              <td className="py-3 px-4 font-mono text-[11px] text-[#0A0A0A] dark:text-white">
                                {getProjectStatusLabel(proj.status)}
                              </td>
                              <td className="py-3 px-4 text-neutral-600 dark:text-neutral-300">
                                {proj.assignedFreelancerName || 'Belum ditetapkan'}
                              </td>
                              <td className="py-3 px-4 font-mono tabular-nums text-[#0A0A0A] dark:text-white">
                                {formatRupiah(proj.totalEstimatedBudget)}
                              </td>
                              <td className="py-3 px-4">
                                <button
                                  type="button"
                                  onClick={() => onOpenProjectCode(proj.code)}
                                  className="font-mono text-[11px] underline underline-offset-4 text-[#0A0A0A] dark:text-white"
                                >
                                  Pantau
                                </button>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Partner View: Teams You Were Invited Into */}
      <div className="border border-[#E5E5E3] dark:border-white/[0.12] bg-white dark:bg-[#0A0A0A]">
        <div className="p-6 sm:p-8 border-b border-[#E5E5E3] dark:border-white/[0.12]">
          <div className="font-mono text-[11px] text-neutral-400 mb-1">
            AKSES PARTNER TIM
          </div>
          <h3 className="text-lg font-medium tracking-[-0.02em] text-[#0A0A0A] dark:text-white">
            Tim yang Anda Ikuti ({memberTeams.length})
          </h3>
          <p className="text-xs text-neutral-500 mt-1">
            Daftar tim tempat email Google Anda diundang sebagai partner untuk memantau progres proyek freelancer secara langsung.
          </p>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {memberTeams.length === 0 ? (
            <div className="text-xs text-neutral-500">
              Anda belum terdaftar sebagai anggota pada tim pemilik proyek lain.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {memberTeams.map((team) => (
                  <div
                    key={team.id}
                    className="p-4 border border-[#E5E5E3] dark:border-white/[0.12] bg-[#F7F7F5]/60 dark:bg-[#111111]/60 space-y-1.5"
                  >
                    <div className="font-mono text-[11px] text-neutral-400">
                      Pemilik: {team.ownerName}
                    </div>
                    <div className="text-base font-medium text-[#0A0A0A] dark:text-white">
                      {team.name}
                    </div>
                    <div className="font-mono text-xs text-neutral-500">
                      {1 + team.members.length} / {team.maxAccounts} akun aktif
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                <div className="font-mono text-xs font-medium text-[#0A0A0A] dark:text-white">
                  Progres Proyek Tim ({teamSharedProjects.length})
                </div>
                {teamSharedProjects.length === 0 ? (
                  <div className="text-xs text-neutral-500">
                    Belum ada proyek yang dibagikan oleh pemilik tim.
                  </div>
                ) : (
                  <div className="overflow-x-auto border border-[#E5E5E3] dark:border-white/[0.12]">
                    <table className="w-full min-w-[640px] text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-[#E5E5E3] dark:border-white/[0.12] bg-[#F7F7F5] dark:bg-[#111111] font-mono text-[11px] text-neutral-500">
                          <th className="py-3 px-4">Proyek</th>
                          <th className="py-3 px-4">Pemilik</th>
                          <th className="py-3 px-4">Status Progres</th>
                          <th className="py-3 px-4">Freelancer</th>
                          <th className="py-3 px-4">Pembayaran</th>
                          <th className="py-3 px-4">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5E5E3] dark:divide-white/[0.12]">
                        {teamSharedProjects.map((proj) => (
                          <tr key={proj.id}>
                            <td className="py-3 px-4">
                              <div className="font-mono text-[11px] text-neutral-400">
                                {proj.code}
                              </div>
                              <div className="font-medium text-[#0A0A0A] dark:text-white">
                                {proj.title}
                              </div>
                            </td>
                            <td className="py-3 px-4 text-neutral-600 dark:text-neutral-300">
                              {proj.ownerName}
                            </td>
                            <td className="py-3 px-4 font-mono text-[11px] text-[#0A0A0A] dark:text-white">
                              {getProjectStatusLabel(proj.status)}
                            </td>
                            <td className="py-3 px-4 text-neutral-600 dark:text-neutral-300">
                              {proj.assignedFreelancerName || 'Mencari freelancer'}
                            </td>
                            <td className="py-3 px-4 font-mono text-[11px] text-neutral-600 dark:text-neutral-300">
                              {proj.paymentMethod === 'auto_escrow' ? 'Escrow' : 'Manual'} ·{' '}
                              {formatRupiah(proj.totalEstimatedBudget)}
                            </td>
                            <td className="py-3 px-4">
                              <button
                                type="button"
                                onClick={() => onOpenProjectCode(proj.code)}
                                className="font-mono text-[11px] underline underline-offset-4 text-[#0A0A0A] dark:text-white"
                              >
                                Detail
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
