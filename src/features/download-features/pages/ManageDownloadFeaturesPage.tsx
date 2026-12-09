import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Edit2,
  ExternalLink,
  Layers,
  Link2,
  Monitor,
  Plus,
  Save,
  Search,
  Smartphone,
  Trash2,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Select,
} from '@/components/ui';
import { useManagePlatformFeatures } from '../hooks/usePlatformFeatures';
import type {
  PlatformFeature,
  PlatformFeatureInput,
  PlatformType,
} from '../types';
import { PlatformFeatureFormModal } from '../components/PlatformFeatureFormModal';

export function ManageDownloadFeaturesPage() {
  const {
    features,
    settings,
    webFeatures,
    mobileFeatures,
    loading,
    saveSettings,
    createFeature,
    updateFeature,
    deleteFeature,
  } = useManagePlatformFeatures();

  const [search, setSearch] = useState('');
  const [platformFilter, setPlatformFilter] = useState<'ALL' | PlatformType>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingFeature, setEditingFeature] = useState<PlatformFeature | null>(null);
  const [defaultPlatform, setDefaultPlatform] = useState<PlatformType>('WEB');

  // Store links form state
  const [appVersion, setAppVersion] = useState(settings.version);
  const [androidUrl, setAndroidUrl] = useState(settings.androidUrl ?? '');
  const [iosUrl, setIosUrl] = useState(settings.iosUrl ?? '');
  const [savingLinks, setSavingLinks] = useState(false);

  useEffect(() => {
    setAppVersion(settings.version);
    setAndroidUrl(settings.androidUrl ?? '');
    setIosUrl(settings.iosUrl ?? '');
  }, [settings]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return features.filter((f) => {
      const matchPlatform =
        platformFilter === 'ALL' || f.platform === platformFilter;
      const matchSearch =
        !q ||
        f.title.toLowerCase().includes(q) ||
        f.description.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q);
      return matchPlatform && matchSearch;
    });
  }, [features, search, platformFilter]);

  const filteredWeb = filtered.filter((f) => f.platform === 'WEB');
  const filteredMobile = filtered.filter((f) => f.platform === 'MOBILE');

  const handleSaveLinks = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingLinks) return;
    setSavingLinks(true);
    try {
      await saveSettings({
        appName: settings.appName || 'GGF Genesys HSE',
        version: appVersion.trim() || 'v2.4.1',
        androidUrl: androidUrl.trim() || null,
        iosUrl: iosUrl.trim() || null,
      });
    } finally {
      setSavingLinks(false);
    }
  };

  const handleOpenCreate = (platform: PlatformType = 'WEB') => {
    setEditingFeature(null);
    setDefaultPlatform(platform);
    setModalOpen(true);
  };

  const handleOpenEdit = (feature: PlatformFeature) => {
    setEditingFeature(feature);
    setDefaultPlatform(feature.platform);
    setModalOpen(true);
  };

  const handleSubmit = async (data: PlatformFeatureInput) => {
    if (editingFeature) {
      await updateFeature(editingFeature.id, data);
    } else {
      await createFeature(data);
    }
  };

  const renderFeatureColumn = (
    title: string,
    platform: PlatformType,
    items: PlatformFeature[],
    icon: React.ReactNode
  ) => (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="flex items-center gap-2.5">
          {icon}
          <div>
            <CardTitle>{title}</CardTitle>
            <p className="text-xs text-text-muted mt-0.5">
              {platform === 'WEB'
                ? 'Bilah kiri halaman /download'
                : 'Bilah kanan halaman /download'}
            </p>
          </div>
        </div>
        <Button size="sm" variant="outline" onClick={() => handleOpenCreate(platform)}>
          <Plus className="h-3.5 w-3.5" />
          Tambah
        </Button>
      </CardHeader>

      <CardContent className="space-y-3">
        {loading ? (
          <p className="py-8 text-center text-sm text-text-muted">Memuat fitur...</p>
        ) : items.length === 0 ? (
          <p className="py-8 text-center text-sm text-text-muted">
            Belum ada fitur terdaftar.
          </p>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="flex items-start justify-between gap-3 rounded-xl border border-border-input bg-slate-50/60 p-4"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono font-bold text-text-muted">
                    #{item.sortOrder}
                  </span>
                  <Badge variant="info">{item.category}</Badge>
                  <Badge variant={item.isActive ? 'primary' : 'default'}>
                    {item.isActive ? 'Aktif' : 'Non-Aktif'}
                  </Badge>
                </div>
                <p className="text-sm font-bold text-text-heading">{item.title}</p>
                <p className="text-xs text-text-muted leading-relaxed">
                  {item.description}
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleOpenEdit(item)}
                  aria-label={`Edit ${item.title}`}
                  className="h-8 w-8 p-0"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => deleteFeature(item.id, item.title)}
                  aria-label={`Hapus ${item.title}`}
                  className="h-8 w-8 p-0 text-red-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-text-heading">
              Kelola Fitur Website &amp; Mobile
            </h1>
            <Badge variant="purple">Developer</Badge>
          </div>
          <p className="mt-1 text-sm text-text-muted">
            Atur daftar fitur dan tautan toko aplikasi yang tampil di halaman Unduh Aplikasi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link to="/download" target="_blank">
            <Button variant="outline">
              <ExternalLink className="h-4 w-4" />
              Lihat Halaman Download
            </Button>
          </Link>
          <Button onClick={() => handleOpenCreate('WEB')}>
            <Plus className="h-4 w-4" />
            Tambah Fitur
          </Button>
        </div>
      </div>

      {/* Store Links Settings Card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-brand-primary">
              <Link2 className="h-5 w-5" />
            </div>
            <div>
              <CardTitle>Tautan Unduhan Aplikasi (Play Store &amp; App Store)</CardTitle>
              <p className="text-xs text-text-muted mt-0.5">
                Kosongkan link jika platform belum rilis. Jika keduanya kosong, tampil status tahap development.
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSaveLinks}
            className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
          >
            <div className="md:col-span-2">
              <Input
                label="Versi"
                placeholder="v2.4.1"
                value={appVersion}
                onChange={(e) => setAppVersion(e.target.value)}
              />
            </div>
            <div className="md:col-span-4">
              <Input
                label="Link Google Play Store (Android)"
                type="url"
                placeholder="https://play.google.com/store/apps/details?id=..."
                value={androidUrl}
                onChange={(e) => setAndroidUrl(e.target.value)}
              />
            </div>
            <div className="md:col-span-4">
              <Input
                label="Link Apple App Store (iOS)"
                type="url"
                placeholder="https://apps.apple.com/app/..."
                value={iosUrl}
                onChange={(e) => setIosUrl(e.target.value)}
              />
            </div>
            <div className="md:col-span-2">
              <Button type="submit" className="w-full h-12" loading={savingLinks}>
                <Save className="h-4 w-4" />
                Simpan Link
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-text-muted">Total Fitur</p>
              <p className="text-2xl font-bold text-text-heading mt-1">
                {features.length}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Layers className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-text-muted">Fitur Website</p>
              <p className="text-2xl font-bold text-brand-primary mt-1">
                {webFeatures.length}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-brand-primary">
              <Monitor className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-text-muted">Fitur Mobile</p>
              <p className="text-2xl font-bold text-sky-600 mt-1">
                {mobileFeatures.length}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              <Smartphone className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Bar */}
      <Card>
        <CardContent className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
            <Input
              placeholder="Cari judul, kategori, atau deskripsi fitur..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select
            value={platformFilter}
            onChange={(e) =>
              setPlatformFilter(e.target.value as 'ALL' | PlatformType)
            }
            options={[
              { value: 'ALL', label: 'Semua Platform' },
              { value: 'WEB', label: 'Website (Kiri)' },
              { value: 'MOBILE', label: 'Mobile (Kanan)' },
            ]}
          />
        </CardContent>
      </Card>

      {/* Split-Column Management (Left: Website, Right: Mobile) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {(platformFilter === 'ALL' || platformFilter === 'WEB') &&
          renderFeatureColumn(
            'Fitur Website',
            'WEB',
            filteredWeb,
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-brand-primary">
              <Monitor className="h-5 w-5" />
            </div>
          )}

        {(platformFilter === 'ALL' || platformFilter === 'MOBILE') &&
          renderFeatureColumn(
            'Fitur Mobile',
            'MOBILE',
            filteredMobile,
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              <Smartphone className="h-5 w-5" />
            </div>
          )}
      </div>

      <PlatformFeatureFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialData={editingFeature}
        defaultPlatform={defaultPlatform}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
