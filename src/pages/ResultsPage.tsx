import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Heart,
  RotateCcw,
  Scale,
  Search,
  SlidersHorizontal,
  Sparkles,
  Check,
  Leaf,
  X,
} from 'lucide-react';
import { CompareModal } from '../components/CompareModal';
import { LiveBeautySearchSection } from '../components/LiveBeautySearchSection';
import { NonMedicalNotice } from '../components/NonMedicalNotice';
import { ProductVisual } from '../components/ProductVisual';
import {
  BEAUTY_PRODUCTS,
  BUDGET_OPTIONS,
  CATEGORY_LABELS,
  CONCERN_OPTIONS,
  PERSONAL_COLOR_LABELS,
  PERSONAL_COLOR_OPTIONS,
  SKIN_TYPE_OPTIONS,
  TEXTURE_OPTIONS,
} from '../data/products';
import type { LiveBeautyItem } from '../lib/beautyApi';
import { formatPrice, getCuratedProducts } from '../lib/curation';
import type {
  CatalogFilters,
  ProductCategory,
  QuizProfile,
} from '../types/curation';

interface ResultsPageProps {
  profile: QuizProfile;
  filters: CatalogFilters;
  onUpdateFilters: (next: CatalogFilters) => void;
  onResetFilters: () => void;
  onRetakeQuiz: () => void;
  onSelectProduct: (productId: string) => void;
  isInPouch: (productId: string) => boolean;
  onTogglePouch: (productId: string) => void;
  savedExternalCodes: string[];
  onSaveExternalItem: (item: LiveBeautyItem) => void;
}

const ALL_CATEGORIES: Array<{ value: 'all' | ProductCategory; label: string }> = [
  { value: 'all', label: '전체' },
  { value: 'toner', label: CATEGORY_LABELS.toner },
  { value: 'serum', label: CATEGORY_LABELS.serum },
  { value: 'cream', label: CATEGORY_LABELS.cream },
  { value: 'suncare', label: CATEGORY_LABELS.suncare },
  { value: 'base', label: CATEGORY_LABELS.base },
  { value: 'lip', label: CATEGORY_LABELS.lip },
  { value: 'cheek', label: CATEGORY_LABELS.cheek },
];

