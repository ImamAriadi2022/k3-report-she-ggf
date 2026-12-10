import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Edit2,
  FileDown,
  FileText,
  MessageCircle,
  Plus,
  Search,
  Send,
  Trash2,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui';
import { useAppStore } from '@/stores/useAppStore';
import { useDailyReports } from '../hooks/useDailyReports';
import type { DailyReport, DailyReportInput, DailyTaskStatus } from '../types';
import { DailyReportFormModal } from '../components/DailyReportFormModal';
import { parseReportPoints } from '../utils/reportSections';
import {
  chatWithPm,
  PM_WHATSAPP_DISPLAY,
  sendDailyReportToPm,
} from '../utils/whatsappReport';

const TASK_STATUS_BADGE: Record<
  DailyTaskStatus,
  { label: string; variant: 'primary' | 'warning' | 'danger' }
> = {
  SELESAI: { label: 'Selesai', variant: 'primary' },
  PROGRES: { label: 'Progres', variant: 'warning' },
  TERTUNDA: { label: 'Tertunda', variant: 'danger' },
};

const SECTION_TONES = {
  emerald: {
    card: 'border-emerald-200 bg-emerald-50/40',
    title: 'text-emerald-700',
    dot: 'bg-emerald-500',
  },
  amber: {
    card: 'border-amber-200 bg-amber-50/40',
    title: 'text-amber-700',
    dot: 'bg-amber-500',
  },
  blue: {
    card: 'border-sky-200 bg-sky-50/40',
    title: 'text-sky-700',
    dot: 'bg-sky-500',
  },
} as const;

