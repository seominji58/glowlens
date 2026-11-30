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

export interface MatchAxisItem {
  key: string;
  label: string;
  percent: number;
  status: 'match' | 'partial' | 'caution';
  detail: string;
}

export interface ProductMatchReport {
  axes: MatchAxisItem[];
  pros: string[];
  cautions: string[];
  naverShoppingUrl: string;
  oliveYoungUrl: string | null;
}

const OLIVE_YOUNG_BRANDS = new Set([
  '에스트라',
  '아비브',
  '아렌시아',
  '바이오힐보',
  '조선미녀',
  '바이오던스',
  '셀퓨전씨',
  '닥터자르트',
  '라네즈',
  '토리든',
  '이니스프리',
  '디오디너리',
  '크리니크',
  '베네피트',
  '키엘',
]);

export function getMatchReport(
  product: BeautyProduct,
  profile: QuizProfile,
): ProductMatchReport {
  const skinLabel = SKIN_TYPE_LABELS[profile.skinType];
  const textureLabel = TEXTURE_LABELS[profile.texture];
  const toneLabel = PERSONAL_COLOR_LABELS[profile.personalColor];
  const budgetLabel = BUDGET_LABELS[profile.budget];

  // 1. Skin Type Axis
  const skinMatch = product.skinTypes.includes(profile.skinType);
  const skinAxis: MatchAxisItem = skinMatch
    ? {
        key: 'skin',
        label: '피부 타입 적합도',
        percent: 100,
        status: 'match',
        detail: `선택하신 ${skinLabel} 피부에 편안하게 쓰기 좋은 포뮬러로 분류되어 있어요.`,
      }
    : product.isHypoallergenic
      ? {
          key: 'skin',
          label: '피부 타입 적합도',
          percent: 65,
          status: 'partial',
          detail: `${skinLabel} 전용은 아니지만 저자극·클린 포뮬러라 소량 테스트 후 사용 가능해요.`,
        }
      : {
          key: 'skin',
          label: '피부 타입 적합도',
          percent: 40,
          status: 'caution',
          detail: `주로 ${product.skinTypes.map((s) => SKIN_TYPE_LABELS[s]).join('·')} 피부에 맞춰진 제품이에요.`,
        };

  // 2. Concerns & Ingredients Axis
  const matchedConcerns = profile.concerns.filter((c) => product.concerns.includes(c));
  const ingNames = product.ingredients
    .slice(0, 2)
    .map((i) => i.name.split(' (')[0])
    .join(' · ');
  const concernRatio =
    profile.concerns.length > 0 ? matchedConcerns.length / Math.min(profile.concerns.length, 2) : 0;
  const concernAxis: MatchAxisItem =
    matchedConcerns.length > 0
      ? {
          key: 'concerns',
          label: '고민 · 핵심 성분 매칭',
          percent: Math.min(100, Math.round(60 + concernRatio * 40)),
          status: matchedConcerns.length >= Math.min(profile.concerns.length, 2) ? 'match' : 'partial',
          detail: `[${matchedConcerns.map((c) => CONCERN_LABELS[c]).join('·')}] 고민에 대응하는 ${ingNames} 중심으로 설계됐어요.`,
        }
      : {
          key: 'concerns',
          label: '고민 · 핵심 성분 매칭',
          percent: 45,
          status: 'caution',
          detail: `선택한 고민보다는 ${product.concerns.map((c) => CONCERN_LABELS[c]).join('·')} 케어에 더 초점이 맞춰져 있어요.`,
        };

  // 3. Texture Axis
  const textureDiff = Math.abs(
    TEXTURE_ORDER.indexOf(product.texture) - TEXTURE_ORDER.indexOf(profile.texture),
  );
  const textureAxis: MatchAxisItem =
    textureDiff === 0
      ? {
          key: 'texture',
          label: '선호 제형 일치',
          percent: 100,
          status: 'match',
          detail: `선호하신 '${textureLabel}' 제형과 일치해요 (${product.finishLabel}).`,
        }
      : textureDiff === 1
        ? {
            key: 'texture',
            label: '선호 제형 일치',
            percent: 70,
            status: 'partial',
            detail: `선택하신 '${textureLabel}'보다 한 단계 ${TEXTURE_ORDER.indexOf(product.texture) > TEXTURE_ORDER.indexOf(profile.texture) ? '도톰한' : '가벼운'} '${TEXTURE_LABELS[product.texture]}' 제형이에요.`,
          }
        : {
            key: 'texture',
            label: '선호 제형 일치',
            percent: 40,
            status: 'caution',
            detail: `선호 제형(${textureLabel})과 차이가 있는 '${TEXTURE_LABELS[product.texture]}' 타입이라 사용감 호불호가 있을 수 있어요.`,
          };

  // 4. Personal Color Axis
  const toneMatch = isPersonalColorCompatible(product, profile.personalColor);
  const toneAxis: MatchAxisItem =
    product.line === 'skincare' && !product.swatch
      ? {
          key: 'tone',
          label: '퍼스널컬러 · 톤 조화',
          percent: 95,
          status: 'match',
          detail: `무색 스킨케어 포뮬러라 ${toneLabel} 메이크업 바탕으로도 자연스럽게 어우러져요.`,
        }
      : toneMatch
        ? {
            key: 'tone',
            label: '퍼스널컬러 · 톤 조화',
            percent: 100,
            status: 'match',
            detail: `${toneLabel} 피부 톤에 자연스럽게 어울리는 '${product.swatch?.shadeName ?? '맞춤 쉐이드'}' 계열이에요.`,
          }
        : {
            key: 'tone',
            label: '퍼스널컬러 · 톤 조화',
            percent: 45,
            status: 'caution',
            detail: `${toneLabel}보다는 ${product.personalColors.slice(0, 2).map((t) => PERSONAL_COLOR_LABELS[t]).join('·')} 쪽에 더 잘 맞는 컬러예요.`,
          };

  // 5. Budget Axis
  const productBudget = getBudgetRangeForPrice(product.price);
  const budgetExact = productBudget === profile.budget;
  const budgetAdj = isAdjacentBudget(productBudget, profile.budget);
  const budgetAxis: MatchAxisItem = budgetExact
    ? {
        key: 'budget',
        label: '희망 예산 적합도',
        percent: 100,
        status: 'match',
        detail: `선택하신 '${budgetLabel}' 예산 범위(${formatPrice(product.price)}) 안에 딱 맞아요.`,
      }
    : budgetAdj
      ? {
          key: 'budget',
          label: '희망 예산 적합도',
          percent: 70,
          status: 'partial',
          detail: `참고가 ${formatPrice(product.price)}으로 희망 예산(${budgetLabel})과 인접한 가격대예요.`,
        }
      : {
          key: 'budget',
          label: '희망 예산 적합도',
          percent: 35,
          status: 'caution',
          detail: `참고가 ${formatPrice(product.price)}으로 희망 예산(${budgetLabel})과 다소 차이가 있어요.`,
        };

  // Honest Pros
  const pros: string[] = [];
  if (skinMatch) pros.push(`${skinLabel} 피부의 데일리 루틴에 무리 없이 어우러지는 사용감`);
  if (matchedConcerns.length > 0) {
    pros.push(`${ingNames} 조합으로 [${matchedConcerns.map((c) => CONCERN_LABELS[c]).join('·')}] 고민 집중 보완`);
  }
  if (product.isVegan) pros.push('비건(Vegan) 포뮬러로 클린 뷰티 성분을 선호하는 분께 적합');
  if (product.isFragranceFree) pros.push('인공 향료 부담을 줄인 무향·클린 처방');
  if (product.swatch && toneMatch) pros.push(`${toneLabel} 피부에 들뜨지 않는 조화로운 발색 톤`);
  if (pros.length < 3) {
    pros.push(`${product.brand} 브랜드의 대표 인기 라인업으로 입문·재구매 만족도가 높음`);
  }

  // Honest Cautions (Objective pre-purchase checks!)
  const cautions: string[] = [];
  if (!product.isFragranceFree) {
    cautions.push(
      profile.skinType === 'sensitive'
        ? '향료가 일부 포함되어 있어 향에 민감하다면 귀 뒤·손목에 소량 테스트 후 사용을 권장해요.'
        : '은은한 브랜드 시그니처 향이 있어 완전 무향 제품을 선호한다면 호불호가 갈릴 수 있어요.',
    );
  }
  if (!budgetExact && product.price > (profile.budget === 'under-20k' ? 20000 : 40000)) {
    cautions.push(`참고가 ${formatPrice(product.price)}으로 설정하신 예산(${budgetLabel})보다 높은 편이에요.`);
  }
  if (profile.skinType === 'oily' && product.texture === 'cream') {
    cautions.push('보습막이 있는 크림 제형이라 지성 피부는 아침보다 저녁 소량 사용이 더 쾌적해요.');
  }
  if (profile.skinType === 'dry' && product.texture === 'watery') {
    cautions.push('가벼운 워터 제형이라 건성 피부는 단독 사용보다 보습 크림 레이어링을 권장해요.');
  }
  if (product.swatch && !toneMatch) {
    cautions.push(`선택하신 ${toneLabel}과 다소 다른 계열이라 구매 전 실물 발색 리뷰 확인을 추천해요.`);
  }
  if (cautions.length < 2) {
    cautions.push(`개봉 후 권장 사용기한(${product.paoMonths}개월) 내에 소진할 수 있도록 마이 파우치에 개봉일을 기록해 두세요.`);
  }

  const shortQuery = `${product.brand} ${product.name.split(' ').slice(0, 3).join(' ')}`;
  const naverShoppingUrl = `https://search.shopping.naver.com/search/all?query=${encodeURIComponent(shortQuery)}`;
  const oliveYoungUrl = OLIVE_YOUNG_BRANDS.has(product.brand)
    ? `https://www.oliveyoung.co.kr/store/search/getSearchMain.do?query=${encodeURIComponent(shortQuery)}`
    : null;

  return {
    axes: [skinAxis, concernAxis, textureAxis, toneAxis, budgetAxis],
    pros: pros.slice(0, 3),
    cautions: cautions.slice(0, 2),
    naverShoppingUrl,
    oliveYoungUrl,
  };
}
