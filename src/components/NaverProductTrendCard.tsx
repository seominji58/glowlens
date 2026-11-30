import { useEffect, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, ExternalLink, TrendingUp } from 'lucide-react';
import {
  fetchNaverProductTrend,
  type ProductTrendResponse,
} from '../lib/naverInsight';

interface NaverProductTrendCardProps {
  brand: string;
  name: string;
  line: 'skincare' | 'makeup';
  naverShoppingUrl: string;
}

function formatShortPeriod(period: string): string {
  const parts = period.split('-');
  if (parts.length !== 3) return period;
  return `${Number(parts[1])}/${Number(parts[2])}`;
}

export function NaverProductTrendCard({
  brand,
  name,
  line,
  naverShoppingUrl,
}: NaverProductTrendCardProps) {
  const [trend, setTrend] = useState<ProductTrendResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchNaverProductTrend(brand, name, line).then((data) => {
      if (!active) return;
      setTrend(data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [brand, name, line]);

  if (loading) {
    return (
      <section
        aria-label="네이버 검색 관심도 불러오는 중"
        className="bg-white border border-hairline rounded-2xl p-5 sm:p-6 shadow-sm animate-pulse"
      >
        <div className="h-4 w-44 bg-sand rounded mb-3" />
        <div className="h-16 w-full bg-ivory rounded-xl" />
      </section>
    );
  }

  if (!trend) {
    return null;
  }

  const maxVal = Math.max(1, ...trend.points.map((p) => p.ratio));
  const isUp = trend.wowPercent >= 0;

  return (
    <section
      aria-label="실시간 네이버 검색 관심도 추이"
      className="bg-white border border-hairline rounded-2xl shadow-editorial p-5 sm:p-7 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sage-soft text-sage-deep text-[11px] font-semibold">
            <TrendingUp className="w-3 h-3" />
            NAVER 데이터랩 실시간 검색 트렌드
          </span>
          <h2 className="font-editorial text-lg sm:text-xl font-semibold text-charcoal mt-1.5">
            한국 20·30대 최근 8주 네이버 검색 관심도
          </h2>
          <p className="text-xs text-charcoal-secondary mt-0.5">
            {brand} 브랜드 및 제품 키워드의 실제 네이버 통합검색 추이 (상대 지수)
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="px-3 py-1.5 rounded-xl bg-ivory border border-hairline text-xs font-semibold text-charcoal">
            {trend.momentumLabel}
          </span>
          <span
            className={`inline-flex items-center gap-0.5 px-3 py-1.5 rounded-xl text-xs font-semibold ${
              isUp
                ? 'bg-sage-soft text-sage-deep'
                : 'bg-sand text-charcoal-secondary'
            }`}
          >
            {isUp ? (
              <ArrowUpRight className="w-3.5 h-3.5" />
            ) : (
              <ArrowDownRight className="w-3.5 h-3.5" />
            )}
            <span>
              전주 대비 {isUp ? '+' : ''}
              {trend.wowPercent}%
            </span>
          </span>
        </div>
      </div>

      {/* 8-week editorial bar chart */}
      <div className="p-3.5 sm:p-5 rounded-xl bg-ivory/75 border border-hairline overflow-x-auto">
        <div className="grid grid-cols-8 gap-1.5 sm:gap-3 items-end h-28 min-w-[290px]">
          {trend.points.map((pt, idx) => {
            const pct = Math.max(12, Math.round((pt.ratio / maxVal) * 100));
            const isLast = idx === trend.points.length - 1;
            return (
              <div
                key={pt.period}
                className="flex flex-col items-center justify-end h-full gap-1.5"
              >
                <span className="text-[10px] font-semibold text-charcoal-muted">
                  {Math.round(pt.ratio)}
                </span>
                <div className="w-full flex-1 flex items-end">
                  <div
                    className={`w-full rounded-t-md transition-all ${
                      isLast ? 'bg-rosegold' : 'bg-sage/55'
                    }`}
                    style={{ height: `${pct}%` }}
                  />
                </div>
                <span className="text-[10px] text-charcoal-muted">
                  {formatShortPeriod(pt.period)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-charcoal-muted">
        <span>
          조회 기간: {trend.startDate} ~ {trend.endDate} (네이버 API HUB 실시간 연동)
        </span>
        <a
          href={naverShoppingUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-rosegold-hover hover:underline"
        >
          <span>네이버 쇼핑에서 최신 실구매 리뷰 확인하기</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </section>
  );
}
