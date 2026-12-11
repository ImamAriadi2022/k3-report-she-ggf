import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Layers,
  LocateFixed,
  Truck,
  User,
  UserCheck,
} from 'lucide-react';
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Select } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useApiQuery } from '@/lib/useApiQuery';
import { useAppStore } from '@/stores/useAppStore';
import { useMasterAreas } from '@/features/master-area';
import { useMasterDepartments } from '@/features/master-department';
import type { User as AppUser } from '@/features/auth/types';
import { useIncidents } from '../hooks/useIncidents';
import type { Incident, IncidentType } from '../types';

interface DynamicIncidentFormProps {
  mode?: 'employee' | 'guest';
  onGuestSuccess?: (incident: Incident) => void;
}

const INCIDENT_TYPE_OPTIONS: {
  value: IncidentType;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    value: 'KORBAN',
    title: 'Korban',
    subtitle: 'Cedera karyawan atau P3K',
    icon: User,
  },
  {
    value: 'UNIT',
    title: 'Kerusakan Unit',
    subtitle: 'Alat berat, forklift, atau mesin',
    icon: Truck,
  },
  {
    value: 'KORBAN_DAN_UNIT',
    title: 'Korban & Unit',
    subtitle: 'Melibatkan korban dan unit',
    icon: Layers,
  },
];

