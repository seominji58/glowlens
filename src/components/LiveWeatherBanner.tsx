import { useEffect, useState } from 'react';
import { CloudSun, Droplets, Radio } from 'lucide-react';
import { fetchSeoulWeather, type LiveWeatherInfo } from '../lib/weather';
import type { WeatherTag } from '../types/curation';

interface LiveWeatherBannerProps {
  compact?: boolean;
  onWeatherLoaded?: (suggestedTag: WeatherTag) => void;
}

export function LiveWeatherBanner({
  compact = false,
  onWeatherLoaded,
}: LiveWeatherBannerProps) {
  const [weather, setWeather] = useState<LiveWeatherInfo | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let mounted = true;

    fetchSeoulWeather(controller.signal).then((info) => {
      if (!mounted) return;
      setWeather(info);
      onWeatherLoaded?.(info.suggestedTag);
    });

    return () => {
      mounted = false;
      controller.abort();
    };
  }, [onWeatherLoaded]);

  if (!weather) {
    return (
      <div className="rounded-xl bg-white/80 border border-hairline px-4 py-3 text-xs text-charcoal-muted animate-pulse">
        실시간 서울 기온·습도 정보를 불러오는 중...
      </div>
    );
  }

  return (
    <div
      className={`rounded-xl border border-hairline bg-white shadow-sm ${
        compact ? 'p-3.5 space-y-2' : 'px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3'
      }`}
    >
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sage-soft text-sage-deep font-semibold">
          <Radio className="w-3 h-3 text-sage" />
          {weather.isLive ? 'Open-Meteo 실시간' : '오늘 날씨 가이드'}
        </span>
        <span className="inline-flex items-center gap-1 font-semibold text-charcoal">
          <CloudSun className="w-3.5 h-3.5 text-rosegold" />
          {weather.city} {weather.temperature}°C · {weather.conditionLabel}
        </span>
        <span className="inline-flex items-center gap-1 text-charcoal-secondary font-medium">
          <Droplets className="w-3.5 h-3.5 text-sage" />
          습도 {weather.humidity}% ({weather.suggestedTag})
        </span>
      </div>

      <p className="text-xs text-charcoal-secondary leading-relaxed break-keep">
        {weather.beautyTip}
      </p>
    </div>
  );
}
