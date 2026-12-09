import { useCallback, useEffect, useState } from 'react';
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
  const [features, setFeatures] = useState<PlatformFeature[]>([]);
  const [settings, setSettings] = useState<AppDownloadSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      platformFeatureService.getPublic().catch(() => []),
      platformFeatureService.getPublicSettings().catch(() => DEFAULT_SETTINGS),
    ])
      .then(([featData, settingData]) => {
        if (!active) return;
        setFeatures(featData);
        setSettings(settingData);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return {
    features,
    settings,
    webFeatures: features.filter((f) => f.platform === 'WEB'),
    mobileFeatures: features.filter((f) => f.platform === 'MOBILE'),
    loading,
  };
}

export function useManagePlatformFeatures() {
  const showToast = useAppStore((s) => s.showToast);
  const bumpDataVersion = useAppStore((s) => s.bumpDataVersion);
  const [features, setFeatures] = useState<PlatformFeature[]>([]);
  const [settings, setSettings] = useState<AppDownloadSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [featData, settingData] = await Promise.all([
        platformFeatureService.getAll(),
        platformFeatureService.getPublicSettings().catch(() => DEFAULT_SETTINGS),
      ]);
      setFeatures(featData);
      setSettings(settingData);
    } catch (error) {
      showToast(getApiErrorMessage(error), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void fetchAll();
  }, [fetchAll]);

  const saveSettings = async (input: AppDownloadSettingsInput) => {
    try {
      const updated = await platformFeatureService.updateSettings(input);
      setSettings(updated);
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
      setFeatures((prev) => [...prev, created]);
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
      setFeatures((prev) => prev.map((f) => (f.id === id ? updated : f)));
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
      setFeatures((prev) => prev.filter((f) => f.id !== id));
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