export function DynamicIncidentForm({
  mode = 'employee',
  onGuestSuccess,
}: DynamicIncidentFormProps) {
  const navigate = useNavigate();
  const currentUser = useAppStore((s) => s.currentUser);
  const activeRole = useAppStore((s) => s.activeRole);
  const { activeAreas, myActiveAreas } = useMasterAreas();
  const { activeDepartments } = useMasterDepartments({
    activeOnly: true,
    publicOnly: mode === 'guest',
  });
  const { data: k3RepUsers } = useApiQuery<AppUser[]>('/users?role=K3_REP', {
    enabled: mode === 'employee',
    auth: true,
  });
  const { createIncident } = useIncidents();

  const selectableAreas =
    mode === 'employee' && activeRole === 'K3_REP' ? myActiveAreas : activeAreas;

  const todayStr = new Date().toISOString().slice(0, 10);

  // Guest reporter fields (only used when mode === 'guest')
  const [guestName, setGuestName] = useState('');
  const [guestOrganization, setGuestOrganization] = useState('');
  const [guestPhone, setGuestPhone] = useState('');

  // Base fields
  const [incidentDate, setIncidentDate] = useState(todayStr);
  const [departmentId, setDepartmentId] = useState('');
  const [k3RepId, setK3RepId] = useState('');
  const [unit, setUnit] = useState('');
  const [nopol, setNopol] = useState('');
  const [selectedAreaId, setSelectedAreaId] = useState(selectableAreas[0]?.id ?? '');
  const [incidentType, setIncidentType] = useState<IncidentType>('KORBAN');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [isLocatingIncident, setIsLocatingIncident] = useState(false);
  const [locationError, setLocationError] = useState('');

  // Area dimuat secara async dari API; pilih area pertama setelah data tersedia.
  useEffect(() => {
    if (!selectedAreaId && selectableAreas.length > 0) {
      setSelectedAreaId(selectableAreas[0].id);
    }
  }, [selectableAreas, selectedAreaId]);

  useEffect(() => {
    if (!departmentId && activeDepartments.length > 0) {
      setDepartmentId(activeDepartments[0].id);
    }
  }, [activeDepartments, departmentId]);

  useEffect(() => {
    if (!k3RepId && (k3RepUsers?.length ?? 0) > 0) {
      setK3RepId(k3RepUsers![0].id);
    }
  }, [k3RepUsers, k3RepId]);

  // VictimSubForm state
  const [victimName, setVictimName] = useState('');
  const [victimNik, setVictimNik] = useState('');
  const [injuryPart, setInjuryPart] = useState('');
  const [victimNotes, setVictimNotes] = useState('');

  // UnitSubForm state
  const [unitCode, setUnitCode] = useState('');
  const [unitName, setUnitName] = useState('');
  const [damageLevel, setDamageLevel] = useState<'RINGAN' | 'SEDANG' | 'BERAT'>('RINGAN');
  const [chronology, setChronology] = useState('');

  const showVictimSubForm =
    incidentType === 'KORBAN' || incidentType === 'KORBAN_DAN_UNIT';
  const showUnitSubForm =
    incidentType === 'UNIT' || incidentType === 'KORBAN_DAN_UNIT';

  const selectedArea = selectableAreas.find((a) => a.id === selectedAreaId);
  const selectedDepartment = activeDepartments.find(
    (department) => department.id === departmentId
  );
  const selectedK3Rep = (k3RepUsers ?? []).find((user) => user.id === k3RepId);

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Browser ini tidak mendukung akses lokasi.');
      return;
    }

    setLocationError('');
    setIsLocatingIncident(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLatitude(coords.latitude.toFixed(7));
        setLongitude(coords.longitude.toFixed(7));
        setIsLocatingIncident(false);
      },
      (error) => {
        setLocationError(
          error.code === error.PERMISSION_DENIED
            ? 'Izin lokasi ditolak. Aktifkan izin lokasi atau isi koordinat secara manual.'
            : error.code === error.TIMEOUT
              ? 'Permintaan lokasi melewati batas waktu. Silakan coba lagi.'
              : 'Lokasi tidak dapat ditentukan. Periksa GPS atau jaringan perangkat.'
        );
        setIsLocatingIncident(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedArea || isSubmitting) return;

    const hasLatitude = latitude.trim() !== '';
    const hasLongitude = longitude.trim() !== '';
    if (hasLatitude !== hasLongitude) {
      setLocationError('Isi latitude dan longitude agar titik kejadian lengkap.');
      return;
    }

    const parsedLatitude = hasLatitude ? Number(latitude) : null;
    const parsedLongitude = hasLongitude ? Number(longitude) : null;
    if (
      parsedLatitude != null &&
      parsedLongitude != null &&
      (!Number.isFinite(parsedLatitude) ||
        !Number.isFinite(parsedLongitude) ||
        parsedLatitude < -90 ||
        parsedLatitude > 90 ||
        parsedLongitude < -180 ||
        parsedLongitude > 180)
    ) {
      setLocationError('Koordinat berada di luar rentang yang valid.');
      return;
    }

    const isGuest = mode === 'guest';
    setIsSubmitting(true);

    try {
      const created = await createIncident(
        {
          incidentDate,
          reportedTo:
            selectedDepartment?.name ??
            selectedK3Rep?.name ??
            'Departemen Terkait',
          areaId: selectedArea.id,
          areaName: selectedArea.areaName,
          departmentId: departmentId || null,
          k3RepId: k3RepId || null,
          unit: unit.trim() || null,
          nopol: nopol.trim() || null,
          latitude: parsedLatitude,
          longitude: parsedLongitude,
          picName: selectedArea.k3RepName,
          picNik: selectedArea.k3RepNik,
          incidentType,
          victimInfo: showVictimSubForm
            ? {
                victimName,
                victimNik,
                injuryPart,
                victimNotes,
              }
            : undefined,
          unitInfo: showUnitSubForm
            ? {
                unitCode,
                unitName,
                damageLevel,
                chronology,
              }
            : undefined,
          reporterId: isGuest ? 'guest' : currentUser.id,
          reporterName: isGuest
            ? `${guestName} (Tamu - ${guestOrganization})`
            : currentUser.name,
          reporterNik: isGuest ? guestPhone || 'TAMU' : currentUser.nik,
        },
        isGuest
      );

      if (!created) return;

      if (isGuest) {
        onGuestSuccess?.(created);
        return;
      }

      navigate(`/incident/${created.id}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="theme-luxe space-y-4">
      {mode === 'guest' && (
        <Card className="border-brand-primary/30 overflow-hidden">
          <CardHeader className="bg-emerald-50/50 px-4 py-3">
            <CardTitle className="flex items-center gap-2.5 text-brand-primary">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-primary text-xs font-bold text-white">
                1
              </span>
              Identitas Pelapor Tamu
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-3">
            <Input
              label="Nama Lengkap Tamu"
              placeholder="cth: Andi Wijaya"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              required
            />
            <Input
              label="Instansi / Perusahaan / Vendor"
              placeholder="cth: PT Mitra Logistik"
              value={guestOrganization}
              onChange={(e) => setGuestOrganization(e.target.value)}
              required
            />
            <Input
              label="No. HP / WhatsApp"
              placeholder="cth: 0812-xxxx-xxxx"
              value={guestPhone}
              onChange={(e) => setGuestPhone(e.target.value)}
              required
            />
          </CardContent>
        </Card>
      )}

      {/* Base Information */}
      <Card>
        <CardHeader className="px-4 py-3">
          <CardTitle className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-primary text-xs font-bold text-white">
              {mode === 'guest' ? '2' : '1'}
            </span>
            Informasi Kejadian
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Tanggal Kejadian"
              type="date"
              value={incidentDate}
              onChange={(e) => setIncidentDate(e.target.value)}
              required
            />
            <Select
              label="Departemen Terkait"
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              placeholder="Pilih departemen"
              options={activeDepartments.map((department) => ({
                value: department.id,
                label: `${department.name} — ${department.businessUnit}`,
              }))}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {mode === 'employee' && (
              <Select
                label="K3 Rep"
                value={k3RepId}
                onChange={(e) => setK3RepId(e.target.value)}
                placeholder="Pilih K3 Rep"
                options={(k3RepUsers ?? []).map((user) => ({
                  value: user.id,
                  label: `${user.name} (${user.nik || user.email})`,
                }))}
                required
              />
            )}
            <Select
              label="Area & PIC K3 Rep"
              value={selectedAreaId}
              onChange={(e) => setSelectedAreaId(e.target.value)}
              placeholder="Pilih Area & K3 Rep"
              options={selectableAreas.map((area) => ({
                value: area.id,
                label: `${area.areaName} — ${area.k3RepName} (${area.k3RepNik})`,
              }))}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Unit"
              placeholder="cth: Forklift / FLT-GGF-09"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
            />
            <Input
              label="Nopol"
              placeholder="cth: BE 1234 XY"
              value={nopol}
              onChange={(e) => setNopol(e.target.value.toUpperCase())}
            />
          </div>

          {selectedDepartment && (
            <div className="inline-flex items-center gap-2 rounded-full bg-sky-50 border border-sky-200 px-3.5 py-1.5 text-xs font-medium text-sky-700">
              <Building2 className="h-3.5 w-3.5 shrink-0" />
              <span>
                Departemen: <strong>{selectedDepartment.name}</strong> (
                {selectedDepartment.businessUnit})
              </span>
            </div>
          )}

          {selectedK3Rep && mode === 'employee' && (
            <div className="inline-flex items-center gap-2 rounded-full bg-violet-50 border border-violet-200 px-3.5 py-1.5 text-xs font-medium text-violet-700">
              <UserCheck className="h-3.5 w-3.5 shrink-0" />
              <span>
                K3 Rep: <strong>{selectedK3Rep.name}</strong> (
                {selectedK3Rep.email})
              </span>
            </div>
          )}

          <div className="space-y-3 rounded-xl border border-border-input bg-slate-50/60 p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-text-heading">
                  Titik Kejadian
                </p>
                <p className="text-xs text-text-muted">
                  Opsional. Tandai lokasi GPS kejadian, bukan batas area.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isLocatingIncident}
                onClick={handleUseCurrentLocation}
              >
                <LocateFixed className="h-4 w-4" />
                {isLocatingIncident ? 'Mencari lokasi...' : 'Gunakan Lokasi Saya'}
              </Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="Latitude"
                type="number"
                step="any"
                min="-90"
                max="90"
                value={latitude}
                onChange={(event) => {
                  setLatitude(event.target.value);
                  setLocationError('');
                }}
                placeholder="-4.8186000"
              />
              <Input
                label="Longitude"
                type="number"
                step="any"
                min="-180"
                max="180"
                value={longitude}
                onChange={(event) => {
                  setLongitude(event.target.value);
                  setLocationError('');
                }}
                placeholder="105.2203000"
              />
            </div>
            {locationError && (
              <p role="alert" className="text-xs font-medium text-red-600">
                {locationError}
              </p>
            )}
          </div>

          {selectedArea && (
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 text-xs font-medium text-brand-primary">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span>
                PIC K3 Rep Ditugaskan: <strong>{selectedArea.k3RepName}</strong> ({selectedArea.k3RepEmail})
              </span>
            </div>
          )}

          {/* Tipe Insiden Radio/Tab Selector */}
          <div className="pt-2">
            <label className="block text-sm font-medium text-text-heading mb-2.5">
              Tipe Insiden
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {INCIDENT_TYPE_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = incidentType === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setIncidentType(opt.value)}
                    className={cn(
                      'flex items-start gap-3 rounded-xl border p-4 text-left transition-all',
                      active
                        ? 'border-brand-primary bg-emerald-50/60 ring-2 ring-brand-primary/15'
                        : 'border-border-input bg-white hover:bg-slate-50'
                    )}
                  >
                    <div
                      className={cn(
                        'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                        active
                          ? 'bg-brand-primary text-white'
                          : 'bg-slate-100 text-text-muted'
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-text-heading">{opt.title}</p>
                      <p className="text-xs text-text-muted mt-0.5">{opt.subtitle}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Conditional VictimSubForm */}
      {showVictimSubForm && (
        <Card className="border-amber-200/80 overflow-hidden">
          <CardHeader className="bg-amber-50/50 px-4 py-3">
            <CardTitle className="flex items-center gap-2 text-amber-900">
              <User className="h-4 w-4 text-amber-600" />
              Detail Korban
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 p-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Nama Korban"
                placeholder="cth: Budi Santoso"
                value={victimName}
                onChange={(e) => setVictimName(e.target.value)}
                required
              />
              <Input
                label="NIK Korban"
                placeholder="cth: GGF-10421"
                value={victimNik}
                onChange={(e) => setVictimNik(e.target.value)}
                required
              />
              <Input
                label="Bagian Cedera"
                placeholder="cth: Jari telunjuk kanan"
                value={injuryPart}
                onChange={(e) => setInjuryPart(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-text-heading">
                Keterangan Kejadian Korban
              </label>
              <textarea
                rows={3}
                value={victimNotes}
                onChange={(e) => setVictimNotes(e.target.value)}
                placeholder="Jelaskan kondisi korban, tindakan P3K awal, dan aktivitas saat kejadian..."
                required
                className="w-full rounded-lg border border-border-input bg-white px-4 py-3 text-sm text-text-heading placeholder:text-text-muted focus:border-brand-primary focus:outline-none focus:ring-[3px] focus:ring-brand-primary/10"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Conditional UnitSubForm */}
      {showUnitSubForm && (
        <Card className="border-sky-200/80 overflow-hidden">
          <CardHeader className="bg-sky-50/50 px-4 py-3">
            <CardTitle className="flex items-center gap-2 text-sky-900">
              <Truck className="h-4 w-4 text-sky-600" />
              Detail Unit / Alat
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 p-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Kode Unit / Alat"
                placeholder="cth: FLT-GGF-09"
                value={unitCode}
                onChange={(e) => setUnitCode(e.target.value.toUpperCase())}
                required
              />
              <Input
                label="Nama Unit / Mesin"
                placeholder="cth: Forklift Toyota 3 Ton"
                value={unitName}
                onChange={(e) => setUnitName(e.target.value)}
                required
              />
              <Select
                label="Tingkat Kerusakan"
                value={damageLevel}
                onChange={(e) =>
                  setDamageLevel(e.target.value as 'RINGAN' | 'SEDANG' | 'BERAT')
                }
                options={[
                  { value: 'RINGAN', label: 'Ringan (Operasional Aman)' },
                  { value: 'SEDANG', label: 'Sedang (Perlu Perbaikan)' },
                  { value: 'BERAT', label: 'Berat (Stop Operasi)' },
                ]}
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-text-heading">
                Kronologi Kejadian Unit
              </label>
              <textarea
                rows={3}
                value={chronology}
                onChange={(e) => setChronology(e.target.value)}
                placeholder="Jelaskan kronologi insiden yang melibatkan unit atau mesin..."
                required
                className="w-full rounded-lg border border-border-input bg-white px-4 py-3 text-sm text-text-heading placeholder:text-text-muted focus:border-brand-primary focus:outline-none focus:ring-[3px] focus:ring-brand-primary/10"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Submit Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-border-input bg-white p-5">
        <div className="flex items-center gap-2 text-xs text-text-muted">
          <AlertCircle className="h-4 w-4 text-brand-primary shrink-0" />
          <span>
            Nomor registrasi dibuat otomatis saat laporan dikirim.
          </span>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          <Button
            variant="outline"
            onClick={() => navigate(mode === 'guest' ? '/' : '/incident')}
          >
            Batal
          </Button>
          <Button type="submit" disabled={!selectedArea || isSubmitting}>
            {isSubmitting ? 'Mengirim...' : 'Kirim Laporan'}
          </Button>
        </div>
      </div>
    </form>
  );
}
