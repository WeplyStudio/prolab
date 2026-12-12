import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  BarChart3,
  Check,
  Clock,
  CreditCard,
  DollarSign,
  Layers,
  ShieldAlert,
  ShieldCheck,
  Slash,
  Users,
} from 'lucide-react';
import { motion } from 'motion/react';
import { SubscriptionPlanId } from '../types/prolab';
import { SUBSCRIPTION_PLANS, formatRupiah } from '../utils/marketplaceLogic';

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const handleSpotlightMove = (e: React.MouseEvent<HTMLElement>) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
};

/* ============================================================================
 * 1. HERO + INTERACTIVE ORB STAGE + TRUST COUNTER BAR
 * ============================================================================ */

interface RecruiterHeroProps {
  onOpenCreateProject: () => void;
  onOpenProJob: () => void;
  onScrollToPricing: () => void;
}

const ORB_MODES = [
  {
    id: 0,
    label: 'Rekrut tim',
    title: 'Rekrut multi-role dalam satu proyek',
    desc: 'Frontend, Backend, Fullstack, UI/UX, dan Marketing dengan tarif yang transparan.',
    orbClass: 'prolab-o1',
  },
  {
    id: 1,
    label: 'Escrow',
    title: 'Escrow yang melindungi dana Anda',
    desc: 'Dana ditahan di Rekening Bersama dan dicairkan per tahap saat hasil kerja disetujui.',
    orbClass: 'prolab-o2',
  },
  {
    id: 2,
    label: 'ProJob',
    title: 'Temukan tender dan freelancer di ProJob',
    desc: 'Cari proyek sebagai freelancer atau buka bid untuk menerima proposal.',
    orbClass: 'prolab-o3',
  },
];

