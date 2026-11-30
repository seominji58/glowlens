export interface TrendDataPoint {
  period: string;
  ratio: number;
}

export interface CategoryTrendItem {
  id: 'skincare' | 'makeup' | 'suncare';
  title: string;
  latestRatio: number;
  wowPercent: number;
  points: TrendDataPoint[];
}

export interface CategoryTrendResponse {
  isLive: boolean;
  startDate: string;
  endDate: string;
  items: CategoryTrendItem[];
}

export interface ProductTrendResponse {
  isLive: boolean;
  title: string;
  startDate: string;
  endDate: string;
  points: TrendDataPoint[];
  latestRatio: number;
  wowPercent: number;
  momentumLabel: string;
}

export type ReviewTopic = 'all' | 'real' | 'sensitive' | 'wear';

export interface NaverBlogReview {
  title: string;
  description: string;
  link: string;
  bloggerName: string;
  postDate: string;
}

export interface NaverDiscoverItem {
  id: string;
  title: string;
  thumbnail: string;
  naverShoppingUrl: string;
  blogReviewUrl: string;
  reviewQuery: string;
}

interface RawNaverResult {
  title: string;
  data: Array<{ period: string; ratio: number }>;
}

interface RawApiResponse {
  ok: boolean;
  startDate?: string;
  endDate?: string;
  results?: RawNaverResult[];
  items?: unknown[];
}

const FALLBACK_CATEGORY_TREND: CategoryTrendResponse = {
  isLive: false,
  startDate: '최근 8주',
  endDate: '기준',
  items: [
    {
      id: 'skincare',
      title: '스킨케어',
      latestRatio: 91,
      wowPercent: 8.7,
      points: [
        { period: '1주', ratio: 84 },
        { period: '2주', ratio: 87 },
        { period: '3주', ratio: 84 },
        { period: '4주', ratio: 89 },
        { period: '5주', ratio: 100 },
        { period: '6주', ratio: 89 },
        { period: '7주', ratio: 84 },
        { period: '8주', ratio: 91 },
      ],
    },
    {
      id: 'makeup',
      title: '색조메이크업',
      latestRatio: 74,
      wowPercent: 4.2,
      points: [
        { period: '1주', ratio: 73 },
        { period: '2주', ratio: 74 },
        { period: '3주', ratio: 70 },
        { period: '4주', ratio: 75 },
        { period: '5주', ratio: 82 },
        { period: '6주', ratio: 73 },
        { period: '7주', ratio: 71 },
        { period: '8주', ratio: 74 },
      ],
    },
    {
      id: 'suncare',
      title: '선케어',
      latestRatio: 42,
      wowPercent: 2.4,
      points: [
        { period: '1주', ratio: 48 },
        { period: '2주', ratio: 45 },
        { period: '3주', ratio: 43 },
        { period: '4주', ratio: 44 },
        { period: '5주', ratio: 47 },
        { period: '6주', ratio: 41 },
        { period: '7주', ratio: 41 },
        { period: '8주', ratio: 42 },
      ],
    },
  ],
};

let categoryCache: CategoryTrendResponse | null = null;
const productCache = new Map<string, ProductTrendResponse>();
const reviewsCache = new Map<string, NaverBlogReview[]>();
const discoverCache = new Map<string, NaverDiscoverItem[]>();

function computeWowPercent(points: TrendDataPoint[]): number {
  if (points.length < 2) return 0;
  const latest = points[points.length - 1].ratio;
  const prev = points[points.length - 2].ratio;
  if (prev <= 0) return 0;
  return Math.round(((latest - prev) / prev) * 1000) / 10;
}

function mapCategoryId(title: string): 'skincare' | 'makeup' | 'suncare' {
  if (title.includes('색조') || title.includes('메이크업')) return 'makeup';
  if (title.includes('선')) return 'suncare';
  return 'skincare';
}

