import { useState, type FormEvent } from 'react';
import {
  Check,
  Database,
  ExternalLink,
  Heart,
  Loader2,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  QUICK_LIVE_BRANDS,
  searchLiveBeautyProducts,
  type LiveBeautyItem,
} from '../lib/beautyApi';

interface LiveBeautySearchSectionProps {
  savedExternalCodes: string[];
  onSaveExternalItem: (item: LiveBeautyItem) => void;
}

export function LiveBeautySearchSection({
  savedExternalCodes,
  onSaveExternalItem,
}: LiveBeautySearchSectionProps) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<LiveBeautyItem[]>([]);
  const [totalFound, setTotalFound] = useState<number | null>(null);
  const [lastQuery, setLastQuery] = useState('');

  const runSearch = async (term: string) => {
    const cleaned = term.trim();
    if (!cleaned) {
      setError('검색할 브랜드명이나 색조 카테고리를 입력해 주세요. (예: maybelline, clinique, lipstick)');
      return;
    }

    setQuery(cleaned);
    setLoading(true);
    setError(null);

    try {
      const result = await searchLiveBeautyProducts(cleaned);
      if (result.error) {
        setError(result.error);
        setItems([]);
        setTotalFound(null);
      } else {
        setItems(result.items);
        setTotalFound(result.total);
        setLastQuery(result.query);
      }
    } catch {
      setError('검색 요청이 취소되었습니다. 다시 시도해 주세요.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void runSearch(query);
  };

  return (
    <section
      aria-label="실시간 공식 색조 API 검색"
      className="rounded-2xl bg-white border border-hairline shadow-editorial p-5 sm:p-7 space-y-5"
    >
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sage-soft text-sage-deep text-[11px] font-semibold">
          <Database className="w-3.5 h-3.5 text-sage" />
          <span>MAKEUP API 실시간 공식 스튜디오 색조 DB 연동</span>
        </div>
        <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-charcoal">
          실시간 글로벌 색조 브랜드 · 실제 컬러 스워치 검색
        </h2>
        <p className="text-xs sm:text-sm text-charcoal-secondary break-keep">
          Sephora 공식 카탈로그 299종 외에도 Makeup API에서 실시간으로 브랜드·립·블러셔·파운데이션의 공식 누끼 사진과 실제 컬러 HEX 스워치를 조회해 마이 파우치에 저장할 수 있어요.
        </p>
      </div>

      {/* Search Form */}
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-charcoal-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="브랜드 또는 카테고리 입력 (예: maybelline, clinique, nyx, lipstick, blush, foundation)"
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-ivory border border-hairline text-sm text-charcoal placeholder:text-charcoal-muted focus:outline-none focus:border-rosegold"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-rosegold hover:bg-rosegold-hover disabled:opacity-60 text-white text-sm font-semibold shadow-soft transition-colors shrink-0"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>실시간 API 조회 중...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>공식 API 검색</span>
            </>
          )}
        </button>
      </form>

      {/* Quick Brand & Type Chips */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-semibold text-charcoal-muted mr-1">빠른 조회:</span>
        {QUICK_LIVE_BRANDS.map((b) => (
          <button
            key={b.query}
            type="button"
            onClick={() => void runSearch(b.query)}
            className="px-3 py-1.5 rounded-full bg-ivory hover:bg-rosegold-soft border border-hairline hover:border-rosegold/40 text-xs font-medium text-charcoal transition-colors"
          >
            {b.label}
          </button>
        ))}
      </div>

      {/* Error State */}
      {error && (
        <div className="p-3.5 rounded-xl bg-terracotta/10 border border-terracotta/30 text-xs font-medium text-terracotta">
          {error}
        </div>
      )}

      {/* Results Header */}
      {!loading && totalFound !== null && !error && (
        <div className="flex items-center justify-between text-xs text-charcoal-secondary pt-1 border-t border-hairline/70">
          <span>
            <strong className="text-charcoal">&ldquo;{lastQuery}&rdquo;</strong> 실시간 API 응답 · 총{' '}
            <strong className="text-sage-deep">{totalFound.toLocaleString('ko-KR')}건</strong> 중 공식 스튜디오 이미지 확인된{' '}
            {items.length}개 표시
          </span>
          <span className="text-[11px] text-charcoal-muted">출처: Makeup API · CloudFront CDN</span>
        </div>
      )}

      {/* Empty Search Result */}
      {!loading && totalFound !== null && items.length === 0 && !error && (
        <div className="py-8 text-center text-sm text-charcoal-secondary bg-ivory/60 rounded-xl border border-hairline">
          해당 키워드로 공식 스튜디오 이미지가 확인된 제품이 없습니다. 위의 빠른 조회 버튼(<strong>maybelline</strong>,{' '}
          <strong>clinique</strong>, <strong>lipstick</strong>, <strong>blush</strong> 등)을 눌러보세요!
        </div>
      )}

      {/* Live Product Cards */}
      {items.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => {
            const isSaved = savedExternalCodes.includes(item.code);
            return (
              <article
                key={item.code}
                className="rounded-xl bg-ivory/60 border border-hairline overflow-hidden flex flex-col hover:border-rosegold/50 transition-colors"
              >
                <div className="h-44 bg-white flex items-center justify-center p-4 border-b border-hairline/60 relative">
                  <img
                    src={item.imageUrl}
                    alt={`${item.brand} ${item.name}`}
                    loading="lazy"
                    className="max-h-full max-w-full object-contain"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-sage-soft text-sage-deep text-[10px] font-semibold">
                    OFFICIAL API
                  </span>
                </div>

                <div className="p-4 flex-1 flex flex-col gap-2.5">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-charcoal-muted truncate">
                      {item.brand} · {item.quantity}
                    </p>
                    <h3 className="text-sm font-semibold text-charcoal leading-snug line-clamp-2 mt-0.5">
                      {item.name}
                    </h3>
                    {item.priceLabel && (
                      <p className="text-xs font-bold text-charcoal mt-1">{item.priceLabel}</p>
                    )}
                  </div>

                  {/* Real Makeup API Shade Swatches */}
                  {item.colors && item.colors.length > 0 && (
                    <div className="space-y-1">
                      <p className="text-[10px] font-semibold text-charcoal-muted">
                        실제 컬러 스워치 ({item.colors.length}색상)
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {item.colors.map((c) => (
                          <span
                            key={`${item.code}-${c.hex}-${c.name}`}
                            title={c.name}
                            className="w-5 h-5 rounded-full border border-hairline shadow-inner"
                            style={{ backgroundColor: c.hex }}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {item.ingredientsText && (
                    <p className="text-[11px] text-charcoal-secondary leading-relaxed line-clamp-2">
                      {item.ingredientsText}
                    </p>
                  )}

                  <div className="pt-1 mt-auto flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSaveExternalItem(item)}
                      className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                        isSaved
                          ? 'bg-rosegold-soft border border-rosegold text-rosegold-hover'
                          : 'bg-rosegold hover:bg-rosegold-hover text-white'
                      }`}
                    >
                      {isSaved ? <Check className="w-3.5 h-3.5" /> : <Heart className="w-3.5 h-3.5" />}
                      <span>{isSaved ? '파우치에 저장됨' : '파우치에 담기'}</span>
                    </button>
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="공식 제품 페이지 보기"
                      className="p-2 rounded-lg bg-white border border-hairline text-charcoal-secondary hover:text-charcoal hover:border-rosegold transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
