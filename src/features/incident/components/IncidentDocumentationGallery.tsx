import { useRef, useState, type ChangeEvent } from 'react';
import { Camera, Image, Upload } from 'lucide-react';
import { Button, Card, CardContent, CardHeader, CardTitle, Modal } from '@/components/ui';
import { resolveFileUrl } from '@/lib/api';
import type { IncidentDocumentation } from '../types';

interface IncidentDocumentationGalleryProps {
  incidentCode: string;
  documents: IncidentDocumentation[];
  canUpload: boolean;
  onUpload: (files: File[]) => Promise<IncidentDocumentation[] | null>;
}

function documentUrl(document: IncidentDocumentation): string {
  return resolveFileUrl(document.url) ?? document.url;
}

export function IncidentDocumentationGallery({
  incidentCode,
  documents,
  canUpload,
  onUpload,
}: IncidentDocumentationGalleryProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedDocument, setSelectedDocument] =
    useState<IncidentDocumentation | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFilesChange = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = '';
    if (files.length === 0 || isUploading) return;

    setIsUploading(true);
    try {
      await onUpload(files);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <>
      <Card id="incident-documentation">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Image className="h-4 w-4 text-brand-primary" />
              Dokumentasi Kejadian
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                {documents.length} foto
              </span>
            </CardTitle>
            <p className="mt-1 text-xs text-text-muted">
              Dokumentasi visual untuk insiden {incidentCode}.
            </p>
          </div>
          {canUpload && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleFilesChange}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                disabled={isUploading}
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-4 w-4" />
                {isUploading ? 'Mengunggah...' : 'Tambah Foto'}
              </Button>
            </>
          )}
        </CardHeader>
        <CardContent>
          {documents.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {documents.map((document) => (
                <div
                  key={document.id}
                  className="overflow-hidden rounded-xl border border-border-input bg-white"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedDocument(document)}
                    className="block aspect-[4/3] w-full overflow-hidden bg-slate-100"
                    aria-label={`Perbesar ${document.fileName}`}
                  >
                    <img
                      src={documentUrl(document)}
                      alt={`Dokumentasi ${incidentCode}: ${document.fileName}`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform hover:scale-[1.03]"
                    />
                  </button>
                  <div className="space-y-1 p-3">
                    <p className="truncate text-sm font-semibold text-text-heading">
                      {document.fileName}
                    </p>
                    <p className="text-xs text-text-muted">
                      {document.uploadedByName || 'Pelapor'}
                      {' • '}
                      {new Date(document.createdAt).toLocaleDateString('id-ID')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border-input bg-slate-50 px-4 py-10 text-center">
              <Camera className="mb-2 h-8 w-8 text-slate-400" />
              <p className="text-sm font-semibold text-text-heading">
                Belum ada dokumentasi foto
              </p>
              <p className="mt-1 text-xs text-text-muted">
                {canUpload
                  ? 'Tambahkan foto kejadian dalam format JPG, PNG, atau WebP. Maksimal 5 MB per foto dan 8 foto per unggahan.'
                  : 'Foto dokumentasi kejadian belum diunggah.'}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <Modal
        isOpen={selectedDocument !== null}
        onClose={() => setSelectedDocument(null)}
        title="Dokumentasi Kejadian"
        subtitle={selectedDocument?.fileName}
        size="xl"
      >
        {selectedDocument && (
          <img
            src={documentUrl(selectedDocument)}
            alt={`Dokumentasi ${incidentCode}: ${selectedDocument.fileName}`}
            className="mx-auto max-h-[70vh] w-full rounded-lg object-contain"
          />
        )}
      </Modal>
    </>
  );
}