export function ResultsPage({
  profile,
  filters,
  onUpdateFilters,
  onResetFilters,
  onRetakeQuiz,
  onSelectProduct,
  isInPouch,
  onTogglePouch,
  savedExternalCodes,
  onSaveExternalItem,
}: ResultsPageProps) {
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [visibleCount, setVisibleCount] = useState(18);

  const curatedProducts = useMemo(() => {
    const base = getCuratedProducts(BEAUTY_PRODUCTS, profile, filters);
    const q = keyword.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.brandEn.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q)) ||
        p.ingredients.some((i) => i.name.toLowerCase().includes(q)),
    );
  }, [profile, filters, keyword]);

  useEffect(() => {
    setVisibleCount(18);
  }, [filters, keyword, profile]);

  const displayedProducts = useMemo(
    () => curatedProducts.slice(0, visibleCount),
    [curatedProducts, visibleCount],
  );

  const allScoredProducts = useMemo(
    () =>
      getCuratedProducts(BEAUTY_PRODUCTS, profile, {
        line: 'all',
        category: 'all',
        veganOnly: false,
        fragranceFreeOnly: false,
        hypoallergenicOnly: false,
        personalColorMatchOnly: false,
        sortBy: 'match',
      }),
    [profile],
  );

  const compareProducts = useMemo(
    () => allScoredProducts.filter((p) => compareIds.includes(p.id)),
    [allScoredProducts, compareIds],
  );

  const handleToggleCompare = (productId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      }
      if (prev.length >= 2) {
        return [prev[1], productId];
      }
      return [...prev, productId];
    });
  };

  const lineCounts = useMemo(() => {
    const baseFilters: CatalogFilters = {
      ...filters,
      line: 'all',
      category: 'all',
    };
    const allMatching = getCuratedProducts(BEAUTY_PRODUCTS, profile, baseFilters);
    return {
      all: allMatching.length,
      skincare: allMatching.filter((p) => p.line === 'skincare').length,
      makeup: allMatching.filter((p) => p.line === 'makeup').length,
    };
  }, [profile, filters]);

  const skinLabel =
    SKIN_TYPE_OPTIONS.find((opt) => opt.value === profile.skinType)?.label ??
    profile.skinType;
  const textureLabel =
    TEXTURE_OPTIONS.find((opt) => opt.value === profile.texture)?.label ??
    profile.texture;
  const budgetLabel =
    BUDGET_OPTIONS.find((opt) => opt.value === profile.budget)?.label ??
    profile.budget;
  const toneOption = PERSONAL_COLOR_OPTIONS.find(
    (opt) => opt.value === profile.personalColor,
  );
  const concernLabels = profile.concerns.map(
    (c) => CONCERN_OPTIONS.find((opt) => opt.value === c)?.label ?? c,
  );

  const visibleCategories = useMemo(() => {
    if (filters.line === 'skincare') {
      return ALL_CATEGORIES.filter(
        (c) =>
          c.value === 'all' ||
          c.value === 'toner' ||
          c.value === 'serum' ||
          c.value === 'cream' ||
          c.value === 'suncare',
      );
    }
    if (filters.line === 'makeup') {
      return ALL_CATEGORIES.filter(
        (c) =>
          c.value === 'all' ||
          c.value === 'base' ||
          c.value === 'lip' ||
          c.value === 'cheek',
      );
    }
    return ALL_CATEGORIES;
  }, [filters.line]);

  const handleLineChange = (line: CatalogFilters['line']) => {
    onUpdateFilters({
      ...filters,
      line,
      category: 'all',
    });
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Top User Profile Summary Card */}
      <section
        aria-label="내 뷰티 취향 요약"
        className="bg-white border border-hairline rounded-2xl shadow-editorial p-5 sm:p-6"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sage-soft text-sage-deep text-[11px] font-semibold">
                <Sparkles className="w-3 h-3" />
                MY BEAUTY PROFILE
              </span>
              <span className="text-xs text-charcoal-muted">
                총 {curatedProducts.length}개 맞춤 큐레이션
              </span>
            </div>
            <h1 className="font-editorial text-2xl sm:text-[28px] font-semibold text-charcoal tracking-tight">
              나를 위한 기초 · 색조 맞춤 큐레이션
            </h1>

            {/* Selected Profile Chips */}
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-sand text-charcoal text-xs font-medium">
                피부 타입 · <strong className="ml-1 font-semibold">{skinLabel}</strong>
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-rosegold-soft text-rosegold-hover text-xs font-medium">
                고민 · <strong className="ml-1 font-semibold">{concernLabels.join(', ')}</strong>
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-sand text-charcoal text-xs font-medium">
                제형 · <strong className="ml-1 font-semibold">{textureLabel}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sage-soft text-sage-deep text-xs font-semibold">
                {toneOption && (
                  <span className="flex items-center -space-x-1" aria-hidden="true">
                    {toneOption.swatches.map((hex) => (
                      <span
                        key={hex}
                        className="w-3 h-3 rounded-full border border-white"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </span>
                )}
                <span>{PERSONAL_COLOR_LABELS[profile.personalColor]}</span>
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-ivory border border-hairline text-charcoal-secondary text-xs font-medium">
                예산 · {budgetLabel}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onRetakeQuiz}
            className="self-start md:self-center inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-ivory hover:bg-sand border border-hairline text-xs sm:text-sm font-semibold text-charcoal transition-colors shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5 text-rosegold" />
            <span>퀴즈 다시 하기</span>
          </button>
        </div>
      </section>

      {/* Filter & Sort Bar */}
      <section
        aria-label="추천 결과 필터"
        className="bg-white border border-hairline rounded-2xl p-4 sm:p-5 space-y-4 shadow-sm"
      >
        {/* Keyword Search within 152 Real Products */}
        <div className="relative">
          <Search className="w-4 h-4 text-charcoal-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder={`총 ${BEAUTY_PRODUCTS.length}종 공식 스튜디오 제품 중 브랜드·제품명·성분 검색 (예: AESTURA, Abib, CLINIQUE, Charlotte Tilbury, 세라마이드)`}
            className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-ivory border border-hairline text-xs sm:text-sm text-charcoal placeholder:text-charcoal-muted focus:outline-none focus:border-rosegold"
          />
          {keyword && (
            <button
              type="button"
              onClick={() => setKeyword('')}
              aria-label="검색어 지우기"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal-muted hover:text-charcoal"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Row 1: Line Switcher + Sort Dropdown */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 bg-sand/70 p-1 rounded-xl border border-hairline self-start">
            {(
              [
                { id: 'all', label: `전체 (${lineCounts.all})` },
                { id: 'skincare', label: `기초 루틴 (${lineCounts.skincare})` },
                { id: 'makeup', label: `색조 메이크업 (${lineCounts.makeup})` },
              ] as const
            ).map((tab) => {
              const active = filters.line === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleLineChange(tab.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                    active
                      ? 'bg-white text-charcoal shadow-sm border border-rosegold/40'
                      : 'text-charcoal-secondary hover:text-charcoal'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <SlidersHorizontal className="w-3.5 h-3.5 text-charcoal-muted" />
            <label htmlFor="sort-curated-select" className="sr-only">
              정렬 기준
            </label>
            <select
              id="sort-curated-select"
              value={filters.sortBy}
              onChange={(e) =>
                onUpdateFilters({
                  ...filters,
                  sortBy: e.target.value as CatalogFilters['sortBy'],
                })
              }
              className="px-3.5 py-2 rounded-xl bg-ivory border border-hairline text-xs sm:text-sm font-medium text-charcoal focus:outline-none focus:border-rosegold"
            >
              <option value="match">매칭률 높은 순</option>
              <option value="price-asc">낮은 가격순</option>
              <option value="price-desc">높은 가격순</option>
            </select>
          </div>
        </div>

        {/* Row 2: Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {visibleCategories.map((cat) => {
            const active = filters.category === cat.value;
            return (
              <button
                key={cat.value}
                type="button"
                onClick={() =>
                  onUpdateFilters({ ...filters, category: cat.value })
                }
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  active
                    ? 'bg-rosegold text-white shadow-soft'
                    : 'bg-ivory border border-hairline text-charcoal-secondary hover:border-rosegold/50 hover:text-charcoal'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Row 3: Clean Beauty & Personal Color Toggle Pills */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-hairline/80">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-muted mr-1">
              클린 · 톤 필터
            </span>
            {(
              [
                { key: 'veganOnly', label: '비건' },
                { key: 'fragranceFreeOnly', label: '무향' },
                { key: 'hypoallergenicOnly', label: '저자극' },
                { key: 'personalColorMatchOnly', label: '퍼스널컬러 찰떡만' },
              ] as const
            ).map((toggle) => {
              const active = filters[toggle.key];
              return (
                <button
                  key={toggle.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    onUpdateFilters({
                      ...filters,
                      [toggle.key]: !active,
                    })
                  }
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    active
                      ? 'bg-sage text-white shadow-sm'
                      : 'bg-sage-soft/60 border border-sage/25 text-sage-deep hover:bg-sage-soft'
                  }`}
                >
                  {active ? (
                    <Check className="w-3 h-3" strokeWidth={2.8} />
                  ) : (
                    <Leaf className="w-3 h-3 opacity-75" />
                  )}
                  <span>{toggle.label}</span>
                </button>
              );
            })}
          </div>

          {(filters.line !== 'all' ||
            filters.category !== 'all' ||
            filters.veganOnly ||
            filters.fragranceFreeOnly ||
            filters.hypoallergenicOnly ||
            filters.personalColorMatchOnly) && (
            <button
              type="button"
              onClick={onResetFilters}
              className="text-xs font-semibold text-rosegold hover:text-rosegold-hover underline underline-offset-4"
            >
              필터 초기화
            </button>
          )}
        </div>
      </section>

      {/* Product Grid or Empty State */}
      {curatedProducts.length === 0 ? (
        <section className="bg-white border border-hairline rounded-2xl p-10 text-center space-y-4 shadow-editorial">
          <div className="w-12 h-12 rounded-full bg-sand flex items-center justify-center mx-auto">
            <SlidersHorizontal className="w-5 h-5 text-rosegold" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-editorial text-xl font-semibold text-charcoal">
              조건에 맞는 제품을 찾지 못했어요
            </h2>
            <p className="text-sm text-charcoal-secondary">
              선택한 클린·톤 필터 조합이 다소 까다로워요. 필터를 초기화하면 내 취향에 맞는 추천 제품을 모두 볼 수 있습니다.
            </p>
          </div>
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rosegold hover:bg-rosegold-hover text-white text-sm font-semibold shadow-soft transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>필터 초기화</span>
          </button>
        </section>
      ) : (
        <section
          aria-label="맞춤 추천 화장품 목록"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {displayedProducts.map((product) => {
            const saved = isInPouch(product.id);
            return (
              <article
                key={product.id}
                className="group bg-white border border-hairline rounded-2xl shadow-editorial hover:border-rosegold/55 transition-all duration-200 flex flex-col overflow-hidden"
              >
                {/* Visual Header */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product.id)}
                    className="block w-full text-left focus:outline-none"
                    aria-label={`${product.brand} ${product.name} 상세 보기`}
                  >
                    <ProductVisual product={product} size="md" showSwatch />
                  </button>

                  {/* Top-left Match & Line Badges */}
                  <div className="pointer-events-none absolute top-3 left-3 z-20 flex items-center gap-1.5">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-sage text-white text-xs font-semibold shadow-sm">
                      {product.matchScore}% 매칭
                    </span>
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold backdrop-blur-md border ${
                        product.line === 'skincare'
                          ? 'bg-white/90 text-sage-deep border-sage/25'
                          : 'bg-white/90 text-rosegold-hover border-rosegold/30'
                      }`}
                    >
                      {product.line === 'skincare' ? '기초' : '색조'} · {CATEGORY_LABELS[product.category]}
                    </span>
                  </div>

                  {/* Top-right Pouch Heart Toggle */}
                  <button
                    type="button"
                    onClick={() => onTogglePouch(product.id)}
                    aria-label={
                      saved
                        ? `${product.name} 마이 파우치에서 제거`
                        : `${product.name} 마이 파우치에 담기`
                    }
                    aria-pressed={saved}
                    className={`absolute top-3 right-3 z-20 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md border transition-all duration-200 ${
                      saved
                        ? 'bg-rosegold text-white border-rosegold shadow-soft scale-105'
                        : 'bg-white/90 text-charcoal-secondary border-hairline hover:border-rosegold hover:text-rosegold'
                    }`}
                  >
                    <Heart
                      className={`w-4 h-4 ${saved ? 'fill-current' : ''}`}
                    />
                  </button>
                </div>

                {/* Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    {/* Brand + Title + Price */}
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-charcoal-muted">
                        <span className="font-medium">{product.brand}</span>
                        <span>{product.volume}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product.id)}
                        className="mt-1 text-left font-semibold text-base text-charcoal group-hover:text-rosegold-hover transition-colors leading-snug break-keep"
                      >
                        {product.name}
                      </button>
                      <p className="mt-1.5 text-base font-bold text-charcoal">
                        {formatPrice(product.price)}
                      </p>
                    </div>

                    {/* Makeup Swatch Meta Pill */}
                    {product.swatch && (
                      <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-xl bg-ivory border border-hairline/80">
                        <span
                          className="w-5 h-5 rounded-full border border-charcoal/10 shrink-0 shadow-inner"
                          style={{ backgroundColor: product.swatch.hex }}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-charcoal truncate">
                            {product.swatch.shadeName}
                          </p>
                          <p className="text-[11px] text-charcoal-muted truncate">
                            {product.swatch.finish}
                          </p>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-rosegold-soft text-rosegold-hover text-[11px] font-semibold shrink-0">
                          {product.swatch.bestTones
                            .slice(0, 2)
                            .map((t) => PERSONAL_COLOR_LABELS[t])
                            .join('·')}
                        </span>
                      </div>
                    )}

                    {/* Match Reasons */}
                    <div className="flex flex-wrap gap-1.5">
                      {product.matchReasons.map((reason, idx) => (
                        <span
                          key={reason}
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium leading-tight ${
                            idx === 0
                              ? 'bg-rosegold-soft text-rosegold-hover'
                              : 'bg-sage-soft text-sage-deep'
                          }`}
                        >
                          {reason}
                        </span>
                      ))}
                    </div>

                    {/* 1-line Summary */}
                    <p className="text-xs text-charcoal-secondary leading-relaxed line-clamp-2 break-keep">
                      {product.summary}
                    </p>
                  </div>

                  {/* Footer CTA */}
                  <div className="pt-3 border-t border-hairline/70 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleCompare(product.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                        compareIds.includes(product.id)
                          ? 'bg-sage text-white border-sage'
                          : 'bg-ivory hover:bg-sand text-charcoal-secondary border-hairline'
                      }`}
                    >
                      <Scale className="w-3 h-3" />
                      <span>{compareIds.includes(product.id) ? '비교 선택됨' : '비교 담기'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-rosegold hover:text-rosegold-hover transition-colors shrink-0"
                    >
                      <span>상세 &amp; 루틴 가이드 보기</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Load More Pagination */}
      {curatedProducts.length > displayedProducts.length && (
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + 18)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-rosegold-soft border border-hairline hover:border-rosegold text-sm font-semibold text-charcoal shadow-sm transition-colors"
          >
            <ChevronDown className="w-4 h-4 text-rosegold" />
            <span>
              더 보기 (+18개 · 현재 {displayedProducts.length} / {curatedProducts.length}종)
            </span>
          </button>
          <button
            type="button"
            onClick={() => setVisibleCount(curatedProducts.length)}
            className="px-4 py-3 rounded-xl text-xs font-semibold text-charcoal-secondary hover:text-charcoal underline underline-offset-4"
          >
            전체 {curatedProducts.length}종 한 번에 보기
          </button>
        </div>
      )}

      {/* Real Global Cosmetic DB Live Search (Open Beauty Facts) */}
      <LiveBeautySearchSection
        savedExternalCodes={savedExternalCodes}
        onSaveExternalItem={onSaveExternalItem}
      />

      <NonMedicalNotice />

      {/* Floating Compare Bar */}
      {compareProducts.length > 0 && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-2xl rounded-2xl bg-charcoal text-white px-4 sm:px-5 py-3 shadow-2xl border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-rosegold text-white text-xs font-bold shrink-0">
              {compareProducts.length}/2
            </span>
            <p className="text-xs sm:text-sm truncate">
              {compareProducts.map((p) => p.name).join(' vs ')}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCompareIds([])}
              aria-label="비교 목록 비우기"
              className="p-2 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsCompareOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rosegold hover:bg-rosegold-hover text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              <Scale className="w-3.5 h-3.5" />
              <span>{compareProducts.length === 2 ? '2개 제품 한눈에 비교' : '제품 스펙 비교 보기'}</span>
            </button>
          </div>
        </div>
      )}

      {isCompareOpen && (
        <CompareModal
          products={compareProducts}
          isInPouch={isInPouch}
          onTogglePouch={onTogglePouch}
          onSelectDetail={onSelectProduct}
          onClose={() => setIsCompareOpen(false)}
        />
      )}
    </div>
  );
}
