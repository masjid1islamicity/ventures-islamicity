import React, { useMemo, useState } from 'react';
import {
  Landmark,
  TrendingUp,
  ShieldCheck,
  Calendar,
  Coins,
  RefreshCw,
  ArrowRight,
  Info,
  BarChart3,
  Layers,
} from 'lucide-react';

export type SukukStructureKey =
  | 'ijarah'
  | 'mudharabah'
  | 'musyarakah'
  | 'wakalah'
  | 'green_waqf';

interface SukukStructureMeta {
  key: SukukStructureKey;
  name: string;
  arabicSub: string;
  underlyingAsset: string;
  defaultAnnualRatePct: number;
  minRatePct: number;
  maxRatePct: number;
  wakalahOrMgmtFeePct: number;
  waqfContributionPct: number;
  riskProfile: string;
  aaoifiRef: string;
  description: string;
  quarterlyProfileMultiplier: (quarterIdx: number, totalQuarters: number) => number;
}

const SUKUK_STRUCTURES: SukukStructureMeta[] = [
  {
    key: 'ijarah',
    name: 'Sukuk Al-Ijarah',
    arabicSub: 'Asset-Backed Lease',
    underlyingAsset: 'Aset Sewa Produktif (Energi Surya / Properti Halal)',
    defaultAnnualRatePct: 9.2,
    minRatePct: 6.0,
    maxRatePct: 14.0,
    wakalahOrMgmtFeePct: 0.4,
    waqfContributionPct: 0,
    riskProfile: 'Rendah-Menengah · Arus Sewa Stabil',
    aaoifiRef: 'AAOIFI Standard No. 17 (§3/1)',
    description:
      'Kupon sewa (Ujrah) dibayarkan kuartalan secara terukur dari pendapatan sewa aset riil dengan pengembalian pokok 100% saat jatuh tempo.',
    quarterlyProfileMultiplier: () => 1.0,
  },
  {
    key: 'mudharabah',
    name: 'Sukuk Al-Mudharabah',
    arabicSub: 'Profit-Sharing Partnership',
    underlyingAsset: 'Ekspansi Bisnis Halal & EduTech Syariah',
    defaultAnnualRatePct: 14.5,
    minRatePct: 8.0,
    maxRatePct: 22.0,
    wakalahOrMgmtFeePct: 0.8,
    waqfContributionPct: 0,
    riskProfile: 'Menengah-Tinggi · Upside Pertumbuhan Laba',
    aaoifiRef: 'AAOIFI Standard No. 17 (§3/4)',
    description:
      'Imbal hasil kuartalan bersifat variabel sesuai realisasi laba bersih usaha dan nisbah kesepakatan (tanpa jaminan bunga tetap ribawi).',
    quarterlyProfileMultiplier: (qIdx, total) => {
      const progress = qIdx / Math.max(1, total - 1);
      return 0.78 + progress * 0.44; // Scales as venture revenue matures
    },
  },
  {
    key: 'musyarakah',
    name: 'Sukuk Al-Musyarakah',
    arabicSub: 'Joint Equity & Buyback',
    underlyingAsset: 'Ventura Patungan Rantai Pasok & Manufaktur Halal',
    defaultAnnualRatePct: 13.0,
    minRatePct: 7.5,
    maxRatePct: 20.0,
    wakalahOrMgmtFeePct: 0.6,
    waqfContributionPct: 0,
    riskProfile: 'Menengah · Kepemilikan Ekuitas Bersama',
    aaoifiRef: 'AAOIFI Standard No. 17 (§3/3)',
    description:
      'Kontribusi modal patungan dengan distribusi bagi hasil kuartalan proporsional serta opsi penebusan pokok sukuk secara bertahap atau di akhir tenor.',
    quarterlyProfileMultiplier: (qIdx, total) => {
      const progress = qIdx / Math.max(1, total - 1);
      return 0.86 + progress * 0.28;
    },
  },
  {
    key: 'wakalah',
    name: 'Sukuk Al-Wakalah',
    arabicSub: 'Agency Portfolio Yield',
    underlyingAsset: 'Portofolio Terdiversifikasi Aset & Perdagangan Halal',
    defaultAnnualRatePct: 10.8,
    minRatePct: 7.0,
    maxRatePct: 16.5,
    wakalahOrMgmtFeePct: 0.5,
    waqfContributionPct: 0,
    riskProfile: 'Menengah · Terdiversifikasi Lintas Sektor',
    aaoifiRef: 'AAOIFI Standard No. 17 (§3/7)',
    description:
      'Wakil mengelola portofolio aset halal berimbal hasil target indikatif setiap kuartal dengan biaya keagenan transparan.',
    quarterlyProfileMultiplier: (qIdx) => (qIdx % 2 === 0 ? 0.98 : 1.02),
  },
  {
    key: 'green_waqf',
    name: 'Green Waqf Sukuk',
    arabicSub: 'SDGs & Social Impact Bond',
    underlyingAsset: 'Infrastruktur Energi Hijau Pesantren & Wakaf Produktif',
    defaultAnnualRatePct: 8.8,
    minRatePct: 5.5,
    maxRatePct: 13.5,
    wakalahOrMgmtFeePct: 0.3,
    waqfContributionPct: 1.5,
    riskProfile: 'Stabil · Dampak UN SDGs & Jariyah Ganda',
    aaoifiRef: 'AAOIFI & UNDP SDG Sukuk Framework',
    description:
      'Menggabungkan imbal hasil kuartalan kompetitif dengan alokasi otomatis 1.5% surplus ke dana wakaf produktif & mitigasi iklim.',
    quarterlyProfileMultiplier: (qIdx, total) => 0.94 + (qIdx / Math.max(1, total - 1)) * 0.12,
  },
];

