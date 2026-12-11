import { useState } from 'react';
import { AlertCircle, Camera, CheckCircle2, Play } from 'lucide-react';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import { useAppStore } from '@/stores/useAppStore';
import { useCapa } from '../hooks/useCapa';
import type { CapaItem } from '../types';
import { PhotoEvidenceModal } from '../components/PhotoEvidenceModal';

export function MyCapaTasksPage() {
  const currentUser = useAppStore((s) => s.currentUser);
  const { myTasks, isLoading, startWork, submitEvidence } = useCapa();
  const [evidenceCapa, setEvidenceCapa] = useState<CapaItem | null>(null);

  return (
    <div className="app-workspace theme-luxe relative isolate -m-4 min-h-[calc(100vh-4rem)] space-y-4 p-4 sm:-m-6 sm:p-6 lg:-m-8 lg:p-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-text-heading">
          Tugas CAPA Saya
        </h1>
        <p className="mt-1 text-xs text-text-muted">
          Daftar tindak lanjut untuk <strong>{currentUser.name}</strong>.
        </p>
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="p-8 text-center text-sm text-text-muted">
            Memuat tugas CAPA...
          </CardContent>
        </Card>
      ) : myTasks.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-sm text-text-muted">
            Belum ada tugas yang ditugaskan.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {myTasks.map((task) => {
            const accent =
              task.status === 'CLOSED'
                ? 'bg-[#84B819]'
                : task.status === 'NEED_VERIFICATION'
                  ? 'bg-amber-500'
                  : task.status === 'IN_PROGRESS'
                    ? 'bg-sky-500'
                    : 'bg-emerald-700';
            const statusLabel =
              task.status === 'DELEGATED'
                ? 'Didelegasikan'
                : task.status === 'IN_PROGRESS'
                  ? 'Dalam Proses'
                  : task.status === 'NEED_VERIFICATION'
                    ? 'Menunggu Verifikasi'
                    : task.status === 'CLOSED'
                      ? 'Selesai'
                      : 'Open';

            return (
            <Card key={task.id} className="relative h-full overflow-hidden">
              <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-1 ${accent}`} />
              <CardHeader className="flex flex-row items-center justify-between px-4 pb-3 pt-4">
                <div>
                  <span className="font-mono text-xs font-bold text-brand-primary">
                    {task.capaCode}
                  </span>
                  <CardTitle className="text-sm mt-0.5">{task.department}</CardTitle>
                </div>
                <Badge
                  variant={
                    task.status === 'CLOSED'
                      ? 'primary'
                      : task.status === 'NEED_VERIFICATION'
                      ? 'warning'
                      : task.status === 'IN_PROGRESS'
                      ? 'warning'
                      : 'purple'
                  }
                >
                  {statusLabel}
                </Badge>
              </CardHeader>

              <CardContent className="space-y-3 p-4">
                <p className="text-sm text-text-heading leading-relaxed">
                  {task.description}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-muted">
                  <span>Insiden: {task.incidentCode}</span>
                  <span>Due Date: {task.dueDate}</span>
                </div>

                {task.revisionNote && task.status === 'IN_PROGRESS' && (
                  <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Catatan Revisi dari K3 Rep:</p>
                      <p>{task.revisionNote}</p>
                    </div>
                  </div>
                )}

                {task.evidencePhotoUrl ? (
                  <div className="flex items-center gap-3 rounded-xl border border-border-input bg-slate-50 p-2.5">
                    <img
                      src={task.evidencePhotoUrl}
                      alt={task.evidenceFileName || 'Bukti CAPA'}
                      className="h-14 w-20 object-cover rounded-lg border border-border-input shrink-0"
                    />
                    <div className="min-w-0 text-xs">
                      <p className="font-semibold text-text-heading">
                        Bukti Terunggah
                      </p>
                      <p className="text-text-muted truncate">
                        {task.evidenceFileName || 'foto-bukti.jpg'}
                      </p>
                    </div>
                  </div>
                ) : (
                  task.status === 'NEED_VERIFICATION' && (
                    /*
                      ====================================================================
                      [MANUAL IMAGE PLACEHOLDER - BUKTI CAPA]
                      Foto bukti belum diunggah. Untuk contoh preview, user dapat
                      mengunggah foto via tombol "Unggah Bukti" atau menaruh gambar di:
                      public/images/capa-evidence-sample.jpg
                      ====================================================================
                    */
                    <div className="rounded-xl border border-dashed border-border-input bg-slate-50 p-3 text-xs text-text-muted">
                      Bukti terunggah: <span className="font-medium text-text-heading">{task.evidenceFileName || 'menunggu lampiran'}</span>
                    </div>
                  )
                )}

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-border-input">
                  {task.status === 'DELEGATED' && (
                    <Button className="w-full" onClick={() => startWork(task.id)}>
                      <Play className="h-4 w-4" />
                      Mulai Kerjakan
                    </Button>
                  )}

                  {task.status === 'IN_PROGRESS' && (
                    <Button className="w-full" onClick={() => setEvidenceCapa(task)}>
                      <Camera className="h-4 w-4" />
                      Unggah Bukti
                    </Button>
                  )}

                  {task.status === 'NEED_VERIFICATION' && (
                    <span className="text-xs font-medium text-orange-600">
                      Menunggu verifikasi K3 Rep
                    </span>
                  )}

                  {task.status === 'CLOSED' && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary">
                      <CheckCircle2 className="h-4 w-4" />
                      Selesai
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>
            );
          })}
        </div>
      )}

      <PhotoEvidenceModal
        isOpen={Boolean(evidenceCapa)}
        onClose={() => setEvidenceCapa(null)}
        capa={evidenceCapa}
        onSubmit={(capaId, photoDataUrl, fileName, notes) =>
          submitEvidence(capaId, photoDataUrl, fileName, notes)
        }
      />
    </div>
  );
}
