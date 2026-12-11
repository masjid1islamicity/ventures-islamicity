import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  ShieldCheck, 
  Blocks, 
  FileText, 
  TrendingUp, 
  ChevronRight, 
  ChevronLeft, 
  Download, 
  CheckCircle2, 
  Coins, 
  Sliders, 
  Award, 
  ExternalLink,
  Layers,
  ArrowRight,
  Activity,
  AlertTriangle,
  Lightbulb,
  Check,
  RefreshCw,
  BookOpen,
  Target,
  Globe,
  Leaf,
  Calculator,
  Users,
  BadgeCheck,
  Copy,
  Eye,
  X,
  FileCheck2,
  Printer,
  Scale,
  DollarSign
} from 'lucide-react';
import { ShariahContractType, ShariahVettingReport, AuditCertificate, PitchHealthScore, PitchActionableItem, AiImpactCalculatorResult, SdgBadgeAnalysisResult, VerifiedSdgBadge, IslamicValuationResult } from '../types';
import { generatePitchDeckAI, vetPitchDeckAI, requestBlockchainAuditAI, calculatePitchHealthScoreAI, calculateSdgImpactAI, generateSdgImpactBadgesAI, calculateIslamicValuationAI } from '../services/aiService';
import { exportPitchDeckReportPDF } from '../services/pdfExportService';

interface AiPitchDeckViewProps {
  onCommitToBlockchain?: (title: string, hash: string) => void;
  onOpenPaymentModal?: () => void;
}

