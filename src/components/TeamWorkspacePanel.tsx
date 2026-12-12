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
        <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] overflow-hidden">
          <div className="p-6 sm:p-8 border-b border-[var(--line)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--mute)] mb-1">
                Fitur Team · Monitoring Progres Proyek
              </div>
              <h2 className="text-xl font-normal tracking-[-0.025em] text-[var(--ink)]">
                Kelola Tim Kolaborasi ({capacity.usedAccounts}/{capacity.maxAccounts} Akun)
              </h2>
              <p className="text-xs sm:text-sm text-[var(--mute)] mt-1">
                Tambahkan email Google partner atau manajer proyek agar dapat memantau progres pengerjaan freelancer secara real-time.
              </p>
            </div>
            <div className="text-xs px-4 py-2 rounded-full border border-[var(--line)] bg-[var(--bg)] text-[var(--mute)] shrink-0">
              Paket {planSpec.name}: <strong className="text-[var(--ink)] font-medium">{planSpec.teamLabel}</strong>
            </div>
          </div>

          {!capacity.eligible ? (
            <div className="p-6 sm:p-8 bg-[var(--bg)] flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                <div className="inline-flex items-center gap-2 text-xs font-medium text-[var(--ink)]">
                  <Users aria-hidden="true" className="w-4 h-4 text-[#ff6a3d]" />
                  <span>Fitur Team Terkunci pada Paket Starter (Gratis)</span>
                </div>
                <p className="text-xs sm:text-sm text-[var(--mute)] leading-relaxed">
                  Upgrade ke paket <strong className="text-[var(--ink)] font-medium">Pro</strong> (hingga 3 akun dalam 1 tim), <strong className="text-[var(--ink)] font-medium">Scale</strong> (hingga 5 akun dalam 1 tim), atau <strong className="text-[var(--ink)] font-medium">Unlimited</strong> (hingga 10 akun dalam 1 tim) agar partner Anda bisa ikut mengawasi progres proyek freelancer.
                </p>
              </div>
              <button
                type="button"
                onClick={onUpgradePlan}
                className="min-h-[44px] px-5 py-2.5 rounded-full bg-[var(--btn)] text-[var(--btnink)] hover:opacity-90 text-xs font-medium inline-flex items-center gap-2 shrink-0 transition-opacity"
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
                    className="block text-xs font-medium text-[var(--ink)] mb-1.5"
                  >
                    Nama Tim
                  </label>
                  <input
                    id="team-name-input"
                    type="text"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    placeholder="Contoh: Tim Produk PT Nusantara"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-[14px] border border-[var(--line)] bg-[var(--bg)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                  />
                </div>
                <div className="md:col-span-4">
                  <button
                    type="button"
                    onClick={() => void handleSaveTeam()}
                    disabled={saving}
                    className="min-h-[44px] w-full px-5 py-2.5 rounded-full bg-[var(--btn)] text-[var(--btnink)] hover:opacity-90 text-xs font-medium inline-flex items-center justify-center gap-2 disabled:opacity-50 transition-opacity"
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
              <div className="rounded-[20px] border border-[var(--line)] divide-y divide-[var(--line)] overflow-hidden bg-[var(--bg)]">
                {/* Owner Row */}
                <div className="p-4 flex flex-wrap items-center justify-between gap-3 bg-[var(--soft)]/60">
                  <div>
                    <div className="text-sm font-medium text-[var(--ink)]">
                      {userPrivate?.displayName || firebaseUser?.displayName || 'Pemilik Tim'}
                    </div>
                    <div className="font-mono text-xs text-[var(--mute)]">{ownerEmail}</div>
                  </div>
                  <span className="font-mono text-[11px] px-3 py-1 rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)]">
                    Pemilik Tim (Akun 1/{capacity.maxAccounts})
                  </span>
                </div>

                {members.length === 0 ? (
                  <div className="p-5 text-xs text-[var(--mute)]">
                    Belum ada partner yang diundang. Anda masih memiliki{' '}
                    <strong className="text-[var(--ink)] font-medium">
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
                        <div className="text-sm font-medium text-[var(--ink)]">
                          {m.name}{' '}
                          <span className="font-mono text-[11px] text-[var(--mute)]">
                            · {m.roleLabel}
                          </span>
                        </div>
                        <div className="font-mono text-xs text-[var(--mute)]">{m.email}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-[11px] text-[var(--mute)] tabular-nums">
                          Akun {idx + 2}/{capacity.maxAccounts}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveMember(m.email)}
                          aria-label={`Hapus ${m.email}`}
                          className="min-h-[36px] px-3 py-1 rounded-full border border-[var(--line)] bg-[var(--surface)] hover:border-[var(--ink)] text-xs text-[var(--ink)] inline-flex items-center gap-1 transition-colors"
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
                  className="p-5 rounded-[20px] border border-[var(--line)] bg-[var(--bg)] space-y-4"
                >
                  <div className="text-xs font-medium text-[var(--ink)]">
                    Tambah Akun Partner ({capacity.remainingSlots} slot tersisa)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="email"
                      value={partnerEmail}
                      onChange={(e) => setPartnerEmail(e.target.value)}
                      placeholder="email.partner@gmail.com"
                      required
                      className="min-h-[42px] px-3.5 py-2 rounded-[14px] border border-[var(--line)] bg-[var(--surface)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                    />
                    <input
                      type="text"
                      value={partnerName}
                      onChange={(e) => setPartnerName(e.target.value)}
                      placeholder="Nama Partner"
                      required
                      className="min-h-[42px] px-3.5 py-2 rounded-[14px] border border-[var(--line)] bg-[var(--surface)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                    />
                    <input
                      type="text"
                      value={partnerRole}
                      onChange={(e) => setPartnerRole(e.target.value)}
                      placeholder="Peran (CTO / PM / Partner)"
                      required
                      className="min-h-[42px] px-3.5 py-2 rounded-[14px] border border-[var(--line)] bg-[var(--surface)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                    />
                  </div>
                  {localError && (
                    <div className="p-3 rounded-[14px] border border-red-600/30 bg-red-50 dark:bg-red-950/30 text-xs text-red-700 dark:text-red-300">
                      {localError}
                    </div>
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-[var(--mute)]">
                      Setelah menambah partner, klik &quot;Simpan &amp; Sinkronkan Tim&quot; agar akses proyek langsung aktif.
                    </span>
                    <button
                      type="submit"
                      className="min-h-[40px] px-4 py-2 rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--ink)] text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                    >
                      <Plus aria-hidden="true" className="w-3.5 h-3.5" />
                      <span>Tambahkan ke Daftar</span>
                    </button>
                  </div>
                </form>
              ) : (
                <div className="p-4 rounded-[18px] border border-[var(--line)] bg-[var(--bg)] flex flex-wrap items-center justify-between gap-3 text-xs">
                  <span className="text-[var(--mute)]">
                    Kapasitas tim Anda sudah mencapai batas maksimal paket {planSpec.name} ({capacity.maxAccounts} akun).
                  </span>
                  {userPrivate?.subscriptionPlan !== 'unlimited_649k' && (
                    <button
                      type="button"
                      onClick={onUpgradePlan}
                      className="text-xs font-medium underline underline-offset-4 text-[var(--ink)]"
                    >
                      Upgrade Paket
                    </button>
                  )}
                </div>
              )}

              {/* Live Preview of Projects Shared with Team */}
              <div className="pt-4 border-t border-[var(--line)] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-medium text-[var(--ink)] inline-flex items-center gap-2">
                    <Eye aria-hidden="true" className="w-3.5 h-3.5 text-[#ff6a3d]" />
                    <span>Progres Proyek yang Dapat Dipantau Tim ({myOwnedProjects.filter((p) => p.status !== 'blocked_violation').length})</span>
                  </div>
                  {myOwnedTeam && (
                    <span className="font-mono text-[11px] text-[var(--mute)] inline-flex items-center gap-1">
                      <CheckCircle2 aria-hidden="true" className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Tersinkron ke {myOwnedTeam.memberEmails.length} partner</span>
                    </span>
                  )}
                </div>

                {myOwnedProjects.filter((p) => p.status !== 'blocked_violation').length === 0 ? (
                  <p className="text-xs text-[var(--mute)]">
                    Belum ada proyek aktif. Setiap proyek yang Anda buat akan otomatis terlihat oleh anggota tim untuk pemantauan progres freelancer.
                  </p>
                ) : (
                  <div className="overflow-x-auto rounded-[18px] border border-[var(--line)] bg-[var(--bg)]">
                    <table className="w-full min-w-[640px] text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-[var(--line)] bg-[var(--soft)]/60 font-mono text-[11px] text-[var(--mute)]">
                          <th className="py-3 px-4 font-normal">Proyek</th>
                          <th className="py-3 px-4 font-normal">Status Progres</th>
                          <th className="py-3 px-4 font-normal">Freelancer</th>
                          <th className="py-3 px-4 font-normal">Anggaran</th>
                          <th className="py-3 px-4 font-normal">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--line)]">
                        {myOwnedProjects
                          .filter((p) => p.status !== 'blocked_violation')
                          .map((proj) => (
                            <tr key={proj.id}>
                              <td className="py-3 px-4">
                                <div className="font-mono text-[11px] text-[var(--mute)]">
                                  {proj.code}
                                </div>
                                <div className="font-medium text-[var(--ink)]">
                                  {proj.title}
                                </div>
                              </td>
                              <td className="py-3 px-4 font-mono text-[11px] text-[var(--ink)]">
                                {getProjectStatusLabel(proj.status)}
                              </td>
                              <td className="py-3 px-4 text-[var(--mute)]">
                                {proj.assignedFreelancerName || 'Belum ditetapkan'}
                              </td>
                              <td className="py-3 px-4 font-mono tabular-nums text-[var(--ink)]">
                                {formatRupiah(proj.totalEstimatedBudget)}
                              </td>
                              <td className="py-3 px-4">
                                <button
                                  type="button"
                                  onClick={() => onOpenProjectCode(proj.code)}
                                  className="text-xs font-medium underline underline-offset-4 text-[var(--ink)] hover:text-[#ff6a3d]"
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
      <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] overflow-hidden">
        <div className="p-6 sm:p-8 border-b border-[var(--line)]">
          <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--mute)] mb-1">
            Akses Partner Tim
          </div>
          <h3 className="text-lg font-normal tracking-[-0.02em] text-[var(--ink)]">
            Tim yang Anda Ikuti ({memberTeams.length})
          </h3>
          <p className="text-xs text-[var(--mute)] mt-1">
            Daftar tim tempat email Google Anda diundang sebagai partner untuk memantau progres proyek freelancer secara langsung.
          </p>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {memberTeams.length === 0 ? (
            <div className="text-xs text-[var(--mute)]">
              Anda belum terdaftar sebagai anggota pada tim pemilik proyek lain.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {memberTeams.map((team) => (
                  <div
                    key={team.id}
                    className="p-5 rounded-[20px] border border-[var(--line)] bg-[var(--bg)] space-y-1.5"
                  >
                    <div className="font-mono text-[11px] text-[var(--mute)]">
                      Pemilik: {team.ownerName}
                    </div>
                    <div className="text-base font-medium text-[var(--ink)]">
                      {team.name}
                    </div>
                    <div className="font-mono text-xs text-[var(--mute)] tabular-nums">
                      {1 + team.members.length} / {team.maxAccounts} akun aktif
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                <div className="text-xs font-medium text-[var(--ink)]">
                  Progres Proyek Tim ({teamSharedProjects.length})
                </div>
                {teamSharedProjects.length === 0 ? (
                  <div className="text-xs text-[var(--mute)]">
                    Belum ada proyek yang dibagikan oleh pemilik tim.
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-[18px] border border-[var(--line)] bg-[var(--bg)]">
                    <table className="w-full min-w-[640px] text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-[var(--line)] bg-[var(--soft)]/60 font-mono text-[11px] text-[var(--mute)]">
                          <th className="py-3 px-4 font-normal">Proyek</th>
                          <th className="py-3 px-4 font-normal">Pemilik</th>
                          <th className="py-3 px-4 font-normal">Status Progres</th>
                          <th className="py-3 px-4 font-normal">Freelancer</th>
                          <th className="py-3 px-4 font-normal">Pembayaran</th>
                          <th className="py-3 px-4 font-normal">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--line)]">
                        {teamSharedProjects.map((proj) => (
                          <tr key={proj.id}>
                            <td className="py-3 px-4">
                              <div className="font-mono text-[11px] text-[var(--mute)]">
                                {proj.code}
                              </div>
                              <div className="font-medium text-[var(--ink)]">
                                {proj.title}
                              </div>
                            </td>
                            <td className="py-3 px-4 text-[var(--mute)]">
                              {proj.ownerName}
                            </td>
                            <td className="py-3 px-4 font-mono text-[11px] text-[var(--ink)]">
                              {getProjectStatusLabel(proj.status)}
                            </td>
                            <td className="py-3 px-4 text-[var(--mute)]">
                              {proj.assignedFreelancerName || 'Mencari freelancer'}
                            </td>
                            <td className="py-3 px-4 font-mono text-[11px] text-[var(--mute)] tabular-nums">
                              {proj.paymentMethod === 'auto_escrow' ? 'Escrow' : 'Manual'} ·{' '}
                              {formatRupiah(proj.totalEstimatedBudget)}
                            </td>
                            <td className="py-3 px-4">
                              <button
                                type="button"
                                onClick={() => onOpenProjectCode(proj.code)}
                                className="text-xs font-medium underline underline-offset-4 text-[var(--ink)] hover:text-[#ff6a3d]"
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
