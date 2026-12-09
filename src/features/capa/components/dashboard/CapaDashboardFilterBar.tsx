import { RotateCcw } from 'lucide-react';
import { Button, Card, CardContent, Input, Select } from '@/components/ui';
import type {
  CapaAreaOption,
  CapaDashboardFilter,
  CapaDashboardStatusFilter,
} from './types';

interface CapaDashboardFilterBarProps {
  filter: CapaDashboardFilter;
  areaOptions: CapaAreaOption[];
  onChange: (next: CapaDashboardFilter) => void;
  onReset: () => void;
}

const STATUS_OPTIONS: { value: CapaDashboardStatusFilter; label: string }[] = [
  { value: 'ALL', label: 'Semua Status' },
  { value: 'OPEN', label: 'Open' },
  { value: 'DELEGATED', label: 'Delegated' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'NEED_VERIFICATION', label: 'Waiting Verification' },
  { value: 'CLOSED', label: 'Closed' },
  { value: 'OVERDUE', label: 'Overdue' },
];

export function CapaDashboardFilterBar({
  filter,
  areaOptions,
  onChange,
  onReset,
}: CapaDashboardFilterBarProps) {
  return (
    <Card className="sticky top-20 z-20 backdrop-blur">
      <CardContent className="p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
          <Select
            label="Area / PIC (K3 Rep)"
            value={filter.areaName}
            onChange={(e) => onChange({ ...filter, areaName: e.target.value })}
            options={[{ value: 'ALL', label: 'Semua Area / PIC' }, ...areaOptions]}
          />
          <Select
            label="Status CAPA"
            value={filter.status}
            onChange={(e) =>
              onChange({
                ...filter,
                status: e.target.value as CapaDashboardStatusFilter,
              })
            }
            options={STATUS_OPTIONS}
          />
          <Input
            label="Dari Tanggal"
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
          <Button variant="outline" onClick={onReset} className="h-12">
            <RotateCcw className="h-4 w-4" />
            Reset Filter
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
