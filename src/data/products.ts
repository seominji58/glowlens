import naverKbeautyCatalog from './naverKbeautyCatalog.json';
import sephoraCatalog from './sephoraCatalog.json';
import type {
  BeautyConcern,
  BeautyProduct,
  BudgetRange,
  DailySkinLog,
  PersonalColorTone,
  PouchItem,
  ProductCategory,
  QuizProfile,
  RoutineStep,
  SkinType,
  TexturePreference,
} from '../types/curation';

export const SKIN_TYPE_OPTIONS: { value: SkinType; label: string; desc: string }[] = [
  {
    value: 'dry',
    label: '건성',
    desc: '세안 후 쉽게 당기고 보습감 있는 촉촉한 마무리를 선호해요',
  },
  {
    value: 'oily',
    label: '지성',
    desc: '오후에 유분감이 올라와 가볍고 산뜻한 텍스처를 선호해요',
  },
  {
    value: 'combination',
    label: '복합성',
    desc: 'T존은 번들거리고 U존은 당겨 균형 잡힌 수분감이 필요해요',
  },
  {
    value: 'sensitive',
    label: '민감성',
    desc: '향료나 자극감이 적은 순하고 편안한 사용감을 중시해요',
  },
];

export const CONCERN_OPTIONS: { value: BeautyConcern; label: string; emoji: string }[] = [
  { value: 'hydration', label: '속보습', emoji: '💧' },
  { value: 'glow', label: '광채·생기', emoji: '✨' },
  { value: 'pores', label: '모공·피지', emoji: '🫧' },
  { value: 'soothing', label: '데일리 진정', emoji: '🌿' },
  { value: 'barrier', label: '수분 장벽', emoji: '🛡️' },
  { value: 'toneup', label: '톤 정돈', emoji: '🌸' },
];

export const TEXTURE_OPTIONS: { value: TexturePreference; label: string; desc: string }[] = [
  { value: 'watery', label: '워터리', desc: '물처럼 맑고 빠르게 흡수되는 산뜻한 결' },
  { value: 'gel', label: '산뜻한 젤', desc: '끈적임 없이 수분만 탱글하게 채우는 제형' },
  { value: 'lotion', label: '촉촉한 로션', desc: '부드럽게 펴 발리며 은은한 윤기를 남기는 제형' },
  { value: 'cream', label: '리치 크림', desc: '건조한 환경에서도 오래 머무는 포근한 보습막' },
];

export const PERSONAL_COLOR_OPTIONS: {
  value: PersonalColorTone;
  label: string;
  desc: string;
  swatches: string[];
}[] = [
  {
    value: 'spring-warm',
    label: '봄 웜톤',
    desc: '맑은 피치·코랄·라이트 살구 계열이 화사하게 어울려요',
    swatches: ['#F4A582', '#F7C6A3', '#E88B73'],
  },
  {
    value: 'summer-cool',
    label: '여름 쿨톤',
    desc: '부드러운 로즈 핑크·라벤더·뮤트 베리 톤이 맑아 보여요',
    swatches: ['#D99EB2', '#C9B6DC', '#C27C96'],
  },
  {
    value: 'autumn-warm',
    label: '가을 웜톤',
    desc: '차분한 로즈 브라운·테라코타·월넛 톤이 깊이 있어요',
    swatches: ['#B86B52', '#C68B77', '#9E5847'],
  },
  {
    value: 'winter-cool',
    label: '겨울 쿨톤',
    desc: '선명한 체리 레드·루비·쿨 베리 톤이 또렷하게 살아나요',
    swatches: ['#A8385D', '#C95A7E', '#8F3F6B'],
  },
  {
    value: 'neutral',
    label: '뉴트럴 / 잘 모름',
    desc: '웜·쿨 경계 없이 데일리로 무난한 MLBB·내추럴 톤 추천',
    swatches: ['#D2A49A', '#C8A898', '#B89A95'],
  },
];

export const BUDGET_OPTIONS: { value: BudgetRange; label: string; desc: string }[] = [
  { value: 'under-20k', label: '2만원 이하', desc: '부담 없이 매일 쓰기 좋은 가성비 데일리 픽' },
  { value: '20k-40k', label: '2~4만원대', desc: '성분·사용감 밸런스가 뛰어난 베스트셀러 라인' },
  { value: 'over-40k', label: '4만원 이상', desc: '프리미엄 텍스처와 완성도 높은 시그니처 뷰티' },
];

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  toner: '토너·클렌저',
  serum: '세럼',
  cream: '크림',
  suncare: '선케어',
  base: '베이스·파운데이션',
  lip: '립',
  cheek: '치크',
};

export const PERSONAL_COLOR_LABELS: Record<PersonalColorTone, string> = {
  'spring-warm': '봄 웜톤',
  'summer-cool': '여름 쿨톤',
  'autumn-warm': '가을 웜톤',
  'winter-cool': '겨울 쿨톤',
  neutral: '뉴트럴 톤',
};

export const DEFAULT_QUIZ_PROFILE: QuizProfile = {
  skinType: 'combination',
  concerns: ['hydration', 'soothing'],
  texture: 'gel',
  personalColor: 'spring-warm',
  budget: '20k-40k',
};

