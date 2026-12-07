import React, { useState } from 'react';
import { Button, Input, Modal, Select } from '@/components/ui';
import { DEPARTMENTS } from '@/mocks/seedData';
import { useCapa } from '../hooks/useCapa';
import type { CapaPriority } from '../types';

interface CapaCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  incidentId: string;
  incidentCode: string;
}

export function CapaCreateModal({
  isOpen,
  onClose,
  incidentId,
  incidentCode,
}: CapaCreateModalProps) {
  const { createCapa } = useCapa();
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)
  );
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [priority, setPriority] = useState<CapaPriority>('HIGH');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createCapa({
      incidentId,
      incidentCode,
      description,
      dueDate,
      department,
      priority,
    });
    setDescription('');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Buat Tindak Lanjut (CAPA)"
      subtitle={`Terkait insiden ${incidentCode} • Nomor CAPA/YYYYMMDD/XXXX dibuat otomatis dengan status OPEN`}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-text-heading">
            Deskripsi Tindak Lanjut (Corrective &amp; Preventive Action)
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Jelaskan tindakan perbaikan & pencegahan yang harus dilakukan departemen terkait..."
            required
            className="w-full rounded-lg border border-border-input bg-white px-4 py-3 text-sm text-text-heading placeholder:text-text-muted focus:border-brand-primary focus:outline-none focus:ring-[3px] focus:ring-brand-primary/10"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label="Due Date"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            required
          />
          <Select
            label="Departemen Tujuan"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            options={DEPARTMENTS.map((dept) => ({ value: dept, label: dept }))}
          />
          <Select
            label="Prioritas"
            value={priority}
            onChange={(e) => setPriority(e.target.value as CapaPriority)}
            options={[
              { value: 'HIGH', label: 'HIGH (Segera)' },
              { value: 'MEDIUM', label: 'MEDIUM' },
              { value: 'LOW', label: 'LOW' },
            ]}
          />
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-border-input">
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit">Simpan &amp; Terbitkan CAPA</Button>
        </div>
      </form>
    </Modal>
  );
}
