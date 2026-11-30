import { PERSONAL_COLOR_LABELS } from '../data/products';
import type {
  BeautyConcern,
  BeautyProduct,
  BudgetRange,
  CatalogFilters,
  PersonalColorTone,
  QuizProfile,
  ScoredProduct,
  SkinType,
  TexturePreference,
} from '../types/curation';

const SKIN_TYPE_LABELS: Record<SkinType, string> = {
  dry: '건성',
  oily: '지성',
  combination: '복합성',
  sensitive: '민감성',
};

const CONCERN_LABELS: Record<BeautyConcern, string> = {
  hydration: '속보습',
  glow: '광채·생기',
  pores: '모공·피지',
  soothing: '데일리 진정',
  barrier: '수분 장벽',
  toneup: '톤 정돈',
};

const TEXTURE_LABELS: Record<TexturePreference, string> = {
  watery: '워터리',
  gel: '산뜻한 젤',
  lotion: '촉촉한 로션',
  cream: '리치 크림',
};

const BUDGET_LABELS: Record<BudgetRange, string> = {
  'under-20k': '2만원 이하',
  '20k-40k': '2~4만원대',
  'over-40k': '4만원 이상',
};

const TEXTURE_ORDER: TexturePreference[] = ['watery', 'gel', 'lotion', 'cream'];

function getBudgetRangeForPrice(price: number): BudgetRange {
  if (price <= 20000) return 'under-20k';
  if (price <= 40000) return '20k-40k';
  return 'over-40k';
}

function isAdjacentBudget(productBudget: BudgetRange, targetBudget: BudgetRange): boolean {
  const order: BudgetRange[] = ['under-20k', '20k-40k', 'over-40k'];
  return Math.abs(order.indexOf(productBudget) - order.indexOf(targetBudget)) === 1;
}

function isPersonalColorCompatible(product: BeautyProduct, tone: PersonalColorTone): boolean {
  if (product.swatch) {
    if (product.swatch.bestTones.includes(tone)) return true;
    if (tone === 'neutral' && product.swatch.bestTones.includes('neutral')) return true;
  }
  return product.personalColors.includes(tone);
}

export function scoreProduct(product: BeautyProduct, profile: QuizProfile): ScoredProduct {
  const isColorFocused =
    product.line === 'makeup' ||
    product.category === 'base' ||
    product.concerns.includes('toneup');

  const weights = isColorFocused
    ? { personalColor: 14, concerns: 8, skinType: 6, texture: 4, budget: 5 }
    : { skinType: 11, concerns: 12, texture: 7, personalColor: 2, budget: 5 };

  let bonus = 0;
  const prioritizedReasons: { priority: number; text: string }[] = [];

  // 1. Personal color match
  const toneMatch = isPersonalColorCompatible(product, profile.personalColor);
  if (toneMatch) {
    bonus += weights.personalColor;
    if (isColorFocused) {
      const toneLabel = PERSONAL_COLOR_LABELS[profile.personalColor];
      prioritizedReasons.push({
        priority: 100,
        text:
          profile.personalColor === 'neutral'
            ? '뉴트럴 톤에 자연스럽게 어우러지는 데일리 쉐이드'
            : `${toneLabel} 무드에 조화롭게 어울리는 컬러 매치`,
      });
    }
  } else if (profile.personalColor === 'neutral' && product.personalColors.length >= 3) {
    bonus += weights.personalColor * 0.6;
  }

  // 2. Skin type match
  const skinMatch = product.skinTypes.includes(profile.skinType);
  if (skinMatch) {
    bonus += weights.skinType;
    prioritizedReasons.push({
      priority: isColorFocused ? 70 : 95,
      text: `${SKIN_TYPE_LABELS[profile.skinType]} 피부 컨디션에 편안한 사용감`,
    });
  } else if (profile.skinType === 'sensitive' && product.isHypoallergenic) {
    bonus += weights.skinType * 0.5;
    prioritizedReasons.push({
      priority: 65,
      text: '저자극 클린 포뮬러로 부담 적은 데일리 케어',
    });
  }

  // 3. Beauty concerns overlap
  const selectedConcerns = profile.concerns;
  const matchedConcerns = selectedConcerns.filter((concern) =>
    product.concerns.includes(concern),
  );
  if (selectedConcerns.length > 0 && matchedConcerns.length > 0) {
    const overlapRatio = Math.min(1, matchedConcerns.length / Math.min(selectedConcerns.length, 2));
    bonus += weights.concerns * overlapRatio;
    const labels = matchedConcerns
      .slice(0, 2)
      .map((c) => CONCERN_LABELS[c])
      .join('·');
    prioritizedReasons.push({
      priority: isColorFocused ? 85 : 92,
      text: `${labels} 고민에 맞춘 집중 케어`,
    });
  }

  // 4. Texture preference
  const textureDiff = Math.abs(
    TEXTURE_ORDER.indexOf(product.texture) - TEXTURE_ORDER.indexOf(profile.texture),
  );
  if (textureDiff === 0) {
    bonus += weights.texture;
    prioritizedReasons.push({
      priority: 80,
      text: `선호하는 ${TEXTURE_LABELS[profile.texture]} 제형과 완벽 일치`,
    });
  } else if (textureDiff === 1) {
    bonus += weights.texture * 0.5;
  }

  // 5. Budget fit
  const productBudget = getBudgetRangeForPrice(product.price);
  if (productBudget === profile.budget) {
    bonus += weights.budget;
    prioritizedReasons.push({
      priority: 60,
      text: `${BUDGET_LABELS[profile.budget]} 예산에 알맞은 추천`,
    });
  } else if (isAdjacentBudget(productBudget, profile.budget)) {
    bonus += weights.budget * 0.5;
  }

  // Ensure 2-3 crisp Korean reasons
  const matchReasons = prioritizedReasons
    .sort((a, b) => b.priority - a.priority)
    .map((item) => item.text)
    .slice(0, 3);

  if (matchReasons.length < 2) {
    if (product.isVegan && product.isFragranceFree) {
      matchReasons.push('비건·무향 포뮬러로 매일 가볍게 레이어링 가능');
    } else if (product.isVegan) {
      matchReasons.push('데일리 루틴에 자연스럽게 어우러지는 클린 비건 포뮬러');
    }
  }
  if (matchReasons.length < 2) {
    matchReasons.push(product.finishLabel);
  }

  const rawScore = Math.round(62 + bonus);
  const matchScore = Math.max(62, Math.min(99, rawScore));

  return {
    ...product,
    matchScore,
    matchReasons: matchReasons.slice(0, 3),
  };
}

