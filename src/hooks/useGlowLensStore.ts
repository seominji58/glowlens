import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BEAUTY_PRODUCTS,
  DEFAULT_QUIZ_PROFILE,
  INITIAL_POUCH_ITEMS,
  INITIAL_ROUTINE_STEPS,
  INITIAL_SKIN_LOGS,
} from '../data/products';
import type { LiveBeautyItem } from '../lib/beautyApi';
import { sanitizeText } from '../lib/sanitize';
import type {
  BeautyProduct,
  DailySkinLog,
  PouchItem,
  QuizProfile,
  RoutineStep,
} from '../types/curation';

const STORAGE_KEYS = {
  profile: 'glowlens_v3_profile',
  pouch: 'glowlens_v3_pouch',
  externalPouch: 'glowlens_v3_external_pouch',
  routine: 'glowlens_v3_routine',
  logs: 'glowlens_v3_logs',
} as const;

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function isValidProfile(value: unknown): value is QuizProfile {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.skinType === 'string' &&
    Array.isArray(candidate.concerns) &&
    typeof candidate.texture === 'string' &&
    typeof candidate.personalColor === 'string' &&
    typeof candidate.budget === 'string'
  );
}

function isArrayValue<T>(value: unknown): value is T[] {
  return Array.isArray(value);
}

function readStorage<T>(
  key: string,
  fallback: T,
  validator?: (value: unknown) => value is T,
): T {
  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (validator && !validator(parsed)) {
      return fallback;
    }
    return parsed as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode access errors gracefully.
  }
}

function inferRoutineSlot(product?: BeautyProduct): PouchItem['routineSlot'] {
  if (!product) return 'AM/PM';
  if (product.line === 'makeup') return 'MAKEUP';
  if (product.category === 'suncare') return 'AM';
  return 'AM/PM';
}

function clampMetric(value: number): number {
  return Math.max(1, Math.min(5, Math.round(value)));
}

function calculateStreakDays(
  skinLogs: DailySkinLog[],
  routineSteps: RoutineStep[],
): number {
  const activeDates = new Set<string>();

  for (const log of skinLogs) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(log.date)) {
      activeDates.add(log.date);
    }
  }

  for (const step of routineSteps) {
    if (step.completed && step.completedAt) {
      const datePrefix = step.completedAt.slice(0, 10);
      if (/^\d{4}-\d{2}-\d{2}$/.test(datePrefix)) {
        activeDates.add(datePrefix);
      }
    }
  }

  if (activeDates.size === 0) return 0;

  const sortedDesc = Array.from(activeDates).sort((a, b) => b.localeCompare(a));
  const msPerDay = 1000 * 60 * 60 * 24;

  let streak = 1;
  for (let i = 1; i < sortedDesc.length; i += 1) {
    const prevDate = new Date(`${sortedDesc[i - 1]}T00:00:00`);
    const currDate = new Date(`${sortedDesc[i]}T00:00:00`);
    const diffDays = Math.round((prevDate.getTime() - currDate.getTime()) / msPerDay);

    if (diffDays === 1) {
      streak += 1;
    } else if (diffDays > 1) {
      break;
    }
  }

  return streak;
}

export type NewSkinLogInput = Omit<DailySkinLog, 'id' | 'createdAt'>;

