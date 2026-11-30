export interface LiveBeautyItem {
  code: string;
  name: string;
  brand: string;
  imageUrl: string;
  quantity: string;
  ingredientsText: string;
  categories: string;
  sourceUrl: string;
  storeSearchUrl: string;
}

export interface LiveBeautySearchResponse {
  query: string;
  total: number;
  source: string;
  items: LiveBeautyItem[];
  error?: string;
}

export const QUICK_LIVE_BRANDS = [
  { label: 'Laneige 라네즈', query: 'Laneige' },
  { label: 'COSRX 코스알엑스', query: 'COSRX' },
  { label: 'Innisfree 이니스프리', query: 'Innisfree' },
  { label: 'Bioderma 바이오더마', query: 'Bioderma' },
  { label: 'La Roche-Posay', query: 'La Roche-Posay' },
  { label: 'CeraVe 세라비', query: 'CeraVe' },
  { label: 'Clinique 클리니크', query: 'Clinique' },
  { label: 'MAC 맥', query: 'MAC lipstick' },
];

export async function searchLiveBeautyProducts(
  query: string,
  signal?: AbortSignal,
): Promise<LiveBeautySearchResponse> {
  const trimmed = query.trim();
  if (!trimmed) {
    return {
      query: '',
      total: 0,
      source: 'Open Beauty Facts',
      items: [],
      error: '검색할 브랜드명이나 제품명을 입력해 주세요.',
    };
  }

  try {
    const res = await fetch(`/api/beauty-search?q=${encodeURIComponent(trimmed)}`, {
      signal,
    });
    const data = (await res.json()) as LiveBeautySearchResponse;
    if (!res.ok) {
      return {
        query: trimmed,
        total: 0,
        source: 'Open Beauty Facts',
        items: [],
        error: data.error ?? '실시간 DB 조회 중 오류가 발생했습니다.',
      };
    }
    return data;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    return {
      query: trimmed,
      total: 0,
      source: 'Open Beauty Facts',
      items: [],
      error: '네트워크 연결을 확인한 뒤 다시 검색해 주세요.',
    };
  }
}
