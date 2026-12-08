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
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-heading">
          Tugas CAPA Saya
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Daftar tindak lanjut untuk <strong>{currentUser.name}</strong>.
        </p>
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="p-10 text-center text-sm text-text-muted">
            Memuat tugas CAPA...
          </CardContent>
        </Card>
      ) : myTasks.length === 0 ? (
        <Card>
          <CardContent className="p-10 text-center text-sm text-text-muted">
            Belum ada tugas yang ditugaskan.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {myTasks.map((task) => (
            <Card key={task.id}>
              <CardHeader className="flex flex-row items-center justify-between">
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
                      ? 'danger'
                      : task.status === 'IN_PROGRESS'
                      ? 'warning'
                      : 'purple'
                  }
                >
                  {task.status}
                </Badge>
              </CardHeader>

              <CardContent className="space-y-4">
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

                {task.evidencePhotoUrl && (
                  <div className="rounded-xl border border-border-input bg-slate-50 p-2">
                    <img
                      src={task.evidencePhotoUrl}
                      alt={task.evidenceFileName || 'Bukti CAPA'}
                      className="max-h-36 w-full object-contain rounded-lg"
                    />
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-border-input">
                  {task.status === 'DELEGATED' && (
                    <Button size="sm" onClick={() => startWork(task.id)}>
                      <Play className="h-3.5 w-3.5" />
                      Mulai Kerjakan
                    </Button>
                  )}

                  {task.status === 'IN_PROGRESS' && (
                    <Button size="sm" onClick={() => setEvidenceCapa(task)}>
                      <Camera className="h-3.5 w-3.5" />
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
          ))}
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