export function useGlowLensStore() {
  const [profile, setProfile] = useState<QuizProfile>(() =>
    readStorage<QuizProfile>(STORAGE_KEYS.profile, DEFAULT_QUIZ_PROFILE, isValidProfile),
  );

  const [pouchItems, setPouchItems] = useState<PouchItem[]>(() =>
    readStorage<PouchItem[]>(STORAGE_KEYS.pouch, INITIAL_POUCH_ITEMS, isArrayValue<PouchItem>),
  );

  const [routineSteps, setRoutineSteps] = useState<RoutineStep[]>(() =>
    readStorage<RoutineStep[]>(
      STORAGE_KEYS.routine,
      INITIAL_ROUTINE_STEPS,
      isArrayValue<RoutineStep>,
    ),
  );

  const [skinLogs, setSkinLogs] = useState<DailySkinLog[]>(() =>
    readStorage<DailySkinLog[]>(STORAGE_KEYS.logs, INITIAL_SKIN_LOGS, isArrayValue<DailySkinLog>),
  );

  useEffect(() => {
    writeStorage(STORAGE_KEYS.profile, profile);
  }, [profile]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.pouch, pouchItems);
  }, [pouchItems]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.routine, routineSteps);
  }, [routineSteps]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.logs, skinLogs);
  }, [skinLogs]);

  const resetProfile = useCallback(() => {
    setProfile(DEFAULT_QUIZ_PROFILE);
  }, []);

  const pouchIdSet = useMemo(
    () => new Set(pouchItems.map((item) => item.productId)),
    [pouchItems],
  );

  const isInPouch = useCallback(
    (productId: string) => pouchIdSet.has(productId),
    [pouchIdSet],
  );

  const togglePouchItem = useCallback(
    (productOrId: BeautyProduct | string, routineSlot?: PouchItem['routineSlot']) => {
      const productId = typeof productOrId === 'string' ? productOrId : productOrId.id;
      const productObj =
        typeof productOrId === 'string'
          ? BEAUTY_PRODUCTS.find((item) => item.id === productId)
          : productOrId;

      setPouchItems((prev) => {
        const exists = prev.some((item) => item.productId === productId);
        if (exists) {
          return prev.filter((item) => item.productId !== productId);
        }

        const today = getTodayDateString();
        const nextItem: PouchItem = {
          productId,
          addedAt: today,
          openedAt: today,
          routineSlot: routineSlot ?? inferRoutineSlot(productObj),
        };
        return [nextItem, ...prev];
      });
    },
    [],
  );

  const removePouchItem = useCallback((productId: string) => {
    setPouchItems((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const updatePouchOpenedDate = useCallback((productId: string, openedAt: string) => {
    if (!openedAt) return;
    setPouchItems((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, openedAt } : item,
      ),
    );
  }, []);

  const toggleRoutineStep = useCallback((stepId: string) => {
    setRoutineSteps((prev) =>
      prev.map((step) => {
        if (step.id !== stepId) return step;
        const nextCompleted = !step.completed;
        return {
          ...step,
          completed: nextCompleted,
          completedAt: nextCompleted ? new Date().toISOString() : undefined,
        };
      }),
    );
  }, []);

  const addProductToRoutine = useCallback(
    (product: BeautyProduct, period?: 'AM' | 'PM') => {
      const targetPeriod: 'AM' | 'PM' =
        period ??
        (product.line === 'makeup' || product.category === 'suncare'
          ? 'AM'
          : product.texture === 'cream'
            ? 'PM'
            : 'AM');

      setRoutineSteps((prev) => {
        const alreadyExists = prev.some(
          (step) => step.period === targetPeriod && step.linkedProductId === product.id,
        );
        if (alreadyExists) return prev;

        const periodSteps = prev.filter((step) => step.period === targetPeriod);
        const maxOrder = periodSteps.reduce(
          (max, step) => (step.order > max ? step.order : max),
          0,
        );

        const newStep: RoutineStep = {
          id: `routine-${targetPeriod.toLowerCase()}-${product.id}-${Date.now()}`,
          period: targetPeriod,
          order: maxOrder + 1,
          title: product.name,
          subtitle: product.routine.tip,
          linkedProductId: product.id,
          completed: false,
        };

        return [...prev, newStep];
      });
    },
    [],
  );

  const addSkinLog = useCallback((input: NewSkinLogInput): DailySkinLog => {
    const cleanMemo = sanitizeText(input.memo);
    const cleanProductName = input.productName ? sanitizeText(input.productName) : undefined;

    const newLog: DailySkinLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      date: input.date || getTodayDateString(),
      hydration: clampMetric(input.hydration),
      oiliness: clampMetric(input.oiliness),
      makeupFit: clampMetric(input.makeupFit),
      weatherTag: input.weatherTag,
      productName: cleanProductName || undefined,
      memo: cleanMemo,
      createdAt: new Date().toISOString(),
    };

    setSkinLogs((prev) => [newLog, ...prev]);
    return newLog;
  }, []);

  const deleteSkinLog = useCallback((logId: string) => {
    setSkinLogs((prev) => prev.filter((log) => log.id !== logId));
  }, []);

  const [externalPouchItems, setExternalPouchItems] = useState<LiveBeautyItem[]>(() => {
    try {
      if (typeof window === 'undefined') return [];
      const raw = window.localStorage.getItem(STORAGE_KEYS.externalPouch);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as LiveBeautyItem[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    writeStorage(STORAGE_KEYS.externalPouch, externalPouchItems);
  }, [externalPouchItems]);

  const toggleExternalPouchItem = useCallback((item: LiveBeautyItem) => {
    setExternalPouchItems((prev) => {
      const exists = prev.some((entry) => entry.code === item.code);
      if (exists) {
        return prev.filter((entry) => entry.code !== item.code);
      }
      return [item, ...prev];
    });
  }, []);

  const removeExternalPouchItem = useCallback((code: string) => {
    setExternalPouchItems((prev) => prev.filter((entry) => entry.code !== code));
  }, []);

  const streakDays = useMemo(
    () => calculateStreakDays(skinLogs, routineSteps),
    [skinLogs, routineSteps],
  );

  return {
    profile,
    setProfile,
    resetProfile,
    pouchItems,
    togglePouchItem,
    removePouchItem,
    updatePouchOpenedDate,
    isInPouch,
    externalPouchItems,
    toggleExternalPouchItem,
    removeExternalPouchItem,
    routineSteps,
    toggleRoutineStep,
    addProductToRoutine,
    skinLogs,
    addSkinLog,
    deleteSkinLog,
    streakDays,
  };
}
