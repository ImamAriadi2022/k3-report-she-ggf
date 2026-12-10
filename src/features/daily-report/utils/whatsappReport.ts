import type { DailyReport, DailyTaskStatus } from '../types';
import { parseReportPoints } from './reportSections';

const STATUS_LABEL: Record<DailyTaskStatus, string> = {
  SELESAI: 'Selesai',
  PROGRES: 'Progres',
  TERTUNDA: 'Tertunda',
};

function formatPoints(value?: string | null): string {
  const points = parseReportPoints(value);
  return points.length > 0 ? points.map((point) => `• ${point}`).join('\n') : '-';
}

/**
 * Nomor WhatsApp PM tujuan laporan.
 * Format internasional tanpa tanda "+" atau spasi, contoh: 6282225676843.
 * Dapat dioverride lewat env VITE_PM_WHATSAPP_NUMBER.
 */
export const PM_WHATSAPP_NUMBER =
  import.meta.env.VITE_PM_WHATSAPP_NUMBER?.replace(/\D/g, '') ||
  '6282225676843';

export const PM_WHATSAPP_DISPLAY = `+${PM_WHATSAPP_NUMBER}`;

export function buildDailyReportMessage(report: DailyReport): string {
  const header = [
    '*LAPORAN HARIAN HSE*',
    `Kode: ${report.reportCode}`,
    `Tanggal: ${report.reportDate}`,
    `Pelapor: ${report.authorName} (${report.authorNik})`,
    `Departemen: ${report.department}`,
    `Shift: ${report.shift}`,
  ];

  if (report.reportFormat === 'sections') {
    return [
      ...header,
      '',
      '*Achievement*',
      formatPoints(report.summary),
      '',
      '*Kendala*',
      formatPoints(report.issues),
      '',
      '*Yang dikerjakan hari ini*',
      formatPoints(report.nextDayPlan),
    ].join('\n');
  }

  const tasks = report.tasks
    .map(
      (task, index) =>
        `${index + 1}. ${task.timeSlot} — ${task.activity} [${STATUS_LABEL[task.status]}] (${task.location})`
    )
    .join('\n');

  return [
    ...header,
    '',
    '*Ringkasan*',
    report.summary,
    '',
    '*Aktivitas*',
    tasks || '-',
    '',
    '*Kendala & Catatan*',
    report.issues || '-',
    '',
    '*Rencana Hari Berikutnya*',
    report.nextDayPlan || '-',
  ].join('\n');
}

function openWhatsApp(message: string): void {
  const text = encodeURIComponent(message);
  window.open(
    `https://wa.me/${PM_WHATSAPP_NUMBER}?text=${text}`,
    '_blank',
    'noopener,noreferrer'
  );
}

/** Kirim seluruh isi laporan ke PM lewat WhatsApp. */
export function sendDailyReportToPm(report: DailyReport): void {
  openWhatsApp(buildDailyReportMessage(report));
}

/** Buka chat langsung dengan PM tanpa isi laporan. */
export function chatWithPm(): void {
  openWhatsApp('Halo PM, saya ingin melaporkan progres pekerjaan saya.');
}