export async function fetchNaverCategoryTrends(): Promise<CategoryTrendResponse> {
  if (categoryCache) return categoryCache;

  try {
    const res = await fetch('/api/naver-insight?mode=categories');
    if (!res.ok) return FALLBACK_CATEGORY_TREND;
    const json = (await res.json()) as RawApiResponse;

    if (!json.ok || !Array.isArray(json.results) || json.results.length === 0) {
      return FALLBACK_CATEGORY_TREND;
    }

    const items: CategoryTrendItem[] = json.results.map((entry) => {
      const points = (entry.data ?? []).slice(-8).map((pt) => ({
        period: pt.period,
        ratio: Math.round(Number(pt.ratio) * 10) / 10,
      }));
      const latestRatio = points.length > 0 ? Math.round(points[points.length - 1].ratio) : 0;
      return {
        id: mapCategoryId(entry.title),
        title: entry.title,
        latestRatio,
        wowPercent: computeWowPercent(points),
        points,
      };
    });

    const parsed: CategoryTrendResponse = {
      isLive: true,
      startDate: json.startDate ?? '',
      endDate: json.endDate ?? '',
      items,
    };
    categoryCache = parsed;
    return parsed;
  } catch {
    return FALLBACK_CATEGORY_TREND;
  }
}

export async function fetchNaverProductTrend(
  brand: string,
  name: string,
  line: 'skincare' | 'makeup',
): Promise<ProductTrendResponse | null> {
  const cacheKey = `${brand}::${name}::${line}`;
  const cached = productCache.get(cacheKey);
  if (cached) return cached;

  try {
    const params = new URLSearchParams({
      mode: 'product',
      brand,
      name,
      line,
    });
    const res = await fetch(`/api/naver-insight?${params.toString()}`);
    if (!res.ok) return null;

    const json = (await res.json()) as RawApiResponse;
    if (!json.ok || !Array.isArray(json.results) || json.results.length === 0) {
      return null;
    }

    const primary = json.results[0];
    const points = (primary.data ?? []).slice(-8).map((pt) => ({
      period: pt.period,
      ratio: Math.round(Number(pt.ratio) * 10) / 10,
    }));

    if (points.length === 0) return null;

    const latestRatio = Math.round(points[points.length - 1].ratio);
    const wowPercent = computeWowPercent(points);
    const momentumLabel =
      wowPercent >= 8
        ? '최근 검색 급상승'
        : wowPercent >= 0
          ? '꾸준한 관심 유지'
          : '안정적 스테디 검색';

    const parsed: ProductTrendResponse = {
      isLive: true,
      title: primary.title || brand,
      startDate: json.startDate ?? '',
      endDate: json.endDate ?? '',
      points,
      latestRatio,
      wowPercent,
      momentumLabel,
    };

    productCache.set(cacheKey, parsed);
    return parsed;
  } catch {
    return null;
  }
}

export async function fetchNaverBlogReviews(
  brand: string,
  name: string,
  topic: ReviewTopic = 'all',
): Promise<NaverBlogReview[]> {
  const cacheKey = `${brand}::${name}::${topic}`;
  const cached = reviewsCache.get(cacheKey);
  if (cached) return cached;

  try {
    const params = new URLSearchParams({
      mode: 'reviews',
      brand,
      name,
      topic,
    });
    const res = await fetch(`/api/naver-insight?${params.toString()}`);
    if (!res.ok) return [];

    const json = (await res.json()) as RawApiResponse;
    if (!json.ok || !Array.isArray(json.items)) return [];

    const items = json.items as NaverBlogReview[];
    reviewsCache.set(cacheKey, items);
    return items;
  } catch {
    return [];
  }
}

export async function fetchNaverDiscoverProducts(
  query: string,
): Promise<NaverDiscoverItem[]> {
  const normalized = query.trim();
  if (!normalized) return [];

  const cached = discoverCache.get(normalized.toLowerCase());
  if (cached) return cached;

  try {
    const params = new URLSearchParams({
      mode: 'discover',
      query: normalized,
    });
    const res = await fetch(`/api/naver-insight?${params.toString()}`);
    if (!res.ok) return [];

    const json = (await res.json()) as RawApiResponse;
    if (!json.ok || !Array.isArray(json.items)) return [];

    const items = json.items as NaverDiscoverItem[];
    discoverCache.set(normalized.toLowerCase(), items);
    return items;
  } catch {
    return [];
  }
}