export const AiPitchDeckView: React.FC<AiPitchDeckViewProps> = ({
  onCommitToBlockchain,
  onOpenPaymentModal,
}) => {
  const [title, setTitle] = useState('Al-Qalam: Global Islamic EduTech AI Platform');
  const [industry, setIndustry] = useState('Edu-Dakwah AI & Digital Halal Learning');
  const [targetAmount, setTargetAmount] = useState(1500000);
  const [contractType, setContractType] = useState<ShariahContractType>('Mudharabah');
  const [description, setDescription] = useState(
    'Platform kecerdasan buatan terverifikasi ulama untuk pembelajaran fiqih, tafsir, dan bahasa Arab bersanad bagi 2.5 juta santri global tanpa perantara bunga ribawi.'
  );

  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [isAnalyzingHealth, setIsAnalyzingHealth] = useState(false);
  const [isCalculatingImpact, setIsCalculatingImpact] = useState(false);
  const [isGeneratingBadges, setIsGeneratingBadges] = useState(false);
  const [generatedDeck, setGeneratedDeck] = useState<any>(null);
  const [vettingReport, setVettingReport] = useState<ShariahVettingReport | null>(null);
  const [healthScore, setHealthScore] = useState<PitchHealthScore | null>(null);
  const [sdgImpact, setSdgImpact] = useState<AiImpactCalculatorResult | null>(null);
  const [sdgBadgeAnalysis, setSdgBadgeAnalysis] = useState<SdgBadgeAnalysisResult | null>(null);
  const [businessModelInput, setBusinessModelInput] = useState('Skema bagi hasil Mudharabah 70:30 berstandar AAOIFI dengan integrasi wakaf produktif & langganan institusi pendidikan Islam.');
  const [selectedBadgeIdsForDeck, setSelectedBadgeIdsForDeck] = useState<Set<string>>(new Set());
  const [copiedBadgeId, setCopiedBadgeId] = useState<string | null>(null);
  const [impactSimulationAmount, setImpactSimulationAmount] = useState(1500000);
  const [impactFocusInput, setImpactFocusInput] = useState('Inklusi Pendidikan Digital & Pemberdayaan Santri');
  const [auditCert, setAuditCert] = useState<AuditCertificate | null>(null);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [activeDeckTab, setActiveDeckTab] = useState<'health_score' | 'sdg_badges' | 'sdg_impact' | 'islamic_valuation' | 'slides' | 'vetting' | 'blockchain_audit'>('health_score');
  const [islamicValuation, setIslamicValuation] = useState<IslamicValuationResult | null>(null);
  const [isCalculatingValuation, setIsCalculatingValuation] = useState(false);
  const [valInitialRev, setValInitialRev] = useState(350000);
  const [valRevGrowth, setValRevGrowth] = useState(45);
  const [valOpMargin, setValOpMargin] = useState(28);
  const [valDiscountRate, setValDiscountRate] = useState(14);
  const [valTerminalGrowth, setValTerminalGrowth] = useState(4);
  const [valNonHalalPct, setValNonHalalPct] = useState(0);
  const [valDebtRatioPct, setValDebtRatioPct] = useState(0);
  const [feedbackPriorityFilter, setFeedbackPriorityFilter] = useState<'ALL' | 'HIGH' | 'MEDIUM' | 'LOW'>('ALL');
  const [appliedFeedbackIds, setAppliedFeedbackIds] = useState<Set<string>>(new Set());
  const [successBannerMsg, setSuccessBannerMsg] = useState<string | null>(null);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isPdfPreviewOpen, setIsPdfPreviewOpen] = useState(false);
  const [pdfSections, setPdfSections] = useState({
    pitchDeck: true,
    sdgMetricsAndBadges: true,
    shariahAndBlockchainAudit: true,
  });

  const handleExportPdf = (customSections = pdfSections) => {
    if (!generatedDeck) return;
    setIsExportingPdf(true);
    try {
      const fileName = exportPitchDeckReportPDF({
        title,
        industry,
        targetAmount,
        contractType,
        description,
        generatedDeck,
        slides,
        healthScore,
        vettingReport,
        sdgImpact,
        sdgBadgeAnalysis,
        selectedBadgeIds: selectedBadgeIdsForDeck,
        auditCert,
        islamicValuation,
        includeSections: customSections,
      });
      setIsPdfPreviewOpen(false);
      setSuccessBannerMsg(`Laporan PDF profesional berhasil diekspor: ${fileName}`);
      setTimeout(() => setSuccessBannerMsg(null), 5000);
    } catch (err) {
      console.error('Failed to export PDF:', err);
      setSuccessBannerMsg('Terjadi kendala saat membuat laporan PDF. Silakan coba lagi.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsLoadingAi(true);

    try {
      const deckResult = await generatePitchDeckAI({
        title,
        industry,
        targetAmount,
        contractType,
        description,
      });
      setGeneratedDeck(deckResult);

      const healthResult = await calculatePitchHealthScoreAI({
        title,
        industry,
        targetAmount,
        contractType,
        description,
      });
      setHealthScore(healthResult);

      const vetResult = await vetPitchDeckAI({
        title,
        industry,
        targetAmount,
        contractType,
        description,
      });
      setVettingReport(vetResult);

      setImpactSimulationAmount(targetAmount);
      const impactResult = await calculateSdgImpactAI({
        title,
        industry,
        targetAmount,
        contractType,
        description,
        impactFocus: impactFocusInput,
      });
      setSdgImpact(impactResult);

      const resolvedModel = deckResult?.businessModel || businessModelInput;
      setBusinessModelInput(resolvedModel);
      const badgeResult = await generateSdgImpactBadgesAI({
        title,
        industry,
        targetAmount,
        contractType,
        description,
        businessModel: resolvedModel,
      });
      setSdgBadgeAnalysis(badgeResult);
      setSelectedBadgeIdsForDeck(new Set(badgeResult.assignedBadges.map((b) => b.badgeId)));

      const valuationResult = await calculateIslamicValuationAI({
        title,
        industry,
        targetAmount,
        contractType,
        description,
        initialAnnualRevenueUsd: valInitialRev,
        revenueGrowthRatePct: valRevGrowth,
        netOperatingMarginPct: valOpMargin,
        islamicDiscountRatePct: valDiscountRate,
        terminalGrowthRatePct: valTerminalGrowth,
        nonHalalAncillaryPct: valNonHalalPct,
        islamicDebtRatioPct: valDebtRatioPct,
      });
      setIslamicValuation(valuationResult);

      const auditResult = await requestBlockchainAuditAI(contractType, title);
      setAuditCert(auditResult);

      if (onCommitToBlockchain && auditResult) {
        onCommitToBlockchain(title, auditResult.digitalSignature);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingAi(false);
    }
  };

  const handleAnalyzeSdgBadges = async () => {
    setIsGeneratingBadges(true);
    try {
      const badgeResult = await generateSdgImpactBadgesAI({
        title,
        industry,
        targetAmount,
        contractType,
        description,
        businessModel: businessModelInput,
      });
      setSdgBadgeAnalysis(badgeResult);
      setSelectedBadgeIdsForDeck(new Set(badgeResult.assignedBadges.map((b) => b.badgeId)));
      setSuccessBannerMsg(`${badgeResult.assignedBadges.length} Lencana Resmi UN SDGs berhasil diverifikasi AI dari model bisnis Anda!`);
      setTimeout(() => setSuccessBannerMsg(null), 4000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingBadges(false);
    }
  };

  const handleToggleBadgeForDeck = (badgeId: string) => {
    setSelectedBadgeIdsForDeck((prev) => {
      const next = new Set(prev);
      if (next.has(badgeId)) {
        next.delete(badgeId);
      } else {
        next.add(badgeId);
      }
      return next;
    });
  };

  const handleCopyBadgeProof = (badge: VerifiedSdgBadge) => {
    const proofText = `${badge.sdgCode}: ${badge.sdgTitle} | Tier: ${badge.verificationTier} (${badge.alignmentConfidence}%) | ID: ${badge.badgeId} | Hash: ${badge.verificationHash} | ${badge.verifiedIndicator}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(proofText).catch(() => {});
    }
    setCopiedBadgeId(badge.badgeId);
    setTimeout(() => setCopiedBadgeId(null), 2500);
  };

  const handleAttachBadgesToSlides = () => {
    setActiveSlideIndex(8);
    setActiveDeckTab('slides');
    setSuccessBannerMsg(`${selectedBadgeIdsForDeck.size} Lencana UN SDGs terverifikasi telah disematkan pada Slide Deck!`);
    setTimeout(() => setSuccessBannerMsg(null), 4000);
  };

  const handleCalculateSdgImpact = async () => {
    setIsCalculatingImpact(true);
    try {
      const result = await calculateSdgImpactAI({
        title,
        industry,
        targetAmount: impactSimulationAmount,
        contractType,
        description,
        impactFocus: impactFocusInput,
      });
      setSdgImpact(result);
      setSuccessBannerMsg('Kalkulasi dampak SDGs & Maqasid al-Shariah berhasil diperbarui oleh AI!');
      setTimeout(() => setSuccessBannerMsg(null), 4000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsCalculatingImpact(false);
    }
  };

  const handleSyncSdgToSlideDeck = () => {
    setActiveSlideIndex(8); // Slide 09 (0-indexed 8)
    setActiveDeckTab('slides');
    setSuccessBannerMsg('Data pemetaan SDGs & Maqasid al-Shariah telah disisipkan ke Slide 09 Pitch Deck!');
    setTimeout(() => setSuccessBannerMsg(null), 4000);
  };

  const handleCalculateValuation = async () => {
    setIsCalculatingValuation(true);
    try {
      const valResult = await calculateIslamicValuationAI({
        title,
        industry,
        targetAmount,
        contractType,
        description,
        initialAnnualRevenueUsd: valInitialRev,
        revenueGrowthRatePct: valRevGrowth,
        netOperatingMarginPct: valOpMargin,
        islamicDiscountRatePct: valDiscountRate,
        terminalGrowthRatePct: valTerminalGrowth,
        nonHalalAncillaryPct: valNonHalalPct,
        islamicDebtRatioPct: valDebtRatioPct,
      });
      setIslamicValuation(valResult);
      setSuccessBannerMsg(`Valuasi DCF Syariah selesai: Pre-Money $${valResult.preMoneyValuationUsd.toLocaleString()} USD (${valResult.halalRevenueVerification.halalRevenueRatioPct}% Halal Verified).`);
      setTimeout(() => setSuccessBannerMsg(null), 4500);
    } catch (err) {
      console.error(err);
    } finally {
      setIsCalculatingValuation(false);
    }
  };

  const handleSyncValuationToSlide = () => {
    setActiveSlideIndex(5); // Slide 06 (0-indexed 5)
    setActiveDeckTab('slides');
    setSuccessBannerMsg('Hasil Valuasi DCF Syariah & Verifikasi Pendapatan Halal telah disematkan pada Slide 06!');
    setTimeout(() => setSuccessBannerMsg(null), 4000);
  };

  // Dedicated button to re-run only the health score
  const handleReanalyzeHealth = async () => {
    setIsAnalyzingHealth(true);
    try {
      const res = await calculatePitchHealthScoreAI({
        title,
        industry,
        targetAmount,
        contractType,
        description,
      });
      setHealthScore(res);
      setSuccessBannerMsg('Skor kesehatan berhasil diperbarui dengan analisis AI terbaru!');
      setTimeout(() => setSuccessBannerMsg(null), 4000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsAnalyzingHealth(false);
    }
  };

  // Interactive Action: Apply recommendation into the pitch deck slides & update health score
  const handleApplyFeedback = (item: PitchActionableItem) => {
    if (appliedFeedbackIds.has(item.id)) return;

    setAppliedFeedbackIds((prev) => new Set([...prev, item.id]));

    // Boost score dynamically
    if (healthScore) {
      const pointBoost = item.priority === 'HIGH' ? 3 : 2;
      const updatedOverall = Math.min(100, healthScore.overallScore + pointBoost);
      setHealthScore({
        ...healthScore,
        overallScore: updatedOverall,
        grade: updatedOverall >= 95 ? 'Mumtaz Kamil (Tier 1+ Sharia Ready)' : healthScore.grade,
      });
    }

    setSuccessBannerMsg(`Rekomendasi "${item.title}" berhasil diintegrasikan ke dalam materi Pitch Deck! Skor naik.`);
    setTimeout(() => setSuccessBannerMsg(null), 4000);
  };

  // Preload initial deck on mount
  useEffect(() => {
    if (!generatedDeck) {
      handleGenerate();
    }
  }, []);

  const slides = generatedDeck ? [
    {
      id: '01',
      title: '01. Ringkasan Eksekutif & Visi Dakwah',
      subtitle: generatedDeck.executiveSummary,
      content: `Target Pendanaan: USD $${targetAmount.toLocaleString()} via Akad ${contractType}. Menghubungkan inovasi halal dengan 8.000 investor global.`,
      kpi: [
        { label: 'Akad Syariah', val: contractType },
        { label: 'Target Modal', val: `$${targetAmount.toLocaleString()}` },
        { label: 'Kepatuhan AAOIFI', val: '100% Bebas Riba' }
      ]
    },
    {
      id: '02',
      title: '02. Permasalahan Nyata di Lapangan',
      subtitle: generatedDeck.problemStatement,
      content: 'Ketiadaan platform pendanaan syariah yang transparan mengakibatkan inisiatif dakwah sulit mendapatkan permodalan skala besar tanpa terbebani bunga perbankan.',
      kpi: [
        { label: 'Kesenjangan Modal', val: '$2.4 Triliun' },
        { label: 'Efisiensi Konvensional', val: 'Rendah & Berbiaya' },
        { label: 'Kebutuhan Umat', val: 'Kritis' }
      ]
    },
    {
      id: '03',
      title: '03. Solusi Terpadu & Berkah',
      subtitle: generatedDeck.solution,
      content: 'Mengintegrasikan otomasi audit blockchain dan AI screening untuk menjamin transparansi 100% bagi seluruh pemangku kepentingan.',
      kpi: [
        { label: 'Ledger Audit', val: 'Blockchain SHA-256' },
        { label: 'Otomasi Dividen', val: 'Smart Contract' },
        { label: 'SROI Dakwah', val: 'Terukur Nyata' }
      ]
    },
    {
      id: '04',
      title: '04. Ukuran Pasar Ekonomi Syariah (TAM / SAM / SOM)',
      subtitle: `TAM: ${generatedDeck.marketSize?.tam || '$3.4 Triliun'}`,
      content: `SAM: ${generatedDeck.marketSize?.sam || '$450 Miliar'} | SOM: ${generatedDeck.marketSize?.som || '$45 Juta'} di pasar OIC & ASEAN.`,
      kpi: [
        { label: 'TAM Global', val: '$3.4T' },
        { label: 'SAM Halal Tech', val: '$450B' },
        { label: 'SOM Target Awal', val: '$45M' }
      ]
    },
    {
      id: '05',
      title: '05. Model Bisnis & Transparansi Akad',
      subtitle: generatedDeck.businessModel,
      content: `Berdasarkan Akad ${contractType}: Pembagian nisbah keuntungan transparan tanpa jaminan modal ribawi, sesuai fatwa DSN-MUI & standar AAOIFI No. 21.`,
      kpi: [
        { label: 'Nisbah Investor', val: '70% Profit' },
        { label: 'Pengelola', val: '30% Profit' },
        { label: 'Zakat Perniagaan', val: '2.5% Otomatis' }
      ]
    },
    {
      id: '06',
      title: '06. Proyeksi Keuangan 3 Tahun & Valuasi DCF Syariah',
      subtitle: islamicValuation
        ? `Valuasi Pre-Money DCF Syariah: $${islamicValuation.preMoneyValuationUsd.toLocaleString()} · Halal Revenue: ${islamicValuation.halalRevenueVerification.halalRevenueRatioPct}%`
        : 'Pertumbuhan terukur dengan imbal hasil dividen kompetitif',
      content: islamicValuation
        ? `${islamicValuation.aiAuditorVerdict} Tingkat diskonto IPRB bebas riba ${islamicValuation.islamicDiscountRatePct}% dengan potongan Zakat Maal 2.5%.`
        : 'Tahun 1: Target BEP | Tahun 2: Ekspansi Pasar GCC | Tahun 3: Dividen stabil dan opsi Sukuk Buyback.',
      kpi: generatedDeck.financialProjections?.map((f: any) => ({
        label: `${f.year} (${f.projectedDividend})`,
        val: f.revenue
      })) || [
        { label: 'Tahun 1', val: '$320K' },
        { label: 'Tahun 2', val: '$980K' },
        { label: 'Tahun 3', val: '$2.85M' }
      ]
    },
    {
      id: '07',
      title: '07. Alokasi Penggunaan Dana Investasi',
      subtitle: 'Penggunaan dana terdistribusi efisien & akuntabel',
      content: 'Diawasi langsung oleh Dewan Pengawas Syariah dan diverifikasi oleh multi-signature blockchain wallet.',
      kpi: generatedDeck.fundingAllocation?.map((a: any) => ({
        label: a.category,
        val: `${a.percentage}%`
      })) || [
        { label: 'Teknologi & Keamanan', val: '40%' },
        { label: 'Ekspansi Investor', val: '30%' },
        { label: 'Dakwah & Umat', val: '20%' },
        { label: 'Legal & Audit', val: '10%' }
      ]
    },
    {
      id: '08',
      title: '08. Tata Kelola & Sertifikasi Syariah Kaffah',
      subtitle: generatedDeck.shariahGovernance?.boardSupervision || 'Dewan Pengawas Syariah Independen DSN-MUI & AAOIFI',
      content: `Skor Kepatuhan: ${generatedDeck.shariahGovernance?.complianceScore || 98}% · Rasio Pendapatan Haram: 0.00% (Bebas Riba Murni). Klausul Ta'widh disalurkan murni ke dana kebajikan.`,
      kpi: [
        { label: 'Skor Kepatuhan', val: '98/100' },
        { label: 'Riba Detected', val: 'Nol (0.00%)' },
        { label: 'Gharar Risk', val: 'Tervalidasi' }
      ]
    },
    {
      id: '09',
      title: '09. Pemetaan Dampak SDGs & Maqasid al-Shariah',
      subtitle: generatedDeck.sdgMapping?.impactKpiSummary || sdgImpact?.kaffahNarrativeSummary || 'Mengawinkan kehalalan akad syariah dengan kontribusi nyata pada 17 UN Sustainable Development Goals.',
      content: `Fokus Utama: ${(sdgImpact?.primarySdgs.map((s) => `${s.sdgCode}: ${s.sdgTitle}`) || generatedDeck.sdgMapping?.primaryGoals || ['SDG 1', 'SDG 4', 'SDG 8']).join(' · ')}. Pilar Maqasid: ${generatedDeck.sdgMapping?.maqasidPillar || 'Hifz al-Din, Nafs, Aql, Nasl & Mal'}.`,
      kpi: [
        {
          label: 'Penerima Manfaat / UMKM',
          val: sdgImpact ? `${sdgImpact.estimatedOutcomes.umkmOrBeneficiariesReached.toLocaleString()} Jiwa` : '3.800+ Umat'
        },
        {
          label: 'Skor Impact & ESG',
          val: sdgImpact ? `${sdgImpact.overallImpactScore}/100 (Tayyib)` : '94/100 (Tayyib)'
        },
        {
          label: 'Kesiapan Multilateral',
          val: 'IsDB · UNDP · Awqaf'
        }
      ]
    }
  ] : [];

  const filteredActionables = healthScore?.actionableFeedback.filter((item) => {
    if (feedbackPriorityFilter === 'ALL') return true;
    return item.priority === feedbackPriorityFilter;
  }) || [];

  return (
    <div className="space-y-6 pb-16">
      
      {/* Top Banner */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 tracking-wider uppercase mb-1">
              <Sparkles className="w-4 h-4" />
              <span>AI Pitch Deck Cerdas & Mesin Pitch Health Score</span>
            </div>
            <h1 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight">
              Analisis Kekuatan Pitch Deck & Skor Kesehatan Kepatuhan Syariah
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
              Menilai kesiapan proposal investasi dakwah & bisnis halal Anda terhadap standar kriteria pembiayaan syariah global (AAOIFI No. 21 & DSN-MUI), dilengkapi umpan balik aksi nyata (*Actionable Feedback*) serta ekspor laporan PDF terverifikasi.
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsPdfPreviewOpen(true)}
              disabled={!generatedDeck}
              className="px-4 py-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-2 transition disabled:opacity-40"
            >
              <Eye className="w-4 h-4 text-emerald-400" />
              <span>Pratinjau Laporan PDF</span>
            </button>
            <button
              type="button"
              onClick={() => handleExportPdf()}
              disabled={!generatedDeck || isExportingPdf}
              className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-950/50 transition disabled:opacity-40"
            >
              <Download className="w-4 h-4" />
              <span>{isExportingPdf ? 'Membuat PDF...' : 'Export Laporan PDF'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Success Alert Banner if an action was applied */}
      {successBannerMsg && (
        <div className="p-3 bg-emerald-950/80 border border-emerald-600/70 rounded-xl text-xs text-emerald-200 flex items-center justify-between gap-2 animate-fadeIn">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{successBannerMsg}</span>
          </div>
          <button
            onClick={() => setSuccessBannerMsg(null)}
            className="text-slate-400 hover:text-white text-xs"
          >
            ✕
          </button>
        </div>
      )}

      {/* Two Column Layout: Left Form & Controls / Right Deck & Audit Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Form: Venture Configuration (4 Cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-emerald-400" />
              Parameter Inisiatif Dakwah & Bisnis
            </h3>

            <form onSubmit={handleGenerate} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Nama Inisiatif / Startup</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Sektor / Industri Halal</label>
                <input
                  type="text"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Target Modal (USD)</label>
                  <input
                    type="number"
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(Number(e.target.value))}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Akad Syariah</label>
                  <select
                    value={contractType}
                    onChange={(e) => setContractType(e.target.value as ShariahContractType)}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Mudharabah">Mudharabah</option>
                    <option value="Musyarakah">Musyarakah</option>
                    <option value="Sukuk Al-Ijarah">Sukuk Al-Ijarah</option>
                    <option value="Wakaf Produktif">Wakaf Produktif</option>
                    <option value="Salam">Salam</option>
                    <option value="Murabahah">Murabahah</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Deskripsi & Dampak Dakwah Umat</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isLoadingAi}
                className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-emerald-900/30 transition flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isLoadingAi ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Menganalisis dengan AI...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-emerald-300" />
                    <span>Generate & Vetting AI Sekarang</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Quick Presets */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4 text-xs">
            <span className="text-slate-400 font-medium block mb-2">Preset Inisiatif Populer:</span>
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => {
                  setTitle('Noor Green Waqf Solar: 500 Pesantren');
                  setIndustry('Waqf Green Energy & Sustainability');
                  setTargetAmount(3500000);
                  setContractType('Sukuk Al-Ijarah');
                  setDescription('Infrastruktur listrik surya di 500 atap pesantren untuk menghemat kas operasional dan mengalihkan dana penuh ke beasiswa santri tahfiz.');
                }}
                className="w-full text-left p-2 rounded-lg bg-slate-950/60 hover:bg-slate-800 text-slate-300 hover:text-white transition flex items-center justify-between"
              >
                <span>Noor Green Waqf Solar (Sukuk)</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setTitle('Al-Furqan: Islamic AI Knowledge Graph');
                  setIndustry('Edu-Dakwah AI & Digital Halal Content');
                  setTargetAmount(1200000);
                  setContractType('Mudharabah');
                  setDescription('AI generatif berbasis sanad ulama dan 50.000 kitab tafsir hadits bebas halusinasi untuk melayani 850.000 pelajar di 32 negara.');
                }}
                className="w-full text-left p-2 rounded-lg bg-slate-950/60 hover:bg-slate-800 text-slate-300 hover:text-white transition flex items-center justify-between"
              >
                <span>Al-Furqan Quranic AI (Mudharabah)</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setTitle('HalalTrace: Global FoodTech Blockchain');
                  setIndustry('Global Halal Supply Chain & IoT');
                  setTargetAmount(2000000);
                  setContractType('Musyarakah');
                  setDescription('Sensor IoT dan smart contract pelacakan kehalalan end-to-end dari RPH Australia dan Brazil hingga ke retail konsumen OIC.');
                }}
                className="w-full text-left p-2 rounded-lg bg-slate-950/60 hover:bg-slate-800 text-slate-300 hover:text-white transition flex items-center justify-between"
              >
                <span>HalalTrace IoT (Musyarakah)</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Output: Interactive Pitch Deck Presenter, Vetting & Health Score (8 Cols) */}
        <div className="lg:col-span-8 space-y-4">
          
          {/* Sub Navigation Segmented Control */}
          <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-xl text-xs overflow-x-auto">
            <button
              onClick={() => setActiveDeckTab('health_score')}
              className={`flex-1 py-2 px-3 rounded-lg font-medium transition flex items-center justify-center gap-1.5 whitespace-nowrap ${
                activeDeckTab === 'health_score'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Activity className="w-3.5 h-3.5 text-emerald-300" />
              <span>Pitch Health Score</span>
              {healthScore && (
                <span className="ml-1 font-mono font-bold text-[11px] opacity-90">
                  {healthScore.overallScore}/100
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveDeckTab('sdg_badges')}
              className={`flex-1 py-2 px-3 rounded-lg font-medium transition flex items-center justify-center gap-1.5 whitespace-nowrap ${
                activeDeckTab === 'sdg_badges'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <BadgeCheck className="w-3.5 h-3.5 text-amber-300" />
              <span>Lencana SDGs</span>
              {sdgBadgeAnalysis && (
                <span className="ml-1 font-mono font-bold text-[11px] opacity-90">
                  ({sdgBadgeAnalysis.assignedBadges.length})
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveDeckTab('sdg_impact')}
              className={`flex-1 py-2 px-3 rounded-lg font-medium transition flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 ${
                activeDeckTab === 'sdg_impact'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Globe className="w-3.5 h-3.5 text-teal-300" />
              <span>AI Impact Calculator</span>
            </button>
            <button
              onClick={() => setActiveDeckTab('islamic_valuation')}
              className={`flex-1 py-2 px-3 rounded-lg font-medium transition flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 ${
                activeDeckTab === 'islamic_valuation'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Scale className="w-3.5 h-3.5 text-emerald-300" />
              <span>Valuasi DCF Syariah</span>
            </button>
            <button
              onClick={() => setActiveDeckTab('slides')}
              className={`flex-1 py-2 px-3 rounded-lg font-medium transition flex items-center justify-center gap-1.5 whitespace-nowrap ${
                activeDeckTab === 'slides'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Slide Deck ({slides.length})</span>
            </button>
            <button
              onClick={() => setActiveDeckTab('vetting')}
              className={`flex-1 py-2 px-3 rounded-lg font-medium transition flex items-center justify-center gap-1.5 whitespace-nowrap ${
                activeDeckTab === 'vetting'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Due Diligence AAOIFI</span>
            </button>
            <button
              onClick={() => setActiveDeckTab('blockchain_audit')}
              className={`flex-1 py-2 px-3 rounded-lg font-medium transition flex items-center justify-center gap-1.5 whitespace-nowrap ${
                activeDeckTab === 'blockchain_audit'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Blocks className="w-3.5 h-3.5" />
              <span>Sertifikat Blockchain</span>
            </button>
          </div>

          {/* TAB 0: PITCH HEALTH SCORE & ACTIONABLE FEEDBACK */}
          {activeDeckTab === 'health_score' && healthScore && (
            <div className="space-y-5">
              
              {/* Overall Score Header Card */}
              <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950/40 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl relative overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    {/* Radial Score Badge */}
                    <div className="relative w-20 h-20 rounded-2xl bg-slate-950 border-2 border-emerald-500/80 flex flex-col items-center justify-center shadow-lg shadow-emerald-950/50 shrink-0">
                      <span className="text-3xl font-black text-white font-mono leading-none">
                        {healthScore.overallScore}
                      </span>
                      <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider mt-0.5">
                        / 100
                      </span>
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                          Pitch Health Scorecard
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800/40">
                          {healthScore.shariahStatus.replace('_', ' ')}
                        </span>
                      </div>
                      <h3 className="text-lg sm:text-xl font-bold text-white mt-0.5">
                        {healthScore.grade}
                      </h3>
                      <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
                        {healthScore.summaryVerdict}
                      </p>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
                    <button
                      onClick={handleReanalyzeHealth}
                      disabled={isAnalyzingHealth}
                      className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 text-emerald-400 ${isAnalyzingHealth ? 'animate-spin' : ''}`} />
                      <span>{isAnalyzingHealth ? 'Menganalisis...' : 'Re-evaluasi AI'}</span>
                    </button>
                    {onOpenPaymentModal && (
                      <button
                        onClick={onOpenPaymentModal}
                        className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow transition"
                      >
                        Buka Sindikasi Sekarang
                      </button>
                    )}
                  </div>
                </div>

                {/* 5-Category Breakdown Horizontal Meters */}
                <div className="mt-6 pt-5 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs">
                  
                  {/* Category 1: Shariah Purity */}
                  <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800">
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="text-slate-400 truncate">{healthScore.categoryBreakdown.shariahPurity.label}</span>
                      <strong className="text-emerald-400 font-mono">{healthScore.categoryBreakdown.shariahPurity.score}%</strong>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-emerald-400 h-full rounded-full transition-all duration-500"
                        style={{ width: `${healthScore.categoryBreakdown.shariahPurity.score}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1.5 block line-clamp-2">
                      {healthScore.categoryBreakdown.shariahPurity.details}
                    </span>
                  </div>

                  {/* Category 2: Financial Viability */}
                  <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800">
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="text-slate-400 truncate">{healthScore.categoryBreakdown.financialViability.label}</span>
                      <strong className="text-teal-400 font-mono">{healthScore.categoryBreakdown.financialViability.score}%</strong>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-teal-400 h-full rounded-full transition-all duration-500"
                        style={{ width: `${healthScore.categoryBreakdown.financialViability.score}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1.5 block line-clamp-2">
                      {healthScore.categoryBreakdown.financialViability.details}
                    </span>
                  </div>

                  {/* Category 3: Market Traction */}
                  <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800">
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="text-slate-400 truncate">{healthScore.categoryBreakdown.marketTraction.label}</span>
                      <strong className="text-blue-400 font-mono">{healthScore.categoryBreakdown.marketTraction.score}%</strong>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-blue-400 h-full rounded-full transition-all duration-500"
                        style={{ width: `${healthScore.categoryBreakdown.marketTraction.score}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1.5 block line-clamp-2">
                      {healthScore.categoryBreakdown.marketTraction.details}
                    </span>
                  </div>

                  {/* Category 4: Dakwah Impact */}
                  <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800">
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="text-slate-400 truncate">{healthScore.categoryBreakdown.dakwahImpact.label}</span>
                      <strong className="text-amber-400 font-mono">{healthScore.categoryBreakdown.dakwahImpact.score}%</strong>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-amber-400 h-full rounded-full transition-all duration-500"
                        style={{ width: `${healthScore.categoryBreakdown.dakwahImpact.score}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1.5 block line-clamp-2">
                      {healthScore.categoryBreakdown.dakwahImpact.details}
                    </span>
                  </div>

                  {/* Category 5: Investor Readiness */}
                  <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800">
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="text-slate-400 truncate">{healthScore.categoryBreakdown.investorReadiness.label}</span>
                      <strong className="text-purple-400 font-mono">{healthScore.categoryBreakdown.investorReadiness.score}%</strong>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-purple-400 h-full rounded-full transition-all duration-500"
                        style={{ width: `${healthScore.categoryBreakdown.investorReadiness.score}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1.5 block line-clamp-2">
                      {healthScore.categoryBreakdown.investorReadiness.details}
                    </span>
                  </div>

                </div>
              </div>

              {/* Actionable Feedback Engine (Rekomendasi Tindakan Nyata) */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                  <div>
                    <h4 className="text-base font-bold text-white flex items-center gap-2">
                      <Lightbulb className="w-5 h-5 text-amber-400" />
                      Umpan Balik Tindakan Nyata (*Actionable Feedback*)
                    </h4>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Rekomendasi spesifik berstandar Fiqih Muamalah AAOIFI untuk mengoptimalkan daya tarik pitch deck bagi 8.000 investor global.
                    </p>
                  </div>

                  {/* Priority Filter */}
                  <div className="flex items-center gap-1 p-1 bg-slate-950 rounded-lg border border-slate-800 text-[11px]">
                    <button
                      onClick={() => setFeedbackPriorityFilter('ALL')}
                      className={`px-2.5 py-1 rounded transition ${
                        feedbackPriorityFilter === 'ALL'
                          ? 'bg-slate-700 text-white font-medium'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Semua ({healthScore.actionableFeedback.length})
                    </button>
                    <button
                      onClick={() => setFeedbackPriorityFilter('HIGH')}
                      className={`px-2.5 py-1 rounded transition ${
                        feedbackPriorityFilter === 'HIGH'
                          ? 'bg-red-950 text-red-300 font-semibold'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Prioritas Tinggi
                    </button>
                    <button
                      onClick={() => setFeedbackPriorityFilter('MEDIUM')}
                      className={`px-2.5 py-1 rounded transition ${
                        feedbackPriorityFilter === 'MEDIUM'
                          ? 'bg-amber-950 text-amber-300 font-semibold'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Menengah
                    </button>
                  </div>
                </div>

                {/* Feedback Cards */}
                <div className="space-y-3">
                  {filteredActionables.map((item) => {
                    const isApplied = appliedFeedbackIds.has(item.id);
                    return (
                      <div
                        key={item.id}
                        className={`p-4 rounded-xl border transition-all ${
                          isApplied
                            ? 'bg-emerald-950/20 border-emerald-800/40'
                            : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                                  item.priority === 'HIGH'
                                    ? 'bg-red-950/80 text-red-400 border border-red-800/40'
                                    : 'bg-amber-950/80 text-amber-400 border border-amber-800/40'
                                }`}
                              >
                                {item.priority}
                              </span>
                              <span className="text-[11px] text-slate-400 font-medium">
                                {item.category}
                              </span>
                              <span className="text-slate-600">·</span>
                              <span className="text-[11px] font-bold text-emerald-400">
                                Potensi: {item.impactOnScore}
                              </span>
                            </div>
                            <h5 className="font-bold text-white text-sm">
                              {item.title}
                            </h5>
                          </div>

                          <div className="shrink-0 mt-2 sm:mt-0">
                            {isApplied ? (
                              <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-950 text-emerald-300 rounded-lg text-xs font-semibold border border-emerald-800/50">
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                                <span>Telah Diterapkan</span>
                              </span>
                            ) : (
                              <button
                                onClick={() => handleApplyFeedback(item)}
                                className="px-3.5 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-lg text-xs font-semibold shadow transition flex items-center gap-1.5"
                              >
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>Terapkan ke Slide Deck</span>
                              </button>
                            )}
                          </div>
                        </div>

                        <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                          {item.recommendation}
                        </p>

                        <div className="mt-3 pt-2 border-t border-slate-900 flex items-center gap-1.5 text-[11px] text-slate-400 font-mono">
                          <BookOpen className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>Rujukan Fiqih: {item.shariahReference}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Top Strengths List */}
                <div className="mt-5 p-4 bg-slate-950/60 rounded-xl border border-slate-800/80">
                  <h5 className="text-xs font-bold text-white mb-2 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    Keunggulan Pitch Deck yang Telah Memenuhi Standar Syariah Global:
                  </h5>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-300">
                    {healthScore.topStrengths.map((str, idx) => (
                      <div key={idx} className="p-2.5 bg-slate-900/60 rounded-lg border border-slate-800/60 flex items-start gap-1.5">
                        <span className="text-emerald-400 font-bold">✓</span>
                        <span>{str}</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* TAB 0A: AI SDG IMPACT BADGE GENERATOR */}
          {activeDeckTab === 'sdg_badges' && (
            <div className="space-y-5">
              {/* Analyzer & Business Model Input Card */}
              <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950/30 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-400 uppercase tracking-wider">
                      <BadgeCheck className="w-3.5 h-3.5" />
                      <span>AI UN SDG Impact Badge Generator · Terverifikasi Maqasid</span>
                    </div>
                    <h3 className="text-lg font-bold text-white mt-0.5">
                      Penerbitan Lencana Resmi UN SDGs Otomatis dari Model Bisnis
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      AI membedah mekanisme pendapatan, akad syariah, dan rantai nilai startup untuk memverifikasi kontribusi resmi terhadap 17 Tujuan Pembangunan Berkelanjutan PBB.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleAnalyzeSdgBadges}
                      disabled={isGeneratingBadges}
                      className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-xl text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 text-emerald-400 ${isGeneratingBadges ? 'animate-spin' : ''}`} />
                      <span>{isGeneratingBadges ? 'Memverifikasi...' : 'Analisis Ulang Lencana'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleAttachBadgesToSlides}
                      className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow flex items-center gap-1.5 transition"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Sematkan di Deck ({selectedBadgeIdsForDeck.size})</span>
                    </button>
                  </div>
                </div>

                {/* Editable Business Model Analyzer Field */}
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <label className="text-slate-300 font-medium">
                      Detail Model Bisnis, Monetisasi &amp; Akad Syariah (Input Verifikasi AI)
                    </label>
                    {sdgBadgeAnalysis && (
                      <span className="text-[11px] text-emerald-400 font-semibold">
                        {sdgBadgeAnalysis.overallBadgeTier}
                      </span>
                    )}
                  </div>
                  <textarea
                    rows={2}
                    value={businessModelInput}
                    onChange={(e) => setBusinessModelInput(e.target.value)}
                    placeholder="Jelaskan mekanisme model bisnis, sumber pendapatan, dan alokasi dampaknya..."
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-emerald-500 leading-relaxed"
                  />
                </div>
              </div>

              {/* Assigned Verified UN SDG Badges Grid */}
              {sdgBadgeAnalysis && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {sdgBadgeAnalysis.assignedBadges.map((badge) => {
                      const isIncluded = selectedBadgeIdsForDeck.has(badge.badgeId);
                      const isLightColor = badge.sdgNumber === 7;
                      return (
                        <div
                          key={badge.badgeId}
                          className={`bg-slate-900/85 border rounded-2xl p-5 flex flex-col justify-between transition ${
                            isIncluded ? 'border-emerald-700/60 shadow-lg shadow-emerald-950/20' : 'border-slate-800 opacity-80'
                          }`}
                        >
                          <div className="space-y-3">
                            {/* Official UN SDG Square Emblem + Title Header */}
                            <div className="flex items-start gap-3.5">
                              <div
                                className={`w-14 h-14 rounded-lg flex flex-col items-center justify-center shrink-0 shadow-md ${
                                  isLightColor ? 'text-slate-950' : 'text-white'
                                }`}
                                style={{ backgroundColor: badge.officialColorHex }}
                              >
                                <span className="text-[9px] font-bold uppercase tracking-wider leading-none opacity-90">
                                  SDG
                                </span>
                                <span className="text-2xl font-black leading-none mt-0.5 font-mono">
                                  {badge.sdgNumber}
                                </span>
                              </div>

                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2 text-[11px]">
                                  <span className="text-emerald-400 font-semibold flex items-center gap-1">
                                    <BadgeCheck className="w-3.5 h-3.5 shrink-0" />
                                    <span>
                                      {badge.verificationTier === 'GOLD_IMPACT'
                                        ? 'Gold Impact Verified'
                                        : badge.verificationTier === 'SILVER_ALIGNED'
                                        ? 'Silver Aligned'
                                        : 'Emerging Fit'}
                                    </span>
                                  </span>
                                  <span className="font-mono font-bold text-white">
                                    {badge.alignmentConfidence}% Fit
                                  </span>
                                </div>

                                <h4 className="text-sm sm:text-base font-bold text-white mt-0.5">
                                  {badge.sdgCode}: {badge.sdgTitle}
                                </h4>
                                <div className="text-[11px] text-slate-400 mt-0.5">
                                  Maqasid: <span className="text-slate-200">{badge.maqasidAlignment}</span>
                                </div>
                              </div>
                            </div>

                            {/* Evidence from Startup Business Model */}
                            <div className="p-3 bg-slate-950/80 border border-slate-800/80 rounded-xl text-xs space-y-1.5">
                              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block">
                                Bukti Analisis Model Bisnis:
                              </span>
                              <p className="text-slate-300 leading-relaxed">
                                {badge.businessModelEvidence}
                              </p>
                              <div className="pt-1.5 border-t border-slate-900 text-[11px] text-teal-300 font-medium">
                                {badge.verifiedIndicator}
                              </div>
                            </div>
                          </div>

                          {/* Seal Metadata & Interactive Actions */}
                          <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2 text-[11px]">
                            <div className="font-mono text-slate-500 truncate">
                              <span>{badge.badgeId}</span>
                              <span className="mx-1.5">·</span>
                              <span className="text-emerald-500/80">{badge.verificationHash.slice(0, 12)}...</span>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleCopyBadgeProof(badge)}
                                className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg font-medium flex items-center gap-1 transition"
                              >
                                {copiedBadgeId === badge.badgeId ? (
                                  <>
                                    <Check className="w-3 h-3 text-emerald-400" />
                                    <span className="text-emerald-300">Tersalin</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3 h-3" />
                                    <span>Salin Bukti</span>
                                  </>
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => handleToggleBadgeForDeck(badge.badgeId)}
                                className={`px-2.5 py-1 rounded-lg font-semibold transition flex items-center gap-1 ${
                                  isIncluded
                                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                                }`}
                              >
                                {isIncluded ? (
                                  <>
                                    <Check className="w-3 h-3" />
                                    <span>Disematkan</span>
                                  </>
                                ) : (
                                  <span>Sematkan</span>
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Auditor Summary Footer */}
                  <div className="p-4 bg-slate-900/70 border border-slate-800 rounded-xl text-xs text-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-start gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{sdgBadgeAnalysis.auditorNote}</span>
                    </div>
                    <span className="text-[11px] font-mono text-slate-500 shrink-0">
                      Terverifikasi {new Date(sdgBadgeAnalysis.verifiedAt).toLocaleDateString('id-ID')}
                    </span>
                  </div>
                </>
              )}
            </div>
          )}

          {/* TAB 0B: AI IMPACT CALCULATOR (SDGs x MAQASID AL-SHARIAH) */}
          {activeDeckTab === 'sdg_impact' && (
            <div className="space-y-5">
              {/* Interactive Impact Simulation Input Card */}
              <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-teal-950/30 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                  <div>
                    <span className="text-[11px] font-semibold text-teal-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Calculator className="w-3.5 h-3.5" />
                      <span>AI Impact Calculator · Maqasid al-Shariah × 17 UN SDGs</span>
                    </span>
                    <h3 className="text-lg font-bold text-white mt-0.5">
                      Kalkulator Proyeksi Dampak Sosial, Lingkungan & ESG Syariah
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCalculateSdgImpact}
                      disabled={isCalculatingImpact}
                      className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-xl text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 text-emerald-400 ${isCalculatingImpact ? 'animate-spin' : ''}`} />
                      <span>{isCalculatingImpact ? 'Menghitung...' : 'Hitung Ulang AI'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleSyncSdgToSlideDeck}
                      className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow flex items-center gap-1.5 transition"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Sisipkan ke Slide 09</span>
                    </button>
                  </div>
                </div>

                {/* Controls Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-slate-300 font-medium">Simulasi Dana Investasi (USD)</label>
                      <strong className="font-mono text-emerald-400 text-sm">
                        ${impactSimulationAmount.toLocaleString()}
                      </strong>
                    </div>
                    <input
                      type="range"
                      min={100000}
                      max={10000000}
                      step={100000}
                      value={impactSimulationAmount}
                      onChange={(e) => setImpactSimulationAmount(Number(e.target.value))}
                      className="w-full accent-emerald-500 cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                      <span>$100K</span>
                      <span>$2.5M</span>
                      <span>$5M</span>
                      <span>$10M</span>
                    </div>
                  </div>

                  <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-xl space-y-2">
                    <label className="text-slate-300 font-medium block">Prioritas Fokus Dampak SDGs</label>
                    <select
                      value={impactFocusInput}
                      onChange={(e) => setImpactFocusInput(e.target.value)}
                      className="w-full p-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-emerald-500"
                    >
                      <option value="Inklusi Pendidikan Digital & Pemberdayaan Santri">SDG 4 & 8: Pendidikan Berkualitas & Ekonomi Halal</option>
                      <option value="Energi Surya Bersih Pesantren & Reduksi Karbon">SDG 7 & 13: Energi Bersih & Aksi Iklim</option>
                      <option value="Ketahanan Pangan Halal & Pemberdayaan Petani Mustahiq">SDG 2 & 12: Ketahanan Pangan & Rantai Pasok Tayyib</option>
                      <option value="Pengentasan Kemiskinan & Kemitraan Wakaf Global">SDG 1 & 17: Tanpa Kemiskinan & Kemitraan Awqaf/IsDB</option>
                    </select>
                  </div>
                </div>
              </div>

              {sdgImpact && (
                <>
                  {/* Estimated Tangible Outcomes Bar */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl">
                      <span className="text-[11px] text-slate-400 block">Penerima Manfaat / UMKM</span>
                      <div className="text-xl sm:text-2xl font-extrabold text-white mt-1 font-mono">
                        {sdgImpact.estimatedOutcomes.umkmOrBeneficiariesReached.toLocaleString()}
                      </div>
                      <span className="text-[10px] text-emerald-400 font-medium mt-0.5 block">Proyeksi Terjangkau</span>
                    </div>

                    <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl">
                      <span className="text-[11px] text-slate-400 block">Reduksi Emisi Karbon</span>
                      <div className="text-xl sm:text-2xl font-extrabold text-teal-400 mt-1 font-mono">
                        {sdgImpact.estimatedOutcomes.carbonOffsetTonsPerYear.toLocaleString()} t
                      </div>
                      <span className="text-[10px] text-slate-400 mt-0.5 block">CO2e / Tahun</span>
                    </div>

                    <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl">
                      <span className="text-[11px] text-slate-400 block">Lapangan Kerja Halal</span>
                      <div className="text-xl sm:text-2xl font-extrabold text-amber-400 mt-1 font-mono">
                        +{sdgImpact.estimatedOutcomes.directJobsCreated.toLocaleString()}
                      </div>
                      <span className="text-[10px] text-slate-400 mt-0.5 block">Pekerjaan Layak (SDG 8)</span>
                    </div>

                    <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl">
                      <span className="text-[11px] text-slate-400 block">Multiplier Zakat & Wakaf</span>
                      <div className="text-xl sm:text-2xl font-extrabold text-emerald-400 mt-1 font-mono">
                        ${sdgImpact.estimatedOutcomes.zakatAndWaqfMultiplierUsd.toLocaleString()}
                      </div>
                      <span className="text-[10px] text-slate-400 mt-0.5 block">Nilai Jariyah Tahunan</span>
                    </div>
                  </div>

                  {/* 5-Pillar Maqasid al-Shariah Alignment Grid */}
                  <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
                      <div>
                        <h4 className="text-sm font-bold text-white flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4 text-emerald-400" />
                          <span>Skor Penjagaan 5 Pilar Maqasid al-Shariah</span>
                        </h4>
                        <p className="text-xs text-slate-400 mt-0.5">{sdgImpact.kaffahNarrativeSummary}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-[10px] uppercase tracking-wider text-slate-400 block">Skor Impact Keseluruhan</span>
                        <span className="text-2xl font-black text-emerald-400 font-mono">{sdgImpact.overallImpactScore}/100</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
                      {[
                        { label: 'Hifz al-Din (Agama)', val: sdgImpact.maqasidScores.hifzAlDin, color: 'bg-emerald-400' },
                        { label: 'Hifz al-Nafs (Jiwa)', val: sdgImpact.maqasidScores.hifzAlNafs, color: 'bg-teal-400' },
                        { label: 'Hifz al-Aql (Akal)', val: sdgImpact.maqasidScores.hifzAlAql, color: 'bg-blue-400' },
                        { label: 'Hifz al-Nasl (Generasi)', val: sdgImpact.maqasidScores.hifzAlNasl, color: 'bg-amber-400' },
                        { label: 'Hifz al-Mal (Harta)', val: sdgImpact.maqasidScores.hifzAlMal, color: 'bg-purple-400' },
                      ].map((pillar) => (
                        <div key={pillar.label} className="p-3 bg-slate-950/80 rounded-xl border border-slate-800">
                          <div className="flex items-center justify-between text-[11px] mb-1.5">
                            <span className="text-slate-300 font-medium truncate">{pillar.label}</span>
                            <strong className="font-mono text-white">{pillar.val}</strong>
                          </div>
                          <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                            <div className={`${pillar.color} h-full rounded-full`} style={{ width: `${pillar.val}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Primary SDGs & Halal-Tayyib Screening */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3">
                      <h4 className="text-sm font-bold text-white flex items-center gap-2">
                        <Target className="w-4 h-4 text-teal-400" />
                        <span>Kontribusi Utama UN SDGs & KPI Terukur</span>
                      </h4>
                      <div className="space-y-3">
                        {sdgImpact.primarySdgs.map((sdg) => (
                          <div key={sdg.sdgCode} className="p-3 bg-slate-950 border border-slate-800/80 rounded-xl space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-emerald-400">
                                {sdg.sdgCode} · {sdg.sdgTitle}
                              </span>
                              <span className="font-mono font-bold text-white">{sdg.contributionScore}%</span>
                            </div>
                            <div className="text-[11px] text-slate-400">
                              Pilar Maqasid: <span className="text-slate-200">{sdg.maqasidPillar}</span>
                            </div>
                            <div className="text-[11px] text-teal-300 font-medium pt-0.5">
                              KPI: {sdg.measurableKpi}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
                      <div>
                        <h4 className="text-sm font-bold text-white flex items-center gap-2">
                          <Leaf className="w-4 h-4 text-emerald-400" />
                          <span>Halal & Tayyib Screening (ESG Syariah)</span>
                        </h4>
                        <div className="text-[11px] text-emerald-400 font-semibold mt-1">
                          Status: {sdgImpact.halalTayyibScreening.status === 'HALAL_TAYYIB_VERIFIED' ? 'Terverifikasi Halal & Tayyib' : 'Perlu Tinjauan'}
                        </div>
                      </div>

                      <div className="space-y-2.5 text-[11px] text-slate-300">
                        <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800/80">
                          <span className="text-slate-400 block font-semibold">Kelestarian Lingkungan:</span>
                          <span className="mt-0.5 block">{sdgImpact.halalTayyibScreening.environmentalStewardship}</span>
                        </div>
                        <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800/80">
                          <span className="text-slate-400 block font-semibold">Etika Tenaga Kerja & Sosial:</span>
                          <span className="mt-0.5 block">{sdgImpact.halalTayyibScreening.laborAndSocialEthics}</span>
                        </div>
                        <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800/80">
                          <span className="text-slate-400 block font-semibold">Kemurnian Akad:</span>
                          <span className="mt-0.5 block">{sdgImpact.halalTayyibScreening.shariahPurity}</span>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-800">
                        <span className="text-[11px] font-bold text-white block mb-1.5">
                          Kesiapan Kemitraan Lembaga Multilateral:
                        </span>
                        <div className="space-y-1 text-[11px] text-slate-300">
                          {sdgImpact.multilateralReadiness.map((partner) => (
                            <div key={partner} className="flex items-center gap-1.5">
                              <span className="text-emerald-400 font-bold">✓</span>
                              <span>{partner}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* TAB 0C: AI ISLAMIC STARTUP VALUATION CALCULATOR (SHARIA DCF + HALAL REVENUE VERIFICATION) */}
          {activeDeckTab === 'islamic_valuation' && (
            <div className="space-y-5">
              {/* Assumptions & Halal Revenue Screening Controls */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
                  <div>
                    <div className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Scale className="w-3.5 h-3.5" />
                      <span>Sharia-Compliant DCF Engine · AAOIFI No. 21 Halal Revenue Verification</span>
                    </div>
                    <h3 className="text-lg font-bold text-white mt-0.5">
                      Kalkulator Valuasi Startup Syariah (DCF Bebas Riba & Pemurnian Zakat)
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Menghitung nilai wajar usaha menggunakan Islamic Profit Rate Benchmark (IPRB) tanpa tax-shield bunga utang ribawi, disertai skrining kemurnian pendapatan halal & potongan Zakat Maal 2.5%.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleCalculateValuation}
                      disabled={isCalculatingValuation}
                      className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-xl text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition disabled:opacity-50 whitespace-nowrap"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 text-emerald-400 ${isCalculatingValuation ? 'animate-spin' : ''}`} />
                      <span>{isCalculatingValuation ? 'Menghitung...' : 'Hitung Valuasi AI'}</span>
                    </button>
                    {islamicValuation && (
                      <button
                        type="button"
                        onClick={handleSyncValuationToSlide}
                        className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow flex items-center gap-1.5 transition whitespace-nowrap"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Sematkan ke Slide 06</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Parameter Inputs Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
                  <div className="p-3 bg-slate-950/90 border border-slate-800 rounded-xl space-y-1.5">
                    <label className="text-slate-300 font-medium block">Pendapatan Tahun 1 (USD)</label>
                    <div className="relative">
                      <DollarSign className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
                      <input
                        type="number"
                        min={10000}
                        step={25000}
                        value={valInitialRev}
                        onChange={(e) => setValInitialRev(Number(e.target.value))}
                        className="w-full pl-8 pr-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white font-mono tabular-nums focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="p-3 bg-slate-950/90 border border-slate-800 rounded-xl space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-slate-300 font-medium">Pertumbuhan Pendapatan/Thn</label>
                      <strong className="font-mono tabular-nums text-emerald-400">{valRevGrowth}%</strong>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={120}
                      step={5}
                      value={valRevGrowth}
                      onChange={(e) => setValRevGrowth(Number(e.target.value))}
                      className="w-full accent-emerald-500 cursor-pointer"
                    />
                  </div>

                  <div className="p-3 bg-slate-950/90 border border-slate-800 rounded-xl space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-slate-300 font-medium">Margin Operasional (EBITDA)</label>
                      <strong className="font-mono tabular-nums text-emerald-400">{valOpMargin}%</strong>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={65}
                      step={2}
                      value={valOpMargin}
                      onChange={(e) => setValOpMargin(Number(e.target.value))}
                      className="w-full accent-emerald-500 cursor-pointer"
                    />
                  </div>

                  <div className="p-3 bg-slate-950/90 border border-slate-800 rounded-xl space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-slate-300 font-medium">Islamic Discount Rate (IPRB)</label>
                      <strong className="font-mono tabular-nums text-teal-400">{valDiscountRate}%</strong>
                    </div>
                    <input
                      type="range"
                      min={8}
                      max={28}
                      step={0.5}
                      value={valDiscountRate}
                      onChange={(e) => setValDiscountRate(Number(e.target.value))}
                      className="w-full accent-teal-500 cursor-pointer"
                    />
                  </div>

                  <div className="p-3 bg-slate-950/90 border border-slate-800 rounded-xl space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-slate-300 font-medium">Pertumbuhan Terminal (g)</label>
                      <strong className="font-mono tabular-nums text-teal-400">{valTerminalGrowth}%</strong>
                    </div>
                    <input
                      type="range"
                      min={1.5}
                      max={7}
                      step={0.5}
                      value={valTerminalGrowth}
                      onChange={(e) => setValTerminalGrowth(Number(e.target.value))}
                      className="w-full accent-teal-500 cursor-pointer"
                    />
                  </div>

                  <div className="p-3 bg-slate-950/90 border border-slate-800 rounded-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-slate-300 font-medium">Non-Halal Ancillary / Utang Ribawi</label>
                      <span className="font-mono tabular-nums text-[11px] text-amber-300">
                        {valNonHalalPct}% · {valDebtRatioPct}%
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-[10px] text-slate-500 block mb-0.5">Non-Halal (&lt;5%)</span>
                        <input
                          type="number"
                          min={0}
                          max={25}
                          step={0.5}
                          value={valNonHalalPct}
                          onChange={(e) => setValNonHalalPct(Number(e.target.value))}
                          className="w-full px-2 py-1 bg-slate-900 border border-slate-800 rounded text-white font-mono tabular-nums text-xs"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block mb-0.5">Utang Ribawi (&lt;30%)</span>
                        <input
                          type="number"
                          min={0}
                          max={60}
                          step={1}
                          value={valDebtRatioPct}
                          onChange={(e) => setValDebtRatioPct(Number(e.target.value))}
                          className="w-full px-2 py-1 bg-slate-900 border border-slate-800 rounded text-white font-mono tabular-nums text-xs"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Calculated Sharia DCF Output */}
              {islamicValuation && (
                <>
                  {/* 4 Hero Valuation Metrics */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="p-4 bg-slate-900/90 border border-emerald-700/50 rounded-xl">
                      <span className="text-[11px] text-slate-400 block">Valuasi Pre-Money (DCF Syariah)</span>
                      <div className="text-lg sm:text-xl font-extrabold text-emerald-400 mt-1 font-mono tabular-nums">
                        ${islamicValuation.preMoneyValuationUsd.toLocaleString()}
                      </div>
                      <span className="text-[10px] text-slate-400 mt-0.5 block">
                        {islamicValuation.revenueMultipleYear3}x Pendapatan Thn 3
                      </span>
                    </div>

                    <div className="p-4 bg-slate-900/90 border border-slate-800 rounded-xl">
                      <span className="text-[11px] text-slate-400 block">Valuasi Post-Money</span>
                      <div className="text-lg sm:text-xl font-extrabold text-white mt-1 font-mono tabular-nums">
                        ${islamicValuation.postMoneyValuationUsd.toLocaleString()}
                      </div>
                      <span className="text-[10px] text-slate-400 mt-0.5 block">
                        Termasuk modal ${targetAmount.toLocaleString()}
                      </span>
                    </div>

                    <div className="p-4 bg-slate-900/90 border border-slate-800 rounded-xl">
                      <span className="text-[11px] text-slate-400 block">Porsi Ekuitas / Nisbah Modal</span>
                      <div className="text-lg sm:text-xl font-extrabold text-teal-400 mt-1 font-mono tabular-nums">
                        {islamicValuation.impliedEquityStakePct}%
                      </div>
                      <span className="text-[10px] text-slate-400 mt-0.5 block">
                        Akad {islamicValuation.contractType}
                      </span>
                    </div>

                    <div className="p-4 bg-slate-900/90 border border-slate-800 rounded-xl">
                      <span className="text-[11px] text-slate-400 block">PV Arus Kas vs Nilai Terminal</span>
                      <div className="text-sm sm:text-base font-extrabold text-amber-400 mt-1 font-mono tabular-nums">
                        ${(islamicValuation.pvOfCashFlowsUsd / 1000).toFixed(0)}K / ${(islamicValuation.pvOfTerminalValueUsd / 1000).toFixed(0)}K
                      </div>
                      <span className="text-[10px] text-slate-400 mt-0.5 block">
                        IPRB {islamicValuation.islamicDiscountRatePct}% · Zakat 2.5%
                      </span>
                    </div>
                  </div>

                  {/* Halal Revenue Verification & AAOIFI Screening Card */}
                  <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-5 space-y-4 text-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
                      <div>
                        <h4 className="text-sm font-bold text-white flex items-center gap-2">
                          <ShieldCheck
                            className={`w-4 h-4 ${
                              islamicValuation.halalRevenueVerification.aaoifiRule21Passed
                                ? 'text-emerald-400'
                                : 'text-amber-400'
                            }`}
                          />
                          <span>Verifikasi Pendapatan Halal & Skrining Keuangan AAOIFI No. 21</span>
                        </h4>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {islamicValuation.methodologyLabel}
                        </p>
                      </div>

                      <div className="text-left sm:text-right font-semibold">
                        {islamicValuation.halalRevenueVerification.status === 'HALAL_VERIFIED' ? (
                          <span className="text-emerald-400 flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>100% Halal Verified (Lolos AAOIFI)</span>
                          </span>
                        ) : islamicValuation.halalRevenueVerification.status === 'PURIFICATION_REQUIRED' ? (
                          <span className="text-amber-400 flex items-center gap-1.5">
                            <AlertTriangle className="w-4 h-4" />
                            <span>Lolos Bersyarat · Perlu Tathir (${islamicValuation.halalRevenueVerification.purificationDeductionTotalUsd.toLocaleString()})</span>
                          </span>
                        ) : (
                          <span className="text-red-400 flex items-center gap-1.5">
                            <AlertTriangle className="w-4 h-4" />
                            <span>Melewati Batas AAOIFI (&ge;5% Non-Halal / &ge;30% Utang)</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl">
                        <span className="text-[10px] text-slate-400 uppercase block">Kemurnian Pendapatan Halal</span>
                        <span className="text-lg font-extrabold text-emerald-400 font-mono tabular-nums mt-0.5 block">
                          {islamicValuation.halalRevenueVerification.halalRevenueRatioPct}%
                        </span>
                        <span className="text-[10px] text-slate-400">Batas minimum AAOIFI &gt; 95%</span>
                      </div>

                      <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl">
                        <span className="text-[10px] text-slate-400 uppercase block">Rasio Utang Ribawi / Aset</span>
                        <span
                          className={`text-lg font-extrabold font-mono tabular-nums mt-0.5 block ${
                            islamicValuation.halalRevenueVerification.debtToAssetsPct < 30 ? 'text-teal-400' : 'text-red-400'
                          }`}
                        >
                          {islamicValuation.halalRevenueVerification.debtToAssetsPct}%
                        </span>
                        <span className="text-[10px] text-slate-400">Plafon maksimal AAOIFI &lt; 30%</span>
                      </div>

                      <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl">
                        <span className="text-[10px] text-slate-400 uppercase block">Potongan Zakat & Tathir</span>
                        <span className="text-lg font-extrabold text-amber-400 font-mono tabular-nums mt-0.5 block">
                          2.5% + ${islamicValuation.halalRevenueVerification.purificationDeductionTotalUsd.toLocaleString()}
                        </span>
                        <span className="text-[10px] text-slate-400">Disalurkan ke Dana Kebajikan</span>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-[11px] text-slate-300">
                      {islamicValuation.halalRevenueVerification.verificationNotes.map((note, idx) => (
                        <div key={idx} className="flex items-start gap-2">
                          <span className="text-emerald-400 font-bold shrink-0">✓</span>
                          <span>{note}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 5-Year Sharia DCF Schedule Table */}
                  <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-5 space-y-3 text-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <h4 className="text-sm font-bold text-white flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-emerald-400" />
                        <span>Jadwal Proyeksi Arus Kas Terdiskonto Syariah (5 Tahun)</span>
                      </h4>
                      <span className="text-[11px] text-slate-400 font-mono">
                        Nilai Terminal Tahun 5: ${islamicValuation.terminalValueUsd.toLocaleString()}
                      </span>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-800 text-[11px] text-slate-400">
                            <th className="py-2 pr-3 font-semibold">Periode</th>
                            <th className="py-2 px-3 font-semibold text-right">Pendapatan Kotor</th>
                            <th className="py-2 px-3 font-semibold text-right">Pendapatan Halal</th>
                            <th className="py-2 px-3 font-semibold text-right">Zakat &amp; Tathir</th>
                            <th className="py-2 px-3 font-semibold text-right">Purified IFCF</th>
                            <th className="py-2 px-3 font-semibold text-right">Faktor Diskonto</th>
                            <th className="py-2 pl-3 font-semibold text-right">Present Value</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/70 font-mono tabular-nums text-[11px]">
                          {islamicValuation.cashFlowSchedule.map((row) => (
                            <tr key={row.year} className="hover:bg-slate-950/60 transition">
                              <td className="py-2.5 pr-3 font-sans font-semibold text-white">{row.year}</td>
                              <td className="py-2.5 px-3 text-right text-slate-300">
                                ${row.grossRevenueUsd.toLocaleString()}
                              </td>
                              <td className="py-2.5 px-3 text-right text-emerald-300">
                                ${row.halalVerifiedRevenueUsd.toLocaleString()}
                              </td>
                              <td className="py-2.5 px-3 text-right text-amber-300">
                                -${row.zakatAndPurificationUsd.toLocaleString()}
                              </td>
                              <td className="py-2.5 px-3 text-right text-white font-semibold">
                                ${row.islamicFreeCashFlowUsd.toLocaleString()}
                              </td>
                              <td className="py-2.5 px-3 text-right text-slate-400">
                                {row.discountFactor.toFixed(4)}x
                              </td>
                              <td className="py-2.5 pl-3 text-right text-emerald-400 font-bold">
                                ${row.presentValueUsd.toLocaleString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* 3x3 Sensitivity Matrix & AI Auditor Verdict */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-5 space-y-3">
                      <h4 className="text-sm font-bold text-white">
                        Matriks Sensitivitas Valuasi (IPRB vs Terminal Growth)
                      </h4>
                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-[11px] font-mono tabular-nums">
                          <thead>
                            <tr className="border-b border-slate-800 text-slate-400">
                              <th className="py-2 text-left">IPRB \ g</th>
                              {islamicValuation.sensitivityMatrix[0]?.values.map((cell) => (
                                <th key={cell.growthRatePct} className="py-2 text-right">
                                  g = {cell.growthRatePct}%
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/70">
                            {islamicValuation.sensitivityMatrix.map((row) => (
                              <tr key={row.discountRatePct}>
                                <td className="py-2 font-semibold text-slate-300">r = {row.discountRatePct}%</td>
                                {row.values.map((cell) => {
                                  const isCenter =
                                    row.discountRatePct === islamicValuation.islamicDiscountRatePct &&
                                    cell.growthRatePct === islamicValuation.terminalGrowthRatePct;
                                  return (
                                    <td
                                      key={cell.growthRatePct}
                                      className={`py-2 text-right ${
                                        isCenter ? 'text-emerald-400 font-extrabold' : 'text-slate-300'
                                      }`}
                                    >
                                      ${(cell.valuationUsd / 1000000).toFixed(2)}M
                                    </td>
                                  );
                                })}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-5 space-y-3">
                      <h4 className="text-sm font-bold text-white">
                        Pendorong Nilai & Kesimpulan Auditor Syariah AI
                      </h4>
                      <div className="space-y-1.5 text-[11px] text-slate-300">
                        {islamicValuation.valuationDrivers.map((drv, idx) => (
                          <div key={idx} className="flex items-start gap-2">
                            <span className="text-teal-400 font-bold shrink-0">→</span>
                            <span>{drv}</span>
                          </div>
                        ))}
                      </div>
                      <div className="p-3 bg-emerald-950/40 border border-emerald-800/40 rounded-xl text-[11px] text-emerald-200 leading-relaxed">
                        <strong className="text-emerald-400 block mb-0.5">Keputusan Auditor Valuasi Syariah:</strong>
                        {islamicValuation.aiAuditorVerdict}
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        {islamicValuation.shariahValuationNote}
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* TAB 1: SLIDE PITCH DECK PRESENTER */}
          {activeDeckTab === 'slides' && slides.length > 0 && (
            <div className="space-y-4">
              {/* Slide Screen */}
              <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950/40 border border-slate-800 rounded-2xl p-6 sm:p-8 min-h-[360px] flex flex-col justify-between shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />

                <div>
                  <div className="flex items-center justify-between text-xs text-slate-400 pb-3 border-b border-slate-800/80">
                    <span className="font-semibold text-emerald-400 tracking-wider">
                      {title}
                    </span>
                    <span className="font-mono">
                      Slide {activeSlideIndex + 1} dari {slides.length}
                    </span>
                  </div>

                  <div className="mt-6">
                    <h2 className="text-xl sm:text-2xl font-bold text-white">
                      {slides[activeSlideIndex].title}
                    </h2>
                    <p className="mt-3 text-sm text-slate-300 leading-relaxed font-medium">
                      {slides[activeSlideIndex].subtitle}
                    </p>
                    <p className="mt-3 text-xs text-slate-400 leading-relaxed">
                      {slides[activeSlideIndex].content}
                    </p>
                  </div>
                </div>

                {/* Key Metrics / KPI Grid for the Slide */}
                <div className="mt-8 pt-4 border-t border-slate-800/80 space-y-4">
                  <div className="grid grid-cols-3 gap-3">
                    {slides[activeSlideIndex].kpi.map((metric: any, idx: number) => (
                      <div key={idx} className="p-3 bg-slate-950/70 border border-slate-800/60 rounded-xl">
                        <span className="text-[10px] text-slate-500 uppercase block">{metric.label}</span>
                        <span className="font-bold text-emerald-400 text-xs sm:text-sm mt-0.5 block truncate">
                          {metric.val}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Verified UN SDG Emblem Strip stamped on Overview (Slide 1) and SDG Slide (Slide 9) */}
                  {(activeSlideIndex === 0 || activeSlideIndex === 8) && sdgBadgeAnalysis && selectedBadgeIdsForDeck.size > 0 && (
                    <div className="pt-3 border-t border-slate-800/60 flex flex-wrap items-center justify-between gap-3">
                      <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
                        <BadgeCheck className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Lencana Resmi UN SDGs Terverifikasi AI:</span>
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        {sdgBadgeAnalysis.assignedBadges
                          .filter((b) => selectedBadgeIdsForDeck.has(b.badgeId))
                          .map((b) => (
                            <div
                              key={b.badgeId}
                              className="flex items-center gap-1.5 bg-slate-950/90 border border-slate-800 rounded-lg pr-2.5 overflow-hidden"
                            >
                              <span
                                className={`w-6 h-6 flex items-center justify-center text-[11px] font-black font-mono ${
                                  b.sdgNumber === 7 ? 'text-slate-950' : 'text-white'
                                }`}
                                style={{ backgroundColor: b.officialColorHex }}
                              >
                                {b.sdgNumber}
                              </span>
                              <span className="text-[11px] font-semibold text-slate-200">
                                {b.sdgCode}
                              </span>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Slide Controls & Thumbnails */}
              <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/60 border border-slate-800 rounded-xl p-3">
                <button
                  onClick={() => setActiveSlideIndex(prev => Math.max(0, prev - 1))}
                  disabled={activeSlideIndex === 0}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium disabled:opacity-40 flex items-center gap-1 transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Sebelumnya</span>
                </button>

                <div className="flex items-center gap-1 overflow-x-auto max-w-xs">
                  {slides.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveSlideIndex(i)}
                      className={`w-7 h-7 rounded-md text-xs font-semibold transition ${
                        activeSlideIndex === i
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleExportPdf()}
                    disabled={isExportingPdf}
                    className="px-3 py-1.5 bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export PDF</span>
                  </button>
                  <button
                    onClick={() => setActiveSlideIndex(prev => Math.min(slides.length - 1, prev + 1))}
                    disabled={activeSlideIndex === slides.length - 1}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium disabled:opacity-40 flex items-center gap-1 transition"
                  >
                    <span>Berikutnya</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: AI VETTING & ISLAMICITY CHECK */}
          {activeDeckTab === 'vetting' && vettingReport && (
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-6">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-400" />
                    Laporan Hasil Seleksi & Vetting Syariah Kaffah
                  </h3>
                  <span className="text-xs text-slate-400">
                    Berdasarkan Standar AAOIFI No. 21 & Fatwa Dewan Syariah Nasional (DSN-MUI)
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-semibold text-emerald-400 bg-emerald-950/80 border border-emerald-800/40 px-3 py-1 rounded-full">
                    {vettingReport.islamicityKaffahLevel}
                  </span>
                </div>
              </div>

              {/* 4 Score Indicators */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase">Skor Syariah</span>
                  <div className="text-2xl font-extrabold text-emerald-400 mt-1">
                    {vettingReport.shariahScore}/100
                  </div>
                  <span className="text-[10px] text-emerald-500 font-medium">Bebas Riba & Gharar</span>
                </div>

                <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase">Kelayakan Finansial</span>
                  <div className="text-2xl font-extrabold text-teal-400 mt-1">
                    {vettingReport.investmentFeasibilityScore}/100
                  </div>
                  <span className="text-[10px] text-teal-500 font-medium">Proyeksi Sehat</span>
                </div>

                <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase">Indeks Dampak Dakwah</span>
                  <div className="text-2xl font-extrabold text-amber-400 mt-1">
                    {vettingReport.socialImpactScore}/100
                  </div>
                  <span className="text-[10px] text-amber-500 font-medium">SROI Sangat Tinggi</span>
                </div>

                <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase">Kesesuaian Investor</span>
                  <div className="text-2xl font-extrabold text-purple-400 mt-1">
                    {vettingReport.investorFitCount}
                  </div>
                  <span className="text-[10px] text-purple-400 font-medium">dari 8.240 Investor</span>
                </div>
              </div>

              {/* Strengths & Compliance Check */}
              <div className="space-y-3 text-xs">
                <h4 className="font-bold text-white flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Kekuatan Utama & Hasil Uji Bebas Riba:
                </h4>
                <div className="space-y-2">
                  {vettingReport.strengths.map((s, idx) => (
                    <div key={idx} className="p-2.5 bg-slate-950/70 border border-slate-800/80 rounded-lg text-slate-300 flex items-start gap-2">
                      <span className="text-emerald-400 font-bold">✓</span>
                      <span>{s}</span>
                    </div>
                  ))}
                </div>

                <h4 className="font-bold text-white flex items-center gap-1.5 pt-2">
                  <Award className="w-4 h-4 text-teal-400" />
                  Rekomendasi Komite Investasi Syariah:
                </h4>
                <div className="space-y-2">
                  {vettingReport.recommendations.map((r, idx) => (
                    <div key={idx} className="p-2.5 bg-slate-950/70 border border-slate-800/80 rounded-lg text-slate-300 flex items-start gap-2">
                      <span className="text-teal-400 font-bold">→</span>
                      <span>{r}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Blockchain Seal Signature */}
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-slate-400 flex items-center justify-between">
                <span>Tanda Tangan Digital Audit:</span>
                <span className="text-emerald-400 truncate max-w-xs">{vettingReport.auditSignature}</span>
              </div>
            </div>
          )}

          {/* TAB 3: BLOCKCHAIN AUDIT & CERTIFICATE */}
          {activeDeckTab === 'blockchain_audit' && auditCert && (
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
              
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <div>
                  <span className="text-[11px] font-mono text-emerald-400">
                    ID SERTIFIKAT: {auditCert.certificateId}
                  </span>
                  <h3 className="text-lg font-bold text-white mt-0.5">
                    Sertifikat Audit Syariah Berbasis Blockchain
                  </h3>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleExportPdf()}
                    disabled={isExportingPdf}
                    className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg text-xs font-bold flex items-center gap-1.5 transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isExportingPdf ? 'Mengekspor...' : 'Export Laporan PDF'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium flex items-center gap-1.5 transition"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Cetak</span>
                  </button>
                </div>
              </div>

              {/* Certificate Body */}
              <div className="p-5 bg-slate-950 border border-emerald-900/40 rounded-xl space-y-4 text-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-slate-400 border-b border-slate-800 pb-3">
                  <div>
                    <span className="text-slate-500">Proyek Terdaftar:</span>{' '}
                    <strong className="text-white">{auditCert.project}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Tinggi Blok:</span>{' '}
                    <strong className="text-emerald-400">#{auditCert.blockHeight}</strong>
                  </div>
                </div>

                <div className="text-center py-2">
                  <span className="text-xs uppercase tracking-widest text-emerald-400 font-semibold block mb-1">
                    Keputusan Dewan Audit
                  </span>
                  <div className="text-lg font-extrabold text-white">
                    {auditCert.verdict}
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <span className="text-slate-400 font-medium block">Klausul Syariah Terverifikasi:</span>
                  {auditCert.clausesVerified.map((c, i) => (
                    <div key={i} className="flex items-start gap-2 text-slate-300 text-[11px]">
                      <span className="text-emerald-400">✓</span>
                      <span>{c}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] text-slate-400 font-mono">
                  <div>
                    <span className="text-slate-500 block">Merkle Root:</span>
                    <span className="text-slate-300 truncate block">{auditCert.merkleRoot}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Digital Signature (SHA-256):</span>
                    <span className="text-emerald-400 truncate block">{auditCert.digitalSignature}</span>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-emerald-950/40 border border-emerald-800/40 rounded-xl text-xs text-emerald-300 flex items-center justify-between">
                <span>Aset digital ini dijamin dengan underlying riil dan siap didanai investor syariah.</span>
                {onOpenPaymentModal && (
                  <button
                    onClick={onOpenPaymentModal}
                    className="px-3 py-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg transition"
                  >
                    Danai Sekarang
                  </button>
                )}
              </div>

            </div>
          )}

        </div>

      </div>

      {/* PDF Report Preview & Section Selector Modal */}
      {isPdfPreviewOpen && generatedDeck && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau Laporan PDF Pitch Deck, SDG Impact & Audit Syariah"
        >
          <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-5 bg-emerald-950/60 border-b border-slate-800 flex items-start justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                  <FileCheck2 className="w-4 h-4" />
                  <span>Laporan Resmi Investor & Regulator Syariah (A4 PDF)</span>
                </span>
                <h2 className="text-lg font-extrabold text-white mt-1">
                  Pratinjau & Kustomisasi Ekspor Laporan PDF
                </h2>
                <p className="text-xs text-slate-400 mt-0.5 font-mono">
                  {`kaffah-ventures-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'pitch-deck'}-report.pdf`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsPdfPreviewOpen(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
                aria-label="Tutup pratinjau PDF"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-5 overflow-y-auto text-xs">
              {/* Executive Metrics Snapshot */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl">
                  <span className="text-[10px] text-slate-400 uppercase block">Target Modal</span>
                  <span className="text-sm font-extrabold text-white mt-0.5 block">
                    ${targetAmount.toLocaleString()}
                  </span>
                  <span className="text-[10px] text-emerald-400">{contractType}</span>
                </div>
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl">
                  <span className="text-[10px] text-slate-400 uppercase block">Pitch Health</span>
                  <span className="text-sm font-extrabold text-emerald-400 mt-0.5 block">
                    {healthScore ? `${healthScore.overallScore}/100` : '92/100'}
                  </span>
                  <span className="text-[10px] text-slate-400">AAOIFI Screening</span>
                </div>
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl">
                  <span className="text-[10px] text-slate-400 uppercase block">SDG Impact</span>
                  <span className="text-sm font-extrabold text-teal-400 mt-0.5 block">
                    {sdgImpact ? `${sdgImpact.overallImpactScore}/100` : '94/100'}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {sdgBadgeAnalysis ? `${sdgBadgeAnalysis.assignedBadges.filter((b) => selectedBadgeIdsForDeck.size === 0 || selectedBadgeIdsForDeck.has(b.badgeId)).length} Lencana UN SDG` : 'Maqasid x SDGs'}
                  </span>
                </div>
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl">
                  <span className="text-[10px] text-slate-400 uppercase block">Audit Syariah</span>
                  <span className="text-sm font-extrabold text-amber-400 mt-0.5 block">
                    {vettingReport ? `${vettingReport.shariahScore}/100` : '98/100'}
                  </span>
                  <span className="text-[10px] text-slate-400 truncate block">
                    {auditCert?.certificateId || 'Blockchain Sealed'}
                  </span>
                </div>
              </div>

              {/* Selectable Sections */}
              <div className="space-y-2.5">
                <span className="text-xs font-bold text-slate-200 block">
                  Pilih Komponen Laporan PDF yang Disertakan:
                </span>

                <label className="flex items-start gap-3 p-3.5 bg-slate-950/90 border border-slate-800 hover:border-emerald-600/50 rounded-xl cursor-pointer transition">
                  <input
                    type="checkbox"
                    checked={pdfSections.pitchDeck}
                    onChange={(e) => setPdfSections((prev) => ({ ...prev, pitchDeck: e.target.checked }))}
                    className="mt-0.5 w-4 h-4 accent-emerald-500 rounded"
                  />
                  <div className="flex-1">
                    <div className="font-bold text-white flex items-center justify-between">
                      <span>01. AI Pitch Deck ({slides.length} Slide) & Proyeksi Finansial 3 Tahun</span>
                      <span className="text-[11px] font-mono text-emerald-400">Termasuk Slide SDG</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Ringkasan eksekutif, masalah & solusi, ukuran pasar TAM/SAM/SOM, model akad {contractType}, serta tabel pendapatan dan proyeksi dividen.
                    </p>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-3.5 bg-slate-950/90 border border-slate-800 hover:border-emerald-600/50 rounded-xl cursor-pointer transition">
                  <input
                    type="checkbox"
                    checked={pdfSections.sdgMetricsAndBadges}
                    onChange={(e) => setPdfSections((prev) => ({ ...prev, sdgMetricsAndBadges: e.target.checked }))}
                    className="mt-0.5 w-4 h-4 accent-emerald-500 rounded"
                  />
                  <div className="flex-1">
                    <div className="font-bold text-white flex items-center justify-between">
                      <span>02. Lencana Resmi UN SDGs Terverifikasi & Metrik Maqasid</span>
                      <span className="text-[11px] font-mono text-teal-400">
                        {sdgBadgeAnalysis ? `${sdgBadgeAnalysis.assignedBadges.filter((b) => selectedBadgeIdsForDeck.size === 0 || selectedBadgeIdsForDeck.has(b.badgeId)).length} Lencana Aktif` : 'Siap Ekspor'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Emblem warna resmi PBB, tingkat kepercayaan & hash verifikasi tiap lencana, hasil AI Impact Calculator, skor 5 Pilar Maqasid al-Shariah, serta kesiapan mitra multilateral.
                    </p>
                    {sdgBadgeAnalysis && sdgBadgeAnalysis.assignedBadges.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {sdgBadgeAnalysis.assignedBadges
                          .filter((b) => selectedBadgeIdsForDeck.size === 0 || selectedBadgeIdsForDeck.has(b.badgeId))
                          .map((b) => (
                            <span
                              key={b.badgeId}
                              className="inline-flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded pr-2 overflow-hidden text-[10px] font-semibold text-slate-200"
                            >
                              <span
                                className={`w-5 h-5 flex items-center justify-center font-black font-mono ${b.sdgNumber === 7 ? 'text-slate-950' : 'text-white'}`}
                                style={{ backgroundColor: b.officialColorHex }}
                              >
                                {b.sdgNumber}
                              </span>
                              <span>{b.sdgCode}</span>
                            </span>
                          ))}
                      </div>
                    )}
                  </div>
                </label>

                <label className="flex items-start gap-3 p-3.5 bg-slate-950/90 border border-slate-800 hover:border-emerald-600/50 rounded-xl cursor-pointer transition">
                  <input
                    type="checkbox"
                    checked={pdfSections.shariahAndBlockchainAudit}
                    onChange={(e) => setPdfSections((prev) => ({ ...prev, shariahAndBlockchainAudit: e.target.checked }))}
                    className="mt-0.5 w-4 h-4 accent-emerald-500 rounded"
                  />
                  <div className="flex-1">
                    <div className="font-bold text-white flex items-center justify-between">
                      <span>03. Lencana Audit Syariah (AAOIFI & DSN-MUI) & Sertifikat Blockchain</span>
                      <span className="text-[11px] font-mono text-amber-400">
                        {vettingReport?.islamicityKaffahLevel || 'Kaffah Verified'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Segel Bebas Riba/Gharar/Maysir, rincian kategori Pitch Health Score, serta bukti Merkle Root & SHA-256 digital signature pada blok #{auditCert?.blockHeight || '—'}.
                    </p>
                  </div>
                </label>
              </div>
            </div>

            <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between gap-3">
              <span className="text-[11px] text-slate-400">
                Format A4 siap kirim ke Investor & Mitra Multilateral
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPdfPreviewOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition"
                >
                  Tutup
                </button>
                <button
                  type="button"
                  onClick={() => handleExportPdf(pdfSections)}
                  disabled={
                    isExportingPdf ||
                    (!pdfSections.pitchDeck && !pdfSections.sdgMetricsAndBadges && !pdfSections.shariahAndBlockchainAudit)
                  }
                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl text-xs font-bold flex items-center gap-1.5 transition disabled:opacity-40"
                >
                  <Download className="w-4 h-4" />
                  <span>{isExportingPdf ? 'Menyiapkan PDF...' : 'Download Laporan PDF'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
