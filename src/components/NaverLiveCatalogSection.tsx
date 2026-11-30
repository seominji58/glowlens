import { useEffect, useState } from 'react';
import { ExternalLink, MessageSquareText, Search, Sparkles } from 'lucide-react';
import {
  fetchNaverBlogReviews,
  fetchNaverDiscoverProducts,
  type NaverBlogReview,
  type NaverDiscoverItem,
} from '../lib/naverInsight';

interface NaverLiveCatalogSectionProps {
  externalKeyword: string;
}

const CURATED_TOPICS = [
  '올리브영 수분크림',
  '라운드랩 자작나무',
  '롬앤 글로우 틴트',
  '넘버즈인 세럼',
  '아누아 어성초',
  '헤라 블랙쿠션',
  '퓌 블러리 푸딩팟',
  '겨울 쿨톤 블러셔',
];

export function NaverLiveCatalogSection({
  externalKeyword,
}: NaverLiveCatalogSectionProps) {
  const [selectedQuery, setSelectedQuery] = useState<string>(CURATED_TOPICS[0]);
  const [items, setItems] = useState<NaverDiscoverItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
  const [inlineReviews, setInlineReviews] = useState<Record<string, NaverBlogReview[]>>({});
  const [loadingReviewId, setLoadingReviewId] = useState<string | null>(null);

  // When user types a keyword in the main search bar, debounce and explore Naver live products too
  useEffect(() => {
    const trimmed = externalKeyword.trim();
    if (trimmed.length < 2) return;
    const timer = window.setTimeout(() => {
      setSelectedQuery(trimmed);
    }, 450);
    return () => window.clearTimeout(timer);
  }, [externalKeyword]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setExpandedItemId(null);
    fetchNaverDiscoverProducts(selectedQuery).then((res) => {
      if (!active) return;
      setItems(res);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [selectedQuery]);

  const handleToggleReviews = async (item: NaverDiscoverItem) => {
    if (expandedItemId === item.id) {
      setExpandedItemId(null);
      return;
    }
    setExpandedItemId(item.id);
    if (inlineReviews[item.id]) return;

    setLoadingReviewId(item.id);
    const reviews = await fetchNaverBlogReviews('', item.reviewQuery, 'real');
    setInlineReviews((prev) => ({ ...prev, [item.id]: reviews.slice(0, 2) }));
    setLoadingReviewId(null);
  };

  return (
    <section
      aria-label="네이버 판매 인기 한국 화장품 실시간 탐색"
      className="bg-white border border-hairline rounded-2xl shadow-editorial p-5 sm:p-7 space-y-5"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sage-soft text-sage-deep text-[11px] font-semibold">
            <Sparkles className="w-3 h-3" />
            NAVER 실시간 한국 화장품 탐색
          </span>
          <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-charcoal break-keep">
            네이버에서 인기 판매 중인 화장품 더 보기
          </h2>
          <p className="text-xs sm:text-sm text-charcoal-secondary break-keep">
            원하는 브랜드·카테고리를 고르면 실제 네이버에 등록된 한국 화장품과 내돈내산 블로그 후기를 바로 확인할 수 있어요.
          </p>
        </div>

        <a
          href={`https://search.shopping.naver.com/search/all?query=${encodeURIComponent(selectedQuery)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="self-start md:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-ivory hover:bg-sand border border-hairline text-xs font-semibold text-charcoal whitespace-nowrap transition-colors shrink-0"
        >
          <Search className="w-3.5 h-3.5 text-rosegold" />
          <span>네이버 쇼핑 전체 보기</span>
          <ExternalLink className="w-3 h-3 text-charcoal-muted" />
        </a>
      </div>

      {/* Topic Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {CURATED_TOPICS.map((topic) => {
          const isActive = selectedQuery === topic;
          return (
            <button
              key={topic}
              type="button"
              onClick={() => setSelectedQuery(topic)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-rosegold text-white shadow-sm'
                  : 'bg-ivory hover:bg-sand border border-hairline text-charcoal-secondary'
              }`}
            >
              {topic}
            </button>
          );
        })}
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4 animate-pulse">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="rounded-2xl border border-hairline bg-ivory/60 p-3 space-y-2.5"
            >
              <div className="aspect-square rounded-xl bg-sand/70" />
              <div className="h-3.5 w-5/6 bg-sand rounded" />
              <div className="h-3 w-1/2 bg-sand/70 rounded" />
            </div>
          ))}
        </div>
      ) : items.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {items.map((item) => {
            const isExpanded = expandedItemId === item.id;
            const reviews = inlineReviews[item.id] ?? [];
            const isLoadingReview = loadingReviewId === item.id;

            return (
              <article
                key={item.id}
                className="min-w-0 flex flex-col justify-between rounded-2xl border border-hairline bg-ivory/40 hover:bg-white hover:border-rosegold/45 hover:shadow-editorial transition-all p-3 space-y-3"
              >
                <div className="space-y-2.5 min-w-0">
                  <div className="aspect-square w-full rounded-xl bg-white border border-hairline/70 p-2.5 flex items-center justify-center overflow-hidden">
                    <img
                      src={item.thumbnail}
                      alt={item.title}
                      loading="lazy"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <h3 className="text-xs sm:text-[13px] font-semibold text-charcoal leading-snug line-clamp-2 break-keep">
                    {item.title}
                  </h3>
                </div>

                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleToggleReviews(item)}
                      className={`inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors ${
                        isExpanded
                          ? 'bg-charcoal text-ivory'
                          : 'bg-white hover:bg-sand border border-hairline text-charcoal'
                      }`}
                    >
                      <MessageSquareText className="w-3 h-3 shrink-0" />
                      <span>실후기</span>
                    </button>
                    <a
                      href={item.naverShoppingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg bg-rosegold-soft hover:bg-rosegold text-rosegold-hover hover:text-white text-[11px] font-semibold whitespace-nowrap transition-colors"
                    >
                      <span>네이버</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </div>

                  {isExpanded && (
                    <div className="p-2.5 rounded-xl bg-white border border-hairline space-y-2 text-[11px]">
                      {isLoadingReview ? (
                        <p className="text-charcoal-muted">블로그 실후기 불러오는 중...</p>
                      ) : reviews.length > 0 ? (
                        reviews.map((rev) => (
                          <a
                            key={rev.link}
                            href={rev.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block p-2 rounded-lg bg-ivory/75 hover:bg-sand/60 transition-colors space-y-0.5"
                          >
                            <p className="font-semibold text-charcoal line-clamp-1 break-keep">
                              {rev.title}
                            </p>
                            <p className="text-charcoal-muted line-clamp-2 break-keep">
                              {rev.description}
                            </p>
                          </a>
                        ))
                      ) : (
                        <a
                          href={item.blogReviewUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-rosegold-hover font-semibold hover:underline"
                        >
                          <span>네이버 블로그 후기 바로 보기</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="p-6 rounded-xl bg-ivory/70 border border-hairline text-center text-xs sm:text-sm text-charcoal-secondary">
          다른 한국 화장품 키워드를 선택해 보시면 네이버 인기 제품을 바로 탐색할 수 있어요.
        </div>
      )}
    </section>
  );
}
