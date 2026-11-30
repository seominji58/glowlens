import { Info } from 'lucide-react';

interface NonMedicalNoticeProps {
  compact?: boolean;
  className?: string;
}

export function NonMedicalNotice({ compact = false, className = '' }: NonMedicalNoticeProps) {
  return (
    <div
      role="note"
      className={`flex items-start sm:items-center gap-2.5 bg-sage-soft border border-sage/20 rounded-xl text-sage-deep ${
        compact ? 'px-3.5 py-2.5 text-xs' : 'px-4 py-3 text-xs sm:text-sm'
      } ${className}`}
    >
      <Info className="w-4 h-4 text-sage shrink-0 mt-0.5 sm:mt-0" />
      <p className="leading-relaxed">
        본 추천과 성분·루틴 가이드는 피부 취향·제형·퍼스널컬러·예산 기반의{' '}
        <strong className="font-semibold">비의료 뷰티 큐레이션</strong>이며, 의학적 진단·치료·처방이 아닙니다.
      </p>
    </div>
  );
}
