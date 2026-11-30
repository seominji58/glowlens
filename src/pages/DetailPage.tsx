import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Check,
  ExternalLink,
  Heart,
  Layers,
  Leaf,
  Moon,
  Plus,
  Sparkles,
  Sun,
} from 'lucide-react';
import { NonMedicalNotice } from '../components/NonMedicalNotice';
import { ProductVisual } from '../components/ProductVisual';
import {
  BEAUTY_PRODUCTS,
  CATEGORY_LABELS,
  PERSONAL_COLOR_LABELS,
  TEXTURE_OPTIONS,
} from '../data/products';
import {
  formatPrice,
  getMatchReport,
  getSynergyProducts,
  scoreProduct,
} from '../lib/curation';
import type { BeautyProduct, QuizProfile } from '../types/curation';

interface DetailPageProps {
  productId: string;
  profile: QuizProfile;
  isInPouch: boolean;
  onTogglePouch: (productId: string) => void;
  onAddRoutineStep: (period: 'AM' | 'PM', product: BeautyProduct) => void;
  onBackToResults: () => void;
  onSelectProduct: (productId: string) => void;
}

export function DetailPage({
  productId,
  profile,
  isInPouch,
  onTogglePouch,
  onAddRoutineStep,
  onBackToResults,
  onSelectProduct,
}: DetailPageProps) {
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const product = useMemo(
    () => BEAUTY_PRODUCTS.find((p) => p.id === productId) ?? BEAUTY_PRODUCTS[0],
    [productId],
  );

  const scored = useMemo(
    () => scoreProduct(product, profile),
    [product, profile],
  );

  const report = useMemo(
    () => getMatchReport(product, profile),
    [product, profile],
  );

  const synergyProducts = useMemo(
    () =>
      getSynergyProducts(product, BEAUTY_PRODUCTS).map((item) =>
        scoreProduct(item, profile),
      ),
    [product, profile],
  );

  const textureLabel =
    TEXTURE_OPTIONS.find((opt) => opt.value === product.texture)?.label ??
    product.texture;

  const handleTogglePouchClick = () => {
    onTogglePouch(product.id);
    setToastMessage(
      isInPouch
        ? '마이 파우치에서 제외되었어요.'
        : '마이 파우치에 담았어요! PAO 개봉기한을 관리할 수 있습니다.',
    );
  };

  const handleAddRoutine = (period: 'AM' | 'PM') => {
    onAddRoutineStep(period, product);
    setToastMessage(
      `${period === 'AM' ? '아침 AM' : '저녁 PM'} 데일리 루틴 체크리스트에 추가되었어요.`,
    );
  };

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Breadcrumb Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToResults}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-charcoal-secondary hover:text-charcoal transition-colors"
        >
          <ArrowLeft className="w-4 h-4 text-rosegold" />
          <span>추천 결과로 돌아가기</span>
        </button>

        <div className="flex items-center gap-2">
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold ${
              product.line === 'skincare'
                ? 'bg-sage-soft text-sage-deep'
                : 'bg-rosegold-soft text-rosegold-hover'
            }`}
          >
            {product.line === 'skincare' ? '기초 스킨케어' : '색조 메이크업'}
          </span>
          <span className="px-3 py-1 rounded-full bg-sand text-charcoal-secondary text-xs font-semibold">
            {CATEGORY_LABELS[product.category]}
          </span>
        </div>
      </div>

      {/* Quick Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-2 px-4 py-3 rounded-xl bg-charcoal text-ivory text-xs sm:text-sm font-medium shadow-editorial"
        >
          <Check className="w-4 h-4 text-rosegold shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 2-Column Editorial Showcase */}
      <section className="bg-white border border-hairline rounded-2xl shadow-editorial p-5 sm:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Large Visual + 4-Cell Spec Grid */}
          <div className="lg:col-span-5 space-y-4">
            <ProductVisual product={product} size="lg" showSwatch />

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-ivory border border-hairline">
                <p className="text-[11px] font-semibold text-charcoal-muted">제형</p>
                <p className="text-xs sm:text-sm font-semibold text-charcoal mt-1">
                  {textureLabel}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-ivory border border-hairline">
                <p className="text-[11px] font-semibold text-charcoal-muted">마무리감</p>
                <p className="text-xs sm:text-sm font-semibold text-charcoal mt-1">
                  {product.finishLabel}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-ivory border border-hairline">
                <p className="text-[11px] font-semibold text-charcoal-muted">향</p>
                <p className="text-xs sm:text-sm font-semibold text-charcoal mt-1">
                  {product.scentLabel}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-ivory border border-hairline">
                <p className="text-[11px] font-semibold text-charcoal-muted">
                  용량 · 개봉기한(PAO)
                </p>
                <p className="text-xs sm:text-sm font-semibold text-charcoal mt-1">
                  {product.volume} · {product.paoMonths}M
                </p>
              </div>
            </div>
          </div>

          {/* Right: Editorial Details & CTAs */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              {/* Match Badge + Clean Tags */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sage text-white text-xs font-semibold">
                  <Sparkles className="w-3.5 h-3.5" />
                  {scored.matchScore}% 취향 매칭
                </span>
                {product.isVegan && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sage-soft text-sage-deep text-xs font-semibold">
                    <Leaf className="w-3 h-3" />
                    비건
                  </span>
                )}
                {product.isFragranceFree && (
                  <span className="px-2.5 py-1 rounded-full bg-sand text-charcoal-secondary text-xs font-semibold">
                    무향
                  </span>
                )}
                {product.isHypoallergenic && (
                  <span className="px-2.5 py-1 rounded-full bg-sand text-charcoal-secondary text-xs font-semibold">
                    저자극
                  </span>
                )}
              </div>

              {/* Brand + Name + Price */}
              <div>
                <p className="text-xs sm:text-sm font-medium text-charcoal-muted">
                  {product.brand}{' '}
                  <span className="font-editorial tracking-wider uppercase ml-1">
                    {product.brandEn}
                  </span>
                </p>
                <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-charcoal mt-1 leading-snug break-keep">
                  {product.name}
                </h1>
                <p className="text-xl sm:text-2xl font-bold text-charcoal mt-2">
                  {formatPrice(product.price)}
                </p>
              </div>

              <p className="text-sm text-charcoal-secondary leading-relaxed break-keep">
                {product.summary}
              </p>

              {/* Match Reasons Box */}
              <div className="p-4 rounded-xl bg-rosegold-soft/65 border border-rosegold/25 space-y-2">
                <p className="text-xs font-semibold text-rosegold-hover">
                  내 뷰티 프로필과의 매칭 포인트
                </p>
                <ul className="space-y-1.5">
                  {scored.matchReasons.map((reason) => (
                    <li
                      key={reason}
                      className="flex items-start gap-2 text-xs sm:text-sm text-charcoal"
                    >
                      <Check className="w-4 h-4 text-rosegold shrink-0 mt-0.5" />
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Makeup Shade Swatch Card */}
              {product.swatch && (
                <div className="p-4 rounded-xl bg-ivory border border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <span
                      className="relative w-12 h-12 rounded-full border-2 border-white shadow-editorial shrink-0 overflow-hidden"
                      style={{ backgroundColor: product.swatch.hex }}
                    >
                      {product.swatch.secondaryHex && (
                        <span
                          className="absolute inset-y-0 right-0 w-1/2"
                          style={{ backgroundColor: product.swatch.secondaryHex }}
                        />
                      )}
                    </span>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-muted">
                        PERSONAL COLOR SWATCH
                      </p>
                      <p className="text-sm font-semibold text-charcoal mt-0.5">
                        {product.swatch.shadeName}
                      </p>
                      <p className="text-xs text-charcoal-secondary">
                        피니시 · {product.swatch.finish}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {product.swatch.bestTones.map((tone) => (
                      <span
                        key={tone}
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          tone === profile.personalColor
                            ? 'bg-rosegold text-white'
                            : 'bg-white border border-hairline text-charcoal-secondary'
                        }`}
                      >
                        {PERSONAL_COLOR_LABELS[tone]}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Action CTAs */}
            <div className="pt-4 border-t border-hairline space-y-3">
              <button
                type="button"
                onClick={handleTogglePouchClick}
                className={`w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm sm:text-base font-semibold transition-all duration-200 ${
                  isInPouch
                    ? 'bg-rosegold-soft border-[1.5px] border-rosegold text-rosegold-hover'
                    : 'bg-rosegold hover:bg-rosegold-hover text-white shadow-soft'
                }`}
              >
                {isInPouch ? (
                  <>
                    <Check className="w-4 h-4" strokeWidth={2.8} />
                    <span>파우치에 담김</span>
                  </>
                ) : (
                  <>
                    <Heart className="w-4 h-4" />
                    <span>마이 파우치에 담기</span>
                  </>
                )}
              </button>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleAddRoutine('AM')}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-sage-soft hover:bg-sage/20 border border-sage/25 text-sage-deep text-xs sm:text-sm font-semibold transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>AM 루틴 추가</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleAddRoutine('PM')}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-sage-soft hover:bg-sage/20 border border-sage/25 text-sage-deep text-xs sm:text-sm font-semibold transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>PM 루틴 추가</span>
                </button>
              </div>

              <div className={`grid gap-2.5 ${report.oliveYoungUrl ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'}`}>
                <a
                  href={report.naverShoppingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-ivory hover:bg-sand border border-hairline text-charcoal text-xs sm:text-sm font-semibold transition-colors"
                >
                  <span>네이버 쇼핑 최저가 · 실리뷰 보기</span>
                  <ExternalLink className="w-3.5 h-3.5 text-charcoal-secondary" />
                </a>
                {report.oliveYoungUrl && (
                  <a
                    href={report.oliveYoungUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-sage-soft/70 hover:bg-sage-soft border border-sage/25 text-sage-deep text-xs sm:text-sm font-semibold transition-colors"
                  >
                    <span>올리브영 검색 · 리뷰 보기</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Transparent 5-Axis Recommendation Breakdown & Honest Pre-Purchase Check */}
      <section
        aria-label="왜 이 제품을 추천했나요? 5대 항목 매칭 근거"
        className="bg-white border border-hairline rounded-2xl shadow-editorial p-5 sm:p-8 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-rosegold-hover">
              <BarChart3 className="w-3.5 h-3.5" />
              WHY WE RECOMMENDED THIS
            </p>
            <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-charcoal mt-1">
              왜 이 제품이 {scored.matchScore}% 매칭되었을까요?
            </h2>
          </div>
          <span className="text-xs text-charcoal-muted">
            내가 선택한 5가지 뷰티 조건별 투명 산출 근거
          </span>
        </div>

        {/* 5-Axis Bars */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {report.axes.map((axis) => {
            const barColor =
              axis.status === 'match'
                ? 'bg-sage'
                : axis.status === 'partial'
                  ? 'bg-rosegold'
                  : 'bg-charcoal-muted';
            const badgeStyle =
              axis.status === 'match'
                ? 'bg-sage-soft text-sage-deep'
                : axis.status === 'partial'
                  ? 'bg-rosegold-soft text-rosegold-hover'
                  : 'bg-sand text-charcoal-secondary';
            const statusText =
              axis.status === 'match' ? '잘 맞음' : axis.status === 'partial' ? '보통' : '참고 필요';

            return (
              <div
                key={axis.key}
                className="p-4 rounded-xl bg-ivory/75 border border-hairline space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-semibold text-charcoal">
                    {axis.label}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${badgeStyle}`}>
                    {statusText} · {axis.percent}%
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-sand overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                    style={{ width: `${axis.percent}%` }}
                  />
                </div>
                <p className="text-xs text-charcoal-secondary leading-relaxed break-keep">
                  {axis.detail}
                </p>
              </div>
            );
          })}
        </div>

        {/* Honest Pros vs Pre-Purchase Cautions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="p-4 sm:p-5 rounded-xl bg-sage-soft/55 border border-sage/25 space-y-2.5">
            <p className="text-xs sm:text-sm font-semibold text-sage-deep flex items-center gap-1.5">
              <Check className="w-4 h-4 text-sage" />
              <span>이런 분께 특히 추천해요</span>
            </p>
            <ul className="space-y-2">
              {report.pros.map((pro) => (
                <li key={pro} className="text-xs sm:text-sm text-charcoal leading-relaxed flex items-start gap-2">
                  <span className="text-sage font-bold mt-0.5">•</span>
                  <span>{pro}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 sm:p-5 rounded-xl bg-rosegold-soft/45 border border-rosegold/25 space-y-2.5">
            <p className="text-xs sm:text-sm font-semibold text-rosegold-hover flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-rosegold" />
              <span>구매 전 솔직 체크 포인트</span>
            </p>
            <ul className="space-y-2">
              {report.cautions.map((caution) => (
                <li key={caution} className="text-xs sm:text-sm text-charcoal leading-relaxed flex items-start gap-2">
                  <span className="text-rosegold font-bold mt-0.5">•</span>
                  <span>{caution}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Section 1: Key Cosmetic Ingredients Highlight */}
      <section aria-label="핵심 화장품 성분 하이라이트" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sage-deep">
              KEY COSMETIC INGREDIENTS
            </p>
            <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-charcoal mt-0.5">
              핵심 화장품 성분 하이라이트
            </h2>
          </div>
          <span className="text-xs text-charcoal-muted">
            비의료 화장품 원료 특성 안내 · 의학적 효능 표시가 아닙니다
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {product.ingredients.map((ingredient) => (
            <div
              key={ingredient.name}
              className="bg-sage-soft border border-sage/20 rounded-2xl p-5 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-base font-semibold text-charcoal">
                  {ingredient.name}
                </h3>
                {ingredient.percent && (
                  <span className="px-2.5 py-0.5 rounded-full bg-white text-sage-deep text-xs font-bold border border-sage/20 shrink-0">
                    {ingredient.percent}
                  </span>
                )}
              </div>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-sage/15 text-sage-deep text-[11px] font-semibold">
                #{ingredient.tag}
              </span>
              <p className="text-xs sm:text-sm text-charcoal-secondary leading-relaxed break-keep">
                {ingredient.benefit}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: AM / PM Daily Routine & Layering Guide */}
      <section
        aria-label="AM PM 데일리 루틴 및 레이어링 궁합 팁"
        className="bg-white border border-hairline rounded-2xl shadow-editorial p-5 sm:p-8 space-y-6"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rosegold">
            AM / PM ROUTINE &amp; LAYERING
          </p>
          <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-charcoal mt-0.5">
            AM / PM 데일리 루틴 &amp; 레이어링 궁합 팁
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 sm:p-5 rounded-xl bg-ivory border border-hairline space-y-2">
            <div className="flex items-center gap-2 text-rosegold-hover">
              <Sun className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-wider">
                아침 AM 루틴 단계
              </span>
            </div>
            <p className="text-sm font-semibold text-charcoal">
              {product.routine.amStep ?? '저녁 집중 케어 단계 사용을 권장해요'}
            </p>
          </div>

          <div className="p-4 sm:p-5 rounded-xl bg-ivory border border-hairline space-y-2">
            <div className="flex items-center gap-2 text-sage-deep">
              <Moon className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-wider">
                저녁 PM 루틴 단계
              </span>
            </div>
            <p className="text-sm font-semibold text-charcoal">
              {product.routine.pmStep ?? '아침 메이크업·데이 케어 단계에 적합해요'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 sm:p-5 rounded-xl bg-rosegold-soft/50 border border-rosegold/20 space-y-1.5">
            <p className="text-xs font-semibold text-rosegold-hover">
              데일리 사용 팁
            </p>
            <p className="text-xs sm:text-sm text-charcoal leading-relaxed break-keep">
              {product.routine.tip}
            </p>
          </div>

          <div className="p-4 sm:p-5 rounded-xl bg-sand/70 border border-hairline space-y-1.5">
            <div className="flex items-center gap-1.5 text-charcoal">
              <Layers className="w-3.5 h-3.5 text-sage-deep" />
              <p className="text-xs font-semibold">레이어링 궁합 노트</p>
            </div>
            <p className="text-xs sm:text-sm text-charcoal-secondary leading-relaxed break-keep">
              {product.routine.layeringNote}
            </p>
          </div>
        </div>
      </section>

      {/* Section 3: Synergy Pairings */}
      {synergyProducts.length > 0 && (
        <section aria-label="함께 쓰면 좋은 시너지 조합" className="space-y-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rosegold">
              SKINCARE × MAKEUP SYNERGY
            </p>
            <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-charcoal mt-0.5">
              함께 쓰면 좋은 기초↔색조 시너지 조합
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {synergyProducts.map((paired) => (
              <button
                key={paired.id}
                type="button"
                onClick={() => onSelectProduct(paired.id)}
                className="group text-left bg-white border border-hairline rounded-2xl p-4 shadow-editorial hover:border-rosegold/60 transition-all duration-200 flex items-center gap-4"
              >
                <ProductVisual
                  product={paired}
                  size="sm"
                  showSwatch={false}
                  className="shrink-0"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-full bg-sage text-white text-[10px] font-semibold">
                      {paired.matchScore}% 매칭
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-sand text-charcoal-secondary text-[10px] font-semibold">
                      {paired.line === 'skincare' ? '기초' : '색조'} · {CATEGORY_LABELS[paired.category]}
                    </span>
                  </div>
                  <p className="text-xs text-charcoal-muted">{paired.brand}</p>
                  <p className="text-sm font-semibold text-charcoal group-hover:text-rosegold-hover transition-colors truncate">
                    {paired.name}
                  </p>
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <span className="text-xs font-bold text-charcoal">
                      {formatPrice(paired.price)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-rosegold">
                      <span>상세 보기</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      <NonMedicalNotice />
    </div>
  );
}
