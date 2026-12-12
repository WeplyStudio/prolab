import React, { useState } from 'react';
import {
  CancellationRequestRecord,
  WalletTransactionRecord,
} from '../types/prolab';
import { formatRupiah, getWithdrawalOperatingStatus } from '../utils/marketplaceLogic';
import { useFirebaseAuth } from '../contexts/FirebaseAuthContext';
import { AlertTriangle, CheckCircle2, Clock, Loader2, ShieldAlert, XCircle } from 'lucide-react';

interface AdminReviewPanelProps {
  onFlashMessage: (msg: string) => void;
}

export const AdminReviewPanel: React.FC<AdminReviewPanelProps> = ({ onFlashMessage }) => {
  const {
    adminPendingCancellations,
    adminPendingWithdrawals,
    adminProcessCancellation,
    adminProcessWithdrawal,
  } = useFirebaseAuth();

  const [cancelNotes, setCancelNotes] = useState<Record<string, string>>({});
  const [wdNotes, setWdNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const operatingStatus = getWithdrawalOperatingStatus();

  const handleCancellationDecision = async (
    req: CancellationRequestRecord,
    decision: 'approved_refunded' | 'rejected'
  ) => {
    setBusyId(req.id);
    setErrorMsg(null);
    try {
      await adminProcessCancellation(req, decision, cancelNotes[req.id] || '');
      onFlashMessage(
        decision === 'approved_refunded'
          ? `Pembatalan proyek ${req.projectCode} dikonfirmasi. Dana ${formatRupiah(
              req.refundAmount
            )} dikembalikan ke pembuat proyek.`
          : `Permintaan pembatalan proyek ${req.projectCode} ditolak.`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memproses pembatalan.');
    } finally {
      setBusyId(null);
    }
  };

  const handleWithdrawalDecision = async (
    tx: WalletTransactionRecord,
    decision: 'completed' | 'rejected'
  ) => {
    setBusyId(tx.id);
    setErrorMsg(null);
    try {
      await adminProcessWithdrawal(tx, decision, wdNotes[tx.id] || '');
      onFlashMessage(
        decision === 'completed'
          ? `Penarikan manual ${tx.referenceCode} sebesar ${formatRupiah(tx.amount)} selesai ditransfer.`
          : `Penarikan ${tx.referenceCode} ditolak dan saldo dikembalikan.`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memproses penarikan.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-8">
      {errorMsg && (
        <div
          role="alert"
          className="p-4 rounded-[16px] border border-red-600/30 bg-red-50 dark:bg-red-950/30 text-xs text-red-700 dark:text-red-300"
        >
          {errorMsg}
        </div>
      )}

      {/* 1. Investigasi Pembatalan Proyek */}
      <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] overflow-hidden">
        <div className="p-6 border-b border-[var(--line)] bg-[var(--bg)] flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--mute)] mb-1">
              Investigasi Admin
            </div>
            <h3 className="text-lg font-normal tracking-[-0.02em] text-[var(--ink)] flex items-center gap-2">
              <ShieldAlert aria-hidden="true" className="w-4 h-4 text-[#ff6a3d]" />
              <span>Permintaan Pembatalan Proyek ({adminPendingCancellations.length})</span>
            </h3>
          </div>
          <div className="font-mono text-xs text-[var(--mute)]">
            Escrow: Fee 3% dari total proyek | Manual: Gratis (0%)
          </div>
        </div>

        {adminPendingCancellations.length === 0 ? (
          <div className="p-8 text-sm text-[var(--mute)]">
            Tidak ada permintaan pembatalan proyek yang menunggu penelusuran Admin.
          </div>
        ) : (
          <div className="divide-y divide-[var(--line)]">
            {adminPendingCancellations.map((req) => (
              <div key={req.id} className="p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="font-mono text-xs text-[var(--mute)]">
                      {req.projectCode} · Pembuat Proyek: {req.ownerName}
                    </div>
                    <h4 className="text-base font-medium text-[var(--ink)] mt-0.5">
                      {req.projectTitle}
                    </h4>
                  </div>
                  <span className="text-xs font-medium px-3 py-1 rounded-full border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] self-start">
                    {req.paymentMethod === 'auto_escrow' ? 'Escrow (Fee 3%)' : 'Manual (Gratis)'}
                  </span>
                </div>

                <div className="p-4 rounded-[16px] border border-[var(--line)] bg-[var(--bg)]">
                  <div className="text-xs font-medium text-[var(--mute)] mb-1 flex items-center gap-1.5">
                    <AlertTriangle aria-hidden="true" className="w-3.5 h-3.5 text-[#ff6a3d]" />
                    <span>Laporan Kejanggalan / Alasan Pembatalan</span>
                  </div>
                  <p className="text-sm text-[var(--ink)] leading-relaxed">
                    {req.reason}
                  </p>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 font-mono text-xs tabular-nums">
                  <div className="p-3.5 rounded-[16px] border border-[var(--line)] bg-[var(--bg)]">
                    <div className="text-[var(--mute)] text-[11px] font-sans">
                      Total Proyek
                    </div>
                    <div className="text-[var(--ink)] font-medium mt-0.5">
                      {formatRupiah(req.totalProjectBudget)}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-[16px] border border-[var(--line)] bg-[var(--bg)]">
                    <div className="text-[var(--mute)] text-[11px] font-sans">
                      Deposit Escrow Terkunci
                    </div>
                    <div className="text-[var(--ink)] font-medium mt-0.5">
                      {formatRupiah(req.escrowDepositAmount)}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-[16px] border border-[var(--line)] bg-[var(--bg)]">
                    <div className="text-[var(--mute)] text-[11px] font-sans">
                      Fee Pembatalan ({req.cancellationFeePercent}%)
                    </div>
                    <div className="text-[var(--ink)] font-medium mt-0.5">
                      {formatRupiah(req.cancellationFeeAmount)}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-[16px] border border-[var(--ink)] bg-[var(--soft)]/60">
                    <div className="text-[var(--mute)] text-[11px] font-sans">
                      Dana Refund ke Pembuat
                    </div>
                    <div className="text-[var(--ink)] font-semibold mt-0.5">
                      {formatRupiah(req.refundAmount)}
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <label
                    htmlFor={`admin-cancel-note-${req.id}`}
                    className="block text-xs font-medium text-[var(--ink)]"
                  >
                    Catatan Hasil Penelusuran Admin
                  </label>
                  <input
                    id={`admin-cancel-note-${req.id}`}
                    type="text"
                    value={cancelNotes[req.id] || ''}
                    onChange={(e) =>
                      setCancelNotes((prev) => ({ ...prev, [req.id]: e.target.value }))
                    }
                    placeholder="Contoh: Bukti komunikasi telah diverifikasi, dana dikembalikan."
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-[14px] border border-[var(--line)] bg-[var(--bg)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                  />
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      disabled={busyId === req.id}
                      onClick={() => void handleCancellationDecision(req, 'approved_refunded')}
                      className="min-h-[44px] px-5 py-2 rounded-full bg-[var(--btn)] text-[var(--btnink)] hover:opacity-90 disabled:opacity-50 text-xs font-medium inline-flex items-center gap-2 transition-opacity"
                    >
                      {busyId === req.id ? (
                        <Loader2 aria-hidden="true" className="w-4 h-4 animate-spin" />
                      ) : (
                        <CheckCircle2 aria-hidden="true" className="w-4 h-4" />
                      )}
                      <span>Konfirmasi Pembatalan &amp; Refund Dana</span>
                    </button>
                    <button
                      type="button"
                      disabled={busyId === req.id}
                      onClick={() => void handleCancellationDecision(req, 'rejected')}
                      className="min-h-[44px] px-5 py-2 rounded-full border border-[var(--line)] bg-[var(--bg)] hover:border-[var(--ink)] disabled:opacity-50 text-xs font-medium text-[var(--ink)] inline-flex items-center gap-2 transition-colors"
                    >
                      <XCircle aria-hidden="true" className="w-4 h-4" />
                      <span>Tolak Pembatalan</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2. Penarikan Dana Manual (06:00 - 23:00 WIB) */}
      <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] overflow-hidden">
        <div className="p-6 border-b border-[var(--line)] bg-[var(--bg)] flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--mute)] mb-1">
              Operasional Pencairan Manual
            </div>
            <h3 className="text-lg font-normal tracking-[-0.02em] text-[var(--ink)] flex items-center gap-2">
              <Clock aria-hidden="true" className="w-4 h-4 text-[#ff6a3d]" />
              <span>Antrean Penarikan Dana ({adminPendingWithdrawals.length})</span>
            </h3>
          </div>
          <div className="font-mono text-xs text-[var(--mute)]">
            {operatingStatus.scheduleText}
          </div>
        </div>

        {adminPendingWithdrawals.length === 0 ? (
          <div className="p-8 text-sm text-[var(--mute)]">
            Tidak ada permintaan penarikan dana manual yang menunggu konfirmasi.
          </div>
        ) : (
          <div className="divide-y divide-[var(--line)]">
            {adminPendingWithdrawals.map((tx) => (
              <div key={tx.id} className="p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="font-mono text-xs text-[var(--mute)]">
                      {tx.referenceCode} · {tx.userName}
                    </div>
                    <div className="text-lg font-mono font-medium tabular-nums text-[var(--ink)] mt-0.5">
                      {formatRupiah(tx.amount)}
                    </div>
                  </div>
                  <div className="font-mono text-xs text-[var(--mute)]">
                    {tx.bankName} · {tx.accountNumber} ({tx.accountHolder})
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={wdNotes[tx.id] || ''}
                    onChange={(e) =>
                      setWdNotes((prev) => ({ ...prev, [tx.id]: e.target.value }))
                    }
                    placeholder="Catatan transfer manual Admin (opsional)"
                    className="flex-1 min-h-[42px] px-3.5 py-2 rounded-[14px] border border-[var(--line)] bg-[var(--bg)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                  />
                  <button
                    type="button"
                    disabled={busyId === tx.id}
                    onClick={() => void handleWithdrawalDecision(tx, 'completed')}
                    className="min-h-[42px] px-5 py-2 rounded-full bg-[var(--btn)] text-[var(--btnink)] hover:opacity-90 text-xs font-medium transition-opacity"
                  >
                    Tandai Sudah Ditransfer
                  </button>
                  <button
                    type="button"
                    disabled={busyId === tx.id}
                    onClick={() => void handleWithdrawalDecision(tx, 'rejected')}
                    className="min-h-[42px] px-5 py-2 rounded-full border border-[var(--line)] bg-[var(--bg)] hover:border-[var(--ink)] text-xs font-medium text-[var(--ink)] transition-colors"
                  >
                    Tolak &amp; Kembalikan Saldo
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
