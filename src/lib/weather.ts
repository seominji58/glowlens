import type { WeatherTag } from '../types/curation';

export interface LiveWeatherInfo {
  city: string;
  temperature: number;
  humidity: number;
  conditionLabel: string;
  suggestedTag: WeatherTag;
  beautyTip: string;
  isLive: boolean;
  updatedAt: string;
}

const FALLBACK_WEATHER: LiveWeatherInfo = {
  city: '서울',
  temperature: 9,
  humidity: 41,
  conditionLabel: '선선·건조',
  suggestedTag: '건조',
  beautyTip: '습도가 낮은 편이에요. 토너를 2회 레이어링하고 보습 크림으로 마무리하면 메이크업 들뜸을 줄일 수 있어요.',
  isLive: false,
  updatedAt: '기본 안내',
};

function interpretWeatherCode(code: number): string {
  if (code === 0) return '맑음';
  if (code <= 3) return '구름 조금';
  if (code <= 48) return '흐림·안개';
  if (code <= 67) return '비';
  if (code <= 77) return '눈';
  if (code <= 82) return '소나기';
  return '흐림';
}

function buildBeautyTip(temp: number, humidity: number): { tag: WeatherTag; tip: string } {
  if (humidity < 45) {
    return {
      tag: '건조',
      tip: `현재 습도 ${humidity}%로 건조해요. 히알루론산·판테놀 세럼을 얇게 레이어링하고 촉촉한 글로우 베이스를 추천해요.`,
    };
  }
  if (humidity >= 70) {
    return {
      tag: '습함',
      tip: `현재 습도 ${humidity}%로 다소 습해요. 가벼운 수딩 젤 크림과 세미매트 쿠션으로 산뜻하게 마무리해 보세요.`,
    };
  }
  if (temp <= 14 || temp >= 27) {
    return {
      tag: '환절기',
      tip: `기온 ${temp}°C · 습도 ${humidity}%예요. 외출 전 선케어와 보습 장벽 케어를 챙겨 편안한 피부 결을 유지해 보세요.`,
    };
  }
  return {
    tag: '쾌적',
    tip: `기온 ${temp}°C · 습도 ${humidity}%로 쾌적해요. 데일리 수분 토너·세럼과 퍼스널컬러 포인트 립으로 가볍게 연출해 보세요.`,
  };
}

export async function fetchSeoulWeather(signal?: AbortSignal): Promise<LiveWeatherInfo> {
  try {
    const url =
      'https://api.open-meteo.com/v1/forecast?latitude=37.5665&longitude=126.9780&current=temperature_2m,relative_humidity_2m,weather_code&timezone=Asia%2FSeoul';
    const res = await fetch(url, { signal });
    if (!res.ok) return FALLBACK_WEATHER;

    const data = (await res.json()) as {
      current?: {
        temperature_2m?: number;
        relative_humidity_2m?: number;
        weather_code?: number;
        time?: string;
      };
    };

    const temp = Math.round(data.current?.temperature_2m ?? FALLBACK_WEATHER.temperature);
    const humidity = Math.round(data.current?.relative_humidity_2m ?? FALLBACK_WEATHER.humidity);
    const code = data.current?.weather_code ?? 0;
    const { tag, tip } = buildBeautyTip(temp, humidity);

    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');

    return {
      city: '서울',
      temperature: temp,
      humidity,
      conditionLabel: interpretWeatherCode(code),
      suggestedTag: tag,
      beautyTip: tip,
      isLive: true,
      updatedAt: `${hh}:${mm} 실시간`,
    };
  } catch {
    return FALLBACK_WEATHER;
  }
}
