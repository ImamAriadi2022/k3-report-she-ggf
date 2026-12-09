import { apiRequest } from '@/lib/api';
import type {
  AppDownloadSettings,
  AppDownloadSettingsInput,
  PlatformFeature,
  PlatformFeatureInput,
} from '../types';

export const platformFeatureService = {
  getPublic(): Promise<PlatformFeature[]> {
    return apiRequest<PlatformFeature[]>('/public/platform-features', {
      auth: false,
    });
  },

  getPublicSettings(): Promise<AppDownloadSettings> {
    return apiRequest<AppDownloadSettings>('/public/app-download-settings', {
      auth: false,
    });
  },

  updateSettings(input: AppDownloadSettingsInput): Promise<AppDownloadSettings> {
    return apiRequest<AppDownloadSettings>('/app-download-settings', {
      method: 'PUT',
      body: input,
    });
  },

  getAll(): Promise<PlatformFeature[]> {
    return apiRequest<PlatformFeature[]>('/platform-features');
  },

  create(input: PlatformFeatureInput): Promise<PlatformFeature> {
    return apiRequest<PlatformFeature>('/platform-features', {
      method: 'POST',
      body: input,
    });
  },

  update(id: string, input: PlatformFeatureInput): Promise<PlatformFeature> {
    return apiRequest<PlatformFeature>(`/platform-features/${id}`, {
      method: 'PUT',
      body: input,
    });
  },

  remove(id: string): Promise<void> {
    return apiRequest<void>(`/platform-features/${id}`, {
      method: 'DELETE',
    });
  },
};
