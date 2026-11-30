import { useEffect, useState } from 'react';
import { ExternalLink, MessageSquareText } from 'lucide-react';
import {
  fetchNaverBlogReviews,
  type NaverBlogReview,
  type ReviewTopic,
} from '../lib/naverInsight';

interface NaverBlogReviewsCardProps {
  brand: string;
  name: string;
  line: 'skincare' | 'makeup';
}

const TOPICS: Array<{ value: ReviewTopic; label: string }> = [
  { value: 'all', label: '전체 후기' },
  { value: 'real', label: '내돈내산' },
  { value: 'sensitive', label: '민감성·사용감' },
  { value: 'wear', label: '지속력·발색' },
];

export function NaverBlogReviewsCard({
  brand,
  name,
  line,
}: NaverBlogReviewsCardProps) {
  const [topic, setTopic] = useState<ReviewTopic>('all');
  const [reviews, setReviews] = useState<NaverBlogReview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchNaverBlogReviews(brand, name, topic).then((items) => {
      if (!active) return;
      setReviews(items);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [brand, name, topic]);

  const visibleTopics =
    line === 'skincare'
      ? TOPICS.filter((t) => t.value !== 'wear')
      : TOPICS;

  const fallbackBlogSearchUrl = `https://search.naver.com/search.naver?where=blog&query=${encodeURIComponent(
    `${brand} ${name.split(' ').slice(0, 3).join(' ')} 후기`,
  )}`;

  return (
    <section
      aria-label="실시간 네이버 블로그 실사용 후기"
      className="bg-white border border-hairline rounded-2xl shadow-editorial p-5 sm:p-7 space-y-5"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rosegold-soft text-rosegold-hover text-[11px] font-semibold">
            <MessageSquareText className="w-3 h-3" />
            NAVER 블로그 실시간 실사용 후기
          </span>
          <h2 className="font-editorial text-lg sm:text-xl font-semibold text-charcoal mt-1.5 break-keep">
            실제 한국 사용자들의 솔직 사용 후기
          </h2>
          <p className="text-xs text-charcoal-secondary mt-0.5 break-keep">
            구매 전 실제 발림성·지속력·피부 반응이 궁금하다면 주제별 네이버 블로그 후기를 바로 확인해 보세요.
          </p>
        </div>

        {/* Review Topic Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {visibleTopics.map((item) => {
            const active = topic === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setTopic(item.value)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-charcoal text-ivory'
                    : 'bg-ivory hover:bg-sand border border-hairline text-charcoal-secondary'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 animate-pulse">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="p-4 rounded-xl bg-ivory/75 border border-hairline space-y-2.5"
            >
              <div className="h-4 w-3/4 bg-sand rounded" />
              <div className="h-3 w-full bg-sand/70 rounded" />
              <div className="h-3 w-2/3 bg-sand/70 rounded" />
            </div>
          ))}
        </div>
      ) : reviews.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {reviews.map((rev) => (
            <a
              key={rev.link}
              href={rev.link}
              target="_blank"
              rel="noopener noreferrer"
              className="group min-w-0 flex flex-col justify-between p-4 rounded-xl bg-ivory/70 hover:bg-ivory border border-hairline hover:border-rosegold/50 transition-all space-y-2.5"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-xs sm:text-sm font-semibold text-charcoal group-hover:text-rosegold-hover transition-colors line-clamp-2 break-keep">
                    {rev.title}
                  </h3>
                  <ExternalLink className="w-3.5 h-3.5 text-charcoal-muted group-hover:text-rosegold shrink-0 mt-0.5" />
                </div>
                <p className="text-xs text-charcoal-secondary leading-relaxed line-clamp-2 break-keep">
                  {rev.description}
                </p>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-hairline/70 text-[11px] text-charcoal-muted">
                <span className="truncate max-w-[65%] font-medium text-charcoal-secondary">
                  {rev.bloggerName}
                </span>
                <span className="shrink-0">{rev.postDate}</span>
              </div>
            </a>
          ))}
        </div>
      ) : (
        <div className="p-5 rounded-xl bg-ivory/75 border border-hairline text-center space-y-2">
          <p className="text-xs sm:text-sm text-charcoal-secondary">
            해당 키워드로 바로 불러온 후기가 적어 네이버 블로그에서 전체 후기를 확인하실 수 있어요.
          </p>
          <a
            href={fallbackBlogSearchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-hairline hover:border-rosegold text-xs font-semibold text-charcoal transition-colors"
          >
            <span>네이버 블로그에서 실사용 후기 보기</span>
            <ExternalLink className="w-3.5 h-3.5 text-rosegold" />
          </a>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-charcoal-muted">
        <span>실제 네이버 블로그 공개 포스트를 실시간으로 조회해 연결합니다.</span>
        <a
          href={fallbackBlogSearchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-rosegold-hover hover:underline whitespace-nowrap"
        >
          <span>네이버 블로그 후기 더 보기</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </section>
  );
}
