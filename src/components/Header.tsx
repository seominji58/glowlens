import { Heart, LogOut, SlidersHorizontal, Sparkles, ShieldCheck, User } from 'lucide-react';
import type { AuthUser } from '../hooks/useAuth';
import type { AppTab } from '../types/curation';

interface HeaderProps {
  activeTab: AppTab;
  pouchCount: number;
  user: AuthUser | null;
  onNavigate: (tab: Exclude<AppTab, 'detail'>) => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onSignOut: () => void;
}

export function Header({
  activeTab,
  pouchCount,
  user,
  onNavigate,
  onOpenAuth,
  onSignOut,
}: HeaderProps) {
  const isResultsActive = activeTab === 'results' || activeTab === 'detail';

  const navItems: Array<{
    id: Exclude<AppTab, 'detail'>;
    label: string;
    compactLabel: string;
    isActive: boolean;
    badge?: number;
  }> = [
    {
      id: 'quiz',
      label: '큐레이션 퀴즈',
      compactLabel: '퀴즈',
      isActive: activeTab === 'quiz',
    },
    {
      id: 'results',
      label: '추천 결과',
      compactLabel: '추천 결과',
      isActive: isResultsActive,
    },
    {
      id: 'pouch',
      label: '마이 파우치',
      compactLabel: '파우치',
      isActive: activeTab === 'pouch',
      badge: pouchCount,
    },
  ];

  const renderNavButtons = (fullWidthMobile = false) =>
    navItems.map((item) => (
      <button
        key={item.id}
        type="button"
        onClick={() => onNavigate(item.id)}
        aria-current={item.isActive ? 'page' : undefined}
        className={`relative flex items-center justify-center gap-1.5 rounded-full text-xs lg:text-sm font-medium whitespace-nowrap transition-all duration-200 ${
          fullWidthMobile ? 'flex-1 px-2.5 py-2' : 'px-3 lg:px-4 py-1.5 lg:py-2'
        } ${
          item.isActive
            ? 'bg-white text-charcoal shadow-sm border border-rosegold/40'
            : 'text-charcoal-secondary hover:text-charcoal hover:bg-white/60 border border-transparent'
        }`}
      >
        {item.id === 'quiz' && (
          <Sparkles
            className={`w-3.5 h-3.5 shrink-0 ${
              fullWidthMobile ? 'hidden xs:block' : 'hidden lg:block'
            } ${item.isActive ? 'text-rosegold' : 'text-charcoal-muted'}`}
          />
        )}
        {item.id === 'results' && (
          <SlidersHorizontal
            className={`w-3.5 h-3.5 shrink-0 ${
              fullWidthMobile ? 'hidden xs:block' : 'hidden lg:block'
            } ${item.isActive ? 'text-rosegold' : 'text-charcoal-muted'}`}
          />
        )}
        {item.id === 'pouch' && (
          <Heart
            className={`w-3.5 h-3.5 shrink-0 ${
              fullWidthMobile ? 'hidden xs:block' : 'hidden lg:block'
            } ${
              item.isActive
                ? 'text-rosegold fill-rosegold/20'
                : 'text-charcoal-muted'
            }`}
          />
        )}
        <span className={fullWidthMobile ? 'inline' : 'hidden lg:inline'}>
          {fullWidthMobile ? item.compactLabel : item.label}
        </span>
        {!fullWidthMobile && <span className="lg:hidden">{item.compactLabel}</span>}
        {typeof item.badge === 'number' && (
          <span
            className={`inline-flex items-center justify-center min-w-[18px] h-[18px] px-1.5 rounded-full text-[10px] font-semibold transition-colors ${
              item.isActive
                ? 'bg-rosegold text-white'
                : 'bg-rosegold-soft text-rosegold-hover'
            }`}
          >
            {item.badge}
          </span>
        )}
      </button>
    ));

  return (
    <header className="sticky top-0 z-40 bg-ivory/95 backdrop-blur-md border-b border-hairline">
      <div className="max-w-6xl mx-auto px-3.5 sm:px-6 lg:px-8">
        <div className="h-14 md:h-16 flex items-center justify-between gap-2 sm:gap-3">
          {/* Brand Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('quiz')}
            className="flex items-center gap-2 sm:gap-2.5 group focus:outline-none shrink-0"
            aria-label="GlowLens 홈으로 이동"
          >
            <span className="relative flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-rosegold-soft border border-rosegold/30 shadow-soft transition-transform duration-200 group-hover:scale-105 shrink-0">
              <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full border-[1.5px] border-rosegold flex items-center justify-center">
                <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-rosegold" strokeWidth={2.2} />
              </span>
            </span>
            <div className="flex flex-col items-start">
              <span className="font-editorial text-xl sm:text-2xl font-semibold tracking-tight text-charcoal leading-none whitespace-nowrap">
                GlowLens
              </span>
              <span className="hidden xl:inline-block text-[10px] tracking-[0.14em] uppercase text-charcoal-muted mt-0.5 whitespace-nowrap">
                Personal Beauty Curation
              </span>
            </div>
          </button>

          {/* Desktop / Tablet Navigation Tabs (md+) */}
          <nav
            aria-label="주요 메뉴"
            className="hidden md:flex items-center gap-1 bg-sand/70 p-1 rounded-full border border-hairline shrink-0"
          >
            {renderNavButtons(false)}
          </nav>

          {/* Member Auth Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate('pouch')}
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-white border border-hairline hover:border-rosegold text-xs font-semibold text-charcoal whitespace-nowrap transition-colors"
                  title={`${user.nickname} (${user.email})`}
                >
                  <span className="w-5 h-5 rounded-full bg-rosegold-soft text-rosegold-hover inline-flex items-center justify-center text-[11px] font-bold shrink-0">
                    {user.nickname.slice(0, 1)}
                  </span>
                  <span className="max-w-[76px] truncate">{user.nickname}님</span>
                </button>
                <button
                  type="button"
                  onClick={onSignOut}
                  aria-label="로그아웃"
                  title="로그아웃"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-ivory hover:bg-sand border border-hairline text-xs font-medium text-charcoal-secondary hover:text-charcoal whitespace-nowrap transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden xl:inline">로그아웃</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-semibold text-charcoal-secondary hover:text-charcoal hover:bg-sand/70 whitespace-nowrap transition-colors"
                >
                  로그인
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('signup')}
                  className="inline-flex items-center gap-1 px-3 sm:px-3.5 py-1.5 rounded-full bg-rosegold hover:bg-rosegold-hover text-white text-xs font-semibold shadow-soft whitespace-nowrap transition-colors"
                >
                  <User className="w-3.5 h-3.5 hidden sm:block shrink-0" />
                  <span>회원가입</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Mobile & Narrow Split-Screen Navigation Strip (< md) */}
        <nav
          aria-label="모바일 주요 메뉴"
          className="md:hidden pb-2.5 flex items-center gap-1 bg-sand/70 p-1 rounded-full border border-hairline mb-2"
        >
          {renderNavButtons(true)}
        </nav>
      </div>

      {/* Subtle Non-Medical Beauty Curation Disclaimer Bar */}
      <div className="bg-sage-soft/90 border-t border-sage/15">
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6 lg:px-8 py-1.5 flex items-center justify-center gap-1.5 text-center">
          <ShieldCheck className="w-3.5 h-3.5 text-sage-deep shrink-0" />
          <p className="text-[11px] sm:text-xs font-medium text-sage-deep leading-snug break-keep">
            비의료 뷰티 큐레이션 · 의학적 진단 없이 피부 취향·제형·퍼스널컬러·예산 기반으로 기초·색조 화장품을 추천합니다.
          </p>
        </div>
      </div>
    </header>
  );
}