function ReportSection({
  title,
  value,
  tone,
}: {
  title: string;
  value?: string | null;
  tone: keyof typeof SECTION_TONES;
}) {
  const points = parseReportPoints(value);
  const colors = SECTION_TONES[tone];

  return (
    <div className={`rounded-xl border p-4 ${colors.card}`}>
      <p className={`text-xs font-bold uppercase tracking-wider ${colors.title}`}>
        {title}
      </p>
      {points.length > 0 ? (
        <ul className="mt-2 space-y-2">
          {points.map((point, index) => (
            <li
              key={`${title}-${index}`}
              className="flex gap-2 text-sm leading-relaxed text-text-heading"
            >
              <span
                className={`mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full ${colors.dot}`}
              />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-text-muted">-</p>
      )}
    </div>
  );
}

export function DailyReportPage() {
  const navigate = useNavigate();
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const showToast = useAppStore((s) => s.showToast);
  const {
    reports,
    isLoading,
    createReport,
    updateReport,
    deleteReport,
    exportPdf,
  } = useDailyReports();
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingReport, setEditingReport] = useState<DailyReport | null>(null);

  const filteredReports = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reports.filter((r) => {
      const matchDate = !dateFilter || r.reportDate === dateFilter;
      const matchSearch =
        !q ||
        r.reportCode.toLowerCase().includes(q) ||
        r.authorName.toLowerCase().includes(q) ||
        r.summary.toLowerCase().includes(q) ||
        r.department.toLowerCase().includes(q);
      return matchDate && matchSearch;
    });
  }, [reports, search, dateFilter]);

  const handleOpenCreate = () => {
    setEditingReport(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (report: DailyReport) => {
    setEditingReport(report);
    setModalOpen(true);
  };

  // Edit/buat laporan memerlukan login karena API memakai bearer token.
  // Bila belum login, arahkan ke halaman login lalu kembali ke Daily Report.
  const goToLogin = () => {
    showToast('Silakan masuk untuk mengubah daily report.', 'info');
    navigate(`/login?redirect=${encodeURIComponent('/daily-report')}`);
  };

  const handleCreateClick = () => {
    if (!isAuthenticated) {
      goToLogin();
      return;
    }
    handleOpenCreate();
  };

  const handleEditClick = (report: DailyReport) => {
    if (!isAuthenticated) {
      goToLogin();
      return;
    }
    handleOpenEdit(report);
  };

  const handleSubmit = (
    data: DailyReportInput,
    autoExportPdf: boolean
  ): Promise<unknown> => {
    if (editingReport) {
      return updateReport(editingReport.id, data, autoExportPdf);
    }
    return createReport(data, autoExportPdf);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-heading">Daily Report</h1>
          <p className="mt-1 text-sm text-text-muted">
            Catat aktivitas harian, ekspor PDF, dan kirim laporan ke PM via
            WhatsApp.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            onClick={chatWithPm}
            title={`Chat WhatsApp ${PM_WHATSAPP_DISPLAY}`}
            className="border-emerald-200 text-brand-primary hover:bg-emerald-50"
          >
            <MessageCircle className="h-4 w-4" />
            Chat PM
          </Button>
          <Button onClick={handleCreateClick}>
            <Plus className="h-4 w-4" />
            Buat Laporan
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
            <Input
              placeholder="Cari kode laporan, nama, atau ringkasan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
          />
        </CardContent>
      </Card>

      {/* Report List */}
      {isLoading ? (
        <Card>
          <CardContent className="p-12 text-center text-sm text-text-muted">
            Memuat daily report...
          </CardContent>
        </Card>
      ) : filteredReports.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center space-y-2">
            <FileText className="h-8 w-8 text-text-muted mx-auto" />
            <p className="text-sm font-medium text-text-muted">
              Belum ada daily report.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-5">
          {filteredReports.map((report) => {
            const doneCount = report.tasks.filter(
              (t) => t.status === 'SELESAI'
            ).length;
            return (
              <Card key={report.id}>
                <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-brand-primary">
                        {report.reportCode}
                      </span>
                      <Badge variant="info">{report.shift}</Badge>
                      {report.reportFormat === 'sections' ? (
                        <Badge variant="info">Format Ringkasan</Badge>
                      ) : (
                        <Badge variant="primary">
                          {doneCount}/{report.tasks.length} Selesai
                        </Badge>
                      )}
                    </div>
                    <CardTitle className="mt-1.5 text-base">
                      {report.authorName} — {report.department}
                    </CardTitle>
                    <p className="text-xs text-text-muted flex items-center gap-1.5 mt-0.5">
                      <Calendar className="h-3.5 w-3.5" />
                      {report.reportDate}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      onClick={() => sendDailyReportToPm(report)}
                      title={`Kirim laporan ke PM via WhatsApp ${PM_WHATSAPP_DISPLAY}`}
                      className="bg-[#25D366] text-white hover:bg-[#1DA851]"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Laporkan ke PM
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => exportPdf(report)}
                    >
                      <FileDown className="h-3.5 w-3.5" />
                      Export PDF
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEditClick(report)}
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                    {isAuthenticated && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-red-600 hover:bg-red-50 hover:text-red-700"
                        onClick={() =>
                          deleteReport(report.id, report.reportCode)
                        }
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {report.reportFormat === 'sections' ? (
                    <div className="space-y-3">
                      <ReportSection
                        title="Achievement"
                        value={report.summary}
                        tone="emerald"
                      />
                      <ReportSection
                        title="Kendala"
                        value={report.issues}
                        tone="amber"
                      />
                      <ReportSection
                        title="Yang dikerjakan hari ini"
                        value={report.nextDayPlan}
                        tone="blue"
                      />
                    </div>
                  ) : (
                    <>
                      <p className="text-sm text-text-heading leading-relaxed">
                        {report.summary}
                      </p>

                      <div className="rounded-xl border border-border-input overflow-hidden">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Waktu</TableHead>
                              <TableHead>Aktivitas</TableHead>
                              <TableHead>Lokasi</TableHead>
                              <TableHead>Status</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {report.tasks.map((task) => {
                              const badge = TASK_STATUS_BADGE[task.status];
                              return (
                                <TableRow key={task.id}>
                                  <TableCell className="text-xs font-medium text-text-muted whitespace-nowrap">
                                    {task.timeSlot}
                                  </TableCell>
                                  <TableCell className="text-sm text-text-heading">
                                    {task.activity}
                                  </TableCell>
                                  <TableCell className="text-xs text-text-muted">
                                    {task.location}
                                  </TableCell>
                                  <TableCell>
                                    <Badge variant={badge.variant}>
                                      {badge.label}
                                    </Badge>
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </TableBody>
                        </Table>
                      </div>

                      {(report.issues || report.nextDayPlan) && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl bg-slate-50/70 border border-border-input p-4 text-xs">
                          <div>
                            <p className="font-bold text-text-heading mb-1">
                              Kendala &amp; Catatan
                            </p>
                            <p className="text-text-muted">
                              {report.issues || '-'}
                            </p>
                          </div>
                          <div>
                            <p className="font-bold text-text-heading mb-1">
                              Rencana Hari Berikutnya
                            </p>
                            <p className="text-text-muted">
                              {report.nextDayPlan || '-'}
                            </p>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <DailyReportFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialData={editingReport}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
