import { getApiErrorMessage } from '@/lib/api';
import { useApiQuery } from '@/lib/useApiQuery';
import { useAppStore } from '@/stores/useAppStore';
import { dailyReportService } from '../services/dailyReportService';
import type { DailyReport, DailyReportInput } from '../types';
import { exportDailyReportToPdf } from '../utils/exportDailyReportPdf';

export function useDailyReports() {
  const dataVersion = useAppStore((s) => s.dataVersion);
  const bumpDataVersion = useAppStore((s) => s.bumpDataVersion);
  const showToast = useAppStore((s) => s.showToast);

  const { data: cachedReports, isLoading } = useApiQuery<DailyReport[]>(
    '/daily-reports',
    {
      auth: false,
      refreshKey: dataVersion,
      onError: (error) => showToast(getApiErrorMessage(error), 'error'),
    }
  );
  const reports = cachedReports ?? [];

  const exportPdf = (report: DailyReport) => {
    exportDailyReportToPdf(report);
    showToast(`PDF ${report.reportCode} berhasil diunduh.`, 'success');
  };

  const createReport = async (
    input: DailyReportInput,
    autoExportPdf = true
  ): Promise<DailyReport | null> => {
    try {
      const created = await dailyReportService.create(input);
      bumpDataVersion();

      if (autoExportPdf) {
        exportDailyReportToPdf(created);
        showToast(
          `Laporan ${created.reportCode} disimpan dan diekspor ke PDF.`,
          'success'
        );
      } else {
        showToast(
          `Laporan ${created.reportCode} berhasil disimpan.`,
          'success'
        );
      }

      return created;
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
      return null;
    }
  };

  const updateReport = async (
    id: string,
    input: DailyReportInput,
    autoExportPdf = true
  ): Promise<DailyReport | null> => {
    try {
      const updated = await dailyReportService.update(id, input);
      bumpDataVersion();

      if (autoExportPdf) {
        exportDailyReportToPdf(updated);
        showToast(
          `Laporan ${updated.reportCode} diperbarui dan diekspor ke PDF.`,
          'success'
        );
      } else {
        showToast('Laporan harian berhasil diperbarui.', 'success');
      }

      return updated;
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
      return null;
    }
  };

  const deleteReport = async (id: string, code: string) => {
    try {
      await dailyReportService.remove(id);
      bumpDataVersion();
      showToast(`Laporan ${code} dihapus.`, 'info');
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
    }
  };

  return {
    reports,
    isLoading,
    createReport,
    updateReport,
    deleteReport,
    exportPdf,
  };
}
