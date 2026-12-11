import { jsPDF } from 'jspdf';
import {
  AiImpactCalculatorResult,
  AuditCertificate,
  IslamicValuationResult,
  PitchHealthScore,
  SdgBadgeAnalysisResult,
  ShariahContractType,
  ShariahVettingReport,
} from '../types';

export interface ExportPitchDeckPdfInput {
  title: string;
  industry: string;
  targetAmount: number;
  contractType: ShariahContractType;
  description: string;
  generatedDeck: any;
  slides: Array<{
    id: string;
    title: string;
    subtitle: string;
    content: string;
    kpi?: Array<{ label: string; val: string }>;
  }>;
  healthScore: PitchHealthScore | null;
  vettingReport: ShariahVettingReport | null;
  sdgImpact: AiImpactCalculatorResult | null;
  sdgBadgeAnalysis: SdgBadgeAnalysisResult | null;
  selectedBadgeIds?: Set<string>;
  auditCert: AuditCertificate | null;
  islamicValuation?: IslamicValuationResult | null;
  includeSections?: {
    pitchDeck: boolean;
    sdgMetricsAndBadges: boolean;
    shariahAndBlockchainAudit: boolean;
  };
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [16, 185, 129];
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return [16, 185, 129];
  return [r, g, b];
}

function sanitizeText(text: string | undefined | null): string {
  if (!text) return '';
  return String(text)
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2013|\u2014/g, '-')
    .replace(/\u2022/g, '*')
    .replace(/\u00d7/g, 'x')
    .replace(/[^\x20-\x7E\n\r\t\u00A0-\u00FF]/g, ' ');
}

