import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  ChevronRight,
  Database,
  Droplets,
  ExternalLink,
  Flame,
  Heart,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
} from 'lucide-react';
import { LiveWeatherBanner } from '../components/LiveWeatherBanner';
import { NonMedicalNotice } from '../components/NonMedicalNotice';
import { ProductVisual } from '../components/ProductVisual';
import { BEAUTY_PRODUCTS, CATEGORY_LABELS } from '../data/products';
import type { NewSkinLogInput } from '../hooks/useGlowLensStore';
import type { LiveBeautyItem } from '../lib/beautyApi';
import { calculatePaoStatus, formatPrice } from '../lib/curation';
import { MAX_MEMO_LENGTH, validateMemo } from '../lib/sanitize';
import type {
  DailySkinLog,
  PouchItem,
  RoutineStep,
  WeatherTag,
} from '../types/curation';

interface PouchPageProps {
  pouchItems: PouchItem[];
  externalPouchItems: LiveBeautyItem[];
  routineSteps: RoutineStep[];
  skinLogs: DailySkinLog[];
  streakDays: number;
  onRemovePouchItem: (productId: string) => void;
  onRemoveExternalPouchItem: (code: string) => void;
  onUpdateOpenedDate: (productId: string, openedAt: string) => void;
  onToggleRoutineStep: (stepId: string) => void;
  onAddSkinLog: (input: NewSkinLogInput) => void;
  onDeleteSkinLog: (logId: string) => void;
  onSelectProduct: (productId: string) => void;
  onBrowseResults: () => void;
}

