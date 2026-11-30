export interface LiveShadeColor {
  hex: string;
  name: string;
}

export interface LiveBeautyItem {
  code: string;
  name: string;
  brand: string;
  imageUrl: string;
  quantity: string;
  priceLabel?: string;
  ingredientsText: string;
  categories: string;
  colors?: LiveShadeColor[];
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
  { label: 'Maybelline 메이블린', query: 'maybelline' },
  { label: 'Clinique 크리니크', query: 'clinique' },
  { label: 'NYX 닉스', query: 'nyx' },
  { label: "L'Oreal 로레알", query: "l'oreal" },
  { label: 'Revlon 레브론', query: 'revlon' },
  { label: 'Anna Sui 안나수이', query: 'anna sui' },
  { label: '립스틱 전체', query: 'lipstick' },
  { label: '블러셔 전체', query: 'blush' },
  { label: '파운데이션 전체', query: 'foundation' },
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
      source: 'Makeup API',
      items: [],
      error: '검색할 브랜드명이나 카테고리(예: maybelline, clinique, lipstick)를 입력해 주세요.',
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
        source: 'Makeup API',
        items: [],
        error: data.error ?? '실시간 API 조회 중 오류가 발생했습니다.',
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
      source: 'Makeup API',
      items: [],
      error: '네트워크 연결을 확인한 뒤 다시 검색해 주세요.',
    };
  }
}
