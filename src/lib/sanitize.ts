import type { ValidationResult } from '../types/curation';

export const MAX_MEMO_LENGTH = 200;

const RAW_HTML_OR_SCRIPT_PATTERN = /<\s*script\b|<\s*\/?\s*[a-z!][^>]*>/i;

/**
 * Trims whitespace and escapes HTML special characters so raw markup or
 * `<script>` tags are neutralized into harmless plain text.
 * Idempotent for already-escaped standard entities.
 */
export function sanitizeText(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';

  return trimmed
    .replace(/&(?!amp;|lt;|gt;|quot;|#39;)/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function validateMemo(input: string): ValidationResult {
  const trimmed = input.trim();

  if (trimmed.length === 0) {
    return {
      valid: false,
      sanitized: '',
      error: '사용감이나 오늘의 피부 메모를 입력해 주세요.',
    };
  }

  if (trimmed.length > MAX_MEMO_LENGTH) {
    return {
      valid: false,
      sanitized: sanitizeText(trimmed.slice(0, MAX_MEMO_LENGTH)),
      error: '메모는 최대 200자까지 입력할 수 있습니다.',
    };
  }

  const sanitized = sanitizeText(trimmed);

  // Raw <script> or HTML tags are neutralized to escaped plain text and accepted safely.
  if (RAW_HTML_OR_SCRIPT_PATTERN.test(trimmed)) {
    return {
      valid: true,
      sanitized,
    };
  }

  return {
    valid: true,
    sanitized,
  };
}
