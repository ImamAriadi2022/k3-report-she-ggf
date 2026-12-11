import { useEffect, useState } from 'react';
import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Clock3,
  Sun,
} from 'lucide-react';

const WEATHER_URL =
  'https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=-4.8186&lon=105.2203';

interface WeatherReading {
  temperature: number;
  humidity: number | null;
  windSpeed: number | null;
  symbolCode: string | null;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null
    ? (value as Record<string, unknown>)
    : null;
}

function getNumber(
  record: Record<string, unknown> | null,
  key: string
): number | null {
  const value = record?.[key];
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function parseWeatherReading(payload: unknown): WeatherReading | null {
  const properties = asRecord(asRecord(payload)?.properties);
  const timeseries = properties?.timeseries;
  if (!Array.isArray(timeseries) || timeseries.length === 0) return null;

  const current = asRecord(timeseries[0]);
  const data = asRecord(current?.data);
  const details = asRecord(asRecord(data?.instant)?.details);
  const temperature = getNumber(details, 'air_temperature');
  if (temperature === null) return null;

  const hourlyForecast = asRecord(data?.next_1_hours);
  const summary = asRecord(hourlyForecast?.summary);
  const symbolCode =
    typeof summary?.symbol_code === 'string' ? summary.symbol_code : null;

  return {
    temperature,
    humidity: getNumber(details, 'relative_humidity'),
    windSpeed: getNumber(details, 'wind_speed'),
    symbolCode,
  };
}

function getWeatherPresentation(symbolCode: string | null) {
  const code = symbolCode?.toLowerCase() ?? '';

  if (code.includes('thunder')) {
    return { label: 'Hujan petir', Icon: CloudLightning };
  }
  if (code.includes('rain') || code.includes('sleet')) {
    return { label: 'Hujan', Icon: CloudRain };
  }
  if (code.includes('snow')) {
    return { label: 'Salju', Icon: CloudSnow };
  }
  if (code.includes('fog')) {
    return { label: 'Berkabut', Icon: CloudFog };
  }
  if (code.includes('clear')) {
    return { label: 'Cerah', Icon: Sun };
  }
  if (code.includes('fair') || code.includes('partlycloudy')) {
    return { label: 'Cerah berawan', Icon: CloudSun };
  }
  if (code.includes('cloud')) {
    return { label: 'Berawan', Icon: Cloud };
  }
  return { label: 'Cuaca terkini', Icon: Cloud };
}

function formatClock(date: Date, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat('id-ID', {
    ...options,
    timeZone: 'Asia/Jakarta',
  }).format(date);
}

export function SuperK3NavbarWidgets() {
  const [now, setNow] = useState(() => new Date());
  const [weather, setWeather] = useState<WeatherReading | null>(null);
  const [weatherError, setWeatherError] = useState('');
  const [isLoadingWeather, setIsLoadingWeather] = useState(true);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let activeRequest: AbortController | null = null;

    const loadWeather = async () => {
      activeRequest?.abort();
      const request = new AbortController();
      activeRequest = request;

      try {
        const response = await fetch(WEATHER_URL, {
          headers: { Accept: 'application/json' },
          signal: request.signal,
        });
        if (!response.ok) {
          throw new Error(`Layanan cuaca merespons ${response.status}.`);
        }

        const payload: unknown = await response.json();
        const reading = parseWeatherReading(payload);
        if (!reading) {
          throw new Error('Data cuaca yang diterima tidak lengkap.');
        }

        if (request.signal.aborted) return;
        setWeather(reading);
        setWeatherError('');
        setIsLoadingWeather(false);
      } catch (error) {
        if (request.signal.aborted) return;
        setWeather(null);
        setWeatherError(
          error instanceof Error
            ? error.message
            : 'Data cuaca tidak dapat dimuat.'
        );
        setIsLoadingWeather(false);
      }
    };

    void loadWeather();
    const refreshTimer = window.setInterval(() => {
      void loadWeather();
    }, 30 * 60 * 1000);

    return () => {
      window.clearInterval(refreshTimer);
      activeRequest?.abort();
    };
  }, []);

  const dateLabel = formatClock(now, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const compactDateLabel = formatClock(now, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
  const timeLabel = formatClock(now, {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const weatherPresentation = getWeatherPresentation(weather?.symbolCode ?? null);
  const WeatherIcon = weatherPresentation.Icon;
  const weatherTitle = weather
    ? `Cuaca GGF, Lampung: ${weatherPresentation.label}, ${weather.temperature.toFixed(1)} derajat Celsius${
        weather.humidity === null ? '' : `, kelembapan ${Math.round(weather.humidity)} persen`
      }${
        weather.windSpeed === null ? '' : `, angin ${weather.windSpeed.toFixed(1)} meter per detik`
      }`
    : weatherError || 'Memuat cuaca lokasi GGF.';

  return (
    <div className="flex min-w-0 items-center gap-2 sm:gap-3">
      <div
        className="flex min-w-0 items-center gap-2.5 rounded-xl border border-emerald-200/60 bg-emerald-50/70 px-2 py-1.5 sm:gap-3.5 sm:px-3.5"
        aria-label={`${dateLabel}, pukul ${timeLabel} WIB`}
      >
        <Clock3 className="hidden h-4 w-4 shrink-0 text-brand-primary sm:block" />
        <div className="flex items-center gap-1.5">
          <p className="whitespace-nowrap text-sm font-bold tracking-tight tabular-nums text-slate-800 sm:text-lg">
            {timeLabel}
          </p>
          <span className="rounded-md bg-emerald-700 px-1.5 py-0.5 text-[9px] font-bold text-white sm:text-[10px]">WIB</span>
        </div>
        <span aria-hidden="true" className="h-8 w-px shrink-0 bg-emerald-900/15" />
        <div className="min-w-0 leading-tight">
          <p className="hidden truncate text-xs font-semibold capitalize text-slate-800 sm:block">
            {dateLabel}
          </p>
          <p className="truncate text-[9px] capitalize text-slate-700 sm:hidden">
            {compactDateLabel}
          </p>
          <p className="mt-0.5 whitespace-nowrap text-[9px] text-emerald-900/65 sm:text-[10px]">
            Waktu Operasional
          </p>
        </div>
      </div>

      <div
        className="flex min-w-0 items-center gap-1.5 rounded-lg border border-border-input bg-slate-50 px-2 py-1 sm:gap-2 sm:px-2.5"
        title={weatherTitle}
        aria-label={`Cuaca lokasi GGF: ${weatherTitle}`}
      >
        <WeatherIcon
          className={`h-4 w-4 shrink-0 ${
            weatherError ? 'text-amber-600' : 'text-sky-600'
          }`}
        />
        <div className="min-w-0 leading-tight">
          <p className="truncate text-[11px] font-semibold text-text-heading">
            {isLoadingWeather
              ? 'Memuat cuaca...'
              : weather
                ? `${Math.round(weather.temperature)}°C · ${weatherPresentation.label}`
                : 'Cuaca tidak tersedia'}
          </p>
          <p className="flex items-center gap-1 whitespace-nowrap text-[8px] text-text-muted">
            Prakiraan GGF ·
            <a href="https://api.met.no/" target="_blank" rel="noreferrer">
              MET Norway
            </a>
            ·
            <a
              href="https://creativecommons.org/licenses/by/4.0/"
              target="_blank"
              rel="noreferrer"
            >
              CC BY 4.0
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
