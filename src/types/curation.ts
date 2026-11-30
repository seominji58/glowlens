export type SkinType = 'dry' | 'oily' | 'combination' | 'sensitive';

export type BeautyConcern =
  | 'hydration'
  | 'glow'
  | 'pores'
  | 'soothing'
  | 'barrier'
  | 'toneup';

export type TexturePreference = 'watery' | 'gel' | 'lotion' | 'cream';

export type PersonalColorTone =
  | 'spring-warm'
  | 'summer-cool'
  | 'autumn-warm'
  | 'winter-cool'
  | 'neutral';

export type BudgetRange = 'under-20k' | '20k-40k' | 'over-40k';

export interface QuizProfile {
  skinType: SkinType;
  concerns: BeautyConcern[];
  texture: TexturePreference;
  personalColor: PersonalColorTone;
  budget: BudgetRange;
}

export type ProductLine = 'skincare' | 'makeup';

export type ProductCategory =
  | 'toner'
  | 'serum'
  | 'cream'
  | 'suncare'
  | 'base'
  | 'lip'
  | 'cheek';

export interface KeyIngredient {
  name: string;
  percent?: string;
  benefit: string;
  tag: string;
}

export interface ShadeSwatch {
  shadeName: string;
  hex: string;
  secondaryHex?: string;
  bestTones: PersonalColorTone[];
  finish: string;
}

export interface RoutineGuide {
  amStep?: string;
  pmStep?: string;
  tip: string;
  layeringNote: string;
  pairWithIds: string[];
}

export interface BeautyProduct {
  id: string;
  brand: string;
  brandEn: string;
  name: string;
  line: ProductLine;
  category: ProductCategory;
  price: number;
  volume: string;
  paoMonths: number;
  skinTypes: SkinType[];
  concerns: BeautyConcern[];
  texture: TexturePreference;
  finishLabel: string;
  scentLabel: string;
  personalColors: PersonalColorTone[];
  isVegan: boolean;
  isFragranceFree: boolean;
  isHypoallergenic: boolean;
  summary: string;
  tags: string[];
  ingredients: KeyIngredient[];
  swatch?: ShadeSwatch;
  routine: RoutineGuide;
  imageUrl: string;
  storeSearchUrl: string;
  visualPalette: {
    bg: string;
    accent: string;
    bottleTint: string;
  };
}

export interface ScoredProduct extends BeautyProduct {
  matchScore: number;
  matchReasons: string[];
}

export interface CatalogFilters {
  line: 'all' | ProductLine;
  category: 'all' | ProductCategory;
  veganOnly: boolean;
  fragranceFreeOnly: boolean;
  hypoallergenicOnly: boolean;
  personalColorMatchOnly: boolean;
  sortBy: 'match' | 'price-asc' | 'price-desc';
}

export interface PouchItem {
  productId: string;
  addedAt: string;
  openedAt: string;
  routineSlot: 'AM' | 'PM' | 'AM/PM' | 'MAKEUP';
}

export interface RoutineStep {
  id: string;
  period: 'AM' | 'PM';
  order: number;
  title: string;
  subtitle: string;
  linkedProductId?: string;
  completed: boolean;
  completedAt?: string;
}

export type WeatherTag = '건조' | '쾌적' | '습함' | '환절기';

export interface DailySkinLog {
  id: string;
  date: string;
  hydration: number;
  oiliness: number;
  makeupFit: number;
  weatherTag: WeatherTag;
  productName?: string;
  memo: string;
  createdAt: string;
}

export type AppTab = 'quiz' | 'results' | 'detail' | 'pouch';

export interface ValidationResult {
  valid: boolean;
  sanitized: string;
  error?: string;
}
