import { useApiQuery } from '@/lib/useApiQuery';
import { getApiErrorMessage } from '@/lib/api';
import { useAppStore } from '@/stores/useAppStore';
import { platformFeatureService } from '../services/platformFeatureService';
import type {
  AppDownloadSettings,
  AppDownloadSettingsInput,
  PlatformFeature,
  PlatformFeatureInput,
} from '../types';

const DEFAULT_SETTINGS: AppDownloadSettings = {
  appName: 'GGF Genesys HSE',
  version: 'v2.4.1',
  androidUrl: null,
  iosUrl: null,
};

export function usePublicPlatformFeatures() {
  const { data: cachedFeatures, isLoading: isFeaturesLoading } =
    useApiQuery<PlatformFeature[]>('/public/platform-features', {
      auth: false,
      onError: (error) =>
        console.warn('Gagal memuat fitur platform dari API.', error),
    });
  const { data: cachedSettings, isLoading: isSettingsLoading } =
    useApiQuery<AppDownloadSettings>('/public/app-download-settings', {
      auth: false,
      onError: (error) =>
        console.warn('Gagal memuat pengaturan unduhan dari API.', error),
    });
  const features = cachedFeatures ?? [];
  const settings = cachedSettings ?? DEFAULT_SETTINGS;

  return {
    features,
    settings,
    webFeatures: features.filter((f) => f.platform === 'WEB'),
    mobileFeatures: features.filter((f) => f.platform === 'MOBILE'),
    loading: isFeaturesLoading || isSettingsLoading,
  };
}

export function useManagePlatformFeatures() {
  const showToast = useAppStore((s) => s.showToast);
  const bumpDataVersion = useAppStore((s) => s.bumpDataVersion);
  const dataVersion = useAppStore((s) => s.dataVersion);
  const { data: cachedFeatures, isLoading: isFeaturesLoading } =
    useApiQuery<PlatformFeature[]>('/platform-features', {
      refreshKey: dataVersion,
      onError: (error) => showToast(getApiErrorMessage(error), 'error'),
    });
  const { data: cachedSettings, isLoading: isSettingsLoading } =
    useApiQuery<AppDownloadSettings>('/public/app-download-settings', {
      auth: false,
      refreshKey: dataVersion,
      onError: (error) => showToast(getApiErrorMessage(error), 'error'),
    });
  const features = cachedFeatures ?? [];
  const settings = cachedSettings ?? DEFAULT_SETTINGS;
  const loading = isFeaturesLoading || isSettingsLoading;

  const saveSettings = async (input: AppDownloadSettingsInput) => {
    try {
      const updated = await platformFeatureService.updateSettings(input);
      bumpDataVersion();
      showToast('Tautan unduhan aplikasi berhasil disimpan.', 'success');
      return updated;
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
      throw error;
    }
  };

  const createFeature = async (input: PlatformFeatureInput) => {
    try {
      const created = await platformFeatureService.create(input);
      bumpDataVersion();
      showToast(`Fitur "${created.title}" berhasil ditambahkan.`, 'success');
      return created;
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
      throw error;
    }
  };

  const updateFeature = async (id: string, input: PlatformFeatureInput) => {
    try {
      const updated = await platformFeatureService.update(id, input);
      bumpDataVersion();
      showToast(`Fitur "${updated.title}" berhasil diperbarui.`, 'success');
      return updated;
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
      throw error;
    }
  };

  const deleteFeature = async (id: string, title: string) => {
    try {
      await platformFeatureService.remove(id);
      bumpDataVersion();
      showToast(`Fitur "${title}" dihapus.`, 'info');
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
      throw error;
    }
  };

  return {
    features,
    settings,
    webFeatures: features.filter((f) => f.platform === 'WEB'),
    mobileFeatures: features.filter((f) => f.platform === 'MOBILE'),
    loading,
    saveSettings,
    createFeature,
    updateFeature,
    deleteFeature,
  };
}
