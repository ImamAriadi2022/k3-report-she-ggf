import { useMemo } from 'react';
import { getApiErrorMessage } from '@/lib/api';
import { useApiQuery } from '@/lib/useApiQuery';
import { useAppStore } from '@/stores/useAppStore';
import { departmentService } from '../services/departmentService';
import type { Department, DepartmentInput } from '../types';

interface UseMasterDepartmentsOptions {
  activeOnly?: boolean;
  publicOnly?: boolean;
}

export function useMasterDepartments({
  activeOnly = false,
  publicOnly = false,
}: UseMasterDepartmentsOptions = {}) {
  const isAuthenticated = useAppStore((state) => state.isAuthenticated);
  const dataVersion = useAppStore((state) => state.dataVersion);
  const bumpDataVersion = useAppStore((state) => state.bumpDataVersion);
  const showToast = useAppStore((state) => state.showToast);
  const usePublicEndpoint = publicOnly || !isAuthenticated;
  const path = usePublicEndpoint
    ? '/public/master-departments'
    : activeOnly
      ? '/departments/active'
      : '/departments';

  const { data, isLoading } = useApiQuery<Department[]>(path, {
    auth: !usePublicEndpoint,
    refreshKey: dataVersion,
    onError: (error) => showToast(getApiErrorMessage(error), 'error'),
  });

  const departments = useMemo(() => data ?? [], [data]);
  const activeDepartments = useMemo(
    () => departments.filter((department) => department.isActive),
    [departments]
  );

  const createDepartment = async (input: DepartmentInput) => {
    try {
      const created = await departmentService.create(input);
      bumpDataVersion();
      showToast(`Departemen "${created.name}" berhasil ditambahkan.`, 'success');
      return created;
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
      return null;
    }
  };

  const updateDepartment = async (id: string, input: DepartmentInput) => {
    try {
      const updated = await departmentService.update(id, input);
      bumpDataVersion();
      showToast(`Departemen "${updated.name}" berhasil diperbarui.`, 'success');
      return updated;
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
      return null;
    }
  };

  const deleteDepartment = async (department: Department) => {
    try {
      await departmentService.remove(department.id);
      bumpDataVersion();
      showToast(`Departemen "${department.name}" berhasil dihapus.`, 'info');
      return true;
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
      return false;
    }
  };

  const toggleDepartmentStatus = async (department: Department) => {
    return updateDepartment(department.id, {
      code: department.code,
      name: department.name,
      businessUnit: department.businessUnit,
      isActive: !department.isActive,
    });
  };

  return {
    departments,
    activeDepartments,
    isLoading,
    createDepartment,
    updateDepartment,
    deleteDepartment,
    toggleDepartmentStatus,
  };
}
