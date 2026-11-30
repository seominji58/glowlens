import { Heart, SlidersHorizontal, Sparkles, ShieldCheck } from 'lucide-react';
import type { AppTab } from '../types/curation';

interface HeaderProps {
  activeTab: AppTab;
  pouchCount: number;
  onNavigate: (tab: Exclude<AppTab, 'detail'>) => void;
}

export function Header({ activeTab, pouchCount, onNavigate }: HeaderProps) {
  const isResultsActive = activeTab === 'results' || activeTab === 'detail';

  const navItems: Array<{
    id: Exclude<AppTab, 'detail'>;
    label: string;
    mobileLabel: string;
    isActive: boolean;
    badge?: number;
  }> = [
    {
      id: 'quiz',
      label: '큐레이션 퀴즈',
      mobileLabel: '퀴즈',
      isActive: activeTab === 'quiz',
    },
    {
      id: 'results',
      label: '추천 결과',
      mobileLabel: '추천 결과',
      isActive: isResultsActive,
    },
    {
      id: 'pouch',
      label: '마이 파우치',
      mobileLabel: '파우치',
      isActive: activeTab === 'pouch',
      badge: pouchCount,
    },
  ];

  return (
    <header className="sticky top-0 z-40 bg-ivory/90 backdrop-blur-md border-b border-hairline">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-3">
          {/* Brand Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('quiz')}
            className="flex items-center gap-2.5 group focus:outline-none"
            aria-label="GlowLens 홈으로 이동"
          >
            <span className="relative flex items-center justify-center w-9 h-9 rounded-full bg-rosegold-soft border border-rosegold/30 shadow-soft transition-transform duration-200 group-hover:scale-105">
              <span className="w-5 h-5 rounded-full border-[1.5px] border-rosegold flex items-center justify-center">
                <Sparkles className="w-3 h-3 text-rosegold" strokeWidth={2.2} />
              </span>
            </span>
            <div className="flex flex-col items-start">
              <span className="font-editorial text-[22px] sm:text-2xl font-semibold tracking-tight text-charcoal leading-none">
                GlowLens
              </span>
              <span className="hidden sm:inline-block text-[10px] tracking-[0.14em] uppercase text-charcoal-muted mt-0.5">
                Personal Beauty Curation
              </span>
            </div>
          </button>

          {/* Navigation Tabs */}
          <nav
            aria-label="주요 메뉴"
            className="flex items-center gap-1 sm:gap-1.5 bg-sand/70 p-1 rounded-full border border-hairline"
          >
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={item.isActive ? 'page' : undefined}
                className={`relative flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 ${
                  item.isActive
                    ? 'bg-white text-charcoal shadow-sm border border-rosegold/40'
                    : 'text-charcoal-secondary hover:text-charcoal hover:bg-white/60 border border-transparent'
                }`}
              >
                {item.id === 'quiz' && (
                  <Sparkles
                    className={`w-3.5 h-3.5 hidden sm:block ${
                      item.isActive ? 'text-rosegold' : 'text-charcoal-muted'
                    }`}
                  />
                )}
                {item.id === 'results' && (
                  <SlidersHorizontal
                    className={`w-3.5 h-3.5 hidden sm:block ${
                      item.isActive ? 'text-rosegold' : 'text-charcoal-muted'
                    }`}
                  />
                )}
                {item.id === 'pouch' && (
                  <Heart
                    className={`w-3.5 h-3.5 hidden sm:block ${
                      item.isActive
                        ? 'text-rosegold fill-rosegold/20'
                        : 'text-charcoal-muted'
                    }`}
                  />
                )}
                <span className="hidden sm:inline">{item.label}</span>
                <span className="sm:hidden">{item.mobileLabel}</span>
                {typeof item.badge === 'number' && (
                  <span
                    className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-semibold transition-colors ${
                      item.isActive
                        ? 'bg-rosegold text-white'
                        : 'bg-rosegold-soft text-rosegold-hover'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Subtle Non-Medical Beauty Curation Disclaimer Bar */}
      <div className="bg-sage-soft/90 border-t border-sage/15">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex items-center justify-center gap-1.5 text-center">
          <ShieldCheck className="w-3.5 h-3.5 text-sage-deep shrink-0" />
          <p className="text-[11px] sm:text-xs font-medium text-sage-deep leading-snug">
            비의료 뷰티 큐레이션 · 의학적 진단 없이 피부 취향·제형·퍼스널컬러·예산 기반으로 기초·색조 화장품을 추천합니다.
          </p>
        </div>
      </div>
    </header>
  );
}
