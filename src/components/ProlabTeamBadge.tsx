import React, { useId, useState } from 'react';
import { Drawer } from 'vaul';
import { ShieldCheck, X } from 'lucide-react';

interface GoldVipBadgeIconProps {
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
}

const STARBURST_PATH =
  'M12 1.2l2.5 2 3.2-.4.8 3.1 2.8 1.6-.9 3.1 1.8 2.7-2.2 2.3.4 3.2-3.1.8-1.6 2.8-3.1-.9-2.7 1.8-2.3-2.2-3.2.4-.8-3.1-2.8-1.6.9-3.1-1.8-2.7 2.2-2.3-.4-3.2 3.1-.8 1.6-2.8 3.1.9L12 1.2z';

export const GoldVipBadgeIcon: React.FC<GoldVipBadgeIconProps> = ({
  size = 'md',
  animated = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `vbGrad_${uid}`;
  const sizeClass =
    size === 'lg'
      ? 'vbadge-3d-wrap vbadge-3d-wrap--lg'
      : size === 'sm'
      ? 'vbadge-3d-wrap vbadge-3d-wrap--sm'
      : 'vbadge-3d-wrap';

  if (!animated && size !== 'lg') {
    // Razor-sharp flat architectural vector aligned with Prolab's monochrome grid
    return (
      <span
        className={sizeClass}
        title="Terverifikasi Prolab Team (Gold VIP)"
        aria-hidden="true"
      >
        <span className="vbadge-3d vbadge-3d--interactive">
          <svg
            viewBox="0 0 24 24"
            className="w-full h-full"
            shapeRendering="geometricPrecision"
          >
            <defs>
              <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F5B301" />
                <stop offset="100%" stopColor="#C98A00" />
              </linearGradient>
            </defs>
            <path
              fill={`url(#${gradId})`}
              stroke="#7A5200"
              strokeWidth="0.85"
              strokeLinejoin="miter"
              d={STARBURST_PATH}
            />
            <path
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.35"
              strokeLinecap="square"
              strokeLinejoin="miter"
              d="M8.4 12.4l2.3 2.3 4.9-5.2"
            />
          </svg>
        </span>
      </span>
    );
  }

  return (
    <span
      className={sizeClass}
      title="Terverifikasi Prolab Team (Gold VIP)"
      aria-hidden="true"
    >
      <span className="vbadge-3d vbadge-3d--spin">
        <svg
          className="vbadge-layer vbadge-front"
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
        >
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F5B301" />
              <stop offset="100%" stopColor="#B47400" />
            </linearGradient>
          </defs>
          <path
            fill={`url(#${gradId})`}
            stroke="#7A5200"
            strokeWidth="0.7"
            d={STARBURST_PATH}
          />
          <path
            fill="none"
            stroke="#FFFBEB"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8.5 12.4l2.3 2.3 4.8-5.1"
          />
        </svg>
        <svg
          className="vbadge-layer vbadge-mid"
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
        >
          <path fill="#B47400" d={STARBURST_PATH} />
        </svg>
        <svg
          className="vbadge-layer vbadge-back"
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
        >
          <path
            fill={`url(#${gradId})`}
            stroke="#7A5200"
            strokeWidth="0.7"
            d={STARBURST_PATH}
          />
          <path
            fill="none"
            stroke="#FFFBEB"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8.5 12.4l2.3 2.3 4.8-5.1"
          />
        </svg>
      </span>
    </span>
  );
};

interface ProlabTeamBadgeProps {
  ownerName?: string;
  size?: 'sm' | 'md';
  showLabel?: boolean;
}

export const ProlabTeamBadge: React.FC<ProlabTeamBadgeProps> = ({
  ownerName,
  size = 'md',
  showLabel = false,
}) => {
  const [open, setOpen] = useState(false);

  return (
    <Drawer.Root open={open} onOpenChange={setOpen}>
      <span className="relative group/badge inline-flex items-center align-middle">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setOpen(true);
          }}
          aria-label="Lihat informasi lencana verifikasi Prolab Team"
          title="Eksklusif untuk anggota resmi Prolab Team (klik untuk detail)"
          className={`inline-flex items-center gap-2 align-middle focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A] dark:focus-visible:ring-white transition-colors ${
            showLabel
              ? 'px-3 py-1.5 border border-[#0A0A0A] dark:border-white bg-white dark:bg-[#0A0A0A] hover:bg-[#F7F7F5] dark:hover:bg-[#161616] text-[#0A0A0A] dark:text-white font-mono text-xs font-semibold'
              : 'p-0.5 hover:opacity-85'
          }`}
        >
          <GoldVipBadgeIcon size={size} />
          {showLabel && <span>Prolab Team Official</span>}
        </button>

        {/* Crisp Hover Tooltip */}
        <span
          role="tooltip"
          className="pointer-events-none opacity-0 group-hover/badge:opacity-100 group-focus-within/badge:opacity-100 transition-opacity duration-150 absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-30 w-56 px-3 py-2 bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] text-[11px] font-sans leading-snug border border-[#0A0A0A] dark:border-white shadow-none"
        >
          Lencana verifikasi resmi khusus anggota Prolab Team. Klik untuk detail.
        </span>
      </span>

      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px]" />
        <Drawer.Content className="fixed bottom-0 left-0 right-0 z-50 flex flex-col max-w-[540px] mx-auto bg-white dark:bg-[#0A0A0A] border-t border-x border-[#E5E5E3] dark:border-white/[0.16] outline-none">
          {/* Drag Handle */}
          <div className="pt-3.5 pb-2 flex justify-center">
            <div className="w-12 h-1 bg-[#E5E5E3] dark:bg-white/25" />
          </div>

          <div className="px-6 sm:px-8 pt-3 pb-8 space-y-6">
            {/* Header Row with Close */}
            <div className="flex items-start justify-between gap-4">
              <div className="font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
                VERIFIKASI IDENTITAS RESMI
              </div>
              <Drawer.Close asChild>
                <button
                  type="button"
                  aria-label="Tutup panel verifikasi"
                  className="p-1.5 border border-[#E5E5E3] dark:border-white/[0.16] text-neutral-500 hover:text-[#0A0A0A] dark:hover:text-white transition-colors"
                >
                  <X aria-hidden="true" className="w-4 h-4" />
                </button>
              </Drawer.Close>
            </div>

            {/* Centerpiece 3D Gold VIP Badge */}
            <div className="py-6 px-5 border border-[#E5E5E3] dark:border-white/[0.12] bg-[#FBFBF9] dark:bg-[#111111] flex flex-col items-center text-center gap-4">
              <GoldVipBadgeIcon size="lg" animated />
              <div className="space-y-1">
                <div className="font-mono text-[11px] font-semibold tracking-wider text-[#b47400] dark:text-[#f5b301]">
                  PROLAB TEAM VERIFIED
                </div>
                <Drawer.Title className="text-xl sm:text-2xl font-medium tracking-[-0.03em] text-[#0A0A0A] dark:text-white">
                  Lencana Khusus Prolab Team
                </Drawer.Title>
                {ownerName && (
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    Akun Terverifikasi: <span className="font-medium text-[#0A0A0A] dark:text-white">{ownerName}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Explanation Body */}
            <Drawer.Description className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
              Lencana verifikasi Gold VIP ini bersifat eksklusif dan hanya diberikan kepada individu yang secara resmi termasuk dalam <strong className="text-[#0A0A0A] dark:text-white">Prolab Team</strong> (pendiri serta tim inti pengelola ekosistem Prolab). Lencana ini tidak diperjualbelikan dan tidak dapat diklaim oleh akun reguler.
            </Drawer.Description>

            {/* Verification Details Table */}
            <dl className="border border-[#E5E5E3] dark:border-white/[0.12] divide-y divide-[#E5E5E3] dark:divide-white/[0.12] text-xs">
              <div className="px-4 py-3 flex items-center justify-between gap-3">
                <dt className="font-mono text-neutral-500">Status Afiliasi</dt>
                <dd className="text-[#0A0A0A] dark:text-white font-medium inline-flex items-center gap-1.5">
                  <ShieldCheck aria-hidden="true" className="w-3.5 h-3.5" />
                  <span>Anggota Resmi Prolab Team</span>
                </dd>
              </div>
              <div className="px-4 py-3 flex items-center justify-between gap-3">
                <dt className="font-mono text-neutral-500">Keaslian Lencana</dt>
                <dd className="text-[#0A0A0A] dark:text-white">Terverifikasi Sistem Internal</dd>
              </div>
              <div className="px-4 py-3 flex items-center justify-between gap-3">
                <dt className="font-mono text-neutral-500">Ketersediaan</dt>
                <dd className="text-[#0A0A0A] dark:text-white">Eksklusif Prolab Team</dd>
              </div>
            </dl>

            <Drawer.Close asChild>
              <button
                type="button"
                className="min-h-[46px] w-full bg-[#0A0A0A] dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-[#0A0A0A] font-mono text-xs font-medium transition-colors"
              >
                Mengerti &amp; Tutup
              </button>
            </Drawer.Close>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
};
