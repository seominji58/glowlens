import { useCallback, useEffect, useState } from 'react';
import { sanitizeText } from '../lib/sanitize';

export interface AuthUser {
  id: string;
  email: string;
  nickname: string;
  joinedAt: string;
}

interface StoredAccount extends AuthUser {
  passwordHash: string;
}

export interface AuthResult {
  ok: boolean;
  error?: string;
  user?: AuthUser;
}

const USERS_KEY = 'glowlens_auth_users_v1';
const SESSION_KEY = 'glowlens_auth_session_v1';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function hashPassword(plain: string): Promise<string> {
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(`glowlens_salt_${plain}`);
    const digest = await window.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic hash for non-secure contexts
  let hash = 0;
  for (let i = 0; i < plain.length; i += 1) {
    hash = (hash * 31 + plain.charCodeAt(i)) >>> 0;
  }
  return `fallback_${hash.toString(16)}`;
}

function readAccounts(): StoredAccount[] {
  try {
    if (typeof window === 'undefined') return [];
    const raw = window.localStorage.getItem(USERS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredAccount[]) : [];
  } catch {
    return [];
  }
}

function writeAccounts(accounts: StoredAccount[]): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(USERS_KEY, JSON.stringify(accounts));
  } catch {
    // ignore quota errors
  }
}

function readSession(): AuthUser | null {
  try {
    if (typeof window === 'undefined') return null;
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthUser>;
    if (parsed && typeof parsed.id === 'string' && typeof parsed.email === 'string' && typeof parsed.nickname === 'string') {
      return {
        id: parsed.id,
        email: parsed.email,
        nickname: parsed.nickname,
        joinedAt: typeof parsed.joinedAt === 'string' ? parsed.joinedAt : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function writeSession(user: AuthUser | null): void {
  try {
    if (typeof window === 'undefined') return;
    if (!user) {
      window.localStorage.removeItem(SESSION_KEY);
    } else {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    }
  } catch {
    // ignore storage errors
  }
}

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(() => readSession());

  useEffect(() => {
    writeSession(user);
  }, [user]);

  const signUp = useCallback(
    async (params: {
      email: string;
      nickname: string;
      password: string;
      confirmPassword: string;
      agreedNonMedical: boolean;
    }): Promise<AuthResult> => {
      const email = params.email.trim().toLowerCase();
      const rawNickname = params.nickname.trim();

      if (!EMAIL_PATTERN.test(email)) {
        return { ok: false, error: '올바른 이메일 형식을 입력해 주세요.' };
      }
      if (rawNickname.length < 2 || rawNickname.length > 16) {
        return { ok: false, error: '닉네임은 2~16자 이내로 입력해 주세요.' };
      }
      if (params.password.length < 8) {
        return { ok: false, error: '비밀번호는 8자 이상으로 설정해 주세요.' };
      }
      if (params.password !== params.confirmPassword) {
        return { ok: false, error: '비밀번호 확인이 일치하지 않습니다.' };
      }
      if (!params.agreedNonMedical) {
        return { ok: false, error: '비의료 뷰티 큐레이션 서비스 안내에 동의해 주세요.' };
      }

      const accounts = readAccounts();
      if (accounts.some((acc) => acc.email === email)) {
        return { ok: false, error: '이미 가입된 이메일입니다. 로그인을 진행해 주세요.' };
      }

      const passwordHash = await hashPassword(params.password);
      const safeNickname = sanitizeText(rawNickname);
      const newAccount: StoredAccount = {
        id: `usr_${Date.now().toString(36)}`,
        email,
        nickname: safeNickname,
        joinedAt: new Date().toISOString().slice(0, 10),
        passwordHash,
      };

      writeAccounts([newAccount, ...accounts]);

      const sessionUser: AuthUser = {
        id: newAccount.id,
        email: newAccount.email,
        nickname: newAccount.nickname,
        joinedAt: newAccount.joinedAt,
      };
      setUser(sessionUser);
      return { ok: true, user: sessionUser };
    },
    [],
  );

  const signIn = useCallback(
    async (emailInput: string, password: string): Promise<AuthResult> => {
      const email = emailInput.trim().toLowerCase();
      if (!EMAIL_PATTERN.test(email)) {
        return { ok: false, error: '이메일 주소를 정확히 입력해 주세요.' };
      }
      if (!password) {
        return { ok: false, error: '비밀번호를 입력해 주세요.' };
      }

      const accounts = readAccounts();
      const found = accounts.find((acc) => acc.email === email);
      if (!found) {
        return { ok: false, error: '가입되지 않은 이메일입니다. 먼저 회원가입을 진행해 주세요.' };
      }

      const inputHash = await hashPassword(password);
      if (found.passwordHash !== inputHash) {
        return { ok: false, error: '비밀번호가 일치하지 않습니다.' };
      }

      const sessionUser: AuthUser = {
        id: found.id,
        email: found.email,
        nickname: found.nickname,
        joinedAt: found.joinedAt,
      };
      setUser(sessionUser);
      return { ok: true, user: sessionUser };
    },
    [],
  );

  const signInDemo = useCallback((): AuthResult => {
    const demoUser: AuthUser = {
      id: 'demo_minji',
      email: 'demo@glowlens.kr',
      nickname: '민지',
      joinedAt: '2026-11-30',
    };
    setUser(demoUser);
    return { ok: true, user: demoUser };
  }, []);

  const signOut = useCallback(() => {
    setUser(null);
  }, []);

  return {
    user,
    isAuthenticated: Boolean(user),
    signUp,
    signIn,
    signInDemo,
    signOut,
  };
}
