import { CalendarClock, CheckSquare, ClipboardCheck, Flame, HardHat, Sparkles } from 'lucide-react';
import { Badge, Card, CardContent, CardHeader, CardTitle } from '@/components/ui';

const PLANNED_TEMPLATES = [
  {
    id: 'tpl-01',
    title: 'Safety Patrol Area Produksi',
    category: 'Operasional Harian',
    frequency: 'Harian / Shift',
    icon: HardHat,
    accent: 'bg-emerald-50 text-brand-primary',
  },
  {
    id: 'tpl-02',
    title: 'Inspeksi APAR & Hydrant',
    category: 'Proteksi Kebakaran',
    frequency: 'Bulanan',
    icon: Flame,
    accent: 'bg-orange-50 text-orange-600',
  },
  {
    id: 'tpl-03',
    title: 'Audit 5R & Ergonomi Kerja',
    category: 'Lingkungan Kerja',
    frequency: 'Mingguan',
    icon: CheckSquare,
    accent: 'bg-purple-50 text-purple-600',
  },
];

export function InspectionPlaceholder() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold text-text-heading">
              Inspection Report
            </h1>
            <Badge variant="primary" className="gap-1.5">
              <Sparkles className="h-3.5 w-3.5" />
              Priority Module — Ready for Integration
            </Badge>
          </div>
          <p className="mt-1 text-sm text-text-muted">
            Slot modul prioritas berikutnya untuk digitalisasi checklist inspeksi K3, temuan lapangan, dan eskalasi otomatis ke CAPA.
          </p>
        </div>
      </div>

      <Card className="border-dashed border-2 border-brand-primary/30 bg-gradient-to-br from-white to-emerald-50/30">
        <CardContent className="p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-primary text-white shadow-sm">
              <ClipboardCheck className="h-7 w-7" />
            </div>
            <div>
              <Badge variant="info" className="mb-2">
                Roadmap Modul 1 • GGF Genesys HSE
              </Badge>
              <h2 className="text-lg font-bold text-text-heading">
                Arsitektur Modul Inspeksi Siap Disambungkan
              </h2>
              <p className="mt-1 text-sm text-text-muted max-w-2xl leading-relaxed">
                Modul ini telah disiapkan dengan struktur isolated feature (`src/features/inspection/`), RBAC guard, dan integrasi langsung ke `capaService.ts` untuk temuan inspeksi yang membutuhkan tindak lanjut CAPA.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-border-input bg-white px-4 py-3 text-xs space-y-1 shrink-0">
            <p className="font-bold text-text-heading flex items-center gap-1.5">
              <CalendarClock className="h-4 w-4 text-brand-primary" />
              Status Kesiapan
            </p>
            <p className="text-text-muted">UI Route &amp; RBAC: <span className="font-semibold text-brand-primary">Active</span></p>
            <p className="text-text-muted">Backend Endpoint: <span className="font-semibold text-amber-600">AWS API Slot Ready</span></p>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {PLANNED_TEMPLATES.map((tpl) => {
          const Icon = tpl.icon;
          return (
            <Card key={tpl.id}>
              <CardHeader className="flex flex-row items-center gap-3 pb-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${tpl.accent}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-sm">{tpl.title}</CardTitle>
                  <p className="text-xs text-text-muted">{tpl.category}</p>
                </div>
              </CardHeader>
              <CardContent className="pt-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-text-muted">Frekuensi</span>
                  <span className="font-semibold text-text-heading">{tpl.frequency}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-text-muted">Integrasi CAPA</span>
                  <Badge variant="default">Otomatis</Badge>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