interface QuarterProjectionRow {
  quarterLabel: string;
  quarterIndex: number;
  activePrincipalUsd: number;
  grossYieldUsd: number;
  feeAndWaqfUsd: number;
  zakatUsd: number;
  netInvestorPayoutUsd: number;
  quarterlyRatePct: number;
  cumulativeNetYieldUsd: number;
}

interface SukukYieldSimulatorProps {
  onOpenPaymentModal?: () => void;
  onNavigateToTab?: (tab: string) => void;
}

export const SukukYieldSimulator: React.FC<SukukYieldSimulatorProps> = ({
  onOpenPaymentModal,
  onNavigateToTab,
}) => {
  const [selectedKey, setSelectedKey] = useState<SukukStructureKey>('ijarah');
  const [principalUsd, setPrincipalUsd] = useState<number>(100000);
  const [annualRatePct, setAnnualRatePct] = useState<number>(9.2);
  const [tenorQuarters, setTenorQuarters] = useState<number>(12); // 3 years = 12 quarters
  const [marketScenario, setMarketScenario] = useState<'defensive' | 'base' | 'expansion'>('base');
  const [autoCompound, setAutoCompound] = useState<boolean>(false);
  const [deductZakat, setDeductZakat] = useState<boolean>(true);
  const [hoveredQuarter, setHoveredQuarter] = useState<number | null>(null);
  const [showFiqhDetail, setShowFiqhDetail] = useState<boolean>(false);

  const activeStructure =
    SUKUK_STRUCTURES.find((s) => s.key === selectedKey) || SUKUK_STRUCTURES[0];

  const handleSelectStructure = (meta: SukukStructureMeta) => {
    setSelectedKey(meta.key);
    setAnnualRatePct(meta.defaultAnnualRatePct);
  };

  const scenarioMultiplier =
    marketScenario === 'defensive' ? 0.78 : marketScenario === 'expansion' ? 1.22 : 1.0;

  const schedule: QuarterProjectionRow[] = useMemo(() => {
    const rows: QuarterProjectionRow[] = [];
    let currentCapital = principalUsd;
    let cumulativeNet = 0;

    for (let i = 0; i < tenorQuarters; i++) {
      const profileFactor = activeStructure.quarterlyProfileMultiplier(i, tenorQuarters);
      const effectiveAnnualPct = annualRatePct * scenarioMultiplier * profileFactor;
      const quarterGrossRate = effectiveAnnualPct / 100 / 4;
      const grossYield = currentCapital * quarterGrossRate;

      const feeAndWaqfRatio =
        (activeStructure.wakalahOrMgmtFeePct + activeStructure.waqfContributionPct) / 100 / 4;
      const feeAndWaqf = currentCapital * feeAndWaqfRatio;
      const yieldAfterFee = Math.max(0, grossYield - feeAndWaqf);

      const zakat = deductZakat ? yieldAfterFee * 0.025 : 0;
      const netPayout = Math.max(0, yieldAfterFee - zakat);

      cumulativeNet += netPayout;

      const yr = Math.floor(i / 4) + 1;
      const qNum = (i % 4) + 1;

      rows.push({
        quarterLabel: `T${yr} · Q${qNum}`,
        quarterIndex: i,
        activePrincipalUsd: Math.round(currentCapital),
        grossYieldUsd: Math.round(grossYield),
        feeAndWaqfUsd: Math.round(feeAndWaqf),
        zakatUsd: Math.round(zakat),
        netInvestorPayoutUsd: Math.round(netPayout),
        quarterlyRatePct: Number(((netPayout / Math.max(1, currentCapital)) * 100).toFixed(2)),
        cumulativeNetYieldUsd: Math.round(cumulativeNet),
      });

      if (autoCompound) {
        currentCapital += netPayout;
      }
    }

    return rows;
  }, [
    principalUsd,
    annualRatePct,
    tenorQuarters,
    scenarioMultiplier,
    activeStructure,
    deductZakat,
    autoCompound,
  ]);

  const totalNetYieldUsd = schedule[schedule.length - 1]?.cumulativeNetYieldUsd || 0;
  const avgQuarterlyPayoutUsd = Math.round(totalNetYieldUsd / Math.max(1, tenorQuarters));
  const totalRoiPct = (totalNetYieldUsd / Math.max(1, principalUsd)) * 100;
  const effectiveAnnualizedPct = (totalRoiPct / (tenorQuarters / 4)).toFixed(2);
  const maturityTotalUsd = principalUsd + totalNetYieldUsd;
  const totalZakatDisbursedUsd = schedule.reduce((acc, r) => acc + r.zakatUsd, 0);
  const maxBarYield = Math.max(1, ...schedule.map((r) => r.netInvestorPayoutUsd));

  // Cross-structure quick benchmark for comparison strip
  const structureComparison = useMemo(() => {
    return SUKUK_STRUCTURES.map((meta) => {
      const rateNetAnnual = Math.max(
        0,
        meta.defaultAnnualRatePct * scenarioMultiplier -
          meta.wakalahOrMgmtFeePct -
          meta.waqfContributionPct
      );
      const afterZakatAnnual = rateNetAnnual * (deductZakat ? 0.975 : 1);
      const qPayout = (principalUsd * (afterZakatAnnual / 100)) / 4;
      const totalProjected = qPayout * tenorQuarters;
      return {
        key: meta.key,
        name: meta.name,
        netAnnualPct: afterZakatAnnual.toFixed(2),
        avgQuarterUsd: Math.round(qPayout),
        totalYieldUsd: Math.round(totalProjected),
      };
    });
  }, [principalUsd, tenorQuarters, scenarioMultiplier, deductZakat]);

  const activeHoverRow =
    hoveredQuarter !== null ? schedule[hoveredQuarter] : schedule[schedule.length - 1];

  return (
    <section
      aria-label="Sukuk Yield Simulator"
      className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 sm:p-7 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-950/80 border border-emerald-700/50 flex items-center justify-center text-emerald-400 shrink-0">
            <Landmark className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-emerald-400">
              <span>Simulasi Imbal Hasil Sukuk Kuartalan</span>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <span className="text-teal-300">{activeStructure.aaoifiRef}</span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-white mt-0.5">
              Simulator Yield Sukuk Interaktif Lintas Struktur Obligasi Syariah
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Proyeksikan distribusi imbal hasil tiap kuartal (Q1–Q{tenorQuarters}) di berbagai struktur sukuk beraset riil tanpa riba.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowFiqhDetail(!showFiqhDetail)}
          className="px-3 py-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-emerald-400 rounded-xl text-xs font-medium flex items-center gap-1.5 transition self-start sm:self-auto whitespace-nowrap shrink-0"
        >
          <Info className="w-3.5 h-3.5" />
          <span>{showFiqhDetail ? 'Tutup Catatan Struktur' : 'Detail Aset & Akad Sukuk'}</span>
        </button>
      </div>

      {showFiqhDetail && (
        <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-xs space-y-2 text-slate-300">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-white">
              {activeStructure.name} ({activeStructure.arabicSub})
            </span>
            <span className="text-emerald-400 font-medium">{activeStructure.riskProfile}</span>
          </div>
          <p className="leading-relaxed text-slate-300">{activeStructure.description}</p>
          <div className="pt-1 text-[11px] text-slate-400 flex flex-wrap items-center gap-3">
            <span>
              <strong className="text-slate-200">Underlying Asset:</strong> {activeStructure.underlyingAsset}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              <strong className="text-slate-200">Biaya Pengelolaan/Wakalah:</strong> {activeStructure.wakalahOrMgmtFeePct}% p.a.
            </span>
            {activeStructure.waqfContributionPct > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-teal-300 font-medium">
                  Alokasi Wakaf Produktif: {activeStructure.waqfContributionPct}% p.a.
                </span>
              </>
            )}
          </div>
        </div>
      )}

      {/* 5 Islamic Bond Structure Selector Cards */}
      <div className="space-y-2">
        <span className="text-xs font-semibold text-slate-300 block">
          1. Pilih Struktur Obligasi Syariah (Sukuk):
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-xs">
          {SUKUK_STRUCTURES.map((meta) => {
            const isSelected = meta.key === selectedKey;
            return (
              <button
                key={meta.key}
                type="button"
                onClick={() => handleSelectStructure(meta)}
                className={`text-left p-3 rounded-xl border transition flex flex-col justify-between gap-1.5 ${
                  isSelected
                    ? 'bg-emerald-950/70 border-emerald-500 text-white shadow'
                    : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
                }`}
              >
                <div>
                  <div className="font-bold text-xs truncate">{meta.name}</div>
                  <div className="text-[11px] text-slate-400 truncate">{meta.arabicSub}</div>
                </div>
                <div className="flex items-center justify-between pt-1.5 border-t border-slate-800/80 font-mono tabular-nums text-[11px]">
                  <span className="text-slate-400">Indikatif</span>
                  <span className={isSelected ? 'text-emerald-400 font-bold' : 'text-teal-400 font-semibold'}>
                    {meta.defaultAnnualRatePct}% p.a.
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split: Left Parameter Controls / Right Quarterly Visualization & KPIs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Controls (4 Cols) */}
        <div className="lg:col-span-4 space-y-4 p-4 bg-slate-950/80 border border-slate-800 rounded-xl text-xs">
          {/* Principal Input */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="sukuk-principal-range" className="text-slate-300 font-medium">
                Nominal Penempatan Sukuk
              </label>
              <strong className="font-mono tabular-nums text-emerald-400 text-sm">
                ${principalUsd.toLocaleString()}
              </strong>
            </div>
            <input
              id="sukuk-principal-range"
              type="range"
              min={10000}
              max={1000000}
              step={10000}
              value={principalUsd}
              onChange={(e) => setPrincipalUsd(Number(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
            <div className="grid grid-cols-4 gap-1.5">
              {[25000, 100000, 250000, 500000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setPrincipalUsd(preset)}
                  className={`py-1 rounded-lg border font-mono tabular-nums text-[11px] transition ${
                    principalUsd === preset
                      ? 'bg-emerald-600 border-emerald-500 text-white font-semibold'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  ${preset >= 1000 ? `${preset / 1000}K` : preset}
                </button>
              ))}
            </div>
          </div>

          {/* Indicative Annual Profit / Rental Rate */}
          <div className="space-y-1.5 pt-2 border-t border-slate-800">
            <div className="flex items-center justify-between">
              <label htmlFor="sukuk-rate-range" className="text-slate-300 font-medium">
                Tingkat Imbal Hasil Tahunan ({activeStructure.name})
              </label>
              <strong className="font-mono tabular-nums text-teal-400 text-sm">
                {annualRatePct.toFixed(1)}%
              </strong>
            </div>
            <input
              id="sukuk-rate-range"
              type="range"
              min={activeStructure.minRatePct}
              max={activeStructure.maxRatePct}
              step={0.2}
              value={annualRatePct}
              onChange={(e) => setAnnualRatePct(Number(e.target.value))}
              className="w-full accent-teal-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono tabular-nums">
              <span>{activeStructure.minRatePct}%</span>
              <span>Default {activeStructure.defaultAnnualRatePct}%</span>
              <span>{activeStructure.maxRatePct}%</span>
            </div>
          </div>

          {/* Maturity Tenor in Quarters */}
          <div className="space-y-1.5 pt-2 border-t border-slate-800">
            <label className="text-slate-300 font-medium block">
              Tenor Jatuh Tempo (Pembagian Kuartalan)
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { q: 4, label: '4Q · 1Y' },
                { q: 8, label: '8Q · 2Y' },
                { q: 12, label: '12Q · 3Y' },
                { q: 20, label: '20Q · 5Y' },
              ].map((opt) => (
                <button
                  key={opt.q}
                  type="button"
                  onClick={() => setTenorQuarters(opt.q)}
                  className={`py-1.5 rounded-lg border font-mono tabular-nums text-[11px] font-medium transition whitespace-nowrap ${
                    tenorQuarters === opt.q
                      ? 'bg-emerald-600 border-emerald-500 text-white font-bold'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Market Scenario Segmented Control */}
          <div className="space-y-1.5 pt-2 border-t border-slate-800">
            <label className="text-slate-300 font-medium block">Skenario Kinerja Aset Riil</label>
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-900 rounded-lg border border-slate-800">
              {[
                { id: 'defensive', label: 'Konservatif' },
                { id: 'base', label: 'Moderat' },
                { id: 'expansion', label: 'Ekspansi' },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setMarketScenario(s.id as any)}
                  className={`py-1.5 px-2 rounded-md text-[11px] font-medium transition whitespace-nowrap ${
                    marketScenario === s.id
                      ? 'bg-emerald-600 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Compounding & Zakat Toggles */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span className="text-slate-300">Reinvestasi Kuartalan (Compounding)</span>
              <input
                type="checkbox"
                checked={autoCompound}
                onChange={(e) => setAutoCompound(e.target.checked)}
                className="w-4 h-4 accent-emerald-500 rounded"
              />
            </label>
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span className="text-slate-300">Potong Zakat Maal 2.5% per Kuartal</span>
              <input
                type="checkbox"
                checked={deductZakat}
                onChange={(e) => setDeductZakat(e.target.checked)}
                className="w-4 h-4 accent-emerald-500 rounded"
              />
            </label>
          </div>
        </div>

        {/* Right Projections, Quarterly Bar Chart & Table (8 Cols) */}
        <div className="lg:col-span-8 space-y-5">
          {/* 4 Headline KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3.5 bg-slate-950 border border-emerald-700/50 rounded-xl">
              <span className="text-[11px] text-slate-400 block">Rata-rata Yield / Kuartal</span>
              <div className="text-lg sm:text-xl font-extrabold text-emerald-400 font-mono tabular-nums mt-1">
                +${avgQuarterlyPayoutUsd.toLocaleString()}
              </div>
              <span className="text-[10px] text-slate-400 font-mono tabular-nums">
                {activeStructure.name}
              </span>
            </div>

            <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl">
              <span className="text-[11px] text-slate-400 block">
                Total Yield ({tenorQuarters} Kuartal)
              </span>
              <div className="text-lg sm:text-xl font-extrabold text-white font-mono tabular-nums mt-1">
                +${totalNetYieldUsd.toLocaleString()}
              </div>
              <span className="text-[10px] text-emerald-400 font-mono tabular-nums">
                +{totalRoiPct.toFixed(1)}% Total ROI
              </span>
            </div>

            <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl">
              <span className="text-[11px] text-slate-400 block">Yield Efektif Tahunan</span>
              <div className="text-lg sm:text-xl font-extrabold text-teal-400 font-mono tabular-nums mt-1">
                {effectiveAnnualizedPct}%
              </div>
              <span className="text-[10px] text-slate-400">
                {autoCompound ? 'Dengan Compounding' : 'Payout Tunai Kuartalan'}
              </span>
            </div>

            <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl">
              <span className="text-[11px] text-slate-400 block">Nilai Jatuh Tempo</span>
              <div className="text-lg sm:text-xl font-extrabold text-amber-400 font-mono tabular-nums mt-1">
                ${maturityTotalUsd.toLocaleString()}
              </div>
              <span className="text-[10px] text-slate-400 font-mono tabular-nums">
                Zakat Disucikan: ${totalZakatDisbursedUsd.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Interactive Quarterly Yield Bar Chart */}
          <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 font-bold text-white">
                <BarChart3 className="w-4 h-4 text-emerald-400" />
                <span>Grafik Proyeksi Payout Bersih per Kuartal</span>
              </div>
              {activeHoverRow && (
                <div className="text-[11px] text-slate-300 font-mono tabular-nums">
                  <span className="text-emerald-400 font-bold">{activeHoverRow.quarterLabel}</span>
                  <span className="mx-1.5 text-slate-600">·</span>
                  <span>Payout: +${activeHoverRow.netInvestorPayoutUsd.toLocaleString()}</span>
                  <span className="mx-1.5 text-slate-600">·</span>
                  <span>Akumulasi: ${activeHoverRow.cumulativeNetYieldUsd.toLocaleString()}</span>
                </div>
              )}
            </div>

            <div className="h-40 flex items-end gap-1.5 pt-4 pb-1 px-1 overflow-x-auto">
              {schedule.map((row) => {
                const heightPct = Math.max(12, Math.round((row.netInvestorPayoutUsd / maxBarYield) * 100));
                const isActive = hoveredQuarter === row.quarterIndex;
                return (
                  <button
                    key={row.quarterLabel}
                    type="button"
                    onMouseEnter={() => setHoveredQuarter(row.quarterIndex)}
                    onFocus={() => setHoveredQuarter(row.quarterIndex)}
                    onClick={() => setHoveredQuarter(row.quarterIndex)}
                    className="flex-1 min-w-[26px] h-full flex flex-col items-center justify-end gap-1 group focus:outline-none"
                    aria-label={`${row.quarterLabel}: $${row.netInvestorPayoutUsd.toLocaleString()}`}
                  >
                    <span className="text-[9px] font-mono tabular-nums text-slate-400 opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition">
                      ${(row.netInvestorPayoutUsd / 1000).toFixed(1)}K
                    </span>
                    <div
                      className={`w-full rounded-t-md transition-all duration-200 ${
                        isActive
                          ? 'bg-emerald-400'
                          : 'bg-gradient-to-t from-emerald-700 to-teal-400 group-hover:from-emerald-500 group-hover:to-emerald-300'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                    <span className="text-[9px] font-mono tabular-nums text-slate-500 whitespace-nowrap">
                      Q{row.quarterIndex + 1}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quarterly Schedule Ledger Table */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-white flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-teal-400" />
                <span>Jadwal Distribusi Kuartalan ({activeStructure.name})</span>
              </span>
              <span className="text-[11px] text-slate-400 font-mono tabular-nums">
                {tenorQuarters} Kuartal
              </span>
            </div>

            <div className="overflow-x-auto max-h-64 overflow-y-auto">
              <table className="w-full text-left border-collapse text-[11px]">
                <thead className="sticky top-0 bg-slate-950 border-b border-slate-800 text-slate-400">
                  <tr>
                    <th className="py-2 pr-3 font-semibold">Kuartal</th>
                    <th className="py-2 px-2 font-semibold text-right">Pokok Aktif</th>
                    <th className="py-2 px-2 font-semibold text-right">Gross Yield</th>
                    <th className="py-2 px-2 font-semibold text-right">Fee &amp; Zakat</th>
                    <th className="py-2 px-2 font-semibold text-right">Net Payout</th>
                    <th className="py-2 pl-2 font-semibold text-right">Akumulasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900 font-mono tabular-nums">
                  {schedule.map((row) => (
                    <tr
                      key={row.quarterLabel}
                      className={`hover:bg-slate-900/70 transition ${
                        hoveredQuarter === row.quarterIndex ? 'bg-emerald-950/30' : ''
                      }`}
                    >
                      <td className="py-2 pr-3 font-sans font-semibold text-white whitespace-nowrap">
                        {row.quarterLabel}
                      </td>
                      <td className="py-2 px-2 text-right text-slate-300">
                        ${row.activePrincipalUsd.toLocaleString()}
                      </td>
                      <td className="py-2 px-2 text-right text-slate-200">
                        +${row.grossYieldUsd.toLocaleString()}
                      </td>
                      <td className="py-2 px-2 text-right text-amber-300">
                        -${(row.feeAndWaqfUsd + row.zakatUsd).toLocaleString()}
                      </td>
                      <td className="py-2 px-2 text-right text-emerald-400 font-bold">
                        +${row.netInvestorPayoutUsd.toLocaleString()} ({row.quarterlyRatePct}%)
                      </td>
                      <td className="py-2 pl-2 text-right text-teal-300 font-semibold">
                        ${row.cumulativeNetYieldUsd.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Cross-Structure Comparison Strip */}
          <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-emerald-400" />
                <span>Perbandingan Cepat 5 Struktur Sukuk (Modal ${principalUsd.toLocaleString()} · {tenorQuarters}Q)</span>
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[11px]">
              {structureComparison.map((c) => {
                const isCurrent = c.key === selectedKey;
                return (
                  <button
                    key={c.key}
                    type="button"
                    onClick={() => {
                      const found = SUKUK_STRUCTURES.find((s) => s.key === c.key);
                      if (found) handleSelectStructure(found);
                    }}
                    className={`text-left p-2.5 rounded-lg border transition ${
                      isCurrent
                        ? 'bg-emerald-950/60 border-emerald-500/70 text-white'
                        : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="font-semibold truncate">{c.name.replace('Sukuk ', '')}</div>
                    <div className="font-mono tabular-nums text-emerald-400 font-bold mt-1">
                      +${c.avgQuarterUsd.toLocaleString()}/Q
                    </div>
                    <div className="font-mono tabular-nums text-[10px] text-slate-400">
                      Net {c.netAnnualPct}% p.a.
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Bebas bunga tetap ribawi · Pengembalian hasil berbasis kinerja aset riil</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {onNavigateToTab && (
                <button
                  type="button"
                  onClick={() => onNavigateToTab('pitch-deck-ai')}
                  className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition whitespace-nowrap"
                >
                  <span>Integrasikan ke Pitch Deck</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
              {onOpenPaymentModal && (
                <button
                  type="button"
                  onClick={onOpenPaymentModal}
                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl text-xs font-bold flex items-center gap-1.5 transition whitespace-nowrap"
                >
                  <Coins className="w-4 h-4" />
                  <span>Simulasikan Penempatan Sukuk</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