export function getCuratedProducts(
  products: BeautyProduct[],
  profile: QuizProfile,
  filters: CatalogFilters,
): ScoredProduct[] {
  const scored = products.map((product) => scoreProduct(product, profile));

  const filtered = scored.filter((product) => {
    if (filters.line !== 'all' && product.line !== filters.line) return false;
    if (filters.category !== 'all' && product.category !== filters.category) return false;
    if (filters.veganOnly && !product.isVegan) return false;
    if (filters.fragranceFreeOnly && !product.isFragranceFree) return false;
    if (filters.hypoallergenicOnly && !product.isHypoallergenic) return false;
    if (
      filters.personalColorMatchOnly &&
      !isPersonalColorCompatible(product, profile.personalColor)
    ) {
      return false;
    }
    return true;
  });

  return filtered.sort((a, b) => {
    if (filters.sortBy === 'price-asc') {
      return a.price - b.price || b.matchScore - a.matchScore;
    }
    if (filters.sortBy === 'price-desc') {
      return b.price - a.price || b.matchScore - a.matchScore;
    }
    return b.matchScore - a.matchScore || a.price - b.price;
  });
}

export function getSynergyProducts(
  product: BeautyProduct,
  allProducts: BeautyProduct[],
): BeautyProduct[] {
  const productMap = new Map<string, BeautyProduct>(
    allProducts.map((item) => [item.id, item]),
  );

  const results: BeautyProduct[] = [];
  for (const pairId of product.routine.pairWithIds) {
    if (pairId === product.id) continue;
    const paired = productMap.get(pairId);
    if (paired) {
      results.push(paired);
    }
  }
  return results;
}

export function calculatePaoStatus(
  openedAt: string,
  paoMonths: number,
): {
  daysLeft: number;
  totalDays: number;
  percentUsed: number;
  status: 'safe' | 'soon' | 'expired';
} {
  const totalDays = Math.max(1, Math.round(paoMonths * 30));
  const normalizedDate = /^\d{4}-\d{2}-\d{2}$/.test(openedAt)
    ? `${openedAt}T00:00:00`
    : openedAt;
  const openedDate = new Date(normalizedDate);

  if (Number.isNaN(openedDate.getTime())) {
    return {
      daysLeft: totalDays,
      totalDays,
      percentUsed: 0,
      status: 'safe',
    };
  }

  const msPerDay = 1000 * 60 * 60 * 24;
  const elapsedDays = Math.max(0, Math.floor((Date.now() - openedDate.getTime()) / msPerDay));
  const daysLeft = totalDays - elapsedDays;
  const percentUsed = Math.min(100, Math.max(0, Math.round((elapsedDays / totalDays) * 100)));

  let status: 'safe' | 'soon' | 'expired';
  if (daysLeft <= 0) {
    status = 'expired';
  } else if (daysLeft <= 30) {
    status = 'soon';
  } else {
    status = 'safe';
  }

  return {
    daysLeft,
    totalDays,
    percentUsed,
    status,
  };
}

export function formatPrice(price: number): string {
  return `${price.toLocaleString('ko-KR')}원`;
}
