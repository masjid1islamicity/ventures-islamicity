export type ShariahContractType = 
  | 'Mudharabah' 
  | 'Musyarakah' 
  | 'Sukuk Al-Ijarah' 
  | 'Wakaf Produktif' 
  | 'Murabahah' 
  | 'Salam' 
  | 'Istishna';

export type InvestorType = 
  | 'Family Office' 
  | 'Sovereign / Sukuk Fund' 
  | 'Shariah Venture Capital' 
  | 'Wakaf Global Endowment' 
  | 'Angel Syndicate';

export type Region = 
  | 'GCC (Riyadh, Dubai, Doha, Kuwait)' 
  | 'Southeast Asia (Jakarta, KL, Singapore)' 
  | 'Europe & UK (London, Zurich, Istanbul)' 
  | 'North America & Global Diaspora';

export interface GlobalInvestor {
  id: string;
  name: string;
  type: InvestorType;
  region: Region;
  headquarters: string;
  aumUsd: string;
  ticketSize: string;
  sectors: string[];
  preferredContracts: ShariahContractType[];
  shariahAdvisor: string;
  verifiedStatus: boolean;
  avatarUrl?: string;
  description: string;
  matchScore?: number;
  contactEmail: string;
  activePortfolioCount: number;
  sdgFocus: string[];
  esgMandate?: string;
  compatibilityScore?: number;
  compatibilityGrade?: string;
  synergyReasons?: string[];
  recommendedPitchHook?: string;
}

export interface SdgGoalContribution {
  sdgCode: string;
  sdgTitle: string;
  maqasidPillar: string;
  contributionScore: number;
  measurableKpi: string;
}

export interface AiImpactCalculatorResult {
  overallImpactScore: number;
  maqasidScores: {
    hifzAlDin: number;
    hifzAlNafs: number;
    hifzAlAql: number;
    hifzAlNasl: number;
    hifzAlMal: number;
  };
  primarySdgs: SdgGoalContribution[];
  halalTayyibScreening: {
    status: 'HALAL_TAYYIB_VERIFIED' | 'NEEDS_REVIEW';
    environmentalStewardship: string;
    laborAndSocialEthics: string;
    shariahPurity: string;
  };
  estimatedOutcomes: {
    umkmOrBeneficiariesReached: number;
    carbonOffsetTonsPerYear: number;
    directJobsCreated: number;
    zakatAndWaqfMultiplierUsd: number;
  };
  multilateralReadiness: string[];
  kaffahNarrativeSummary: string;
}

export interface VerifiedSdgBadge {
  badgeId: string;
  sdgNumber: number;
  sdgCode: string;
  sdgTitle: string;
  officialColorHex: string;
  verificationTier: 'GOLD_IMPACT' | 'SILVER_ALIGNED' | 'EMERGING_FIT';
  alignmentConfidence: number;
  businessModelEvidence: string;
  maqasidAlignment: string;
  verifiedIndicator: string;
  verificationHash: string;
}

export interface SdgBadgeAnalysisResult {
  startupName: string;
  businessModelSummary: string;
  overallBadgeTier: string;
  verifiedAt: string;
  assignedBadges: VerifiedSdgBadge[];
  auditorNote: string;
}

export interface InvestorCompatibilityResult {
  investorId: string;
  compatibilityScore: number;
  compatibilityGrade: string;
  synergyReasons: string[];
  recommendedPitchHook: string;
  strategicFit: 'HIGH' | 'MEDIUM' | 'EMERGING';
}

export interface PitchDeckSlide {
  id: string;
  title: string;
  subtitle: string;
  content: string;
  highlights: string[];
  metrics?: { label: string; value: string }[];
  category: 'overview' | 'problem_solution' | 'market' | 'business_model' | 'traction' | 'financials' | 'shariah' | 'ask';
}