export const PRESET_THEMES: {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  profile: QuizProfile;
}[] = [
  {
    id: 'preset-spring-glow',
    title: '수부지 · 봄 웜 글로우 조합',
    subtitle: 'AESTURA 수딩 크림 · Abib 비타C 세럼 · 봄 웜 피치 색조',
    badge: '인기 1위 조합',
    profile: {
      skinType: 'combination',
      concerns: ['hydration', 'glow'],
      texture: 'gel',
      personalColor: 'spring-warm',
      budget: '20k-40k',
    },
  },
  {
    id: 'preset-summer-calm',
    title: '민감성 · 여름 쿨 클린 진정 루틴',
    subtitle: 'Clean at Sephora 진정 기초 + 쿨 모브 로즈 메이크업',
    badge: '순한 진정 · 여쿨',
    profile: {
      skinType: 'sensitive',
      concerns: ['soothing', 'barrier'],
      texture: 'watery',
      personalColor: 'summer-cool',
      budget: '20k-40k',
    },
  },
  {
    id: 'preset-luxury-barrier',
    title: '건성 · 가을 웜 장벽 보습 & 립',
    subtitle: '세라마이드 리치 장벽 케어 + 차분한 테라코타 브릭 립',
    badge: '프리미엄 보습',
    profile: {
      skinType: 'dry',
      concerns: ['barrier', 'hydration'],
      texture: 'cream',
      personalColor: 'autumn-warm',
      budget: 'over-40k',
    },
  },
];

/**
 * Korean-curated beauty catalog:
 * - Korean Naver Shopping bestsellers (24 iconic K-Beauty items)
 * - Familiar K-Beauty & Korean department-store brands (110 studio packshots)
 */
export const BEAUTY_PRODUCTS: BeautyProduct[] = [
  ...(naverKbeautyCatalog as BeautyProduct[]),
  ...(sephoraCatalog as BeautyProduct[]),
];

export const INITIAL_POUCH_ITEMS: PouchItem[] = [
  {
    productId: 'sephora-P522866',
    addedAt: '2026-10-15',
    openedAt: '2026-10-15',
    routineSlot: 'AM/PM',
  },
  {
    productId: 'sephora-P520134',
    addedAt: '2026-10-28',
    openedAt: '2026-10-28',
    routineSlot: 'AM',
  },
  {
    productId: 'sephora-P520491',
    addedAt: '2026-11-08',
    openedAt: '2026-11-08',
    routineSlot: 'MAKEUP',
  },
];

export const INITIAL_ROUTINE_STEPS: RoutineStep[] = [
  {
    id: 'routine-am-1',
    period: 'AM',
    order: 1,
    title: '아비브 글루타치온 비타민C 글로우 세럼',
    subtitle: '세안 후 2~3방울 얇게 레이어링해 맑은 광채 바탕 준비',
    linkedProductId: 'sephora-P526795',
    completed: true,
    completedAt: '2026-11-30T08:05:00+09:00',
  },
  {
    id: 'routine-am-2',
    period: 'AM',
    order: 2,
    title: '에스트라 아토베리어365 쿨링 수딩 워터 크림',
    subtitle: '세라마이드·히알루론산 수분 젤로 산뜻하게 보습 잠금',
    linkedProductId: 'sephora-P522866',
    completed: true,
    completedAt: '2026-11-30T08:07:00+09:00',
  },
  {
    id: 'routine-am-3',
    period: 'AM',
    order: 3,
    title: '조선미녀 데이스크린 2-in-1 선스크린',
    subtitle: '외출 15분 전 백탁 없이 촉촉하게 자외선 차단',
    linkedProductId: 'sephora-P520134',
    completed: true,
    completedAt: '2026-11-30T08:10:00+09:00',
  },
  {
    id: 'routine-am-4',
    period: 'AM',
    order: 4,
    title: '라네즈 글레이즈 크레이즈 틴티드 립 세럼',
    subtitle: '촉촉하고 맑은 데일리 글로우 립으로 포인트 마무리',
    linkedProductId: 'sephora-P520491',
    completed: false,
  },
  {
    id: 'routine-pm-1',
    period: 'PM',
    order: 1,
    title: '아렌시아 포어 멜트 모찌 클렌징 오일',
    subtitle: '선케어와 메이크업 잔여물을 시카·세라마이드 오일로 부드럽게 세안',
    linkedProductId: 'sephora-P525222',
    completed: false,
  },
  {
    id: 'routine-pm-2',
    period: 'PM',
    order: 2,
    title: '아비브 글루타치온 비타민C 글로우 세럼',
    subtitle: '저녁 세안 후 맑은 피부 톤과 광채를 채워주는 집중 세럼 단계',
    linkedProductId: 'sephora-P526795',
    completed: false,
  },
  {
    id: 'routine-pm-3',
    period: 'PM',
    order: 3,
    title: '에스트라 아토베리어365 쿨링 수딩 워터 크림',
    subtitle: '밤사이 수분 장벽을 편안하게 지켜주는 마지막 보습 단계',
    linkedProductId: 'sephora-P522866',
    completed: false,
  },
];

export const INITIAL_SKIN_LOGS: DailySkinLog[] = [
  {
    id: 'log-2026-11-29',
    date: '2026-11-29',
    hydration: 4,
    oiliness: 2,
    makeupFit: 5,
    weatherTag: '건조',
    productName: 'AESTURA 아토베리어365 쿨링 수딩 크림',
    memo: '아침에 수딩 워터 크림을 얇게 두 번 레이어링하고 선크림을 올렸더니 오후까지 들뜸 없이 촉촉하게 유지됐어요.',
    createdAt: '2026-11-29T21:15:00+09:00',
  },
  {
    id: 'log-2026-11-28',
    date: '2026-11-28',
    hydration: 3,
    oiliness: 3,
    makeupFit: 4,
    weatherTag: '환절기',
    productName: 'Beauty of Joseon 데이스크린 2-in-1 선스크린',
    memo: '바람이 차가웠는데 그린티-히알루론산 선크림이 촉촉해서 당김 없이 편안하게 외출할 수 있었어요.',
    createdAt: '2026-11-28T20:40:00+09:00',
  },
];
