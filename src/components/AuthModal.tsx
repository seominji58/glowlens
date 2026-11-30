import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import type { AuthResult } from '../hooks/useAuth';

interface AuthModalProps {
  initialMode?: 'login' | 'signup';
  onClose: () => void;
  onSignIn: (email: string, password: string) => Promise<AuthResult>;
  onSignUp: (params: {
    email: string;
    nickname: string;
    password: string;
    confirmPassword: string;
    agreedNonMedical: boolean;
  }) => Promise<AuthResult>;
  onDemoLogin: () => AuthResult;
}

export function AuthModal({
  initialMode = 'login',
  onClose,
  onSignIn,
  onSignUp,
  onDemoLogin,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [email, setEmail] = useState('');
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreedNonMedical, setAgreedNonMedical] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const switchMode = (next: 'login' | 'signup') => {
    setMode(next);
    setError(null);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const result =
        mode === 'login'
          ? await onSignIn(email, password)
          : await onSignUp({
              email,
              nickname,
              password,
              confirmPassword,
              agreedNonMedical,
            });

      if (!result.ok) {
        setError(result.error ?? '입력 정보를 다시 확인해 주세요.');
      } else {
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemo = () => {
    onDemoLogin();
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'login' ? 'GlowLens 로그인' : 'GlowLens 회원가입'}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/45 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-ivory border border-hairline shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 pt-6 pb-4 bg-white border-b border-hairline flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-rosegold-hover text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>GLOWLENS MEMBER</span>
            </div>
            <h2 className="font-editorial text-2xl font-semibold text-charcoal">
              {mode === 'login' ? '다시 오신 걸 환영해요' : '나만의 뷰티 파우치 시작하기'}
            </h2>
            <p className="text-xs text-charcoal-secondary">
              {mode === 'login'
                ? '내 피부 취향, 파우치, AM/PM 루틴 기록을 이어서 관리하세요.'
                : '간단한 가입으로 계정별 파우치와 일일 피부 기록을 저장할 수 있어요.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="창 닫기"
            className="p-2 rounded-full bg-ivory border border-hairline text-charcoal-secondary hover:text-charcoal hover:border-rosegold transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Tab Switcher */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-sand/75 border border-hairline">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                mode === 'login'
                  ? 'bg-white text-charcoal shadow-sm border border-rosegold/35'
                  : 'text-charcoal-secondary hover:text-charcoal'
              }`}
            >
              로그인
            </button>
            <button
              type="button"
              onClick={() => switchMode('signup')}
              className={`py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                mode === 'signup'
                  ? 'bg-white text-charcoal shadow-sm border border-rosegold/35'
                  : 'text-charcoal-secondary hover:text-charcoal'
              }`}
            >
              회원가입
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
            {mode === 'signup' && (
              <div className="space-y-1.5">
                <label htmlFor="auth-nickname" className="block text-xs font-semibold text-charcoal">
                  닉네임
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-charcoal-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-nickname"
                    type="text"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    placeholder="2~16자 닉네임 (예: 민지)"
                    maxLength={16}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-hairline text-sm text-charcoal placeholder:text-charcoal-muted focus:outline-none focus:border-rosegold"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="auth-email" className="block text-xs font-semibold text-charcoal">
                이메일
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-charcoal-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  autoComplete="email"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-hairline text-sm text-charcoal placeholder:text-charcoal-muted focus:outline-none focus:border-rosegold"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="auth-password" className="block text-xs font-semibold text-charcoal">
                비밀번호
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-charcoal-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'signup' ? '8자 이상 입력' : '비밀번호 입력'}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white border border-hairline text-sm text-charcoal placeholder:text-charcoal-muted focus:outline-none focus:border-rosegold"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? '비밀번호 숨기기' : '비밀번호 보기'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal-muted hover:text-charcoal"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {mode === 'signup' && (
              <>
                <div className="space-y-1.5">
                  <label htmlFor="auth-confirm" className="block text-xs font-semibold text-charcoal">
                    비밀번호 확인
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-charcoal-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="auth-confirm"
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="비밀번호 다시 입력"
                      autoComplete="new-password"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-hairline text-sm text-charcoal placeholder:text-charcoal-muted focus:outline-none focus:border-rosegold"
                    />
                  </div>
                </div>

                <label className="flex items-start gap-2.5 p-3 rounded-xl bg-sage-soft/70 border border-sage/25 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreedNonMedical}
                    onChange={(e) => setAgreedNonMedical(e.target.checked)}
                    className="mt-0.5 accent-sage rounded"
                  />
                  <span className="text-[11px] text-sage-deep leading-relaxed">
                    <strong>[필수]</strong> GlowLens는 의학적 진단이 아닌 비의료 뷰티 큐레이션 및
                    루틴 기록 서비스임을 확인하고 가입에 동의합니다.
                  </span>
                </label>
              </>
            )}

            {error && (
              <div className="flex items-start gap-2 p-3 rounded-xl bg-terracotta/10 border border-terracotta/30 text-xs font-medium text-terracotta">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-rosegold hover:bg-rosegold-hover disabled:opacity-60 text-white text-sm font-semibold shadow-soft transition-colors"
            >
              {submitting ? '처리 중...' : mode === 'login' ? '로그인' : '회원가입 완료'}
            </button>
          </form>

          {/* Divider + Quick Demo Login */}
          <div className="pt-2 border-t border-hairline space-y-2.5">
            <button
              type="button"
              onClick={handleDemo}
              className="w-full py-2.5 rounded-xl bg-white hover:bg-sand border border-hairline text-xs font-semibold text-charcoal transition-colors"
            >
              체험 계정(민지)으로 바로 둘러보기
            </button>
            <p className="flex items-center justify-center gap-1.5 text-[11px] text-charcoal-muted">
              <ShieldCheck className="w-3.5 h-3.5 text-sage" />
              <span>비밀번호는 SHA-256 해시로 안전하게 처리되며 계정별 파우치가 분리 저장됩니다.</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