export interface PitchDeckData {
  title: string;
  tagline: string;
  description?: string;
  industry: string;
  contractType: ShariahContractType;
  targetAmountUsd: number;
  currentRaisedUsd: number;
  minInvestmentUsd: number;
  expectedAnnualReturn: string; // e.g. "12.5% - 16.0% Nisbah Bagi Hasil"
  daysLeft: number;
  founderName: string;
  shariahSupervisoryBoard: string;
  blockchainHash: string;
  aaoifiCompliant: boolean;
  dakwahImpact: {
    beneficiariesCount: number;
    beneficiaryLabel: string;
    socialRoiScore: number; // 0-100
    impactSummary: string;
    unSdgGoals: string[];
  };
  slides: PitchDeckSlide[];
  executiveSummary: string;
  problemStatement: string;
  solution: string;
  marketTam: string;
  marketSam: string;
  marketSom: string;
  financialProjections: { year: string; revenue: string; netProfit: string; projectedDividend: string }[];
  fundingAllocation: { category: string; percentage: number }[];
  imageUrl: string;
}

export interface PitchActionableItem {
  id: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  category: 'Kepatuhan Syariah' | 'Struktur Finansial' | 'Daya Tarik Pasar' | 'Dampak Dakwah' | 'Kesiapan Investor';
  title: string;
  recommendation: string;
  impactOnScore: string;
  shariahReference: string;
  applied?: boolean;
}

export interface PitchHealthScore {
  overallScore: number;
  grade: string;
  shariahStatus: 'COMPLIANT_KAFFAH' | 'MINOR_REVIEW_NEEDED' | 'NON_COMPLIANT';
  summaryVerdict: string;
  categoryBreakdown: {
    shariahPurity: { score: number; label: string; details: string };
    financialViability: { score: number; label: string; details: string };
    marketTraction: { score: number; label: string; details: string };
    dakwahImpact: { score: number; label: string; details: string };
    investorReadiness: { score: number; label: string; details: string };
  };
  actionableFeedback: PitchActionableItem[];
  topStrengths: string[];
}

export interface ShariahVettingReport {
  shariahScore: number;
  investmentFeasibilityScore: number;
  islamicityKaffahLevel: string;
  ribaGhararMaysirRisk: string;
  aaoifiStandardCompliance: string;
  socialImpactScore: number;
  investorFitCount: number;
  strengths: string[];
  recommendations: string[];
  blockchainAuditStatus: string;
  auditSignature: string;
}

export interface BlockchainTransaction {
  txHash: string;
  from: string;
  to: string;
  amountUsd: number;
  type: 'INVESTMENT' | 'DONATION' | 'DIVIDEND_PAYOUT' | 'WAQF_DEED' | 'AUDIT_TIMESTAMP';
  contractType: ShariahContractType;
  timestamp: string;
  blockNumber: number;
  status: 'CONFIRMED' | 'PENDING';
  projectTitle: string;
  investorName: string;
}

export interface BlockchainBlock {
  blockNumber: number;
  blockHash: string;
  previousHash: string;
  merkleRoot: string;
  timestamp: string;
  transactionsCount: number;
  validator: string;
  shariahCertificateHash: string;
  gasUsedShariah: string;
  transactions: BlockchainTransaction[];
}

export interface AuditCertificate {
  certificateId: string;
  project: string;
  contractType: string;
  auditTimestamp: string;
  blockHeight: number;
  merkleRoot: string;
  digitalSignature: string;
  shariahAuditors: string[];
  verdict: string;
  clausesVerified: string[];
}

export interface DonationLiveFeedItem {
  id: string;
  donorName: string;
  donorLocation: string;
  amountUsd: number;
  category: 'WAKAF_PRODUKTIF' | 'INFAQ_DAKWAH' | 'SUKUK_INVESTASI' | 'ZAKAT_MAAL';
  targetProject: string;
  timestamp: string;
  txHash: string;
}

export interface InvestorPortfolioItem {
  id: string;
  projectId: string;
  projectTitle: string;
  category: string;
  investedAmountUsd: number;
  currentValueUsd: number;
  totalDividendsPaidUsd: number;
  nisbahRatio: string;
  contractType: ShariahContractType;
  startDate: string;
  lastPayoutDate: string;
  nextPayoutDate: string;
  dakwahMetricValue: string;
  dakwahMetricName: string;
  status: 'ACTIVE' | 'MATURED';
}

export interface PushNotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'FINANCE' | 'DAKWAH_UPDATE' | 'AUDIT' | 'INVESTOR_ALERT';
  timestamp: string;
  read: boolean;
  linkAction?: string;
  txHash?: string;
}

