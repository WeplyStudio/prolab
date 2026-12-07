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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
    >
      <div className="bg-white dark:bg-[#0A0A0A] border border-[#0A0A0A] dark:border-white/[0.2] max-w-xl w-full p-6 sm:p-7 shadow-2xl">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E5E5E3] dark:border-white/[0.12]">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-mono text-neutral-500 dark:text-neutral-400 mb-1">
              <ShieldCheck aria-hidden="true" className="w-3.5 h-3.5" />
              <span>
                PROLAB ESCROW VAULT · {isSignedIn ? 'DOMPET TERHUBUNG' : 'PRATINJAU DOMPET'}
              </span>
            </div>
            <h2
              id="escrow-wallet-title"
              className="text-lg font-semibold text-[#0A0A0A] dark:text-white"
            >
              Dompet Escrow &amp; Penarikan Dana
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Dompet Escrow"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center p-2 border border-[#E5E5E3] dark:border-white/[0.12] text-neutral-500 dark:text-neutral-400 hover:text-[#0A0A0A] dark:hover:text-white"
          >
            <X aria-hidden="true" className="w-4 h-4" />
          </button>
        </div>

        <div className="py-5 space-y-5">
          {/* Balance Card */}
          <div className="bg-[#F7F7F5] dark:bg-[#111111] border border-[#E5E5E3] dark:border-white/[0.12] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs text-neutral-600 dark:text-neutral-400 mb-1 flex items-center gap-1.5">
                <Lock aria-hidden="true" className="w-3.5 h-3.5 text-[#0A0A0A] dark:text-white" />
                <span>Saldo Dompet Prolab</span>
              </div>
              <div className="font-mono text-2xl font-bold text-[#0A0A0A] dark:text-white tabular-nums">
                {formatRupiah(escrowBalance)}
              </div>
              <div className="text-[11px] text-neutral-500 mt-1">
                Deposit otomatis instan · Penarikan manual Admin 06:00 - 23:00 WIB
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSimulateDeposit(500_000)}
              className="min-h-[44px] px-4 py-2 bg-[#0A0A0A] dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-xs font-mono font-semibold text-white dark:text-[#0A0A0A] inline-flex items-center gap-1.5 shrink-0"
            >
              <ArrowDownLeft aria-hidden="true" className="w-3.5 h-3.5" />
              <span>+ Deposit Rp 500.000</span>
            </button>
          </div>

          <div className="p-3.5 border border-[#E5E5E3] dark:border-white/[0.12] text-xs text-neutral-600 dark:text-neutral-300 flex items-start gap-2.5">
            <Clock aria-hidden="true" className="w-4 h-4 shrink-0 mt-0.5 text-[#0A0A0A] dark:text-white" />
            <span>{withdrawalSchedule.statusMessage}</span>
          </div>

          {/* Ledger History */}
          <div>
            <h3 className="text-xs font-mono font-semibold text-neutral-600 dark:text-neutral-300 mb-2.5">
              MUTASI TRANSAKSI TERBARU ({transactions.length})
            </h3>
            <div className="border border-[#E5E5E3] dark:border-white/[0.12] divide-y divide-[#E5E5E3] dark:divide-white/[0.12] max-h-56 overflow-y-auto">
              {transactions.map((tx) => (
                <div
                  key={tx.id}
                  className="bg-white dark:bg-[#0A0A0A] p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono text-neutral-500 dark:text-neutral-400">
                        {tx.referenceCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#0A0A0A] dark:text-white font-mono font-medium">
                        {tx.type}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-[#0A0A0A] dark:text-white truncate mt-0.5">
                      {tx.projectTitle}
                    </div>
                    <div className="text-[11px] text-neutral-500 mt-0.5">
                      {tx.date}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="font-mono text-xs font-bold text-[#0A0A0A] dark:text-white tabular-nums">
                      {formatRupiah(tx.amount)}
                    </div>
                    <div className="text-[11px] text-neutral-600 dark:text-neutral-400 inline-flex items-center gap-1 mt-0.5">
                      <CheckCircle2 aria-hidden="true" className="w-3 h-3" />
                      <span>{tx.status}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[#E5E5E3] dark:border-white/[0.12] flex flex-wrap items-center justify-between gap-3">
          {onOpenDashboardWallet ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenDashboardWallet();
              }}
              className="min-h-[44px] px-4 py-2 bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] text-xs font-mono font-semibold inline-flex items-center gap-2"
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
            className="min-h-[44px] px-4 py-2 border border-[#E5E5E3] dark:border-white/[0.14] text-xs font-mono font-medium text-[#0A0A0A] dark:text-white"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
};
