import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  MapPinned,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui';
import { useMasterAreas } from '../hooks/useMasterAreas';
import type { MasterArea, MasterAreaFormInput } from '../types';
import { AreaMapFormModal } from '../components/AreaMapFormModal';
import { MapAreaTable } from '../components/MapAreaTable';

export function AreaMapPage() {
  const {
    areas,
    isLoading,
    createArea,
    updateArea,
    deleteArea,
  } = useMasterAreas();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingArea, setEditingArea] = useState<MasterArea | null>(null);

  const mappedAreas = useMemo(
    () =>
      areas.filter(
        (area) => area.latitude != null && area.longitude != null
      ),
    [areas]
  );

  const activeMappedAreas = mappedAreas.filter(
    (area) => area.status === 'ACTIVE'
  );

  const handleOpenCreate = () => {
    setEditingArea(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (area: MasterArea) => {
    setEditingArea(area);
    setModalOpen(true);
  };

  const handleSubmit = (input: MasterAreaFormInput) => {
    if (editingArea) {
      return updateArea(editingArea.id, input);
    }

    return createArea(input);
  };

  const handleDelete = (area: MasterArea) => {
    if (
      !window.confirm(
        `Hapus area "${area.areaName}"? Titik peta dan batas areanya akan dihapus.`
      )
    ) {
      return;
    }

    void deleteArea(area.id, area.areaName);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-text-heading">
              Peta Area &amp; Koordinat
            </h1>
            <Badge variant="purple">Developer</Badge>
          </div>
          <p className="mt-1 text-sm text-text-muted">
            Gambar batas area mengikuti citra satelit. Titik centroid dan
            polygon dipakai peta Dashboard Insiden.
          </p>
        </div>
        <Button onClick={handleOpenCreate}>
          <Plus className="h-4 w-4" />
          Tambah Area Peta
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-brand-primary">
              <MapPinned className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-text-muted">Total Area</p>
              <p className="text-2xl font-bold text-text-heading">
                {areas.length}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-text-muted">
                Sudah Dipetakan
              </p>
              <p className="text-2xl font-bold text-text-heading">
                {mappedAreas.length}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-lime-50 text-lime-700">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-text-muted">
                Area Aktif Terpetakan
              </p>
              <p className="text-2xl font-bold text-text-heading">
                {activeMappedAreas.length}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Daftar Area Peta</CardTitle>
            <p className="mt-1 text-xs text-text-muted">
              Klik Edit untuk menggambar atau menyesuaikan polygon area di
              atas citra satelit.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-primary">
            <ShieldCheck className="h-4 w-4" />
            DEVELOPER only
          </span>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="py-12 text-center text-sm text-text-muted">
              Memuat data area...
            </div>
          ) : (
            <MapAreaTable
              areas={areas}
              onEdit={handleOpenEdit}
              onDelete={handleDelete}
            />
          )}
        </CardContent>
      </Card>

      <AreaMapFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialArea={editingArea}
        areas={areas}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