function AnimatedTrustNumber({
  target,
  decimals = 0,
  prefix = '',
  suffix = '',
  fallback,
}: {
  target: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  fallback: string;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [display, setDisplay] = useState(fallback);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !hasAnimated.current) {
            hasAnimated.current = true;
            io.disconnect();
            let t0: number | null = null;
            const step = (ts: number) => {
              t0 = t0 ?? ts;
              const p = Math.min((ts - t0) / 1300, 1);
              const val = target * (1 - Math.pow(1 - p, 3));
              setDisplay(
                `${prefix}${val.toLocaleString('id-ID', {
                  minimumFractionDigits: decimals,
                  maximumFractionDigits: decimals,
                })}${suffix}`
              );
              if (p < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
          }
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [target, decimals, prefix, suffix]);

  return (
    <b
      ref={ref}
      className="block font-normal text-[28px] tracking-[-0.03em] text-[var(--ink)] tabular-nums"
    >
      {display}
    </b>
  );
}

export const RecruiterHeroSection: React.FC<RecruiterHeroProps> = ({
  onOpenCreateProject,
  onScrollToPricing,
}) => {
  const [activeOrbIndex, setActiveOrbIndex] = useState(0);
  const headlineWords = 'Bangun proyek lebih cepat. Rekrut tim terbaik.'.split(' ');
  const activeMode = ORB_MODES[activeOrbIndex];

  return (
    <section className="max-w-[1040px] mx-auto px-6">
      {/* Asymmetric Editorial Hero */}
      <div className="pt-[72px] pb-10 grid grid-cols-1 md:grid-cols-[1.2fr_1fr] gap-8 md:gap-10 items-end">
        <h1 className="font-normal text-[clamp(36px,5.4vw,58px)] leading-[1.05] tracking-[-0.035em] text-[var(--ink)]">
          {headlineWords.map((word, idx) => (
            <React.Fragment key={`${word}-${idx}`}>
              <span className="prolab-word-mask">
                <i
                  className="prolab-word-inner"
                  style={{ animationDelay: `${idx * 0.08 + 0.08}s` }}
                >
                  {word}
                </i>
              </span>
              {idx < headlineWords.length - 1 ? ' ' : ''}
            </React.Fragment>
          ))}
        </h1>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease: EASE_OUT }}
        >
          <p className="text-[var(--mute)] max-w-[380px] text-[15px]">
            Buat proyek teknologi atau desain, atur role dan batas tarif per jam hingga Rp 500K, dan bayar aman lewat Escrow mulai 0,75%.
          </p>
          <div className="flex flex-wrap gap-2.5 mt-[22px]">
            <button
              type="button"
              onClick={onOpenCreateProject}
              className="inline-flex items-center justify-center gap-2 rounded-full px-[18px] py-[9px] text-[14px] font-medium bg-[var(--btn)] text-[var(--btnink)] hover:opacity-85 active:scale-[0.97] transition-all"
            >
              Buat proyek
            </button>
            <button
              type="button"
              onClick={onScrollToPricing}
              className="inline-flex items-center justify-center gap-2 rounded-full px-[18px] py-[9px] text-[14px] font-medium bg-[var(--surface)] border border-[var(--line)] text-[var(--ink)] hover:opacity-85 active:scale-[0.97] transition-all"
            >
              Lihat harga
            </button>
          </div>
        </motion.div>
      </div>

      {/* Interactive 3-Tab Orb Stage */}
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, delay: 0.2, ease: EASE_OUT }}
        className="bg-[var(--surface)] border border-[var(--line)] rounded-[24px] overflow-hidden mb-14"
      >
        <div role="tablist" aria-label="Mode Platform Prolab" className="grid grid-cols-3 border-b border-[var(--line)]">
          {ORB_MODES.map((mode) => {
            const selected = activeOrbIndex === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveOrbIndex(mode.id)}
                className={`py-3.5 px-3 border-r last:border-r-0 border-[var(--line)] text-[13px] font-medium flex items-center justify-center gap-2 transition-colors ${
                  selected
                    ? 'text-[var(--ink)] bg-[var(--bg)]'
                    : 'text-[var(--mute)] hover:text-[var(--ink)]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`w-[7px] h-[7px] rounded-full transition-colors ${
                    selected ? 'bg-[#ff6a3d]' : 'bg-[var(--line)]'
                  }`}
                />
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex justify-center items-center gap-4 sm:gap-7 px-6 pt-12 pb-7 min-h-[260px] sm:min-h-[300px] overflow-hidden">
          {ORB_MODES.map((mode) => {
            const isOn = activeOrbIndex === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                aria-label={`Pilih mode ${mode.label}`}
                onClick={() => setActiveOrbIndex(mode.id)}
                className={`prolab-orb ${mode.orbClass} ${
                  isOn
                    ? 'prolab-orb-on w-[130px] h-[130px] sm:w-[170px] sm:h-[170px]'
                    : 'w-[70px] h-[70px] sm:w-[120px] sm:h-[120px] opacity-55 hover:opacity-80'
                }`}
              />
            );
          })}
        </div>

        <div className="text-center px-6 pb-9">
          <h3 className="font-medium text-[15px] text-[var(--ink)]">{activeMode.title}</h3>
          <p className="text-[var(--mute)] text-[13px] mt-1 mx-auto max-w-[380px]">
            {activeMode.desc}
          </p>
        </div>
      </motion.div>

      {/* 4-Column Trust Metrics Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 border-t border-b border-[var(--line)]">
        <div className="py-[26px] px-[22px] border-r border-b md:border-b-0 border-[var(--line)]">
          <AnimatedTrustNumber target={20} prefix="Rp " suffix="K+" fallback="Rp 20K+" />
          <span className="text-[var(--mute)] text-[13px]">Mulai tarif per jam</span>
        </div>
        <div className="py-[26px] px-[22px] md:border-r border-b md:border-b-0 border-[var(--line)]">
          <AnimatedTrustNumber target={500} prefix="Rp " suffix="K" fallback="Rp 500K" />
          <span className="text-[var(--mute)] text-[13px]">Batas tarif per jam</span>
        </div>
        <div className="py-[26px] px-[22px] border-r border-[var(--line)]">
          <AnimatedTrustNumber target={0.75} decimals={2} suffix="%" fallback="0,75%" />
          <span className="text-[var(--mute)] text-[13px]">Fee escrow terendah</span>
        </div>
        <div className="py-[26px] px-[22px]">
          <AnimatedTrustNumber target={100} suffix="%" fallback="100%" />
          <span className="text-[var(--mute)] text-[13px]">Hak milik kode</span>
        </div>
      </div>
    </section>
  );
};

/* ============================================================================
 * 2. FEATURES GRID (#fitur / #features)
 * ============================================================================ */

export const FeaturesGridSection: React.FC = () => {
  const features = [
    {
      icon: Users,
      title: 'Rekrut multi-role, 1 orang atau tim',
      desc: 'Susun kebutuhan Frontend, Backend, Fullstack, UI/UX, Marketing, atau custom dalam satu proyek.',
    },
    {
      icon: DollarSign,
      title: 'Kontrol tarif dan batas gaji bid',
      desc: 'Tentukan tarif per jam mulai Rp 20.000 dan batas maksimal bid sampai Rp 500.000 per jam.',
    },
    {
      icon: ArrowUpRight,
      title: 'Open bidding dan rekrut langsung',
      desc: 'Buka tender untuk menerima proposal, atau undang freelancer yang sudah Anda pilih.',
    },
    {
      icon: CreditCard,
      title: 'Escrow dan pembayaran manual',
      desc: 'Dana ditahan di Rekening Bersama, atau bayar manual tanpa fee escrow.',
    },
    {
      icon: Award,
      title: 'Badge Verified, PRO, dan VIP',
      desc: 'Tandai kualitas talenta dan proyek dengan lencana yang jelas.',
    },
    {
      icon: ShieldCheck,
      title: 'Moderasi keamanan otomatis',
      desc: 'Setiap proyek dan pembayaran diperiksa agar transaksi tetap bersih.',
    },
  ];

  return (
    <section
      id="features"
      aria-labelledby="features-heading"
      className="max-w-[1040px] mx-auto px-6 pt-24 scroll-mt-20"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6, ease: EASE_OUT }}
        className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 items-end mb-9"
      >
        <h2
          id="features-heading"
          className="font-normal text-[clamp(28px,3.6vw,38px)] leading-[1.12] tracking-[-0.03em] text-[var(--ink)]"
        >
          Dirancang untuk eksekusi proyek yang terukur
        </h2>
        <p className="text-[var(--mute)] max-w-[420px] text-[15px]">
          Semua alat untuk menyusun anggaran, merekrut talenta, dan mengamankan dana dalam satu dashboard.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {features.map((feat, idx) => {
          const Icon = feat.icon;
          return (
            <motion.article
              key={feat.title}
              onMouseMove={handleSpotlightMove}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, delay: (idx % 3) * 0.06, ease: EASE_OUT }}
              className="prolab-spotlight bg-[var(--surface)] border border-[var(--line)] rounded-[20px] p-6 flex flex-col gap-2.5 min-h-[190px]"
            >
              <div className="w-[38px] h-[38px] rounded-[12px] bg-[var(--soft)] grid place-items-center mb-auto">
                <Icon aria-hidden="true" className="w-[18px] h-[18px] text-[var(--ink)] stroke-[1.6]" />
              </div>
              <h3 className="font-medium text-[16px] tracking-[-0.01em] text-[var(--ink)]">
                {feat.title}
              </h3>
              <p className="text-[var(--mute)] text-[14px]">{feat.desc}</p>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
};

/* ============================================================================
 * 3. 4-STEP WORKFLOW (#alur / #workflow)
 * ============================================================================ */

interface WorkflowSectionProps {
  onOpenCreateProject: () => void;
}

export const WorkflowSection: React.FC<WorkflowSectionProps> = ({ onOpenCreateProject }) => {
  const steps = [
    {
      num: '1',
      title: 'Masuk dan buat proyek',
      desc: 'Masuk dengan Google, isi judul, deskripsi, dan anggaran.',
    },
    {
      num: '2',
      title: 'Susun role dan tarif',
      desc: 'Tambahkan role, jumlah orang, dan tarif per jam.',
    },
    {
      num: '3',
      title: 'Buka bid atau rekrut',
      desc: 'Tunggu proposal masuk atau undang freelancer langsung.',
    },
    {
      num: '4',
      title: 'Serah terima dan rating',
      desc: 'Setujui hasil kerja, cairkan dana, lalu beri rating.',
    },
  ];

  return (
    <section
      id="workflow"
      aria-labelledby="workflow-heading"
      className="max-w-[1040px] mx-auto px-6 pt-24 scroll-mt-20"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6, ease: EASE_OUT }}
        className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 items-end mb-9"
      >
        <h2
          id="workflow-heading"
          className="font-normal text-[clamp(28px,3.6vw,38px)] leading-[1.12] tracking-[-0.03em] text-[var(--ink)]"
        >
          Empat langkah dari brief ke produksi
        </h2>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-[var(--mute)] max-w-[340px] text-[15px]">
            Dari proyek pertama sampai serah terima, semuanya terlacak di satu tempat.
          </p>
          <button
            type="button"
            onClick={onOpenCreateProject}
            className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13.5px] font-medium bg-[var(--surface)] border border-[var(--line)] text-[var(--ink)] hover:opacity-85 transition-opacity shrink-0"
          >
            Mulai sekarang
          </button>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {steps.map((step, idx) => (
          <motion.div
            key={step.num}
            onMouseMove={handleSpotlightMove}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.55, delay: idx * 0.06, ease: EASE_OUT }}
            className="prolab-spotlight bg-[var(--surface)] border border-[var(--line)] rounded-[20px] p-6 min-h-[200px] flex flex-col gap-2"
          >
            <em className="not-italic w-[30px] h-[30px] rounded-full bg-[var(--ink)] text-[var(--bg)] grid place-items-center text-[13px] font-medium mb-auto">
              {step.num}
            </em>
            <h3 className="font-medium text-[16px] text-[var(--ink)]">{step.title}</h3>
            <p className="text-[var(--mute)] text-[14px]">{step.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

/* ============================================================================
 * 4. USE CASES + TEAM BUILDER + JOURNEY TIMELINE + MILESTONE + LIVE BIDDING
 * ============================================================================ */

const TEAM_ROLES = [
  { id: 0, label: 'Frontend', min: 60, max: 150, color: '#8fa5ff' },
  { id: 1, label: 'Backend', min: 70, max: 160, color: '#f2b6ff' },
  { id: 2, label: 'Fullstack', min: 80, max: 180, color: '#ffd9a0' },
  { id: 3, label: 'UI/UX', min: 50, max: 130, color: '#ff9a5c' },
  { id: 4, label: 'Marketing', min: 40, max: 110, color: '#a5e3c8' },
  { id: 5, label: 'Mobile', min: 70, max: 170, color: '#ff8fb1' },
  { id: 6, label: 'DevOps', min: 80, max: 180, color: '#9ad0ff' },
  { id: 7, label: 'QA', min: 40, max: 100, color: '#d7c4ff' },
];

const SAMPLE_LIVE_BIDS = [
  { name: 'Raka Pratama', role: 'Frontend', rate: 120, color: '#8fa5ff' },
  { name: 'Sinta Dewi', role: 'UI/UX', rate: 95, color: '#ff9a5c' },
  { name: 'Andi Wijaya', role: 'Backend', rate: 140, color: '#f2b6ff' },
  { name: 'Maya Putri', role: 'Fullstack', rate: 150, color: '#ffd9a0' },
  { name: 'Bimo Santoso', role: 'DevOps', rate: 135, color: '#a5e3c8' },
  { name: 'Laras Ayu', role: 'QA', rate: 85, color: '#ff8fb1' },
];

const JOURNEY_STEPS = [
  {
    time: 'Hari 1',
    title: 'Tulis brief dan susun role',
    desc: 'Isi judul, anggaran, role, dan batas tarif per jam.',
  },
  {
    time: 'Hari 2',
    title: 'Bid mulai masuk',
    desc: 'Bandingkan tarif, rating, dan badge pelamar dalam satu daftar.',
  },
  {
    time: 'Hari 3',
    title: 'Deposit ke Rekening Bersama',
    desc: 'Dana ditahan aman sampai tahap pertama disetujui.',
  },
  {
    time: 'Minggu 2',
    title: 'Milestone pertama selesai',
    desc: 'Periksa hasilnya, setujui, lalu dana tahap itu cair.',
  },
  {
    time: 'Rilis',
    title: 'Serah terima dan rating',
    desc: 'Source code jadi milik Anda, dan kedua pihak saling memberi rating.',
  },
];

function useTweenNumber(target: number) {
  const [val, setVal] = useState(target);
  const currentRef = useRef(target);

  useEffect(() => {
    const startVal = currentRef.current;
    if (startVal === target) return;
    let t0: number | null = null;
    let raf = 0;

    const tick = (ts: number) => {
      t0 = t0 ?? ts;
      const p = Math.min((ts - t0) / 420, 1);
      const next = Math.round(startVal + (target - startVal) * p);
      currentRef.current = next;
      setVal(next);
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  return val;
}

export const UseCasesSection: React.FC = () => {
  // Interactive Team Builder State
  const [selectedRoleIds, setSelectedRoleIds] = useState<number[]>([0, 3]);
  const selectedRoles = TEAM_ROLES.filter((r) => selectedRoleIds.includes(r.id));
  const rawMin = selectedRoles.reduce((sum, r) => sum + r.min, 0) * 160_000;
  const rawMax = selectedRoles.reduce((sum, r) => sum + r.max, 0) * 160_000;
  const displayMin = useTweenNumber(rawMin);
  const displayMax = useTweenNumber(rawMax);

  const toggleRole = (id: number) => {
    setSelectedRoleIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Scroll-linked Vertical Timeline
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const [timelineProgress, setTimelineProgress] = useState(0);
  const [activeTimelineSteps, setActiveTimelineSteps] = useState<number>(0);

  useEffect(() => {
    const updateScrollTimeline = () => {
      const el = timelineRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const pct = Math.max(0, Math.min(1, (window.innerHeight * 0.62 - rect.top) / rect.height));
      setTimelineProgress(pct);
      setActiveTimelineSteps(Math.ceil(pct * JOURNEY_STEPS.length));
    };
    updateScrollTimeline();
    window.addEventListener('scroll', updateScrollTimeline, { passive: true });
    return () => window.removeEventListener('scroll', updateScrollTimeline);
  }, []);

  // Live Bidding Feed
  const [bidIndex, setBidIndex] = useState(3);
  const [feedBids, setFeedBids] = useState(() =>
    [SAMPLE_LIVE_BIDS[2], SAMPLE_LIVE_BIDS[1], SAMPLE_LIVE_BIDS[0]].map((b, i) => ({
      ...b,
      uid: `init-${i}`,
    }))
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setBidIndex((prev) => {
        const nextIdx = prev + 1;
        const item = SAMPLE_LIVE_BIDS[prev % SAMPLE_LIVE_BIDS.length];
        setFeedBids((curr) => [{ ...item, uid: `bid-${nextIdx}-${Date.now()}` }, ...curr].slice(0, 4));
        return nextIdx;
      });
    }, 2800);
    return () => window.clearInterval(timer);
  }, []);

  const scales = [
    {
      title: 'Validasi MVP cepat',
      desc: 'Mulai dengan 2 orang per bulan. Cocok untuk tugas kecil, atau produk yang baru lahir.',
    },
    {
      title: 'Digitalisasi operasional',
      desc: 'Bangun sistem internal tanpa merekrut tim tetap. Bayar sesuai kebutuhan.',
    },
    {
      title: 'Skalakan tim produk',
      desc: 'Tambah anggota dengan fee escrow 1,5% atau 0,75% untuk skala besar.',
    },
  ];

  return (
    <>
      {/* Use Cases */}
      <section id="use-cases" className="max-w-[1040px] mx-auto px-6 pt-24 scroll-mt-20">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: EASE_OUT }}
          className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 items-end mb-9"
        >
          <h2 className="font-normal text-[clamp(28px,3.6vw,38px)] leading-[1.12] tracking-[-0.03em] text-[var(--ink)]">
            Fleksibel untuk setiap skala tim
          </h2>
          <p className="text-[var(--mute)] max-w-[420px] text-[15px]">
            Dari startup tahap awal sampai agensi digital, atur proyek sesuai kapasitas Anda.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {scales.map((item, idx) => (
            <motion.article
              key={item.title}
              onMouseMove={handleSpotlightMove}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, delay: idx * 0.06, ease: EASE_OUT }}
              className="prolab-spotlight bg-[var(--surface)] border border-[var(--line)] rounded-[20px] p-6 flex flex-col justify-end gap-2.5 min-h-[190px]"
            >
              <h3 className="font-medium text-[16px] text-[var(--ink)]">{item.title}</h3>
              <p className="text-[var(--mute)] text-[14px]">{item.desc}</p>
            </motion.article>
          ))}
        </div>
      </section>

      {/* Interactive Team Builder */}
      <section id="tim" className="max-w-[1040px] mx-auto px-6 pt-24 scroll-mt-20">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: EASE_OUT }}
          className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 items-end mb-9"
        >
          <h2 className="font-normal text-[clamp(28px,3.6vw,38px)] leading-[1.12] tracking-[-0.03em] text-[var(--ink)]">
            Rakit tim impian dalam sekali klik
          </h2>
          <p className="text-[var(--mute)] max-w-[420px] text-[15px]">
            Pilih role yang Anda butuhkan dan lihat perkiraan biaya bulanannya. Tarif di sini ilustrasi, dengan asumsi 160 jam kerja per bulan.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-[1.2fr_1fr] gap-3">
          <div className="bg-[var(--surface)] border border-[var(--line)] rounded-[24px] p-8">
            <h3 className="font-medium text-[16px] text-[var(--ink)]">Role yang dibutuhkan</h3>
            <div className="flex flex-wrap gap-2 mt-5" role="group" aria-label="Pilih role tim">
              {TEAM_ROLES.map((role) => {
                const active = selectedRoleIds.includes(role.id);
                return (
                  <button
                    key={role.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleRole(role.id)}
                    className={`rounded-full px-4 py-[9px] text-[14px] font-medium border transition-all hover:-translate-y-0.5 ${
                      active
                        ? 'bg-[var(--ink)] text-[var(--bg)] border-[var(--ink)]'
                        : 'bg-[var(--bg)] text-[var(--ink)] border-[var(--line)]'
                    }`}
                  >
                    {role.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-[var(--ink)] text-[var(--bg)] rounded-[24px] p-8 flex flex-col justify-between gap-6 min-h-[280px]">
            <div className="flex items-center pl-2.5 min-h-[48px]">
              {selectedRoles.length > 0 ? (
                selectedRoles.map((role) => (
                  <span
                    key={role.id}
                    title={role.label}
                    style={{ background: role.color }}
                    className="prolab-pop w-[46px] h-[46px] rounded-full border-[3px] border-[var(--ink)] -ml-2.5 grid place-items-center text-[14px] font-medium text-[#0c0c0c]"
                  >
                    {role.label[0]}
                  </span>
                ))
              ) : (
                <span className="text-[13px] opacity-65">Pilih minimal satu role</span>
              )}
            </div>

            <div>
              <span className="text-[13px] opacity-70 block">Tim {selectedRoles.length} role</span>
              <div className="text-[clamp(24px,3.2vw,34px)] tracking-[-0.03em] leading-[1.15] my-1 tabular-nums">
                {formatRupiah(displayMin)} sampai {formatRupiah(displayMax)}
              </div>
              <span className="text-[13px] opacity-70">perkiraan per bulan</span>
            </div>
          </div>
        </div>
      </section>

      {/* Scroll-Linked Vertical Timeline */}
      <section id="perjalanan" className="max-w-[1040px] mx-auto px-6 pt-24 scroll-mt-20">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_1.5fr] gap-10 items-start">
          <div>
            <h2 className="font-normal text-[clamp(28px,3.6vw,38px)] leading-[1.12] tracking-[-0.03em] text-[var(--ink)]">
              Satu proyek, dari brief sampai rilis
            </h2>
            <p className="text-[var(--mute)] mt-3 text-[15px]">
              Contoh alur yang bisa Anda ikuti. Garis di samping terisi seiring Anda menggulir.
            </p>
          </div>

          <div ref={timelineRef} className="relative pl-11">
            <div
              aria-hidden="true"
              className="absolute left-[14px] top-1.5 bottom-1.5 w-[2px] bg-[var(--line)]"
            />
            <div
              aria-hidden="true"
              style={{ height: `${timelineProgress * 100}%` }}
              className="absolute left-[14px] top-1.5 w-[2px] bg-gradient-to-b from-[#8fa5ff] to-[#ff6a3d]"
            />

            {JOURNEY_STEPS.map((step, idx) => {
              const isLit = idx < activeTimelineSteps;
              return (
                <div key={step.time} className="relative pb-9 last:pb-0">
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[37px] top-1.5 w-4 h-4 rounded-full border-2 transition-all duration-500 ${
                      isLit
                        ? 'border-[#ff6a3d] bg-[#ff6a3d] shadow-[0_0_0_6px_rgba(255,106,61,0.18)]'
                        : 'border-[var(--line)] bg-[var(--bg)]'
                    }`}
                  />
                  <small className="text-[#ff6a3d] font-medium text-[13px]">{step.time}</small>
                  <h3 className="font-medium text-[18px] tracking-[-0.02em] text-[var(--ink)] mt-0.5 mb-1">
                    {step.title}
                  </h3>
                  <p className="text-[var(--mute)] text-[14.5px] max-w-[420px]">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Milestone Breakdown 30 / 40 / 30 */}
      <section id="milestone" className="max-w-[1040px] mx-auto px-6 pt-24 scroll-mt-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 items-end mb-9">
          <h2 className="font-normal text-[clamp(28px,3.6vw,38px)] leading-[1.12] tracking-[-0.03em] text-[var(--ink)]">
            Dana cair per tahap, bukan sekaligus
          </h2>
          <p className="text-[var(--mute)] max-w-[420px] text-[15px]">
            Contoh ilustrasi proyek Rp 30.000.000 dengan tiga termin. Anda hanya melepas dana saat hasil kerja disetujui.
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-1.5 mt-2 mb-5">
          <div className="md:flex-[30] prolab-ms-1 rounded-[14px] p-4 text-white min-h-[96px] flex flex-col justify-end text-[13px]">
            <b className="font-medium text-[22px] tracking-[-0.03em]">30%</b>
            DP saat proyek dimulai
          </div>
          <div className="md:flex-[40] prolab-ms-2 rounded-[14px] p-4 text-white min-h-[96px] flex flex-col justify-end text-[13px]">
            <b className="font-medium text-[22px] tracking-[-0.03em]">40%</b>
            Milestone tengah disetujui
          </div>
          <div className="md:flex-[30] prolab-ms-3 rounded-[14px] p-4 text-white min-h-[96px] flex flex-col justify-end text-[13px]">
            <b className="font-medium text-[22px] tracking-[-0.03em]">30%</b>
            Serah terima akhir
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div
            onMouseMove={handleSpotlightMove}
            className="prolab-spotlight bg-[var(--surface)] border border-[var(--line)] rounded-[20px] p-6"
          >
            <h3 className="font-medium text-[16px] text-[var(--ink)] tabular-nums">Rp 9.000.000</h3>
            <p className="text-[var(--mute)] text-[14px] mt-1">
              Ditahan di Rekening Bersama begitu tim siap bekerja.
            </p>
          </div>
          <div
            onMouseMove={handleSpotlightMove}
            className="prolab-spotlight bg-[var(--surface)] border border-[var(--line)] rounded-[20px] p-6"
          >
            <h3 className="font-medium text-[16px] text-[var(--ink)] tabular-nums">Rp 12.000.000</h3>
            <p className="text-[var(--mute)] text-[14px] mt-1">
              Dicairkan setelah deliverable tengah Anda setujui.
            </p>
          </div>
          <div
            onMouseMove={handleSpotlightMove}
            className="prolab-spotlight bg-[var(--surface)] border border-[var(--line)] rounded-[20px] p-6"
          >
            <h3 className="font-medium text-[16px] text-[var(--ink)] tabular-nums">Rp 9.000.000</h3>
            <p className="text-[var(--mute)] text-[14px] mt-1">
              Dicairkan setelah serah terima, source code, dan rating.
            </p>
          </div>
        </div>
      </section>

      {/* Live Animated Bid Feed */}
      <section id="bid" className="max-w-[1040px] mx-auto px-6 pt-24 scroll-mt-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 items-end mb-9">
          <h2 className="font-normal text-[clamp(28px,3.6vw,38px)] leading-[1.12] tracking-[-0.03em] text-[var(--ink)]">
            Lihat penawaran masuk secara langsung
          </h2>
          <p className="text-[var(--mute)] max-w-[420px] text-[15px]">
            Setiap bid dicek terhadap batas tarif yang Anda tetapkan, jadi anggaran tidak melebar.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1.3fr_1fr] gap-3">
          <div className="bg-[var(--surface)] border border-[var(--line)] rounded-[24px] p-6 flex flex-col gap-3.5 min-h-[380px]">
            <div className="flex justify-between items-center text-[13px] text-[var(--mute)]">
              <span className="inline-flex items-center">
                <span
                  aria-hidden="true"
                  className="inline-block w-2 h-2 rounded-full bg-[#22c55e] mr-2 animate-pulse"
                />
                Tender: Dashboard Logistik
              </span>
              <span>Batas Rp 150K / jam</span>
            </div>

            <div className="flex flex-col gap-2.5 overflow-hidden flex-1" data-bid-tick={bidIndex}>
              {feedBids.map((bid) => (
                <div
                  key={bid.uid}
                  className="prolab-pop flex items-center gap-3 bg-[var(--bg)] border border-[var(--line)] rounded-[16px] px-3.5 py-3"
                >
                  <span
                    aria-hidden="true"
                    style={{ background: bid.color }}
                    className="w-9 h-9 rounded-full shrink-0"
                  />
                  <div className="flex-1 text-[14px] leading-tight text-[var(--ink)]">
                    <div>{bid.name}</div>
                    <small className="block text-[var(--mute)] text-[12px] mt-0.5">
                      {bid.role} - diterima dalam batas
                    </small>
                  </div>
                  <b className="font-medium text-[14px] text-[var(--ink)] tabular-nums">
                    Rp {bid.rate}K/jam
                  </b>
                </div>
              ))}
            </div>

            <div className="text-[12.5px] text-[var(--mute)] border-t border-[var(--line)] pt-3">
              Simulasi tampilan. Bid di atas batas otomatis ditolak.
            </div>
          </div>

          <div className="grid gap-3">
            <div
              onMouseMove={handleSpotlightMove}
              className="prolab-spotlight bg-[var(--surface)] border border-[var(--line)] rounded-[20px] p-6 flex flex-col gap-2.5 min-h-[184px]"
            >
              <div className="w-[38px] h-[38px] rounded-[12px] bg-[var(--soft)] grid place-items-center mb-auto">
                <Clock aria-hidden="true" className="w-[18px] h-[18px] text-[var(--ink)] stroke-[1.6]" />
              </div>
              <h3 className="font-medium text-[16px] text-[var(--ink)]">
                Proposal dalam hitungan jam
              </h3>
              <p className="text-[var(--mute)] text-[14px]">
                Tender yang dibuka pagi hari biasanya sudah punya pelamar sebelum makan siang.
              </p>
            </div>

            <div
              onMouseMove={handleSpotlightMove}
              className="prolab-spotlight bg-[var(--surface)] border border-[var(--line)] rounded-[20px] p-6 flex flex-col gap-2.5 min-h-[184px]"
            >
              <div className="w-[38px] h-[38px] rounded-[12px] bg-[var(--soft)] grid place-items-center mb-auto">
                <BarChart3 aria-hidden="true" className="w-[18px] h-[18px] text-[var(--ink)] stroke-[1.6]" />
              </div>
              <h3 className="font-medium text-[16px] text-[var(--ink)]">
                Bandingkan tanpa spreadsheet
              </h3>
              <p className="text-[var(--mute)] text-[14px]">
                Tarif, rating, dan badge setiap pelamar tersusun dalam satu daftar.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

