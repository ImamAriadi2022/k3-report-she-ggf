import { useMemo } from 'react';
import { useAppStore } from '@/stores/useAppStore';
import { dailyReportService } from '../services/dailyReportService';
import type { DailyReport, DailyReportInput } from '../types';
import { exportDailyReportToPdf } from '../utils/exportDailyReportPdf';

export function useDailyReports() {
  const dataVersion = useAppStore((s) => s.dataVersion);
  const bumpDataVersion = useAppStore((s) => s.bumpDataVersion);
  const showToast = useAppStore((s) => s.showToast);

  const reports = useMemo(() => {
    void dataVersion;
    return dailyReportService.getAll();
  }, [dataVersion]);

  const exportPdf = (report: DailyReport) => {
    exportDailyReportToPdf(report);
    showToast(`PDF ${report.reportCode} berhasil diunduh.`, 'success');
  };

  const createReport = (input: DailyReportInput, autoExportPdf = true) => {
    const created = dailyReportService.create(input);
    bumpDataVersion();
    if (autoExportPdf) {
      exportDailyReportToPdf(created);
      showToast(
        `Laporan ${created.reportCode} disimpan dan diekspor ke PDF.`,
        'success'
      );
    } else {
      showToast(`Laporan ${created.reportCode} berhasil disimpan.`, 'success');
    }
    return created;
  };

  const updateReport = (
    id: string,
    input: DailyReportInput,
    autoExportPdf = true
  ) => {
    const updated = dailyReportService.update(id, input);
    bumpDataVersion();
    if (updated && autoExportPdf) {
      exportDailyReportToPdf(updated);
      showToast(
        `Laporan ${updated.reportCode} diperbarui dan diekspor ke PDF.`,
        'success'
      );
    } else {
      showToast('Laporan harian berhasil diperbarui.', 'success');
    }
    return updated;
  };

  const deleteReport = (id: string, code: string) => {
    dailyReportService.remove(id);
    bumpDataVersion();
    showToast(`Laporan ${code} dihapus.`, 'info');
  };

  return {
    reports,
    createReport,
    updateReport,
    deleteReport,
    exportPdf,
  };
}