export interface OfflineActionQueueItem {
  id: string;
  actionType: 'DONATION' | 'INVESTMENT' | 'PITCH_DRAFT';
  payload: any;
  createdAt: string;
  synced: boolean;
}

export interface IslamicValuationInput {
  title: string;
  industry: string;
  targetAmount: number;
  contractType: ShariahContractType;
  description: string;
  initialAnnualRevenueUsd: number;
  revenueGrowthRatePct: number;
  netOperatingMarginPct: number;
  islamicDiscountRatePct: number;
  terminalGrowthRatePct: number;
  nonHalalAncillaryPct: number;
  islamicDebtRatioPct: number;
}

export interface IslamicDcfYearProjection {
  year: string;
  grossRevenueUsd: number;
  halalVerifiedRevenueUsd: number;
  zakatAndPurificationUsd: number;
  islamicFreeCashFlowUsd: number;
  discountFactor: number;
  presentValueUsd: number;
}

export interface HalalRevenueVerification {
  status: 'HALAL_VERIFIED' | 'PURIFICATION_REQUIRED' | 'NON_COMPLIANT';
  halalRevenueRatioPct: number;
  nonHalalRatioPct: number;
  purificationDeductionTotalUsd: number;
  debtToAssetsPct: number;
  aaoifiRule21Passed: boolean;
  zakatComplianceStatus: string;
  verificationNotes: string[];
}

export interface IslamicValuationResult {
  startupName: string;
  contractType: ShariahContractType;
  methodologyLabel: string;
  preMoneyValuationUsd: number;
  postMoneyValuationUsd: number;
  enterpriseValueUsd: number;
  impliedEquityStakePct: number;
  revenueMultipleYear3: number;
  islamicDiscountRatePct: number;
  terminalGrowthRatePct: number;
  terminalValueUsd: number;
  pvOfCashFlowsUsd: number;
  pvOfTerminalValueUsd: number;
  zakatAdjustedAnnualPct: number;
  halalRevenueVerification: HalalRevenueVerification;
  cashFlowSchedule: IslamicDcfYearProjection[];
  sensitivityMatrix: {
    discountRatePct: number;
    values: { growthRatePct: number; valuationUsd: number }[];
  }[];
  valuationDrivers: string[];
  shariahValuationNote: string;
  aiAuditorVerdict: string;
  generatedAt: string;
}

export type AssistantWorkerRole =
  | 'PITCH_ARCHITECT'
  | 'INVESTOR_OUTREACH'
  | 'SDG_STRATEGIST'
  | 'SHARIAH_FINANCIAL_AUDITOR';

export interface AssistantWorkerDeliverable {
  title: string;
  workerRoleLabel: string;
  checklistSteps: { id: string; label: string; completed: boolean }[];
  draftArtifactTitle: string;
  draftArtifact: string;
  recommendedInvestors?: { name: string; region: string; contract: string; reason: string }[];
  suggestedTab?: 'dashboard' | 'investors' | 'pitch-deck-ai' | 'blockchain' | 'portfolio';
  suggestedActionLabel?: string;
}

export interface AssistantWorkerMessage {
  id: string;
  sender: 'user' | 'worker';
  role?: AssistantWorkerRole;
  content: string;
  timestamp: string;
  deliverable?: AssistantWorkerDeliverable;
  generatedBy?: string;
}

export interface AssistantWorkerExecuteInput {
  taskPrompt: string;
  workerRole: AssistantWorkerRole;
  activeTab: string;
  selectedProject?: {
    title: string;
    industry: string;
    contractType: string;
    targetAmountUsd: number;
    currentRaisedUsd: number;
    expectedAnnualReturn: string;
    unSdgGoals?: string[];
  };
  topInvestors?: {
    name: string;
    type: string;
    region: string;
    sectors: string[];
    preferredContracts: string[];
    sdgFocus: string[];
  }[];
  portfolioSummary?: {
    totalInvestedUsd: number;
    activeProjectsCount: number;
  };
  conversationHistory?: { sender: 'user' | 'worker'; content: string }[];
}


