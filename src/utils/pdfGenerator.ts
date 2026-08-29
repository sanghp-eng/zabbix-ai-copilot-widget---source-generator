import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ZabbixProblem, ZabbixHost, ReportType, ReportSummaryMetrics } from '../types';

export interface GeneratePdfOptions {
  reportType: ReportType;
  timeRange: string;
  reportTitle: string;
  companyName: string;
  generatedBy: string;
  targetSla: number;
  calculatedSla: number;
  isSlaBreached: boolean;
  aiReportText: string;
  summaryMetrics: ReportSummaryMetrics;
  problems: ZabbixProblem[];
  hosts: ZabbixHost[];
  voipQualityData: Array<{
    trunk: string;
    jitter: number;
    packetLoss: number;
    mos: number;
    status: string;
  }>;
  slaByGroupData: Array<{
    group: string;
    sla: number;
    target: number;
    incidents: number;
  }>;
}

export function exportIncidentReportPdf(options: GeneratePdfOptions) {
  const {
    reportType,
    timeRange,
    reportTitle,
    companyName,
    generatedBy,
    targetSla,
    calculatedSla,
    isSlaBreached,
    aiReportText,
    summaryMetrics,
    problems,
    hosts,
    voipQualityData,
    slaByGroupData,
  } = options;

  // Initialize jsPDF (A4 format, portrait, millimeters)
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  let currentY = margin;

  // Primary Theme Colors (Zabbix Red & SRE Executive Navy/Purple)
  const primaryColor = [211, 23, 27]; // #D3171B Zabbix Red
  const darkNavy = [22, 25, 31]; // #16191F
  const accentPurple = [139, 92, 246]; // #8B5CF6
  const textDark = [30, 35, 45];
  const textMuted = [100, 110, 125];
  const borderGray = [220, 224, 230];

  // Helper for drawing clean section titles
  const drawSectionHeader = (title: string, yPos: number, iconLabel: string = '■') => {
    // Check for page overflow
    if (yPos > pageHeight - 35) {
      doc.addPage();
      yPos = margin + 10;
    }

    doc.setFillColor(245, 247, 250);
    doc.roundedRect(margin, yPos - 5, pageWidth - margin * 2, 8, 1.5, 1.5, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text(iconLabel, margin + 3, yPos);

    doc.setTextColor(darkNavy[0], darkNavy[1], darkNavy[2]);
    doc.text(title.toUpperCase(), margin + 8, yPos);

    doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
    doc.setLineWidth(0.3);
    doc.line(margin, yPos + 3.5, pageWidth - margin, yPos + 3.5);

    return yPos + 8;
  };

  // ==========================================
  // 1. TOP HEADER BANNER
  // ==========================================
  // Header background bar
  doc.setFillColor(darkNavy[0], darkNavy[1], darkNavy[2]);
  doc.rect(0, 0, pageWidth, 28, 'F');

  // Decorative Zabbix Red top accent stripe
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 0, pageWidth, 3, 'F');

  // Brand Badge
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.roundedRect(margin, 7, 20, 14, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.text('ZABBIX', margin + 2.5, 15);

  // Main Header Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(255, 255, 255);
  doc.text('ZABBIX AI OPERATIONS & INCIDENT REPORT', margin + 25, 13);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(200, 205, 215);
  doc.text('Enterprise SRE Telephony & Infrastructure Health Assessment', margin + 25, 18);

  // Classification Tag
  doc.setFillColor(35, 40, 52);
  doc.roundedRect(pageWidth - margin - 42, 8, 42, 12, 1.5, 1.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(245, 158, 11);
  doc.text('STAKEHOLDER REVIEW', pageWidth - margin - 40, 13);
  doc.setTextColor(160, 170, 185);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.text('CONFIDENTIAL • ITIL COMPLIANT', pageWidth - margin - 40, 17.5);

  currentY = 35;

  // ==========================================
  // 2. DOCUMENT METADATA INFO BOX
  // ==========================================
  doc.setFillColor(250, 251, 253);
  doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
  doc.setLineWidth(0.4);
  doc.roundedRect(margin, currentY, pageWidth - margin * 2, 22, 2, 2, 'FD');

  const metaCol1 = margin + 4;
  const metaCol2 = margin + 70;
  const metaCol3 = margin + 130;

  // Row 1
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text('REPORT TITLE:', metaCol1, currentY + 5.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.text(reportTitle.length > 32 ? reportTitle.substring(0, 32) + '...' : reportTitle, metaCol1 + 22, currentY + 5.5);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text('COMPANY / ORG:', metaCol2, currentY + 5.5);
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.text(companyName, metaCol2 + 25, currentY + 5.5);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text('GENERATED AT:', metaCol3, currentY + 5.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.text(new Date().toLocaleString(), metaCol3 + 23, currentY + 5.5);

  // Row 2
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text('SCOPE / TIME:', metaCol1, currentY + 11.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.text(timeRange === '24h' ? 'Last 24 Hours' : timeRange === '7d' ? 'Last 7 Days' : 'Real-time Active State', metaCol1 + 22, currentY + 11.5);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text('AUDIT LEAD:', metaCol2, currentY + 11.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.text(generatedBy, metaCol2 + 25, currentY + 11.5);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text('REPORT TYPE:', metaCol3, currentY + 11.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.text(reportType.toUpperCase(), metaCol3 + 23, currentY + 11.5);

  // Row 3 (Status Badge)
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text('SLA STATUS:', metaCol1, currentY + 17.5);

  if (isSlaBreached) {
    doc.setFillColor(254, 226, 226);
    doc.roundedRect(metaCol1 + 22, currentY + 13.5, 38, 5.5, 1, 1, 'F');
    doc.setTextColor(185, 28, 28);
    doc.setFont('helvetica', 'bold');
    doc.text(`BREACHED (${calculatedSla.toFixed(2)}%)`, metaCol1 + 24, currentY + 17.5);
  } else {
    doc.setFillColor(220, 252, 231);
    doc.roundedRect(metaCol1 + 22, currentY + 13.5, 38, 5.5, 1, 1, 'F');
    doc.setTextColor(21, 128, 61);
    doc.setFont('helvetica', 'bold');
    doc.text(`COMPLIANT (${calculatedSla.toFixed(2)}%)`, metaCol1 + 24, currentY + 17.5);
  }

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text(`Target SLA: ${targetSla.toFixed(2)}% | Total Hosts: ${hosts.length} (${summaryMetrics.healthyHosts} Available, ${summaryMetrics.degradedHosts} Degraded)`, metaCol2, currentY + 17.5);

  currentY += 28;

  // ==========================================
  // 3. EXECUTIVE SCORECARD TABLE (KPIs)
  // ==========================================
  currentY = drawSectionHeader('1. Executive Infrastructure & Incident Scorecard', currentY, '●');

  autoTable(doc, {
    startY: currentY,
    head: [['OVERALL SLA', 'ACTIVE INCIDENTS', 'MTTA (RESPONSE)', 'MTTR (REMEDIATION)', 'HOST STATUS', 'AI COPILOT RATE']],
    body: [
      [
        `${calculatedSla.toFixed(2)}%\nTarget: ${targetSla}%`,
        `${problems.length} Alerts\n(${summaryMetrics.disasterCount} Disaster, ${summaryMetrics.highCount} High)`,
        `${summaryMetrics.mttaMinutes} min\n(Industry Avg: 15m)`,
        `${summaryMetrics.mttrMinutes} min\n(Target: <30m)`,
        `${summaryMetrics.healthyHosts}/${hosts.length} Up\n(${summaryMetrics.degradedHosts} Degraded)`,
        `${summaryMetrics.aiTriagedPercentage}%\n(4 SOPs Injected)`
      ]
    ],
    theme: 'grid',
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
      halign: 'center',
    },
    bodyStyles: {
      fontSize: 8.5,
      halign: 'center',
      textColor: [15, 23, 42],
      fontStyle: 'bold',
      lineColor: [226, 232, 240],
      cellPadding: 3,
    },
    margin: { left: margin, right: margin },
  });

  currentY = (doc as any).lastAutoTable.finalY + 6;

  // ==========================================
  // 4. AI EXECUTIVE SUMMARY & SRE ASSESSMENT
  // ==========================================
  currentY = drawSectionHeader('2. AI Executive Assessment & Root Cause Drilldown', currentY, '●');

  // Strip Markdown markers for clean PDF printing
  const cleanSummaryText = aiReportText
    ? aiReportText
        .replace(/###\s+/g, '\n■ ')
        .replace(/\*\*/g, '')
        .replace(/\*/g, '')
        .replace(/`([^`]+)`/g, '$1')
        .replace(/---/g, '\n────────────────────────────────────────')
    : 'No AI summary generated for this session.';

  const splitSummary = doc.splitTextToSize(cleanSummaryText, pageWidth - margin * 2 - 6);

  // Background card for AI Executive Summary
  const textHeight = Math.min(splitSummary.length * 4.2 + 6, 85);
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(199, 210, 254);
  doc.setLineWidth(0.3);
  doc.roundedRect(margin, currentY, pageWidth - margin * 2, textHeight, 2, 2, 'FD');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(30, 41, 59);

  let textY = currentY + 5;
  for (let i = 0; i < splitSummary.length; i++) {
    if (textY > currentY + textHeight - 4) {
      doc.text('... [Refer to online dashboard for complete live analysis]', margin + 4, textY);
      break;
    }
    const line = splitSummary[i];
    if (line.startsWith('■')) {
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    } else {
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(30, 41, 59);
    }
    doc.text(line, margin + 4, textY);
    textY += 3.8;
  }

  currentY += textHeight + 6;

  // ==========================================
  // 5. SLA COMPLIANCE BY INFRASTRUCTURE TIER
  // ==========================================
  currentY = drawSectionHeader('3. Infrastructure Tier SLA Performance Breakdown', currentY, '●');

  autoTable(doc, {
    startY: currentY,
    head: [['INFRASTRUCTURE TIER / GROUP', 'MEASURED SLA', 'TARGET SLA', 'ACTIVE ALERTS', 'HEALTH STATUS', 'RISK LEVEL']],
    body: slaByGroupData.map((tier) => [
      tier.group,
      `${tier.sla.toFixed(2)}%`,
      `${tier.target.toFixed(2)}%`,
      tier.incidents.toString(),
      tier.sla < tier.target ? 'DEGRADED' : 'OPTIMAL',
      tier.sla < tier.target ? 'HIGH RISK' : 'NORMAL',
    ]),
    theme: 'striped',
    headStyles: {
      fillColor: [71, 85, 105],
      textColor: [255, 255, 255],
      fontSize: 8,
      fontStyle: 'bold',
    },
    bodyStyles: {
      fontSize: 8,
      textColor: [30, 41, 59],
    },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 45 },
      1: { halign: 'center' },
      2: { halign: 'center' },
      3: { halign: 'center' },
      4: { halign: 'center', fontStyle: 'bold' },
      5: { halign: 'center', fontStyle: 'bold' },
    },
    didParseCell: (data) => {
      if (data.section === 'body') {
        if (data.column.index === 4) {
          if (data.cell.raw === 'DEGRADED') {
            data.cell.styles.textColor = [220, 38, 38];
          } else {
            data.cell.styles.textColor = [22, 163, 74];
          }
        }
        if (data.column.index === 5 && data.cell.raw === 'HIGH RISK') {
          data.cell.styles.textColor = [220, 38, 38];
        }
      }
    },
    margin: { left: margin, right: margin },
  });

  currentY = (doc as any).lastAutoTable.finalY + 6;

  // ==========================================
  // 6. AVAYA TELEPHONY & VOIP TRUNK MATRIX
  // ==========================================
  currentY = drawSectionHeader('4. Avaya Telephony & VoIP SIP Trunk Quality Matrix', currentY, '●');

  autoTable(doc, {
    startY: currentY,
    head: [['SIP TRUNK / MEDIA GATEWAY', 'PACKET JITTER', 'PACKET LOSS', 'MOS SCORE', 'QoS STATUS', 'SRE RUNBOOK ACTION']],
    body: voipQualityData.map((v) => [
      v.trunk,
      `${v.jitter} ms`,
      `${v.packetLoss}%`,
      `${v.mos} / 5.0`,
      v.status,
      v.jitter > 30 ? 'Adjust Jitter Buffer (SOP-AVAYA-102)' : 'Nominal Quality',
    ]),
    theme: 'grid',
    headStyles: {
      fillColor: [217, 119, 6], // Amber 600
      textColor: [255, 255, 255],
      fontSize: 8,
      fontStyle: 'bold',
    },
    bodyStyles: {
      fontSize: 7.5,
    },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 50 },
      1: { halign: 'center' },
      2: { halign: 'center' },
      3: { halign: 'center', fontStyle: 'bold' },
      4: { halign: 'center', fontStyle: 'bold' },
    },
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 4) {
        if (data.cell.raw === 'DEGRADED') {
          data.cell.styles.textColor = [220, 38, 38];
        } else {
          data.cell.styles.textColor = [22, 163, 74];
        }
      }
    },
    margin: { left: margin, right: margin },
  });

  currentY = (doc as any).lastAutoTable.finalY + 6;

  // ==========================================
  // 7. ACTIVE INCIDENT LOG TABLE
  // ==========================================
  currentY = drawSectionHeader('5. Active Infrastructure Incident Details', currentY, '●');

  autoTable(doc, {
    startY: currentY,
    head: [['SEVERITY', 'TIME', 'HOST & IP', 'INCIDENT DESCRIPTION / TRIGGER', 'DURATION', 'VALUE', 'ACK']],
    body: problems.map((p) => [
      p.severity,
      p.time,
      `${p.host}\n${p.ip}`,
      p.name,
      p.duration,
      p.value,
      p.acknowledged ? 'YES' : 'NO',
    ]),
    theme: 'striped',
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: [255, 255, 255],
      fontSize: 8,
      fontStyle: 'bold',
    },
    bodyStyles: {
      fontSize: 7.5,
      textColor: [30, 41, 59],
    },
    columnStyles: {
      0: { fontStyle: 'bold', halign: 'center', cellWidth: 24 },
      1: { cellWidth: 18 },
      2: { fontStyle: 'bold', cellWidth: 32 },
      3: { cellWidth: 55 },
      4: { halign: 'center', cellWidth: 20 },
      5: { fontStyle: 'bold', halign: 'center', cellWidth: 18 },
      6: { halign: 'center', cellWidth: 15 },
    },
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 0) {
        if (data.cell.raw === 'DISASTER') {
          data.cell.styles.textColor = [220, 38, 38];
          data.cell.styles.fontStyle = 'bold';
        } else if (data.cell.raw === 'HIGH') {
          data.cell.styles.textColor = [234, 88, 12];
          data.cell.styles.fontStyle = 'bold';
        } else if (data.cell.raw === 'AVERAGE') {
          data.cell.styles.textColor = [217, 119, 6];
        }
      }
    },
    margin: { left: margin, right: margin },
  });

  currentY = (doc as any).lastAutoTable.finalY + 8;

  // ==========================================
  // 8. STAKEHOLDER SIGN-OFF MATRIX
  // ==========================================
  if (currentY > pageHeight - 40) {
    doc.addPage();
    currentY = margin + 10;
  }

  currentY = drawSectionHeader('6. Stakeholder Review & Governance Sign-off', currentY, '●');

  autoTable(doc, {
    startY: currentY,
    head: [['PREPARED BY (SRE LEAD)', 'REVIEWED BY (INFRA MANAGER)', 'APPROVED BY (CTO / VP OF ENG)']],
    body: [
      [
        `Signature: __________________\nName: ${generatedBy}\nDate: ${new Date().toLocaleDateString()}`,
        `Signature: __________________\nName: Infrastructure Lead\nDate: ${new Date().toLocaleDateString()}`,
        `Signature: __________________\nName: Chief Technology Officer\nDate: ${new Date().toLocaleDateString()}`
      ]
    ],
    theme: 'grid',
    headStyles: {
      fillColor: [71, 85, 105],
      textColor: [255, 255, 255],
      fontSize: 8,
      fontStyle: 'bold',
      halign: 'center',
    },
    bodyStyles: {
      fontSize: 7.5,
      lineColor: [203, 213, 225],
      cellPadding: 4,
    },
    margin: { left: margin, right: margin },
  });

  // ==========================================
  // 9. RUNNING PAGE FOOTERS & NUMBERING
  // ==========================================
  const totalPages = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);

    // Top subtle running line (except page 1)
    if (i > 1) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
      doc.text(`Zabbix Incident & SLA Report — ${companyName}`, margin, 8);
      doc.text(`CONFIDENTIAL`, pageWidth - margin - 22, 8);
      doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
      doc.setLineWidth(0.2);
      doc.line(margin, 10, pageWidth - margin, 10);
    }

    // Bottom Running Footer
    doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
    doc.setLineWidth(0.3);
    doc.line(margin, pageHeight - 10, pageWidth - margin, pageHeight - 10);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
    doc.text(
      `Generated by Zabbix AI Operations Copilot • ISO/IEC 20000 & ITIL SRE Standard`,
      margin,
      pageHeight - 6
    );
    doc.text(
      `Page ${i} of ${totalPages}`,
      pageWidth - margin - 18,
      pageHeight - 6
    );
  }

  // Save the generated document
  const fileName = `zabbix_report_${reportType}_${new Date().toISOString().slice(0, 10)}.pdf`;
  doc.save(fileName);
}
