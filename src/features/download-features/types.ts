export type PlatformType = 'WEB' | 'MOBILE';

export interface PlatformFeature {
  id: string;
  platform: PlatformType;
  title: string;
  description: string;
  category: string;
  sortOrder: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface PlatformFeatureInput {
  platform: PlatformType;
  title: string;
  description: string;
  category: string;
  sortOrder: number;
  isActive: boolean;
}

export interface AppDownloadSettings {
  appName: string;
  version: string;
  androidUrl: string | null;
  iosUrl: string | null;
  updatedAt?: string;
}

export interface AppDownloadSettingsInput {
  appName: string;
  version: string;
  androidUrl: string | null;
  iosUrl: string | null;
}
