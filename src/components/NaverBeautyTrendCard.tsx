import { useEffect, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, TrendingUp } from 'lucide-react';
import {
  fetchNaverCategoryTrends,
  type CategoryTrendItem,
  type CategoryTrendResponse,
} from '../lib/naverInsight';

interface NaverBeautyTrendCardProps {
  onSelectCategoryShortcut: (target: 'skincare' | 'makeup' | 'suncare') => void;
}

export function NaverBeautyTrendCard({
  onSelectCategoryShortcut,
}: NaverBeautyTrendCardProps) {
  const [trend, setTrend] = useState<CategoryTrendResponse | null>(null);

  useEffect(() => {
    let active = true;
    fetchNaverCategoryTrends().then((data) => {
      if (active) setTrend(data);
    });
    return () => {
      active = false;
    };
  }, []);

  if (!trend || trend.items.length === 0) {
    return null;
  }

  const maxGlobal = Math.max(
    1,
    ...trend.items.flatMap((item) => item.points.map((pt) => pt.ratio)),
  );

  const getAccentClasses = (id: CategoryTrendItem['id']) => {
    if (id === 'makeup') {
      return {
        bar: 'bg-rosegold',
        barMuted: 'bg-rosegold/35',
        pill: 'bg-rosegold-soft text-rosegold-hover',
      };
    }
    if (id === 'suncare') {
      return {
        bar: 'bg-charcoal-secondary',
        barMuted: 'bg-charcoal-muted/30',
        pill: 'bg-sand text-charcoal-secondary',
      };
    }
    return {
      bar: 'bg-sage',
      barMuted: 'bg-sage/35',
      pill: 'bg-sage-soft text-sage-deep',
    };
  };

  return (
    <section
      aria-label="네이버 쇼핑인사이트 한국 20·30대 뷰티 트렌드"
      className="bg-white border border-hairline rounded-2xl p-4 sm:p-5 shadow-sm space-y-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sage-soft text-sage-deep text-[11px] font-semibold">
            <TrendingUp className="w-3 h-3" />
            {trend.isLive ? 'NAVER 쇼핑인사이트 실시간' : 'NAVER 쇼핑인사이트 기준'}
          </span>
          <h2 className="text-sm font-semibold text-charcoal">
            한국 20·30대 여성 최근 8주 뷰티 관심 추이
          </h2>
        </div>
        <span className="text-[11px] text-charcoal-muted">
          카드를 누르면 해당 카테고리 추천으로 바로 이동해요
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {trend.items.map((item) => {
          const accent = getAccentClasses(item.id);
          const isUp = item.wowPercent >= 0;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectCategoryShortcut(item.id)}
              className="group min-w-0 text-left p-3.5 rounded-xl bg-ivory/75 hover:bg-ivory border border-hairline hover:border-rosegold/50 transition-all space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${accent.pill}`}>
                  {item.title}
                </span>
                <span
                  className={`inline-flex items-center gap-0.5 text-[11px] font-semibold whitespace-nowrap ${
                    isUp ? 'text-sage-deep' : 'text-charcoal-muted'
                  }`}
                >
                  {isUp ? (
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  ) : (
                    <ArrowDownRight className="w-3.5 h-3.5" />
                  )}
                  <span>
                    전주 대비 {isUp ? '+' : ''}
                    {item.wowPercent}%
                  </span>
                </span>
              </div>

              {/* Minimal 8-week editorial sparkline bars */}
              <div className="flex items-end gap-1 h-10 pt-1" aria-hidden="true">
                {item.points.map((pt, idx) => {
                  const pct = Math.max(12, Math.round((pt.ratio / maxGlobal) * 100));
                  const isLast = idx === item.points.length - 1;
                  return (
                    <span
                      key={`${item.id}-${pt.period}`}
                      className={`flex-1 rounded-t-sm transition-all ${
                        isLast ? accent.bar : accent.barMuted
                      }`}
                      style={{ height: `${pct}%` }}
                    />
                  );
                })}
              </div>

              <div className="flex items-baseline justify-between">
                <span className="text-[11px] text-charcoal-muted">최근 주간 관심 지수</span>
                <span className="text-sm font-bold text-charcoal group-hover:text-rosegold-hover transition-colors">
                  {item.latestRatio}
                  <span className="text-[11px] font-normal text-charcoal-muted ml-0.5">/ 100</span>
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