/* ============================================================================
 * 5. BADGE SEALS + 3D-TILT SECURITY CARDS (#security)
 * ============================================================================ */

function TiltSecurityCard({
  icon: Icon,
  title,
  desc,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 14}deg) translateZ(6px)`;
  };

  const handleLeave = () => {
    if (cardRef.current) cardRef.current.style.transform = '';
  };

  return (
    <div className="prolab-tw" onMouseMove={handleMove} onMouseLeave={handleLeave}>
      <div
        ref={cardRef}
        className="prolab-tc bg-[var(--surface)] border border-[var(--line)] rounded-[20px] p-[26px] min-h-[220px] flex flex-col gap-2.5"
      >
        <div className="w-[38px] h-[38px] rounded-[12px] bg-[var(--soft)] grid place-items-center mb-auto">
          <Icon className="w-[18px] h-[18px] text-[var(--ink)] stroke-[1.6]" />
        </div>
        <h3 className="font-medium text-[17px] text-[var(--ink)]">{title}</h3>
        <p className="text-[var(--mute)] text-[14px]">{desc}</p>
      </div>
    </div>
  );
}

export const SecurityGovernanceSection: React.FC = () => {
  return (
    <>
      {/* Quality Badges */}
      <section id="badge" className="max-w-[1040px] mx-auto px-6 pt-24 scroll-mt-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 items-end mb-9">
          <h2 className="font-normal text-[clamp(28px,3.6vw,38px)] leading-[1.12] tracking-[-0.03em] text-[var(--ink)]">
            Lencana yang menunjukkan kualitas
          </h2>
          <p className="text-[var(--mute)] max-w-[420px] text-[15px]">
            Kenali talenta dan proyek yang sudah terverifikasi tanpa harus menebak.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div
            onMouseMove={handleSpotlightMove}
            className="prolab-spotlight bg-[var(--surface)] border border-[var(--line)] rounded-[20px] p-6 min-h-[190px] flex flex-col gap-2.5"
          >
            <div
              style={{ background: 'linear-gradient(135deg,#6aa3ff,#2f5bff)' }}
              className="w-[54px] h-[54px] rounded-full grid place-items-center text-white mb-auto"
            >
              <Check aria-hidden="true" className="w-6 h-6 stroke-[2.2]" />
            </div>
            <h3 className="font-medium text-[16px] text-[var(--ink)]">Verified</h3>
            <p className="text-[var(--mute)] text-[14px]">
              Identitas dan portofolio sudah diperiksa tim Prolab.
            </p>
          </div>

          <div
            onMouseMove={handleSpotlightMove}
            className="prolab-spotlight bg-[var(--surface)] border border-[var(--line)] rounded-[20px] p-6 min-h-[190px] flex flex-col gap-2.5"
          >
            <div
              style={{ background: 'linear-gradient(135deg,#ffb25c,#e5421a)' }}
              className="w-[54px] h-[54px] rounded-full grid place-items-center text-white mb-auto"
            >
              <Award aria-hidden="true" className="w-6 h-6 stroke-[2]" />
            </div>
            <h3 className="font-medium text-[16px] text-[var(--ink)]">PRO</h3>
            <p className="text-[var(--mute)] text-[14px]">
              Untuk freelancer dengan rekam jejak proyek selesai di atas Rp 100 Juta.
            </p>
          </div>

          <div
            onMouseMove={handleSpotlightMove}
            className="prolab-spotlight bg-[var(--surface)] border border-[var(--line)] rounded-[20px] p-6 min-h-[190px] flex flex-col gap-2.5"
          >
            <div
              style={{ background: 'linear-gradient(135deg,#555,#0c0c0c)' }}
              className="w-[54px] h-[54px] rounded-full grid place-items-center text-white mb-auto"
            >
              <ShieldCheck aria-hidden="true" className="w-6 h-6 stroke-[2]" />
            </div>
            <h3 className="font-medium text-[16px] text-[var(--ink)]">VIP</h3>
            <p className="text-[var(--mute)] text-[14px]">
              Akumulasi proyek terverifikasi di atas Rp 1 Miliar dengan prioritas tampil utama.
            </p>
          </div>
        </div>
      </section>

      {/* 3D-Tilt Security Cards */}
      <section
        id="security"
        aria-labelledby="security-heading"
        className="max-w-[1040px] mx-auto px-6 pt-24 scroll-mt-20"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 items-end mb-9">
          <h2
            id="security-heading"
            className="font-normal text-[clamp(28px,3.6vw,38px)] leading-[1.12] tracking-[-0.03em] text-[var(--ink)]"
          >
            Keamanan berlapis di setiap transaksi
          </h2>
          <p className="text-[var(--mute)] max-w-[420px] text-[15px]">
            Deposit berjalan otomatis 24/7, moderasi konten terlarang aktif sebelum proyek tayang.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <TiltSecurityCard
            icon={CreditCard}
            title="Pencairan terverifikasi admin"
            desc="Deposit masuk otomatis 24/7, sementara penarikan dana diverifikasi manual admin pukul 06:00 - 23:00 WIB."
          />
          <TiltSecurityCard
            icon={ShieldAlert}
            title="Blokir otomatis konten terlarang"
            desc="Proyek yang mengandung perjudian atau pornografi diblokir otomatis dan mengurangi 1 kuota proyek bulan tersebut."
          />
          <TiltSecurityCard
            icon={Slash}
            title="Blacklist pelanggar berulang"
            desc="Pelanggaran berulang di bulan berikutnya memicu penghapusan akun dalam 3 hari dan blacklist email permanen."
          />
        </div>
      </section>
    </>
  );
};

/* ============================================================================
 * 6. CREATOR PRICING + ESCROW COST CALCULATOR + COMPARISON TABLE
 * ============================================================================ */

interface CreatorPricingSectionProps {
  onSelectCreatorPlan: (planId: SubscriptionPlanId) => void;
  onOpenProJob: () => void;
}

const CALC_PLANS = [
  { name: 'Starter', feePct: 5.0, monthly: 0 },
  { name: 'Pro', feePct: 2.5, monthly: 99_000 },
  { name: 'Scale', feePct: 1.5, monthly: 299_000 },
  { name: 'Unlimited', feePct: 0.75, monthly: 599_000 },
];

export const CreatorPricingSection: React.FC<CreatorPricingSectionProps> = ({
  onSelectCreatorPlan,
}) => {
  const [showFullMatrix, setShowFullMatrix] = useState(false);
  const [budgetMillions, setBudgetMillions] = useState(40);

  const budgetIdr = budgetMillions * 1_000_000;
  const calcTotals = CALC_PLANS.map((p) => (budgetIdr * p.feePct) / 100 + p.monthly);
  const minCalcTotal = Math.min(...calcTotals);
  const maxCalcTotal = Math.max(...calcTotals);

  return (
    <>
      {/* Creator Pricing */}
      <section
        id="pricing"
        aria-labelledby="creator-pricing-heading"
        className="max-w-[1040px] mx-auto px-6 pt-24 scroll-mt-20"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 items-end mb-9">
          <h2
            id="creator-pricing-heading"
            className="font-normal text-[clamp(28px,3.6vw,38px)] leading-[1.12] tracking-[-0.03em] text-[var(--ink)]"
          >
            Paket pembuat proyek
          </h2>
          <p className="text-[var(--mute)] max-w-[420px] text-[15px]">
            Pembayaran manual 0% di semua paket. Escrow dimulai dari 0,75%, tanpa biaya tersembunyi.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {SUBSCRIPTION_PLANS.map((plan) => {
            const isHot = plan.id === 'starter_199k';
            const shortName = plan.id === 'free' ? 'Starter' : plan.name;
            const summaryPoints = [
              plan.quotaLabel,
              plan.id === 'free' ? 'Fee escrow 5,0%' : `Fee escrow ${plan.escrowFeeSummary.split(' ')[0]}`,
              plan.boostCredits > 0 ? `${plan.boostCredits} kredit Project Boost` : 'Pembayaran manual 0%',
              plan.contractCredits > 0
                ? `${plan.contractCredits} Auto Generate Contract`
                : plan.maxTeamAccounts >= 3
                ? `Team hingga ${plan.maxTeamAccounts} akun`
                : 'Profil dan badge standar',
            ];

            return (
              <article
                key={plan.id}
                onMouseMove={handleSpotlightMove}
                className={`prolab-spotlight rounded-[20px] p-6 flex flex-col gap-3.5 border ${
                  isHot
                    ? 'bg-[var(--ink)] text-[var(--bg)] border-[var(--ink)]'
                    : 'bg-[var(--surface)] text-[var(--ink)] border-[var(--line)]'
                }`}
              >
                {isHot && (
                  <span className="self-start bg-[#ff6a3d] text-white rounded-full text-[11px] px-2.5 py-0.5 font-medium">
                    Populer
                  </span>
                )}
                <h3 className="font-medium text-[15px]">{shortName}</h3>
                <div className="text-[32px] tracking-[-0.035em] leading-none tabular-nums">
                  {plan.priceLabel}{' '}
                  <small
                    className={`text-[13px] tracking-normal ${
                      isHot ? 'opacity-65' : 'text-[var(--mute)]'
                    }`}
                  >
                    {plan.priceMonthly > 0 ? '/ bulan' : '/ selamanya'}
                  </small>
                </div>
                <p
                  className={`text-[13px] ${
                    isHot ? 'opacity-70' : 'text-[var(--mute)]'
                  }`}
                >
                  {plan.targetAudience}
                </p>

                <ul
                  className={`space-y-2 text-[13.5px] flex-1 ${
                    isHot ? 'opacity-75' : 'text-[var(--mute)]'
                  }`}
                >
                  {summaryPoints.map((pt) => (
                    <li key={pt} className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="w-[5px] h-[5px] rounded-full bg-current shrink-0"
                      />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => onSelectCreatorPlan(plan.id)}
                  className={`w-full rounded-full py-[10px] px-4 text-[14px] font-medium transition-opacity hover:opacity-85 ${
                    isHot
                      ? 'bg-[var(--bg)] text-[var(--ink)]'
                      : plan.priceMonthly === 0
                      ? 'bg-[var(--surface)] border border-[var(--line)] text-[var(--ink)]'
                      : 'bg-[var(--btn)] text-[var(--btnink)]'
                  }`}
                >
                  {plan.priceMonthly === 0 ? 'Mulai gratis' : 'Pilih paket'}
                </button>
              </article>
            );
          })}
        </div>

        {/* Toggleable Complete Feature Matrix */}
        <div className="mt-5 flex justify-center">
          <button
            type="button"
            onClick={() => setShowFullMatrix((prev) => !prev)}
            className="rounded-full px-5 py-2 text-[13px] font-medium bg-[var(--surface)] border border-[var(--line)] text-[var(--ink)] hover:opacity-85 transition-opacity"
          >
            {showFullMatrix ? 'Tutup rincian paket' : 'Lihat perbandingan lengkap semua paket'}
          </button>
        </div>

        {showFullMatrix && (
          <div className="mt-5 bg-[var(--surface)] border border-[var(--line)] rounded-[24px] overflow-x-auto">
            <table className="w-full min-w-[720px] text-left border-collapse text-[13.5px]">
              <thead>
                <tr className="bg-[var(--soft)] border-b border-[var(--line)]">
                  <th className="py-3.5 px-5 font-medium text-[var(--mute)]">Fitur</th>
                  {SUBSCRIPTION_PLANS.map((plan) => (
                    <th key={plan.id} className="py-3.5 px-5 font-medium text-[var(--ink)]">
                      {plan.id === 'free' ? 'Starter' : plan.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                <tr>
                  <td className="py-3.5 px-5 text-[var(--mute)]">Kuota Proyek</td>
                  {SUBSCRIPTION_PLANS.map((p) => (
                    <td key={p.id} className="py-3.5 px-5 font-medium text-[var(--ink)]">
                      {p.quotaLabel}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3.5 px-5 text-[var(--mute)]">Fee Escrow</td>
                  {SUBSCRIPTION_PLANS.map((p) => (
                    <td key={p.id} className="py-3.5 px-5 text-[var(--ink)]">
                      {p.escrowFeeSummary}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3.5 px-5 text-[var(--mute)]">Project Boost</td>
                  {SUBSCRIPTION_PLANS.map((p) => (
                    <td key={p.id} className="py-3.5 px-5 text-[var(--ink)]">
                      {p.boostLabel}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3.5 px-5 text-[var(--mute)]">Fitur Team</td>
                  {SUBSCRIPTION_PLANS.map((p) => (
                    <td key={p.id} className="py-3.5 px-5 text-[var(--ink)]">
                      {p.teamLabel}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3.5 px-5 text-[var(--mute)]">Auto Generate Contract</td>
                  {SUBSCRIPTION_PLANS.map((p) => (
                    <td key={p.id} className="py-3.5 px-5 text-[var(--ink)]">
                      {p.contractLabel}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Interactive Escrow Cost Calculator */}
      <section id="hitung" className="max-w-[1040px] mx-auto px-6 pt-24 scroll-mt-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 items-end mb-9">
          <h2 className="font-normal text-[clamp(28px,3.6vw,38px)] leading-[1.12] tracking-[-0.03em] text-[var(--ink)]">
            Hitung biaya escrow proyek Anda
          </h2>
          <p className="text-[var(--mute)] max-w-[420px] text-[15px]">
            Geser anggaran proyek dan lihat paket mana yang paling hemat, termasuk biaya langganannya.
          </p>
        </div>

        <div className="bg-[var(--surface)] border border-[var(--line)] rounded-[24px] p-6 sm:p-8 grid grid-cols-1 md:grid-cols-[1fr_1.3fr] gap-8 sm:gap-10">
          <div>
            <span className="text-[13px] text-[var(--mute)]">Anggaran proyek</span>
            <div className="text-[36px] sm:text-[44px] tracking-[-0.04em] leading-[1.1] my-2.5 text-[var(--ink)] tabular-nums">
              {formatRupiah(budgetIdr)}
            </div>
            <input
              type="range"
              min={5}
              max={300}
              step={5}
              value={budgetMillions}
              onChange={(e) => setBudgetMillions(Number(e.target.value))}
              aria-label="Anggaran proyek dalam juta rupiah"
              className="prolab-range"
            />
            <p className="text-[13px] text-[var(--mute)] mt-2.5">
              Total = fee escrow + harga paket bulanan.
            </p>
          </div>

          <div>
            {CALC_PLANS.map((plan, idx) => {
              const total = calcTotals[idx];
              const isBest = total === minCalcTotal;
              const widthPct = Math.max(6, (total / maxCalcTotal) * 100);
              return (
                <div
                  key={plan.name}
                  className="grid grid-cols-[90px_1fr_auto] gap-3.5 items-center py-3 border-b last:border-b-0 border-[var(--line)] text-[14px]"
                >
                  <span className="text-[var(--ink)]">{plan.name}</span>
                  <div className="h-2.5 rounded-full bg-[var(--soft)] overflow-hidden">
                    <div
                      style={{ width: `${widthPct}%` }}
                      className={`h-full rounded-full transition-all duration-300 ${
                        isBest ? 'bg-[#ff6a3d]' : 'bg-[var(--mute)]'
                      }`}
                    />
                  </div>
                  <div className="text-right">
                    <b className="font-medium text-[var(--ink)] tabular-nums">
                      {formatRupiah(Math.round(total))}
                    </b>
                    {isBest && (
                      <span className="text-[#ff6a3d] text-[12px] ml-1.5 font-normal">
                        Termurah
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <section className="max-w-[1040px] mx-auto px-6 pt-24">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 items-end mb-9">
          <h2 className="font-normal text-[clamp(28px,3.6vw,38px)] leading-[1.12] tracking-[-0.03em] text-[var(--ink)]">
            Prolab dibanding cara manual
          </h2>
          <p className="text-[var(--mute)] max-w-[420px] text-[15px]">
            Merekrut lewat grup chat memang cepat, tapi risikonya ada di pembayaran dan kontrak.
          </p>
        </div>

        <div className="bg-[var(--surface)] border border-[var(--line)] rounded-[24px] overflow-hidden">
          <div className="grid grid-cols-[1.4fr_1fr_1fr] bg-[var(--soft)] font-medium text-[14px] border-b border-[var(--line)]">
            <span className="py-4 px-5">Kebutuhan</span>
            <span className="py-4 px-5">Prolab</span>
            <span className="py-4 px-5 text-[var(--mute)]">Cara manual</span>
          </div>
          {[
            ['Dana aman', 'Rekening Bersama', 'Transfer langsung'],
            ['Batas tarif', 'Diatur per role', 'Tawar-menawar'],
            ['Kontrak', 'Dibuat otomatis', 'Susun sendiri'],
            ['Rekrut banyak role', 'Satu proyek', 'Satu per satu'],
            ['Sengketa', 'Dimediasi tim', 'Urus sendiri'],
          ].map(([need, prolabVal, manualVal]) => (
            <div
              key={need}
              className="grid grid-cols-[1.4fr_1fr_1fr] text-[14px] border-b last:border-b-0 border-[var(--line)]"
            >
              <span className="py-4 px-5 text-[var(--ink)]">{need}</span>
              <span className="py-4 px-5 font-medium text-[var(--ink)]">{prolabVal}</span>
              <span className="py-4 px-5 text-[var(--mute)]">{manualVal}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
};

/* ============================================================================
 * 7. TESTIMONIALS + PROJOB PROMO BANNER (#freelancer)
 * ============================================================================ */

interface TestimonialsSectionProps {
  onOpenProJob?: () => void;
}

export const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({ onOpenProJob }) => {
  return (
    <>
      <section className="max-w-[1040px] mx-auto px-6 pt-24">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 items-end mb-9">
          <h2 className="font-normal text-[clamp(28px,3.6vw,38px)] leading-[1.12] tracking-[-0.03em] text-[var(--ink)]">
            Dipercaya tim produk di Indonesia
          </h2>
          <p className="text-[var(--mute)] max-w-[420px] text-[15px]">
            Cerita singkat dari tim yang sudah membangun bersama Prolab.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <article className="bg-[var(--surface)] border border-[var(--line)] rounded-[20px] p-7 flex flex-col justify-between gap-6">
            <p className="text-[18px] leading-[1.5] tracking-[-0.015em] text-[var(--ink)]">
              Kami menyusun 3 role sekaligus untuk integrasi ERP gudang dan tarifnya transparan sejak awal, tanpa drama pembayaran.
            </p>
            <div className="flex items-center gap-3 text-[13px] text-[var(--mute)]">
              <div className="prolab-o2 w-9 h-9 rounded-full shrink-0" />
              <div>
                <b className="block text-[var(--ink)] font-medium text-[14px]">Bagas Prakoso</b>
                PT Nusantara Logistik
              </div>
            </div>
          </article>

          <article className="bg-[var(--surface)] border border-[var(--line)] rounded-[20px] p-7 flex flex-col justify-between gap-6">
            <p className="text-[18px] leading-[1.5] tracking-[-0.015em] text-[var(--ink)]">
              Paket Scale membuat proses rekrut lebih cepat dan hemat. Fee escrow 1,5% flat terasa adil untuk tim kecil.
            </p>
            <div className="flex items-center gap-3 text-[13px] text-[var(--mute)]">
              <div className="prolab-o1 w-9 h-9 rounded-full shrink-0" />
              <div>
                <b className="block text-[var(--ink)] font-medium text-[14px]">Dina Larasati</b>
                Product lead
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* ProJob Dark Promo Banner */}
      <section id="freelancer" className="max-w-[1040px] mx-auto px-6 pt-24 scroll-mt-20">
        <div
          style={{ background: 'linear-gradient(160deg, #1a1a1a, #0c0c0c)' }}
          className="text-white rounded-[28px] p-8 sm:p-14 grid grid-cols-1 md:grid-cols-2 gap-8 overflow-hidden relative min-h-[380px] items-center"
        >
          <div className="relative z-10">
            <h2 className="font-normal text-[clamp(28px,3.6vw,38px)] leading-[1.12] tracking-[-0.03em] text-white">
              Freelancer? Temukan tender berikutnya di ProJob.
            </h2>
            <p className="text-[#bdb9b1] mt-3.5 mb-6 max-w-[380px] text-[15px]">
              Lamar proyek dengan tarif yang Anda tentukan, dan terima pembayaran lewat escrow.
            </p>
            <button
              type="button"
              onClick={onOpenProJob}
              className="inline-flex items-center justify-center rounded-full px-5 py-2.5 text-[14px] font-medium bg-white text-[#0c0c0c] hover:opacity-90 active:scale-[0.97] transition-all"
            >
              Buka ProJob
            </button>
          </div>

          <div className="prolab-flv-glow relative min-h-[240px] sm:min-h-[280px]">
            <div
              style={{ animation: 'prolab-float 6s ease-in-out infinite' }}
              className="absolute top-[6%] left-[2%] bg-white/10 backdrop-blur-md border border-white/20 rounded-[16px] px-4 py-3.5 text-[14px]"
            >
              <b className="font-medium block">Dashboard Logistik</b>
              <small className="block text-[#d2cec6] text-[12.5px]">Frontend, Rp 120K per jam</small>
            </div>
            <div
              style={{ animation: 'prolab-float 6s ease-in-out -2s infinite' }}
              className="absolute top-[40%] right-0 bg-white/10 backdrop-blur-md border border-white/20 rounded-[16px] px-4 py-3.5 text-[14px]"
            >
              <b className="font-medium block">Aplikasi Kasir</b>
              <small className="block text-[#d2cec6] text-[12.5px]">Mobile, Rp 140K per jam</small>
            </div>
            <div
              style={{ animation: 'prolab-float 6s ease-in-out -4s infinite' }}
              className="absolute bottom-[2%] left-[14%] bg-white/10 backdrop-blur-md border border-white/20 rounded-[16px] px-4 py-3.5 text-[14px]"
            >
              <b className="font-medium block">Redesain Landing</b>
              <small className="block text-[#d2cec6] text-[12.5px]">UI/UX, Rp 95K per jam</small>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
