import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { DailyReport, DailyTaskStatus } from '../types';
import { parseReportPoints } from './reportSections';

const STATUS_LABEL: Record<DailyTaskStatus, string> = {
  SELESAI: 'Selesai',
  PROGRES: 'Progres',
  TERTUNDA: 'Tertunda',
};

function drawPointSection(
  doc: jsPDF,
  title: string,
  value: string | null | undefined,
  startY: number,
  pageWidth: number
): number {
  const pageHeight = doc.internal.pageSize.getHeight();
  let cursorY = startY;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(13, 104, 63);
  doc.text(title, 14, cursorY);

  cursorY += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(17, 24, 39);

  const points = parseReportPoints(value);
  if (points.length === 0) {
    doc.text('-', 14, cursorY);
    return cursorY + 8;
  }

  points.forEach((point) => {
    const lines = doc.splitTextToSize(point, pageWidth - 36);
    const blockHeight = lines.length * 4.8;

    if (cursorY + blockHeight > pageHeight - 20) {
      doc.addPage();
      cursorY = 20;
    }

    doc.setFillColor(13, 104, 63);
    doc.circle(15.5, cursorY - 1.2, 0.6, 'F');
    doc.text(lines, 20, cursorY);
    cursorY += blockHeight + 2.2;
  });

  return cursorY + 3;
}

export function exportDailyReportToPdf(report: DailyReport): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();

  // Header Banner (#0D683F)
  doc.setFillColor(13, 104, 63);
  doc.rect(0, 0, pageWidth, 28, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('GGF GENESYS — DAILY REPORT', 14, 13);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text('PT Great Giant Foods • Daily Activity Report', 14, 20);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(report.reportCode, pageWidth - 14, 13, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Tanggal: ${report.reportDate}`, pageWidth - 14, 20, { align: 'right' });

  // Metadata Box
  doc.setTextColor(17, 24, 39);
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, 34, pageWidth - 28, 24, 2, 2, 'FD');

  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('Nama:', 18, 42);
  doc.text('NIK:', 18, 48);
  doc.text('Departemen:', 18, 54);

  doc.setFont('helvetica', 'normal');
  doc.text(report.authorName, 44, 42);
  doc.text(report.authorNik, 44, 48);
  doc.text(report.department, 44, 54);

  const isSectioned = report.reportFormat === 'sections';

  doc.setFont('helvetica', 'bold');
  doc.text('Shift:', 115, 42);
  doc.text(isSectioned ? 'Format:' : 'Total Aktivitas:', 115, 48);

  doc.setFont('helvetica', 'normal');
  doc.text(report.shift, 145, 42);
  doc.text(isSectioned ? 'Ringkasan Poin' : `${report.tasks.length} item`, 145, 48);

  let nextY: number;

  if (isSectioned) {
    nextY = 66;
    nextY = drawPointSection(doc, 'Achievement', report.summary, nextY, pageWidth);
    nextY = drawPointSection(doc, 'Kendala', report.issues, nextY, pageWidth);
    nextY = drawPointSection(
      doc,
      'Yang dikerjakan hari ini',
      report.nextDayPlan,
      nextY,
      pageWidth
    );
    nextY += 6;
  } else {
    // Ringkasan Harian
    let cursorY = 66;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(13, 104, 63);
    doc.text('Ringkasan Harian', 14, cursorY);

    cursorY += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(17, 24, 39);
    const summaryLines = doc.splitTextToSize(report.summary || '-', pageWidth - 28);
    doc.text(summaryLines, 14, cursorY);
    cursorY += summaryLines.length * 4.8 + 5;

    // Tabel Aktivitas
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(13, 104, 63);
    doc.text('Daftar Aktivitas', 14, cursorY);

    autoTable(doc, {
      startY: cursorY + 3,
      head: [['No', 'Waktu', 'Aktivitas', 'Lokasi', 'Status']],
      body: report.tasks.map((task, idx) => [
        String(idx + 1),
        task.timeSlot,
        task.activity,
        task.location,
        STATUS_LABEL[task.status],
      ]),
      styles: {
        fontSize: 8.5,
        cellPadding: 3,
        textColor: [17, 24, 39],
        lineColor: [226, 232, 240],
        lineWidth: 0.2,
      },
      headStyles: {
        fillColor: [13, 104, 63],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      columnStyles: {
        0: { cellWidth: 10, halign: 'center' },
        1: { cellWidth: 28 },
        2: { cellWidth: 'auto' },
        3: { cellWidth: 36 },
        4: { cellWidth: 22, halign: 'center' },
      },
      margin: { left: 14, right: 14 },
    });

    const tableEndY = (doc as unknown as { lastAutoTable?: { finalY: number } })
      .lastAutoTable?.finalY ?? cursorY + 30;

    nextY = tableEndY + 10;
    if (nextY > 245) {
      doc.addPage();
      nextY = 20;
    }

    // Kendala / Catatan
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(13, 104, 63);
    doc.text('Kendala & Catatan', 14, nextY);

    nextY += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(17, 24, 39);
    const issueLines = doc.splitTextToSize(report.issues || '-', pageWidth - 28);
    doc.text(issueLines, 14, nextY);
    nextY += issueLines.length * 4.8 + 6;

    // Rencana Besok
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(13, 104, 63);
    doc.text('Rencana Hari Berikutnya', 14, nextY);

    nextY += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(17, 24, 39);
    const planLines = doc.splitTextToSize(report.nextDayPlan || '-', pageWidth - 28);
    doc.text(planLines, 14, nextY);
    nextY += planLines.length * 4.8 + 14;
  }

  if (nextY > 255) {
    doc.addPage();
    nextY = 25;
  }

  // Signature Block
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text('Dibuat oleh,', 30, nextY);
  doc.text('Diketahui oleh,', pageWidth - 65, nextY);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(17, 24, 39);
  doc.text(report.authorName, 30, nextY + 18);
  doc.text('Atasan Langsung / HSE', pageWidth - 65, nextY + 18);

  const safeCode = report.reportCode.replace(/\//g, '-');
  doc.save(`Daily-Report-${report.reportDate}-${safeCode}.pdf`);
}