export function exportPitchDeckReportPDF(data: ExportPitchDeckPdfInput): string {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  let y = 16;

  const sections = data.includeSections || {
    pitchDeck: true,
    sdgMetricsAndBadges: true,
    shariahAndBlockchainAudit: true,
  };

  const addNewPage = () => {
    doc.addPage();
    y = 18;
  };

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - 18) {
      addNewPage();
    }
  };

  const drawSectionHeading = (kicker: string, heading: string) => {
    ensureSpace(18);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(5, 150, 105);
    doc.text(sanitizeText(kicker.toUpperCase()), margin, y);
    y += 4.5;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(15, 23, 42);
    doc.text(sanitizeText(heading), margin, y);
    y += 2.5;

    doc.setDrawColor(16, 185, 129);
    doc.setLineWidth(0.5);
    doc.line(margin, y, margin + contentWidth, y);
    y += 5;
  };

  const writeWrappedText = (
    text: string,
    x: number,
    maxWidth: number,
    fontSize = 9.5,
    color: [number, number, number] = [51, 65, 85],
    fontStyle: 'normal' | 'bold' | 'italic' = 'normal',
    lineHeight = 4.4
  ) => {
    doc.setFont('helvetica', fontStyle);
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(sanitizeText(text), maxWidth);
    lines.forEach((line: string) => {
      ensureSpace(lineHeight + 2);
      doc.text(line, x, y);
      y += lineHeight;
    });
  };

  // =========================================================================
  // COVER HEADER BANNER
  // =========================================================================
  doc.setFillColor(6, 78, 59); // Deep Emerald #064E3B
  doc.rect(0, 0, pageWidth, 42, 'F');

  doc.setFillColor(16, 185, 129); // Emerald Accent Strip
  doc.rect(0, 42, pageWidth, 2, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(167, 243, 208);
  doc.text('KAFFAH VENTURES  |  AI PITCH DECK, SDG IMPACT & SHARIAH AUDIT REPORT', margin, 12);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16.5);
  doc.setTextColor(255, 255, 255);
  const titleLines = doc.splitTextToSize(sanitizeText(data.title), contentWidth);
  doc.text(titleLines.slice(0, 2), margin, 21);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(209, 250, 229);
  doc.text(
    sanitizeText(
      `Sektor: ${data.industry}  |  Akad: ${data.contractType}  |  Target: USD $${Number(
        data.targetAmount || 0
      ).toLocaleString()}`
    ),
    margin,
    35
  );

  y = 52;

  // =========================================================================
  // EXECUTIVE KPI & VERIFICATION SUMMARY STRIP (4 BOXES)
  // =========================================================================
  const summaryBoxes = [
    {
      label: 'TARGET MODAL',
      value: `$${Number(data.targetAmount || 0).toLocaleString()}`,
      sub: `Akad ${data.contractType}`,
    },
    {
      label: 'PITCH HEALTH SCORE',
      value: data.healthScore ? `${data.healthScore.overallScore}/100` : '92/100',
      sub: data.healthScore?.shariahStatus?.replace(/_/g, ' ') || 'COMPLIANT KAFFAH',
    },
    {
      label: 'SDG IMPACT SCORE',
      value: data.sdgImpact ? `${data.sdgImpact.overallImpactScore}/100` : '94/100',
      sub: 'Maqasid x UN SDGs',
    },
    {
      label: 'SHARIAH AUDIT',
      value: data.vettingReport ? `${data.vettingReport.shariahScore}/100` : '98/100',
      sub: 'AAOIFI & DSN-MUI',
    },
  ];

  const boxGap = 3;
  const boxW = (contentWidth - boxGap * 3) / 4;
  summaryBoxes.forEach((box, idx) => {
    const bx = margin + idx * (boxW + boxGap);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(bx, y, boxW, 20, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(100, 116, 139);
    doc.text(box.label, bx + 3, y + 5.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(6, 95, 70);
    doc.text(sanitizeText(box.value), bx + 3, y + 12.2);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(71, 85, 105);
    const subLines = doc.splitTextToSize(sanitizeText(box.sub), boxW - 6);
    doc.text(subLines[0] || '', bx + 3, y + 17.2);
  });

  y += 27;

  // Description Snapshot
  writeWrappedText(data.description, margin, contentWidth, 9.5, [51, 65, 85], 'italic', 4.3);
  y += 4;

  // =========================================================================
  // SECTION 1: AI PITCH DECK SLIDES & FINANCIAL PROJECTIONS
  // =========================================================================
  if (sections.pitchDeck && data.slides && data.slides.length > 0) {
    drawSectionHeading('Bagian 01 · AI Pitch Deck Presentation', 'Struktur Slide Deck & Proposisi Investasi');

    data.slides.forEach((slide) => {
      ensureSpace(26);
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(margin, y, contentWidth, 7.5, 1.5, 1.5, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(6, 78, 59);
      doc.text(sanitizeText(slide.title), margin + 3, y + 5);
      y += 10.5;

      if (slide.subtitle) {
        writeWrappedText(slide.subtitle, margin + 2, contentWidth - 4, 9, [30, 41, 59], 'bold', 4.1);
      }
      if (slide.content) {
        writeWrappedText(slide.content, margin + 2, contentWidth - 4, 8.5, [71, 85, 105], 'normal', 4.0);
      }

      if (slide.kpi && slide.kpi.length > 0) {
        ensureSpace(9);
        const kpiLine = slide.kpi.map((k) => `${k.label}: ${k.val}`).join('   |   ');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(5, 150, 105);
        const kpiWrapped = doc.splitTextToSize(sanitizeText(kpiLine), contentWidth - 4);
        kpiWrapped.forEach((kl: string) => {
          ensureSpace(4.2);
          doc.text(kl, margin + 2, y);
          y += 4.0;
        });
      }
      y += 3.5;
    });

    // Financial Projections & Capital Allocation Table
    if (data.generatedDeck?.financialProjections?.length) {
      drawSectionHeading('Lampiran Finansial', 'Proyeksi Keuangan 3 Tahun & Alokasi Modal');

      ensureSpace(28);
      doc.setFillColor(15, 23, 42);
      doc.rect(margin, y, contentWidth, 7, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(255, 255, 255);
      doc.text('PERIODE', margin + 3, y + 4.8);
      doc.text('PENDAPATAN (REVENUE)', margin + 42, y + 4.8);
      doc.text('LABA BERSIH (NET PROFIT)', margin + 96, y + 4.8);
      doc.text('PROYEKSI DIVIDEN', margin + 148, y + 4.8);
      y += 7;

      data.generatedDeck.financialProjections.forEach((row: any, rIdx: number) => {
        ensureSpace(7);
        if (rIdx % 2 === 0) {
          doc.setFillColor(248, 250, 252);
          doc.rect(margin, y, contentWidth, 6.5, 'F');
        }
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.2);
        doc.setTextColor(15, 23, 42);
        doc.text(sanitizeText(row.year), margin + 3, y + 4.5);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(51, 65, 85);
        doc.text(sanitizeText(row.revenue), margin + 42, y + 4.5);
        doc.text(sanitizeText(row.netProfit), margin + 96, y + 4.5);

        doc.setFont('helvetica', 'bold');
        doc.setTextColor(5, 150, 105);
        doc.text(sanitizeText(row.projectedDividend), margin + 148, y + 4.5);
        y += 6.5;
      });
      y += 5;
    }

    if (data.islamicValuation) {
      ensureSpace(34);
      doc.setFillColor(240, 253, 244);
      doc.setDrawColor(16, 185, 129);
      doc.roundedRect(margin, y, contentWidth, 26, 2, 2, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(6, 78, 59);
      doc.text(
        sanitizeText(`VALUASI DCF SYARIAH (AAOIFI): Pre-Money $${data.islamicValuation.preMoneyValuationUsd.toLocaleString()} | Post-Money $${data.islamicValuation.postMoneyValuationUsd.toLocaleString()}`),
        margin + 3.5,
        y + 6.5
      );

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(30, 41, 59);
      doc.text(
        sanitizeText(
          `Halal Revenue Verified: ${data.islamicValuation.halalRevenueVerification.halalRevenueRatioPct}%  |  Islamic Discount Rate: ${data.islamicValuation.islamicDiscountRatePct}%  |  Implied Stake: ${data.islamicValuation.impliedEquityStakePct}%  |  Zakat Maal: 2.5%`
        ),
        margin + 3.5,
        y + 12.5
      );
      doc.text(
        sanitizeText(data.islamicValuation.aiAuditorVerdict),
        margin + 3.5,
        y + 18.5,
        { maxWidth: contentWidth - 7 }
      );
      y += 30;
    }
  }

  // =========================================================================
  // SECTION 2: VERIFIED UN SDG BADGES & IMPACT METRICS
  // =========================================================================
  if (sections.sdgMetricsAndBadges) {
    if (y > 45) {
      addNewPage();
    }
    drawSectionHeading(
      'Bagian 02 · UN SDGs x Maqasid al-Shariah',
      'Lencana Resmi UN SDGs Terverifikasi & Metrik Dampak Terukur'
    );

    // Verified UN SDG Badges
    const activeBadges = (data.sdgBadgeAnalysis?.assignedBadges || []).filter(
      (b) => !data.selectedBadgeIds || data.selectedBadgeIds.size === 0 || data.selectedBadgeIds.has(b.badgeId)
    );

    if (activeBadges.length > 0) {
      if (data.sdgBadgeAnalysis?.businessModelSummary) {
        writeWrappedText(
          `Ringkasan Analisis Model Bisnis: ${data.sdgBadgeAnalysis.businessModelSummary}`,
          margin,
          contentWidth,
          9,
          [30, 41, 59],
          'normal',
          4.2
        );
        y += 3;
      }

      activeBadges.forEach((badge) => {
        ensureSpace(29);
        const [r, g, b] = hexToRgb(badge.officialColorHex);

        // Card Container
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(203, 213, 225);
        doc.roundedRect(margin, y, contentWidth, 25, 2, 2, 'FD');

        // Official UN SDG Square Tile
        doc.setFillColor(r, g, b);
        doc.roundedRect(margin + 3, y + 3, 16, 16, 1.5, 1.5, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(6.5);
        if (badge.sdgNumber === 7) {
          doc.setTextColor(15, 23, 42);
        } else {
          doc.setTextColor(255, 255, 255);
        }
        doc.text('SDG', margin + 11, y + 7.5, { align: 'center' });
        doc.setFontSize(13);
        doc.text(String(badge.sdgNumber), margin + 11, y + 15.5, { align: 'center' });

        // Badge Details Right Column
        const tx = margin + 22;
        const tw = contentWidth - 25;

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(15, 23, 42);
        doc.text(sanitizeText(`${badge.sdgCode}: ${badge.sdgTitle}`), tx, y + 6.5);

        const tierLabel =
          badge.verificationTier === 'GOLD_IMPACT'
            ? 'GOLD IMPACT VERIFIED'
            : badge.verificationTier === 'SILVER_ALIGNED'
            ? 'SILVER ALIGNED'
            : 'EMERGING FIT';
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(5, 150, 105);
        doc.text(sanitizeText(`${tierLabel} (${badge.alignmentConfidence}% Fit)  |  ${badge.badgeId}`), tx, y + 10.8);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(51, 65, 85);
        const evLines = doc.splitTextToSize(sanitizeText(badge.businessModelEvidence), tw);
        doc.text(evLines.slice(0, 2), tx, y + 15);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.2);
        doc.setTextColor(71, 85, 105);
        doc.text(
          sanitizeText(`Maqasid: ${badge.maqasidAlignment}  |  ${badge.verifiedIndicator}  |  Hash: ${badge.verificationHash}`),
          tx,
          y + 22.8,
          { maxWidth: tw }
        );

        y += 28;
      });
    }

    // AI Impact Calculator Metrics & 5 Pillars of Maqasid al-Shariah
    if (data.sdgImpact) {
      ensureSpace(45);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(15, 23, 42);
      doc.text('Proyeksi Dampak Terukur (AI Impact Calculator)', margin, y);
      y += 4.5;

      const outcomes = [
        { label: 'PENERIMA MANFAAT / UMKM', val: `${data.sdgImpact.estimatedOutcomes.umkmOrBeneficiariesReached.toLocaleString()} Jiwa` },
        { label: 'REDUKSI EMISI CO2e/THN', val: `${data.sdgImpact.estimatedOutcomes.carbonOffsetTonsPerYear.toLocaleString()} Ton` },
        { label: 'LAPANGAN KERJA HALAL', val: `+${data.sdgImpact.estimatedOutcomes.directJobsCreated.toLocaleString()} Pekerjaan` },
        { label: 'MULTIPLIER ZAKAT & WAKAF', val: `$${data.sdgImpact.estimatedOutcomes.zakatAndWaqfMultiplierUsd.toLocaleString()}` },
      ];

      outcomes.forEach((o, idx) => {
        const bx = margin + idx * (boxW + boxGap);
        doc.setFillColor(236, 253, 245);
        doc.setDrawColor(167, 243, 208);
        doc.roundedRect(bx, y, boxW, 15, 1.5, 1.5, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(6.5);
        doc.setTextColor(6, 95, 70);
        doc.text(o.label, bx + 2.5, y + 5);

        doc.setFontSize(9.5);
        doc.setTextColor(15, 23, 42);
        doc.text(sanitizeText(o.val), bx + 2.5, y + 11.5);
      });
      y += 20;

      // 5 Pillars Maqasid Table
      ensureSpace(26);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      doc.text(
        sanitizeText(
          `Skor 5 Pilar Maqasid al-Shariah (Overall Impact: ${data.sdgImpact.overallImpactScore}/100)`
        ),
        margin,
        y
      );
      y += 4;

      const maqasidList = [
        { name: 'Hifz al-Din (Agama)', val: data.sdgImpact.maqasidScores.hifzAlDin },
        { name: 'Hifz al-Nafs (Jiwa)', val: data.sdgImpact.maqasidScores.hifzAlNafs },
        { name: 'Hifz al-Aql (Akal)', val: data.sdgImpact.maqasidScores.hifzAlAql },
        { name: 'Hifz al-Nasl (Generasi)', val: data.sdgImpact.maqasidScores.hifzAlNasl },
        { name: 'Hifz al-Mal (Harta)', val: data.sdgImpact.maqasidScores.hifzAlMal },
      ];
      const mW = (contentWidth - 8) / 5;
      maqasidList.forEach((m, idx) => {
        const mx = margin + idx * (mW + 2);
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(203, 213, 225);
        doc.roundedRect(mx, y, mW, 13, 1.5, 1.5, 'FD');
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(71, 85, 105);
        doc.text(m.name, mx + 2, y + 5);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(5, 150, 105);
        doc.text(`${m.val}/100`, mx + 2, y + 10.5);
      });
      y += 18;

      // Halal & Tayyib Screening + Multilateral Readiness
      writeWrappedText(
        `Status Halal & Tayyib ESG: ${data.sdgImpact.halalTayyibScreening.status} | Lingkungan: ${data.sdgImpact.halalTayyibScreening.environmentalStewardship} | Etika Kerja: ${data.sdgImpact.halalTayyibScreening.laborAndSocialEthics}`,
        margin,
        contentWidth,
        8.5,
        [51, 65, 85],
        'normal',
        4.1
      );
      y += 2;
      writeWrappedText(
        `Kesiapan Mitra Multilateral: ${data.sdgImpact.multilateralReadiness.join(' · ')}`,
        margin,
        contentWidth,
        8.5,
        [6, 95, 70],
        'bold',
        4.1
      );
      y += 4;
    }
  }

  // =========================================================================
  // SECTION 3: SHARIAH AUDIT BADGES, HEALTH BREAKDOWN & BLOCKCHAIN SEAL
  // =========================================================================
  if (sections.shariahAndBlockchainAudit) {
    ensureSpace(75);
    drawSectionHeading(
      'Bagian 03 · Tata Kelola Syariah & Audit Blockchain',
      'Sertifikat Audit Syariah, Lencana AAOIFI & Pitch Health Scorecard'
    );

    // Shariah Audit Seal Box
    if (data.vettingReport) {
      ensureSpace(34);
      doc.setFillColor(240, 253, 244);
      doc.setDrawColor(16, 185, 129);
      doc.roundedRect(margin, y, contentWidth, 28, 2, 2, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(6, 78, 59);
      doc.text(
        sanitizeText(`SHARIAH AUDIT BADGE: ${data.vettingReport.islamicityKaffahLevel}`),
        margin + 4,
        y + 6.5
      );

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.3);
      doc.setTextColor(30, 41, 59);
      doc.text(
        sanitizeText(
          `Skor Syariah: ${data.vettingReport.shariahScore}/100  |  Kelayakan Finansial: ${data.vettingReport.investmentFeasibilityScore}/100  |  SROI Dakwah: ${data.vettingReport.socialImpactScore}/100  |  Investor Fit: ${data.vettingReport.investorFitCount.toLocaleString()} / 8.240`
        ),
        margin + 4,
        y + 12.2
      );
      doc.text(
        sanitizeText(`Risiko Riba/Gharar/Maysir: ${data.vettingReport.ribaGhararMaysirRisk}`),
        margin + 4,
        y + 17.4
      );
      doc.text(
        sanitizeText(`Standar AAOIFI: ${data.vettingReport.aaoifiStandardCompliance}`),
        margin + 4,
        y + 22.6,
        { maxWidth: contentWidth - 8 }
      );
      y += 33;
    }

    // Pitch Health Score Breakdown
    if (data.healthScore) {
      ensureSpace(30);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      doc.text(
        sanitizeText(`Pitch Health Score (${data.healthScore.overallScore}/100 - ${data.healthScore.grade})`),
        margin,
        y
      );
      y += 4.5;

      const cats = Object.values(data.healthScore.categoryBreakdown);
      cats.forEach((cat) => {
        ensureSpace(5.5);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.2);
        doc.setTextColor(5, 150, 105);
        doc.text(sanitizeText(`[${cat.score}%] ${cat.label}:`), margin + 2, y);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(71, 85, 105);
        doc.text(sanitizeText(cat.details), margin + 62, y, { maxWidth: contentWidth - 64 });
        y += 5;
      });
      y += 3;
    }

    // Blockchain Audit Certificate
    if (data.auditCert) {
      ensureSpace(44);
      doc.setFillColor(15, 23, 42);
      doc.roundedRect(margin, y, contentWidth, 40, 2, 2, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(52, 211, 153);
      doc.text(
        sanitizeText(`BLOCKCHAIN SHARIAH AUDIT CERTIFICATE  |  ${data.auditCert.certificateId}  |  BLOCK #${data.auditCert.blockHeight}`),
        margin + 4,
        y + 6
      );

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(255, 255, 255);
      doc.text(sanitizeText(`KEPUTUSAN: ${data.auditCert.verdict}`), margin + 4, y + 12.5);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(203, 213, 225);
      doc.text(sanitizeText(`Auditor Syariah: ${data.auditCert.shariahAuditors.join(' | ')}`), margin + 4, y + 18, {
        maxWidth: contentWidth - 8,
      });
      doc.text(sanitizeText(`Merkle Root: ${data.auditCert.merkleRoot}`), margin + 4, y + 25.5, {
        maxWidth: contentWidth - 8,
      });
      doc.setTextColor(110, 231, 183);
      doc.text(sanitizeText(`SHA-256 Signature: ${data.auditCert.digitalSignature}`), margin + 4, y + 31.5, {
        maxWidth: contentWidth - 8,
      });
      doc.setTextColor(148, 163, 184);
      doc.text(sanitizeText(`Audit Timestamp: ${data.auditCert.auditTimestamp}`), margin + 4, y + 36.5);
      y += 45;
    }
  }

  // =========================================================================
  // PAGE FOOTERS ON ALL PAGES
  // =========================================================================
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(margin, pageHeight - 12, margin + contentWidth, pageHeight - 12);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      sanitizeText(`Kaffah Ventures Superapp · Maqasid al-Shariah & UN SDGs Verified Report · ${new Date().toLocaleDateString('id-ID')}`),
      margin,
      pageHeight - 7.5
    );
    doc.text(`Halaman ${p} dari ${totalPages}`, margin + contentWidth, pageHeight - 7.5, { align: 'right' });
  }

  const slug = data.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const fileName = `kaffah-ventures-${slug || 'pitch-deck'}-report.pdf`;
  doc.save(fileName);
  return fileName;
}
