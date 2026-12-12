import React, { useEffect } from 'react';
import { X, ShieldCheck, Lock, ArrowDownLeft, CheckCircle2, ArrowUpRight, Clock } from 'lucide-react';
import { EscrowTransaction } from '../types/prolab';
import { formatRupiah, getWithdrawalOperatingStatus } from '../utils/marketplaceLogic';

interface EscrowWalletModalProps {
  isOpen: boolean;
  onClose: () => void;
  escrowBalance: number;
  transactions: EscrowTransaction[];
  onSimulateDeposit: (amount: number) => void;
  onOpenDashboardWallet?: () => void;
  isSignedIn?: boolean;
}

export const EscrowWalletModal: React.FC<EscrowWalletModalProps> = ({
  isOpen,
  onClose,
  escrowBalance,
  transactions,
  onSimulateDeposit,
  onOpenDashboardWallet,
  isSignedIn = false,
}) => {
  const withdrawalSchedule = getWithdrawalOperatingStatus();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="escrow-wallet-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-[4px]"
    >
      <div className="bg-[var(--surface)] border border-[var(--line)] rounded-[24px] max-w-xl w-full p-6 sm:p-7 shadow-2xl text-[var(--ink)]">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--line)]">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.06em] text-[var(--mute)] mb-1">
              <ShieldCheck aria-hidden="true" className="w-3.5 h-3.5 text-[#ff6a3d]" />
              <span>
                Prolab Escrow Vault · {isSignedIn ? 'Dompet Terhubung' : 'Pratinjau Dompet'}
              </span>
            </div>
            <h2
              id="escrow-wallet-title"
              className="text-lg font-normal tracking-[-0.02em] text-[var(--ink)]"
            >
              Dompet Escrow &amp; Penarikan Dana
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Dompet Escrow"
            className="w-10 h-10 rounded-full inline-flex items-center justify-center border border-[var(--line)] text-[var(--mute)] hover:text-[var(--ink)] hover:border-[var(--ink)] transition-colors"
          >
            <X aria-hidden="true" className="w-4 h-4" />
          </button>
        </div>

        <div className="py-5 space-y-4">
          {/* Balance Card */}
          <div className="rounded-[20px] bg-[var(--bg)] border border-[var(--line)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs text-[var(--mute)] mb-1 flex items-center gap-1.5">
                <Lock aria-hidden="true" className="w-3.5 h-3.5 text-[#ff6a3d]" />
                <span>Saldo Dompet Prolab</span>
              </div>
              <div className="font-mono text-2xl font-medium text-[var(--ink)] tabular-nums">
                {formatRupiah(escrowBalance)}
              </div>
              <div className="text-[11px] text-[var(--mute)] mt-1">
                Deposit otomatis instan · Penarikan manual Admin 06:00 - 23:00 WIB
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSimulateDeposit(500_000)}
              className="min-h-[44px] px-5 py-2 rounded-full bg-[var(--btn)] text-[var(--btnink)] hover:opacity-90 text-xs font-medium inline-flex items-center gap-1.5 shrink-0 transition-opacity"
            >
              <ArrowDownLeft aria-hidden="true" className="w-3.5 h-3.5" />
              <span>+ Deposit Rp 500.000</span>
            </button>
          </div>

          <div className="rounded-[16px] p-3.5 border border-[var(--line)] bg-[var(--bg)] text-xs text-[var(--mute)] flex items-start gap-2.5">
            <Clock aria-hidden="true" className="w-4 h-4 shrink-0 mt-0.5 text-[var(--ink)]" />
            <span>{withdrawalSchedule.statusMessage}</span>
          </div>

          {/* Ledger History */}
          <div>
            <h3 className="text-xs font-medium text-[var(--mute)] mb-2.5">
              Mutasi Transaksi Terbaru ({transactions.length})
            </h3>
            <div className="rounded-[18px] border border-[var(--line)] divide-y divide-[var(--line)] max-h-56 overflow-y-auto bg-[var(--bg)]">
              {transactions.map((tx) => (
                <div
                  key={tx.id}
                  className="p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono text-[var(--mute)]">
                        {tx.referenceCode}
                      </span>
                      <span aria-hidden="true" className="text-[var(--mute)]">·</span>
                      <span className="text-[var(--ink)] font-mono font-medium">
                        {tx.type}
                      </span>
                    </div>
                    <div className="text-xs font-medium text-[var(--ink)] truncate mt-0.5">
                      {tx.projectTitle}
                    </div>
                    <div className="text-[11px] text-[var(--mute)] mt-0.5">
                      {tx.date}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="font-mono text-xs font-medium text-[var(--ink)] tabular-nums">
                      {formatRupiah(tx.amount)}
                    </div>
                    <div className="text-[11px] text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1 mt-0.5">
                      <CheckCircle2 aria-hidden="true" className="w-3 h-3" />
                      <span>{tx.status}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-3">
          {onOpenDashboardWallet ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenDashboardWallet();
              }}
              className="min-h-[44px] px-5 py-2 rounded-full bg-[var(--btn)] text-[var(--btnink)] hover:opacity-90 text-xs font-medium inline-flex items-center gap-2 transition-opacity"
            >
              <span>Buka Dompet &amp; Penarikan di Dashboard</span>
              <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-5 py-2 rounded-full border border-[var(--line)] hover:border-[var(--ink)] text-xs font-medium text-[var(--ink)] transition-colors"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
};
