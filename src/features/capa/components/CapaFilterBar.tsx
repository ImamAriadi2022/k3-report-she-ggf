import { RotateCcw } from 'lucide-react';
import { Button, Card, CardContent, Input, Select } from '@/components/ui';
import { DEPARTMENTS } from '@/mocks/seedData';
import type { CapaFilter, CapaStatus } from '../types';

interface CapaFilterBarProps {
  filter: CapaFilter;
  onChange: (next: CapaFilter) => void;
  onReset: () => void;
}

export function CapaFilterBar({ filter, onChange, onReset }: CapaFilterBarProps) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <Input
            label="Dari Tanggal (Due Date)"
            type="date"
            value={filter.dateFrom}
            onChange={(e) => onChange({ ...filter, dateFrom: e.target.value })}
          />
          <Input
            label="Sampai Tanggal"
            type="date"
            value={filter.dateTo}
            onChange={(e) => onChange({ ...filter, dateTo: e.target.value })}
          />
          <Select
            label="Departemen"
            value={filter.department}
            onChange={(e) => onChange({ ...filter, department: e.target.value })}
            options={[
              { value: 'ALL', label: 'Semua Departemen' },
              ...DEPARTMENTS.map((d) => ({ value: d, label: d })),
            ]}
          />
          <Select
            label="Status CAPA"
            value={filter.status}
            onChange={(e) =>
              onChange({ ...filter, status: e.target.value as CapaStatus | 'ALL' })
            }
            options={[
              { value: 'ALL', label: 'Semua Status' },
              { value: 'OPEN', label: 'OPEN' },
              { value: 'DELEGATED', label: 'DELEGATED' },
              { value: 'IN_PROGRESS', label: 'IN PROGRESS' },
              { value: 'NEED_VERIFICATION', label: 'NEED VERIFICATION' },
              { value: 'CLOSED', label: 'CLOSED' },
            ]}
          />
          <Button variant="outline" onClick={onReset} className="h-12">
            <RotateCcw className="h-4 w-4" />
            Reset Filter
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
