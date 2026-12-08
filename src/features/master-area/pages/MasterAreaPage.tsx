import { useState } from 'react';
import { MapPin, Plus, ShieldAlert, Users } from 'lucide-react';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import { useMasterAreas } from '../hooks/useMasterAreas';
import type { K3RepFormInput, K3RepGroup } from '../types';
import { AreaTable } from '../components/AreaTable';
import { AreaFormModal } from '../components/AreaFormModal';

export function MasterAreaPage() {
  const {
    areas,
    k3RepGroups,
    activeAreas,
    isLoading,
    saveK3RepWithAreas,
    deleteK3Rep,
  } = useMasterAreas();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<K3RepGroup | null>(null);

  const handleOpenCreate = () => {
    setEditingGroup(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (group: K3RepGroup) => {
    setEditingGroup(group);
    setModalOpen(true);
  };

  const handleSubmit = (previousNik: string | null, data: K3RepFormInput) => {
    return saveK3RepWithAreas(previousNik, data);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-text-heading">
              Master Area &amp; K3 Rep
            </h1>
            <Badge variant="primary">Admin HSE</Badge>
          </div>
          <p className="mt-1 text-sm text-text-muted">
            Kelola pemetaan area pabrik dan PIC K3 Rep.
          </p>
        </div>

        <Button onClick={handleOpenCreate}>
          <Plus className="h-4 w-4" />
          Tambah K3 Rep
        </Button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-brand-primary">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-text-muted">Total K3 Rep (PIC)</p>
              <p className="text-2xl font-bold text-text-heading">{k3RepGroups.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-lime-50 text-lime-700">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-text-muted">
                Total Area ({activeAreas.length} Aktif)
              </p>
              <p className="text-2xl font-bold text-text-heading">{areas.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-text-muted">Status Sinkronisasi</p>
              <p className="text-sm font-bold text-brand-primary mt-1">
                Aktif
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Daftar K3 Rep &amp; Area</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="py-12 text-center text-sm text-text-muted">
              Memuat data area...
            </div>
          ) : (
            <AreaTable
              groups={k3RepGroups}
              onEdit={handleOpenEdit}
              onDelete={(group) => deleteK3Rep(group.k3RepNik, group.k3RepName)}
            />
          )}
        </CardContent>
      </Card>

      <AreaFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialGroup={editingGroup}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
