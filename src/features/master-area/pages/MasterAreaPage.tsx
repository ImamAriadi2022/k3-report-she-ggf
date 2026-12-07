import { useState } from 'react';
import { MapPin, Plus, ShieldAlert } from 'lucide-react';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import { useMasterAreas } from '../hooks/useMasterAreas';
import type { MasterArea, MasterAreaFormInput } from '../types';
import { AreaTable } from '../components/AreaTable';
import { AreaFormModal } from '../components/AreaFormModal';

export function MasterAreaPage() {
  const { areas, activeAreas, createArea, updateArea, deleteArea } = useMasterAreas();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingArea, setEditingArea] = useState<MasterArea | null>(null);

  const handleOpenCreate = () => {
    setEditingArea(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (area: MasterArea) => {
    setEditingArea(area);
    setModalOpen(true);
  };

  const handleSubmit = (data: MasterAreaFormInput) => {
    if (editingArea) {
      updateArea(editingArea.id, data);
    } else {
      createArea(data);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-text-heading">
              Master Area & Role K3 Rep
            </h1>
            <Badge variant="primary">Khusus K3 Super</Badge>
          </div>
          <p className="mt-1 text-sm text-text-muted">
            Kelola pemetaan area pabrik dan PIC K3 Rep. Perubahan otomatis tersinkron ke dropdown Pelaporan Insiden.
          </p>
        </div>

        <Button onClick={handleOpenCreate}>
          <Plus className="h-4 w-4" />
          Tambah Area & K3 Rep
        </Button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-brand-primary">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-text-muted">Total Area Terdaftar</p>
              <p className="text-2xl font-bold text-text-heading">{areas.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-lime-50 text-lime-700">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-text-muted">Area & PIC Aktif</p>
              <p className="text-2xl font-bold text-text-heading">{activeAreas.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-text-muted">Sinkronisasi Form</p>
              <p className="text-sm font-bold text-brand-primary mt-1">Real-Time LocalStorage</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Daftar Pemetaan Area & K3 Rep</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <AreaTable
            areas={areas}
            onEdit={handleOpenEdit}
            onDelete={(area) => deleteArea(area.id, area.areaName)}
          />
        </CardContent>
      </Card>

      <AreaFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialData={editingArea}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