const WEATHER_TAGS: WeatherTag[] = ['건조', '쾌적', '습함', '환절기'];

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatCompletedTime(iso?: string): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm} 완료`;
}

export function PouchPage({
  pouchItems,
  externalPouchItems,
  routineSteps,
  skinLogs,
  streakDays,
  onRemovePouchItem,
  onRemoveExternalPouchItem,
  onUpdateOpenedDate,
  onToggleRoutineStep,
  onAddSkinLog,
  onDeleteSkinLog,
  onSelectProduct,
  onBrowseResults,
}: PouchPageProps) {
  const [routinePeriod, setRoutinePeriod] = useState<'AM' | 'PM'>('AM');

  // Skin log form state
  const [hydration, setHydration] = useState<number>(4);
  const [oiliness, setOiliness] = useState<number>(3);
  const [makeupFit, setMakeupFit] = useState<number>(4);
  const [weatherTag, setWeatherTag] = useState<WeatherTag>('쾌적');
  const [selectedProductName, setSelectedProductName] = useState<string>('');
  const [memo, setMemo] = useState<string>('');
  const [memoError, setMemoError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  const productMap = useMemo(
    () => new Map(BEAUTY_PRODUCTS.map((p) => [p.id, p])),
    [],
  );

  const resolvedPouch = useMemo(() => {
    return pouchItems
      .map((item) => {
        const product = productMap.get(item.productId);
        if (!product) return null;
        return { item, product };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  }, [pouchItems, productMap]);

  const totalPouchPrice = useMemo(
    () => resolvedPouch.reduce((sum, entry) => sum + entry.product.price, 0),
    [resolvedPouch],
  );

  // Overall routine progress for top stat pill
  const overallProgress = useMemo(() => {
    if (routineSteps.length === 0) return 0;
    const completed = routineSteps.filter((s) => s.completed).length;
    return Math.round((completed / routineSteps.length) * 100);
  }, [routineSteps]);

  // Filtered routine steps for active AM/PM tab
  const activePeriodSteps = useMemo(() => {
    return routineSteps
      .filter((s) => s.period === routinePeriod)
      .sort((a, b) => a.order - b.order);
  }, [routineSteps, routinePeriod]);

  const activePeriodProgress = useMemo(() => {
    if (activePeriodSteps.length === 0) return 0;
    const completed = activePeriodSteps.filter((s) => s.completed).length;
    return Math.round((completed / activePeriodSteps.length) * 100);
  }, [activePeriodSteps]);

  const handleSubmitSkinLog = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validation = validateMemo(memo);
    if (!validation.valid) {
      setMemoError(validation.error ?? '메모를 확인해 주세요.');
      setSaveSuccess(false);
      return;
    }

    onAddSkinLog({
      date: getTodayDateString(),
      hydration,
      oiliness,
      makeupFit,
      weatherTag,
      productName: selectedProductName || undefined,
      memo: validation.sanitized,
    });

    setMemo('');
    setMemoError(null);
    setSaveSuccess(true);
    window.setTimeout(() => setSaveSuccess(false), 2600);
  };

  const renderRatingRow = (
    label: string,
    lowLabel: string,
    highLabel: string,
    value: number,
    onChange: (next: number) => void,
  ) => (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-2 border-b border-hairline/60 last:border-b-0">
      <div className="flex items-center justify-between sm:justify-start gap-2">
        <span className="text-xs sm:text-sm font-semibold text-charcoal min-w-[76px]">
          {label}
        </span>
        <span className="text-[11px] text-charcoal-muted">
          {lowLabel} ↔ {highLabel}
        </span>
      </div>
      <div className="flex items-center gap-1.5" role="group" aria-label={label}>
        {[1, 2, 3, 4, 5].map((score) => {
          const active = score <= value;
          const isExact = score === value;
          return (
            <button
              key={score}
              type="button"
              onClick={() => onChange(score)}
              aria-label={`${label} ${score}점`}
              aria-pressed={isExact}
              className={`w-8 h-8 rounded-full text-xs font-semibold transition-all duration-150 ${
                isExact
                  ? 'bg-rosegold text-white shadow-soft scale-105'
                  : active
                    ? 'bg-rosegold-soft text-rosegold-hover border border-rosegold/40'
                    : 'bg-sand/70 text-charcoal-muted border border-hairline hover:border-rosegold/50'
              }`}
            >
              {score}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Page Header + 3 Quick Summary Stat Pills */}
      <section className="bg-white border border-hairline rounded-2xl shadow-editorial p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rosegold">
              MY POUCH &amp; DAILY SKIN DIARY
            </p>
            <h1 className="font-editorial text-2xl sm:text-[28px] font-semibold text-charcoal tracking-tight">
              마이 파우치 &amp; 일일 피부 루틴 다이어리
            </h1>
            <p className="text-xs sm:text-sm text-charcoal-secondary">
              보유 화장품의 개봉 권장기한(PAO)과 오늘의 피부 컨디션·AM/PM 루틴을 한 화면에서 가볍게 관리하세요.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-rosegold-soft border border-rosegold/25 text-xs sm:text-sm font-semibold text-rosegold-hover">
              <Heart className="w-4 h-4 fill-rosegold/25" />
              <span>파우치 제품 {resolvedPouch.length}개</span>
            </div>
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-sand border border-hairline text-xs sm:text-sm font-semibold text-charcoal">
              <Flame className="w-4 h-4 text-rosegold" />
              <span>연속 기록 {streakDays}일째</span>
            </div>
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-sage-soft border border-sage/25 text-xs sm:text-sm font-semibold text-sage-deep">
              <Sparkles className="w-4 h-4 text-sage" />
              <span>오늘 AM/PM 달성률 {overallProgress}%</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-Column Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* LEFT COLUMN (lg:col-span-7) */}
        <div className="lg:col-span-7 space-y-6">
          {/* 1. My Pouch Cosmetic List with PAO */}
          <section
            aria-label="내 파우치에 담은 화장품"
            className="bg-white border border-hairline rounded-2xl shadow-editorial p-5 sm:p-6 space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-hairline">
              <div>
                <h2 className="font-editorial text-lg sm:text-xl font-semibold text-charcoal">
                  내 파우치에 담은 화장품
                </h2>
                <p className="text-xs text-charcoal-muted mt-0.5">
                  개봉일을 수정하면 제품별 권장 개봉기한(PAO) D-day가 자동 계산됩니다.
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-[11px] text-charcoal-muted">파우치 총 합계</p>
                <p className="text-base font-bold text-charcoal">
                  {formatPrice(totalPouchPrice)}
                </p>
              </div>
            </div>

            {resolvedPouch.length === 0 ? (
              <div className="py-10 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-sand flex items-center justify-center mx-auto">
                  <Heart className="w-5 h-5 text-rosegold" />
                </div>
                <p className="text-sm font-semibold text-charcoal">
                  아직 파우치에 담은 화장품이 없어요
                </p>
                <p className="text-xs text-charcoal-secondary">
                  추천 결과에서 마음에 드는 기초·색조 제품의 하트 버튼을 눌러 담아보세요.
                </p>
                <button
                  type="button"
                  onClick={onBrowseResults}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rosegold hover:bg-rosegold-hover text-white text-xs font-semibold shadow-soft transition-colors"
                >
                  <span>추천 결과 보러 가기</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <ul className="space-y-4">
                {resolvedPouch.map(({ item, product }) => {
                  const pao = calculatePaoStatus(item.openedAt, product.paoMonths);
                  const paoBadgeStyle =
                    pao.status === 'expired'
                      ? 'bg-terracotta/15 text-terracotta border-terracotta/30'
                      : pao.status === 'soon'
                        ? 'bg-rosegold-soft text-rosegold-hover border-rosegold/35'
                        : 'bg-sage-soft text-sage-deep border-sage/25';

                  const paoLabel =
                    pao.status === 'expired'
                      ? `PAO ${Math.abs(pao.daysLeft)}일 경과`
                      : pao.status === 'soon'
                        ? `교체 임박 D-${pao.daysLeft}`
                        : `개봉기한 D-${pao.daysLeft}`;

                  return (
                    <li
                      key={item.productId}
                      className="p-4 rounded-xl bg-ivory/70 border border-hairline space-y-3 transition-colors hover:border-rosegold/40"
                    >
                      <div className="flex items-start gap-3.5">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product.id)}
                          className="shrink-0 focus:outline-none"
                          aria-label={`${product.name} 상세 보기`}
                        >
                          <ProductVisual
                            product={product}
                            size="sm"
                            showSwatch={false}
                          />
                        </button>

                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                  product.line === 'skincare'
                                    ? 'bg-sage-soft text-sage-deep'
                                    : 'bg-rosegold-soft text-rosegold-hover'
                                }`}
                              >
                                {product.line === 'skincare' ? '기초' : '색조'} · {CATEGORY_LABELS[product.category]}
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-white border border-hairline text-[10px] font-semibold text-charcoal-secondary">
                                {item.routineSlot}
                              </span>
                            </div>

                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${paoBadgeStyle}`}
                            >
                              {paoLabel}
                            </span>
                          </div>

                          <div className="flex items-baseline justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => onSelectProduct(product.id)}
                              className="text-left text-sm font-semibold text-charcoal hover:text-rosegold-hover transition-colors truncate"
                            >
                              {product.name}
                            </button>
                            <span className="text-xs font-bold text-charcoal shrink-0">
                              {formatPrice(product.price)}
                            </span>
                          </div>

                          <p className="text-[11px] text-charcoal-muted">
                            {product.brand} · {product.volume} · 권장 개봉기한 {product.paoMonths}개월
                          </p>
                        </div>
                      </div>

                      {/* PAO Progress + Opened Date Input + Actions */}
                      <div className="pt-2.5 border-t border-hairline/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3.5 h-3.5 text-charcoal-muted shrink-0" />
                          <label
                            htmlFor={`pao-date-${item.productId}`}
                            className="text-xs font-medium text-charcoal-secondary shrink-0"
                          >
                            개봉일
                          </label>
                          <input
                            id={`pao-date-${item.productId}`}
                            type="date"
                            value={item.openedAt}
                            onChange={(e) =>
                              onUpdateOpenedDate(item.productId, e.target.value)
                            }
                            className="px-2.5 py-1 rounded-lg bg-white border border-hairline text-xs font-medium text-charcoal focus:outline-none focus:border-rosegold"
                          />
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-3">
                          <div className="flex items-center gap-2 min-w-[90px]">
                            <div className="w-16 h-1.5 rounded-full bg-sand overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  pao.status === 'expired'
                                    ? 'bg-terracotta'
                                    : pao.status === 'soon'
                                      ? 'bg-rosegold'
                                      : 'bg-sage'
                                }`}
                                style={{ width: `${pao.percentUsed}%` }}
                              />
                            </div>
                            <span className="text-[10px] text-charcoal-muted">
                              {pao.percentUsed}%
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => onSelectProduct(product.id)}
                            className="text-xs font-semibold text-rosegold hover:text-rosegold-hover"
                          >
                            상세
                          </button>

                          <button
                            type="button"
                            onClick={() => onRemovePouchItem(item.productId)}
                            aria-label={`${product.name} 파우치에서 삭제`}
                            className="p-1.5 rounded-lg text-charcoal-muted hover:text-terracotta hover:bg-terracotta/10 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            {externalPouchItems.length > 0 && (
              <div className="pt-4 border-t border-hairline space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-sage-deep">
                  <Database className="w-3.5 h-3.5 text-sage" />
                  <span>실시간 글로벌 DB에서 담은 화장품 ({externalPouchItems.length})</span>
                </div>
                <ul className="space-y-2.5">
                  {externalPouchItems.map((ext) => (
                    <li
                      key={ext.code}
                      className="p-3 rounded-xl bg-ivory/70 border border-hairline flex items-center gap-3"
                    >
                      <img
                        src={ext.imageUrl}
                        alt={ext.name}
                        className="w-14 h-14 rounded-lg object-contain bg-white border border-hairline/70 p-1 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-semibold text-charcoal-muted truncate">
                          {ext.brand}
                        </p>
                        <p className="text-sm font-semibold text-charcoal truncate">{ext.name}</p>
                        {ext.ingredientsText && (
                          <p className="text-[11px] text-charcoal-secondary truncate mt-0.5">
                            INCI: {ext.ingredientsText}
                          </p>
                        )}
                      </div>
                      <a
                        href={ext.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg text-charcoal-secondary hover:text-charcoal hover:bg-white transition-colors"
                        title="Open Beauty Facts 보기"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => onRemoveExternalPouchItem(ext.code)}
                        aria-label={`${ext.name} 삭제`}
                        className="p-1.5 rounded-lg text-charcoal-muted hover:text-terracotta hover:bg-terracotta/10 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* 2. Today's 3-Second Skin Condition & Memo Diary */}
          <section
            aria-label="오늘의 피부 컨디션 기록 및 사용감 메모"
            className="bg-white border border-hairline rounded-2xl shadow-editorial p-5 sm:p-6 space-y-6"
          >
            <div>
              <h2 className="font-editorial text-lg sm:text-xl font-semibold text-charcoal">
                오늘의 피부 컨디션 3초 기록 &amp; 사용감 메모
              </h2>
              <p className="text-xs text-charcoal-muted mt-0.5">
                오늘 사용한 화장품의 수분감·유분감·화장 밀착도를 가볍게 남겨보세요.
              </p>
            </div>

            <form onSubmit={handleSubmitSkinLog} noValidate className="space-y-5">
              {/* 3 Metrics */}
              <div className="p-4 rounded-xl bg-ivory/75 border border-hairline space-y-1">
                {renderRatingRow('수분감', '건조', '촉촉', hydration, setHydration)}
                {renderRatingRow('유분감', '보송', '번들', oiliness, setOiliness)}
                {renderRatingRow('화장 밀착도', '들뜸', '찰떡', makeupFit, setMakeupFit)}
              </div>

              {/* Weather Tags & Optional Product Select */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <span className="block text-xs font-semibold text-charcoal">
                    오늘 날씨 · 실내 환경
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {WEATHER_TAGS.map((tag) => {
                      const active = weatherTag === tag;
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => setWeatherTag(tag)}
                          aria-pressed={active}
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                            active
                              ? 'bg-sage text-white shadow-sm'
                              : 'bg-sand/70 text-charcoal-secondary hover:bg-sand'
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="skin-log-product"
                    className="block text-xs font-semibold text-charcoal"
                  >
                    함께 기록할 제품 (선택)
                  </label>
                  <select
                    id="skin-log-product"
                    value={selectedProductName}
                    onChange={(e) => setSelectedProductName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-ivory border border-hairline text-xs sm:text-sm text-charcoal focus:outline-none focus:border-rosegold"
                  >
                    <option value="">제품 선택 안 함</option>
                    {resolvedPouch.length > 0 && (
                      <optgroup label="내 파우치 제품">
                        {resolvedPouch.map(({ product }) => (
                          <option key={`pouch-${product.id}`} value={product.name}>
                            {product.name}
                          </option>
                        ))}
                      </optgroup>
                    )}
                    <optgroup label="전체 큐레이션 제품">
                      {BEAUTY_PRODUCTS.map((product) => (
                        <option key={`all-${product.id}`} value={product.name}>
                          {product.brand} · {product.name}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>
              </div>

              {/* Memo Textarea with live counter & XSS safety notice */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="skin-log-memo"
                    className="text-xs font-semibold text-charcoal"
                  >
                    사용감 메모 <span className="text-rosegold">*</span>
                  </label>
                  <span
                    className={`text-xs font-medium ${
                      memo.length > MAX_MEMO_LENGTH
                        ? 'text-terracotta font-semibold'
                        : 'text-charcoal-muted'
                    }`}
                  >
                    {memo.length} / {MAX_MEMO_LENGTH}
                  </span>
                </div>

                <textarea
                  id="skin-log-memo"
                  rows={3}
                  value={memo}
                  onChange={(e) => {
                    setMemo(e.target.value);
                    if (memoError) setMemoError(null);
                  }}
                  placeholder="예: 히알루론 세럼 2겹 바르고 글로우 쿠션 올리니 오후까지 들뜸 없이 촉촉했어요."
                  aria-invalid={memoError ? 'true' : 'false'}
                  className={`w-full px-3.5 py-2.5 rounded-xl bg-ivory border text-sm text-charcoal placeholder:text-charcoal-muted focus:outline-none transition-colors resize-none ${
                    memoError || memo.length > MAX_MEMO_LENGTH
                      ? 'border-terracotta focus:border-terracotta'
                      : 'border-hairline focus:border-rosegold'
                  }`}
                />

                {memoError && (
                  <p
                    role="alert"
                    className="flex items-center gap-1.5 text-xs font-medium text-terracotta"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{memoError}</span>
                  </p>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  <p className="flex items-center gap-1.5 text-[11px] text-charcoal-muted">
                    <ShieldCheck className="w-3.5 h-3.5 text-sage shrink-0" />
                    <span>HTML/스크립트 태그는 안전하게 텍스트로 저장됩니다.</span>
                  </p>

                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-rosegold hover:bg-rosegold-hover text-white text-xs sm:text-sm font-semibold shadow-soft transition-colors shrink-0"
                  >
                    <Check className="w-4 h-4" />
                    <span>오늘 기록 저장</span>
                  </button>
                </div>

                {saveSuccess && (
                  <p
                    role="status"
                    className="text-xs font-semibold text-sage-deep bg-sage-soft border border-sage/25 rounded-xl px-3.5 py-2"
                  >
                    오늘의 피부 컨디션 기록이 안전하게 저장되었어요.
                  </p>
                )}
              </div>
            </form>

            {/* Saved Daily Skin Condition Logs Timeline */}
            <div className="pt-5 border-t border-hairline space-y-3.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-charcoal flex items-center gap-1.5">
                  <Droplets className="w-4 h-4 text-sage" />
                  <span>일일 피부 컨디션 로그 ({skinLogs.length})</span>
                </h3>
                <span className="text-[11px] text-charcoal-muted">최신순</span>
              </div>

              {skinLogs.length === 0 ? (
                <p className="text-xs text-charcoal-muted py-6 text-center bg-ivory/60 rounded-xl border border-hairline">
                  아직 저장된 일일 기록이 없어요. 첫 번째 사용감 메모를 남겨보세요!
                </p>
              ) : (
                <ul className="space-y-3">
                  {skinLogs.map((log) => (
                    <li
                      key={log.id}
                      className="p-4 rounded-xl bg-ivory/70 border border-hairline space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-bold text-charcoal">
                            {log.date}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-sage-soft text-sage-deep text-[11px] font-semibold">
                            {log.weatherTag}
                          </span>
                          {log.productName && (
                            <span className="px-2 py-0.5 rounded-full bg-rosegold-soft text-rosegold-hover text-[11px] font-medium max-w-[220px] truncate">
                              {log.productName}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteSkinLog(log.id)}
                          aria-label={`${log.date} 기록 삭제`}
                          className="p-1 rounded-lg text-charcoal-muted hover:text-terracotta hover:bg-terracotta/10 transition-colors shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* 3 Metric Pills */}
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { label: '수분감', value: log.hydration },
                          { label: '유분감', value: log.oiliness },
                          { label: '밀착도', value: log.makeupFit },
                        ].map((metric) => (
                          <div
                            key={metric.label}
                            className="px-2.5 py-1.5 rounded-lg bg-white border border-hairline/80 space-y-1"
                          >
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="text-charcoal-muted">{metric.label}</span>
                              <span className="font-bold text-charcoal">
                                {metric.value}/5
                              </span>
                            </div>
                            <div className="h-1 rounded-full bg-sand overflow-hidden">
                              <div
                                className="h-full rounded-full bg-rosegold"
                                style={{ width: `${(metric.value / 5) * 100}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Safe Plain-Text Memo Render */}
                      <p className="text-xs sm:text-sm text-charcoal leading-relaxed whitespace-pre-wrap break-words">
                        {log.memo}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN (lg:col-span-5): AM / PM Routine Checklist */}
        <aside
          aria-label="AM PM 데일리 스킨케어 루틴 체크리스트"
          className="lg:col-span-5 space-y-5 lg:sticky lg:top-28"
        >
          <div className="bg-white border border-hairline rounded-2xl shadow-editorial p-5 sm:p-6 space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sage-deep">
                DAILY ROUTINE CHECKLIST
              </p>
              <h2 className="font-editorial text-lg sm:text-xl font-semibold text-charcoal mt-0.5">
                AM / PM 데일리 스킨케어 루틴
              </h2>
            </div>

            {/* AM / PM Switcher */}
            <div className="grid grid-cols-2 gap-1.5 bg-sand/75 p-1 rounded-xl border border-hairline">
              <button
                type="button"
                onClick={() => setRoutinePeriod('AM')}
                className={`inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                  routinePeriod === 'AM'
                    ? 'bg-white text-charcoal shadow-sm border border-rosegold/40'
                    : 'text-charcoal-secondary hover:text-charcoal'
                }`}
              >
                <Sun
                  className={`w-4 h-4 ${
                    routinePeriod === 'AM' ? 'text-rosegold' : 'text-charcoal-muted'
                  }`}
                />
                <span>아침 AM 루틴</span>
              </button>
              <button
                type="button"
                onClick={() => setRoutinePeriod('PM')}
                className={`inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                  routinePeriod === 'PM'
                    ? 'bg-white text-charcoal shadow-sm border border-sage/40'
                    : 'text-charcoal-secondary hover:text-charcoal'
                }`}
              >
                <Moon
                  className={`w-4 h-4 ${
                    routinePeriod === 'PM' ? 'text-sage-deep' : 'text-charcoal-muted'
                  }`}
                />
                <span>저녁 PM 루틴</span>
              </button>
            </div>

            {/* Sage Progress Bar */}
            <div className="p-4 rounded-xl bg-sage-soft border border-sage/20 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-sage-deep">
                <span>
                  {routinePeriod === 'AM' ? '아침 AM' : '저녁 PM'} 달성률
                </span>
                <span>{activePeriodProgress}% 완료</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-white overflow-hidden border border-sage/15">
                <div
                  className="h-full rounded-full bg-sage transition-all duration-300"
                  style={{ width: `${activePeriodProgress}%` }}
                />
              </div>
              <p className="text-[11px] text-sage-deep/90">
                {activePeriodProgress === 100
                  ? '오늘의 루틴을 모두 완료했어요! 피부 결이 한결 편안할 거예요.'
                  : '각 단계를 클릭해 오늘 완료한 스킨케어 루틴을 체크해 보세요.'}
              </p>
            </div>

            {/* Interactive Step List */}
            <ul className="space-y-2.5">
              {activePeriodSteps.map((step, index) => {
                const timeText = formatCompletedTime(step.completedAt);
                const linkedProductId = step.linkedProductId;
                return (
                  <li key={step.id}>
                    <div
                      className={`p-3.5 rounded-xl border transition-all duration-200 flex items-start gap-3 ${
                        step.completed
                          ? 'bg-sage-soft/55 border-sage/35'
                          : 'bg-ivory/60 border-hairline hover:border-rosegold/50'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onToggleRoutineStep(step.id)}
                        aria-pressed={step.completed}
                        aria-label={`${step.title} 완료 여부 토글`}
                        className={`mt-0.5 w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-all ${
                          step.completed
                            ? 'bg-sage text-white shadow-sm'
                            : 'bg-white border-[1.5px] border-hairline hover:border-sage'
                        }`}
                      >
                        {step.completed && (
                          <Check className="w-3.5 h-3.5" strokeWidth={3} />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleRoutineStep(step.id)}
                        className="min-w-0 flex-1 text-left space-y-1 focus:outline-none"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-muted">
                            STEP {String(index + 1).padStart(2, '0')}
                          </span>
                          {step.completed && timeText && (
                            <span className="text-[10px] font-semibold text-sage-deep">
                              {timeText}
                            </span>
                          )}
                        </div>
                        <p
                          className={`text-sm font-semibold leading-snug ${
                            step.completed
                              ? 'text-sage-deep line-through decoration-sage/50'
                              : 'text-charcoal'
                          }`}
                        >
                          {step.title}
                        </p>
                        <p className="text-xs text-charcoal-secondary leading-relaxed break-keep">
                          {step.subtitle}
                        </p>
                      </button>

                      {linkedProductId && (
                        <button
                          type="button"
                          onClick={() => onSelectProduct(linkedProductId)}
                          aria-label={`${step.title} 제품 상세로 이동`}
                          className="p-1.5 rounded-lg text-charcoal-muted hover:text-rosegold hover:bg-white transition-colors shrink-0"
                          title="제품 상세 보기"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>

            {/* Live Weather Routine Tip */}
            <LiveWeatherBanner compact onWeatherLoaded={setWeatherTag} />
          </div>

          <NonMedicalNotice compact />
        </aside>
      </div>
    </div>
  );
}
