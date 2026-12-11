import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Calendar,
  ClipboardPlus,
  MapPin,
  ShieldAlert,
  Truck,
  User,
  UserCheck,
} from 'lucide-react';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import { hasPermission, isSelfOnlyIncidentRole } from '@/lib/rbac';
import { useAppStore } from '@/stores/useAppStore';
import { CapaCreateModal, useCapa } from '@/features/capa';
import { useIncidentDetail, useIncidents } from '../hooks/useIncidents';
import { ApprovalPanel } from '../components/ApprovalPanel';
import { IncidentDocumentationGallery } from '../components/IncidentDocumentationGallery';
import { IncidentLocationMap } from '../components/IncidentLocationMap';
import { VictimDocsCard } from '../components/VictimDocsCard';

export function IncidentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const activeRole = useAppStore((s) => s.activeRole);
  const currentUser = useAppStore((s) => s.currentUser);
  const {
    approveIncident,
    updateVictimDocs,
    uploadIncidentDocuments,
  } = useIncidents();
  const { incident, isLoading } = useIncidentDetail(id);
  const { getCapasByIncident } = useCapa();
  const [capaModalOpen, setCapaModalOpen] = useState(false);

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-10 text-center text-sm text-text-muted">
          Memuat data insiden...
        </CardContent>
      </Card>
    );
  }

  if (!incident) {
    return (
      <Card>
        <CardContent className="p-10 text-center space-y-3">
          <p className="text-base font-bold text-text-heading">
            Data Insiden Tidak Ditemukan
          </p>
          <Link to="/incident">
            <Button variant="outline">Kembali ke Daftar Insiden</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  const isOwnReport =
    incident.reporterId === currentUser.id ||
    incident.reporterNik === currentUser.nik;

  // Role tanpa hak monitoring hanya boleh membuka laporan miliknya sendiri.
  if (isSelfOnlyIncidentRole(activeRole) && !isOwnReport) {
    return (
      <Card>
        <CardContent className="p-10 text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <p className="text-base font-bold text-text-heading">Akses Terbatas</p>
          <p className="text-sm text-text-muted">
            Anda hanya dapat membuka laporan insiden milik sendiri.
          </p>
          <Link to="/incident">
            <Button variant="outline">Kembali ke Daftar Insiden</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  const canApprove =
    hasPermission(activeRole, 'APPROVE_INCIDENT') &&
    (activeRole === 'K3_SUPER' || incident.picNik === currentUser.nik);
  const canCreateCapa = hasPermission(activeRole, 'CREATE_CAPA');
  const linkedCapas = getCapasByIncident(incident.id);
  const involvesVictim =
    incident.incidentType === 'KORBAN' ||
    incident.incidentType === 'KORBAN_DAN_UNIT';

  return (
    <div className="app-workspace theme-luxe relative isolate -m-4 min-h-[calc(100vh-4rem)] space-y-4 p-4 sm:-m-6 sm:p-6 lg:-m-8 lg:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Link
            to="/incident"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary hover:text-brand-hover mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Daftar Insiden
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-mono text-2xl font-bold tracking-tight text-text-heading">
              {incident.incidentCode}
            </h1>
            <Badge variant={incident.status === 'APPROVED' ? 'primary' : 'warning'}>
              {incident.status === 'APPROVED' ? 'Approved' : 'Menunggu Approval'}
            </Badge>
          </div>
          <p className="mt-1 text-xs text-text-muted">
            Pelapor: {incident.reporterName} ({incident.reporterNik}) — {incident.areaName}
          </p>
        </div>

        {incident.status === 'APPROVED' && canCreateCapa && (
          <Button onClick={() => setCapaModalOpen(true)}>
            <ClipboardPlus className="h-4 w-4" />
            Buat CAPA
          </Button>
        )}
      </div>

      <IncidentLocationMap incident={incident} />

      {/* Ringkasan Informasi Kejadian */}
      <Card>
        <CardHeader className="px-4 py-3">
          <CardTitle>Informasi Kejadian</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 p-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex items-start gap-2.5">
            <Calendar className="h-4 w-4 text-brand-primary mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-text-muted">Tanggal Kejadian</p>
              <p className="font-semibold text-text-heading">{incident.incidentDate}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <MapPin className="h-4 w-4 text-brand-primary mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-text-muted">Area Pabrik</p>
              <p className="font-semibold text-text-heading">{incident.areaName}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Building2 className="h-4 w-4 text-brand-primary mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-text-muted">Departemen Terkait</p>
              <p className="font-semibold text-text-heading">
                {incident.departmentName || '—'}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <UserCheck className="h-4 w-4 text-brand-primary mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-text-muted">K3 Rep</p>
              <p className="font-semibold text-text-heading">
                {incident.k3RepName || incident.reportedTo || '—'}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <UserCheck className="h-4 w-4 text-brand-primary mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-text-muted">PIC / K3 Rep Area</p>
              <p className="font-semibold text-text-heading">
                {incident.picName} ({incident.picNik})
              </p>
            </div>
          </div>
          {(incident.unit || incident.nopol) && (
            <div className="flex items-start gap-2.5">
              <Truck className="h-4 w-4 text-brand-primary mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-text-muted">Unit / Nopol</p>
                <p className="font-semibold text-text-heading">
                  {[incident.unit, incident.nopol].filter(Boolean).join(' · ')}
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Victim & Unit Details */}
      <div className="flex flex-col gap-3 lg:flex-row">
        {incident.victimInfo && (
          <Card className="flex-1">
            <CardHeader className="px-4 py-3">
              <CardTitle className="flex items-center gap-2">
                <User className="h-4 w-4 text-amber-600" />
                Data Korban
              </CardTitle>
            </CardHeader>
            <CardContent
              className={
                incident.unitInfo
                  ? 'space-y-3 text-sm'
                  : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm'
              }
            >
              {incident.unitInfo ? (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs text-text-muted">Nama Korban</p>
                      <p className="font-semibold text-text-heading">
                        {incident.victimInfo.victimName}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-text-muted">NIK Korban</p>
                      <p className="font-semibold text-text-heading">
                        {incident.victimInfo.victimNik}
                      </p>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-text-muted">Bagian Cedera</p>
                    <p className="font-semibold text-text-heading">
                      {incident.victimInfo.injuryPart}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-text-muted">Keterangan</p>
                    <p className="text-text-heading">{incident.victimInfo.victimNotes}</p>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <p className="text-xs text-text-muted">Nama Korban</p>
                    <p className="font-semibold text-text-heading">
                      {incident.victimInfo.victimName}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-text-muted">NIK Korban</p>
                    <p className="font-semibold text-text-heading">
                      {incident.victimInfo.victimNik}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-text-muted">Bagian Cedera</p>
                    <p className="font-semibold text-text-heading">
                      {incident.victimInfo.injuryPart}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-text-muted">Keterangan</p>
                    <p className="text-text-heading">{incident.victimInfo.victimNotes}</p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        )}

        {incident.unitInfo && (
          <Card className="flex-1">
            <CardHeader className="px-4 py-3">
              <CardTitle className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-sky-600" />
                Data Unit / Alat
              </CardTitle>
            </CardHeader>
            <CardContent
              className={
                incident.victimInfo
                  ? 'space-y-3 text-sm'
                  : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm'
              }
            >
              {incident.victimInfo ? (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs text-text-muted">Kode Unit</p>
                      <p className="font-mono font-bold text-text-heading">
                        {incident.unitInfo.unitCode}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-text-muted">Tingkat Kerusakan</p>
                      <Badge
                        variant={
                          incident.unitInfo.damageLevel === 'BERAT'
                            ? 'danger'
                            : incident.unitInfo.damageLevel === 'SEDANG'
                            ? 'warning'
                            : 'info'
                        }
                      >
                        {incident.unitInfo.damageLevel}
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-text-muted">Nama Unit / Mesin</p>
                    <p className="font-semibold text-text-heading">
                      {incident.unitInfo.unitName}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-text-muted">Kronologi Kejadian</p>
                    <p className="text-text-heading">{incident.unitInfo.chronology}</p>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <p className="text-xs text-text-muted">Kode Unit</p>
                    <p className="font-mono font-bold text-text-heading">
                      {incident.unitInfo.unitCode}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-text-muted">Tingkat Kerusakan</p>
                    <Badge
                      variant={
                        incident.unitInfo.damageLevel === 'BERAT'
                          ? 'danger'
                          : incident.unitInfo.damageLevel === 'SEDANG'
                          ? 'warning'
                          : 'info'
                      }
                    >
                      {incident.unitInfo.damageLevel}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-xs text-text-muted">Nama Unit / Mesin</p>
                    <p className="font-semibold text-text-heading">
                      {incident.unitInfo.unitName}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-text-muted">Kronologi Kejadian</p>
                    <p className="text-text-heading">{incident.unitInfo.chronology}</p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Approval Panel */}
      <ApprovalPanel
        incident={incident}
        canApprove={canApprove}
        approverName={currentUser.name}
        onApprove={(payload) => approveIncident(incident.id, payload)}
      />

      {/* Victim HR Docs Card (Read-Only HR Sync + Maps + Surat Kepolisian) */}
      {involvesVictim && incident.victimDocs && (
        <VictimDocsCard
          docs={incident.victimDocs}
          canEdit={canApprove}
          onSaveDocs={(mapsLocation, policeFile) =>
            updateVictimDocs(incident.id, mapsLocation, policeFile)
          }
        />
      )}

      {/* Linked CAPAs */}
      {linkedCapas.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between px-4 py-3">
            <CardTitle>CAPA Terkait ({linkedCapas.length})</CardTitle>
            {hasPermission(activeRole, 'VIEW_CAPA_KANBAN') && (
              <Link
                to="/capa/kanban"
                className="text-xs font-semibold text-brand-primary hover:underline"
              >
                Lihat Board CAPA &rarr;
              </Link>
            )}
          </CardHeader>
          <CardContent className="divide-y divide-border-input p-0">
            {linkedCapas.map((capa) => (
              <div
                key={capa.id}
                className="flex flex-col justify-between gap-2 px-4 py-3 text-sm sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-brand-primary">
                      {capa.capaCode}
                    </span>
                    <Badge variant="info">{capa.department}</Badge>
                  </div>
                  <p className="mt-1 font-medium text-text-heading">{capa.description}</p>
                  <p className="text-xs text-text-muted mt-0.5">
                    Due Date: {capa.dueDate}
                    {capa.assigneeName ? ` • Eksekutor: ${capa.assigneeName}` : ''}
                  </p>
                </div>
                <Badge variant={capa.status === 'CLOSED' ? 'primary' : 'warning'}>
                  {capa.status}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <IncidentDocumentationGallery
        incidentCode={incident.incidentCode}
        documents={incident.documents ?? []}
        canUpload={canApprove || isOwnReport}
        onUpload={(files) => uploadIncidentDocuments(incident.id, files)}
      />

      {/* CAPA Create Modal */}
      <CapaCreateModal
        isOpen={capaModalOpen}
        onClose={() => setCapaModalOpen(false)}
        incidentId={incident.id}
        incidentCode={incident.incidentCode}
      />
    </div>
  );
}
