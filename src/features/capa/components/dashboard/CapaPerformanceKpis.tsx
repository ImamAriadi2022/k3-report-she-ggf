import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Gauge,
  Kanban,
  RotateCcw,
} from 'lucide-react';
import { KpiSummaryGrid, type KpiSummaryCard } from '@/components/dashboard/KpiSummaryGrid';
import type { CapaDashboardAnalytics } from './capaDashboardAnalytics';

interface CapaPerformanceKpisProps {
  analytics: CapaDashboardAnalytics;
  compact?: boolean;
}

const numberFormatter = new Intl.NumberFormat('id-ID');

function formatNumber(value: number) {
  return numberFormatter.format(value);
}

function percentage(value: number, total: number) {
  if (total <= 0) return 0;
  return Math.min(100, Math.round((value / total) * 100));
}

export function CapaPerformanceKpis({
  analytics,
  compact = true,
}: CapaPerformanceKpisProps) {
  const cards: KpiSummaryCard[] = [
    {
      label: 'Total CAPA',
      value: formatNumber(analytics.total),
      hint: 'Sesuai filter aktif',
      info: 'Jumlah seluruh CAPA pada filter aktif. Menunjukkan volume tindak lanjut yang sedang dipantau.',
      badge: 'Filter aktif',
      icon: ClipboardCheck,
      tone: 'amber',
    },
    {
      label: 'CAPA Aktif',
      value: formatNumber(analytics.active),
      hint: 'Belum berstatus CLOSED',
      info: 'CAPA yang belum selesai. Termasuk yang masih open, didelegasikan, dikerjakan, atau menunggu verifikasi.',
      badge: 'Belum CLOSED',
      icon: Kanban,
      tone: 'blue',
      progress: percentage(analytics.active, analytics.total),
    },
    {
      label: 'CAPA Selesai',
      value: formatNumber(analytics.closed),
      hint: 'Status CLOSED',
      info: 'CAPA yang sudah selesai dan ditutup. Menandai tindak lanjut yang telah tuntas.',
      badge: 'CLOSED',
      icon: CheckCircle2,
      tone: 'lime',
      progress: analytics.completionRate,
    },
    {
      label: 'CAPA Overdue',
      value: formatNumber(analytics.overdue),
      hint: 'Melewati tenggat waktu',
      info: 'CAPA aktif yang sudah melewati tanggal tenggat. Perlu percepatan tindak lanjut.',
      badge: 'OVERDUE',
      icon: AlertTriangle,
      tone: 'red',
      progress: percentage(analytics.overdue, analytics.total),
    },
    {
      label: 'Menunggu Verifikasi',
      value: formatNumber(analytics.waitingVerification),
      hint: 'Status NEED_VERIFICATION',
      info: 'CAPA yang bukti perbaikannya sudah dikirim dan menunggu pengecekan. Menunjukkan antrean verifikasi.',
      badge: 'NEED_VERIFICATION',
      icon: ClipboardCheck,
      tone: 'violet',
      progress: percentage(analytics.waitingVerification, analytics.total),
    },
    {
      label: 'Completion Rate',
      value: `${analytics.completionRate}%`,
      hint: 'CAPA closed dibanding total',
      info: 'Persentase CAPA yang sudah closed terhadap seluruh CAPA pada filter aktif. Menunjukkan tingkat penyelesaian.',
      badge: `${formatNumber(analytics.closed)} selesai`,
      icon: Gauge,
      tone: 'lime',
      progress: analytics.completionRate,
    },
    {
      label: 'Rata-rata Penyelesaian',
      value: `${analytics.averageCompletionDays} hari`,
      hint: 'Dari CAPA yang sudah closed',
      info: 'Rata-rata waktu penyelesaian CAPA yang sudah closed. Membantu menilai kecepatan tindak lanjut.',
      badge: 'Hari kerja',
      icon: Clock,
      tone: 'blue',
    },
    {
      label: 'Perlu Revisi',
      value: formatNumber(analytics.revision),
      hint: 'Bukti dikembalikan untuk revisi',
      info: 'CAPA yang bukti perbaikannya dikembalikan untuk diperbaiki. Menandai tindak lanjut yang belum sesuai.',
      badge: 'REVISI',
      icon: RotateCcw,
      tone: 'red',
      progress: percentage(analytics.revision, analytics.total),
    },
  ];

  return <KpiSummaryGrid cards={cards} compact={compact} />;
}
