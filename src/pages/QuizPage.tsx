import { ArrowRight, Check, Clock, Palette, ShieldCheck, Sparkles } from 'lucide-react';
import { LiveWeatherBanner } from '../components/LiveWeatherBanner';
import { NonMedicalNotice } from '../components/NonMedicalNotice';
import {
  BEAUTY_PRODUCTS,
  BUDGET_OPTIONS,
  CONCERN_OPTIONS,
  PERSONAL_COLOR_OPTIONS,
  PRESET_THEMES,
  SKIN_TYPE_OPTIONS,
  TEXTURE_OPTIONS,
} from '../data/products';
import type {
  BeautyConcern,
  BudgetRange,
  PersonalColorTone,
  QuizProfile,
  SkinType,
  TexturePreference,
} from '../types/curation';

interface QuizPageProps {
  profile: QuizProfile;
  onUpdateProfile: (profile: QuizProfile) => void;
  onSubmitQuiz: () => void;
  onApplyPreset: (presetProfile: QuizProfile) => void;
}

export function QuizPage({
  profile,
  onUpdateProfile,
  onSubmitQuiz,
  onApplyPreset,
}: QuizPageProps) {
  const handleSelectSkinType = (skinType: SkinType) => {
    onUpdateProfile({ ...profile, skinType });
  };

  const handleToggleConcern = (concern: BeautyConcern) => {
    const exists = profile.concerns.includes(concern);
    if (exists) {
      if (profile.concerns.length <= 1) {
        return;
      }
      onUpdateProfile({
        ...profile,
        concerns: profile.concerns.filter((c) => c !== concern),
      });
    } else {
      onUpdateProfile({
        ...profile,
        concerns: [...profile.concerns, concern],
      });
    }
  };

  const handleSelectTexture = (texture: TexturePreference) => {
    onUpdateProfile({ ...profile, texture });
  };

  const handleSelectPersonalColor = (personalColor: PersonalColorTone) => {
    onUpdateProfile({ ...profile, personalColor });
  };

  const handleSelectBudget = (budget: BudgetRange) => {
    onUpdateProfile({ ...profile, budget });
  };

  const getToneSwatches = (tone: PersonalColorTone): string[] => {
    return (
      PERSONAL_COLOR_OPTIONS.find((opt) => opt.value === tone)?.swatches ?? [
        '#D9A69E',
        '#DFC5B8',
        '#B98A82',
      ]
    );
  };

  return (
    <div className="space-y-10 sm:space-y-12">
      {/* Live Seoul Weather & Humidity Beauty Tip */}
      <div className="max-w-4xl mx-auto">
        <LiveWeatherBanner />
      </div>

      {/* Editorial Hero Section */}
      <section className="text-center max-w-3xl mx-auto pt-2 sm:pt-4 space-y-4">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-rosegold-soft border border-rosegold/25 text-rosegold-hover text-xs font-semibold tracking-wide">
          <Sparkles className="w-3.5 h-3.5" />
          <span>SKINCARE × MAKEUP PERSONAL CURATION</span>
        </div>

        <h1 className="font-editorial text-[28px] sm:text-[38px] font-semibold text-charcoal leading-[1.25] tracking-tight break-keep">
          내 피부 취향과 퍼스널컬러에 딱 맞는
          <br className="hidden sm:inline" /> 데일리 뷰티 큐레이션
        </h1>

        <p className="text-sm sm:text-base text-charcoal-secondary leading-relaxed max-w-2xl mx-auto break-keep">
          기초 스킨케어와 색조 메이크업을 따로 찾을 필요 없이, 피부 타입·선호 제형·퍼스널컬러·예산에 맞춰
          함께 쓰기 좋은 데일리 화장품 조합과 AM/PM 루틴을 제안해 드려요.
        </p>

        {/* 3 Trust Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 pt-1">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-hairline text-xs font-medium text-charcoal shadow-sm">
            <Clock className="w-3.5 h-3.5 text-rosegold" />
            30초 간편 분석
          </span>
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-hairline text-xs font-medium text-charcoal shadow-sm">
            <Palette className="w-3.5 h-3.5 text-rosegold" />
            기초 × 색조 통합 추천
          </span>
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-sage-soft border border-sage/25 text-xs font-medium text-sage-deep">
            <ShieldCheck className="w-3.5 h-3.5 text-sage" />
            100% 비의료 큐레이션
          </span>
        </div>
      </section>

      {/* 5-Step Interactive Beauty Quiz Panel */}
      <section
        aria-label="5단계 퍼스널 뷰티 큐레이션 퀴즈"
        className="bg-white border border-hairline rounded-2xl shadow-editorial p-5 sm:p-8 lg:p-10 space-y-9"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-hairline">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rosegold">
              5-STEP BEAUTY PROFILE
            </p>
            <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-charcoal mt-1">
              나만의 뷰티 취향 선택하기
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1 rounded-full bg-sand text-xs font-medium text-charcoal-secondary">
            5개 항목 모두 기본값이 선택되어 있어 바로 수정하거나 시작할 수 있어요
          </span>
        </div>

        {/* Step 1: Skin Type */}
        <div className="space-y-3.5">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-base font-semibold text-charcoal flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-rosegold-soft text-rosegold-hover text-xs font-bold">
                1
              </span>
              피부 타입
            </h3>
            <span className="text-xs text-charcoal-muted">단일 선택</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SKIN_TYPE_OPTIONS.map((option) => {
              const selected = profile.skinType === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleSelectSkinType(option.value)}
                  aria-pressed={selected}
                  className={`relative text-left p-4 rounded-xl transition-all duration-200 ${
                    selected
                      ? 'bg-rosegold-soft border-[1.5px] border-rosegold shadow-soft'
                      : 'bg-white border border-hairline hover:border-rosegold/50 hover:bg-ivory/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-semibold text-charcoal">{option.label}</span>
                    {selected && (
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-rosegold text-white shrink-0">
                        <Check className="w-3 h-3" strokeWidth={2.8} />
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-charcoal-secondary leading-relaxed mt-1.5 break-keep">
                    {option.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Beauty Concerns */}
        <div className="space-y-3.5">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-base font-semibold text-charcoal flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-rosegold-soft text-rosegold-hover text-xs font-bold">
                2
              </span>
              뷰티 고민
            </h3>
            <span className="text-xs text-charcoal-muted">
              복수 선택 · 최소 1개 ({profile.concerns.length}개 선택됨)
            </span>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {CONCERN_OPTIONS.map((option) => {
              const selected = profile.concerns.includes(option.value);
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleToggleConcern(option.value)}
                  aria-pressed={selected}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium transition-all duration-200 ${
                    selected
                      ? 'bg-rosegold-soft border-[1.5px] border-rosegold text-charcoal shadow-soft'
                      : 'bg-sand/60 border border-hairline text-charcoal-secondary hover:bg-white hover:border-rosegold/50'
                  }`}
                >
                  <span aria-hidden="true">{option.emoji}</span>
                  <span>{option.label}</span>
                  {selected && (
                    <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-rosegold text-white">
                      <Check className="w-2.5 h-2.5" strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 3: Texture Preference */}
        <div className="space-y-3.5">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-base font-semibold text-charcoal flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-rosegold-soft text-rosegold-hover text-xs font-bold">
                3
              </span>
              선호 제형
            </h3>
            <span className="text-xs text-charcoal-muted">단일 선택</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {TEXTURE_OPTIONS.map((option) => {
              const selected = profile.texture === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleSelectTexture(option.value)}
                  aria-pressed={selected}
                  className={`relative text-left p-4 rounded-xl transition-all duration-200 ${
                    selected
                      ? 'bg-rosegold-soft border-[1.5px] border-rosegold shadow-soft'
                      : 'bg-white border border-hairline hover:border-rosegold/50 hover:bg-ivory/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-semibold text-charcoal">{option.label}</span>
                    {selected && (
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-rosegold text-white shrink-0">
                        <Check className="w-3 h-3" strokeWidth={2.8} />
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-charcoal-secondary leading-relaxed mt-1.5 break-keep">
                    {option.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 4: Personal Color Tone */}
        <div className="space-y-3.5">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-base font-semibold text-charcoal flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-rosegold-soft text-rosegold-hover text-xs font-bold">
                4
              </span>
              퍼스널컬러 톤
            </h3>
            <span className="text-xs text-charcoal-muted">색조 스워치 매칭 반영</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {PERSONAL_COLOR_OPTIONS.map((option) => {
              const selected = profile.personalColor === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleSelectPersonalColor(option.value)}
                  aria-pressed={selected}
                  className={`relative text-left p-4 rounded-xl transition-all duration-200 ${
                    selected
                      ? 'bg-rosegold-soft border-[1.5px] border-rosegold shadow-soft'
                      : 'bg-white border border-hairline hover:border-rosegold/50 hover:bg-ivory/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-charcoal">{option.label}</span>
                    </div>
                    {selected ? (
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-rosegold text-white shrink-0">
                        <Check className="w-3 h-3" strokeWidth={2.8} />
                      </span>
                    ) : (
                      <div className="flex items-center -space-x-1" aria-hidden="true">
                        {option.swatches.map((hex) => (
                          <span
                            key={hex}
                            className="w-4 h-4 rounded-full border border-white shadow-sm"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                  {selected && (
                    <div className="flex items-center gap-1.5 mt-2" aria-hidden="true">
                      {option.swatches.map((hex) => (
                        <span
                          key={hex}
                          className="w-4 h-4 rounded-full border border-white shadow-sm"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                      <span className="text-[11px] font-medium text-rosegold-hover ml-0.5">
                        대표 팔레트
                      </span>
                    </div>
                  )}
                  <p className="text-xs text-charcoal-secondary leading-relaxed mt-2 break-keep">
                    {option.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 5: Budget Range */}
        <div className="space-y-3.5">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-base font-semibold text-charcoal flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-rosegold-soft text-rosegold-hover text-xs font-bold">
                5
              </span>
              희망 예산대
            </h3>
            <span className="text-xs text-charcoal-muted">제품 1개 기준</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {BUDGET_OPTIONS.map((option) => {
              const selected = profile.budget === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleSelectBudget(option.value)}
                  aria-pressed={selected}
                  className={`relative text-left p-4 rounded-xl transition-all duration-200 ${
                    selected
                      ? 'bg-rosegold-soft border-[1.5px] border-rosegold shadow-soft'
                      : 'bg-white border border-hairline hover:border-rosegold/50 hover:bg-ivory/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-semibold text-charcoal">{option.label}</span>
                    {selected && (
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-rosegold text-white shrink-0">
                        <Check className="w-3 h-3" strokeWidth={2.8} />
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-charcoal-secondary leading-relaxed mt-1.5 break-keep">
                    {option.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Primary CTA Area */}
        <div className="pt-4 border-t border-hairline flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs sm:text-sm text-charcoal-secondary text-center sm:text-left">
            선택하신 5가지 취향으로{' '}
            <strong className="text-charcoal font-semibold">
              기초 {BEAUTY_PRODUCTS.filter((p) => p.line === 'skincare').length}종 · 색조{' '}
              {BEAUTY_PRODUCTS.filter((p) => p.line === 'makeup').length}종
            </strong>
            의 매칭 점수를 실시간 계산해요.
          </p>
          <button
            type="button"
            onClick={onSubmitQuiz}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-rosegold hover:bg-rosegold-hover text-white text-sm sm:text-base font-semibold shadow-soft transition-all duration-200 active:scale-[0.99]"
          >
            <span>맞춤 기초·색조 큐레이션 보기</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Preset Themes Section */}
      <section aria-label="인기 큐레이션 테마" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sage-deep">
              QUICK START PRESETS
            </p>
            <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-charcoal mt-0.5">
              인기 큐레이션 테마로 바로 시작하기
            </h2>
          </div>
          <p className="text-xs text-charcoal-muted">
            클릭하면 해당 프로필이 자동 적용되어 맞춤 추천 피드로 이동합니다.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {PRESET_THEMES.map((theme) => {
            const swatches = getToneSwatches(theme.profile.personalColor);
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => onApplyPreset(theme.profile)}
                className="group text-left bg-white border border-hairline rounded-2xl p-5 shadow-editorial hover:border-rosegold/60 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-sage-soft text-sage-deep text-[11px] font-semibold">
                      {theme.badge}
                    </span>
                    <div className="flex items-center -space-x-1" aria-hidden="true">
                      {swatches.map((hex) => (
                        <span
                          key={hex}
                          className="w-4 h-4 rounded-full border border-white shadow-sm"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                  <h3 className="text-base font-semibold text-charcoal group-hover:text-rosegold-hover transition-colors">
                    {theme.title}
                  </h3>
                  <p className="text-xs text-charcoal-secondary leading-relaxed break-keep">
                    {theme.subtitle}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-rosegold group-hover:text-rosegold-hover">
                  <span>이 테마로 결과 보기</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <NonMedicalNotice />
    </div>
  );
}
