import { useEffect } from 'react';
import { Check, ExternalLink, Heart, Sparkles, X } from 'lucide-react';
import { ProductVisual } from './ProductVisual';
import {
  CATEGORY_LABELS,
  PERSONAL_COLOR_LABELS,
  TEXTURE_OPTIONS,
} from '../data/products';
import { formatPrice } from '../lib/curation';
import type { ScoredProduct } from '../types/curation';

interface CompareModalProps {
  products: ScoredProduct[];
  isInPouch: (productId: string) => boolean;
  onTogglePouch: (productId: string) => void;
  onSelectDetail: (productId: string) => void;
  onClose: () => void;
}

export function CompareModal({
  products,
  isInPouch,
  onTogglePouch,
  onSelectDetail,
  onClose,
}: CompareModalProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  if (products.length === 0) return null;

  const getTextureLabel = (texture: ScoredProduct['texture']) =>
    TEXTURE_OPTIONS.find((t) => t.value === texture)?.label ?? texture;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="기초·색조 제품 2종 한눈에 비교"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/45 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-ivory border border-hairline shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-5 sm:px-7 py-4 bg-ivory/95 backdrop-blur-md border-b border-hairline">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-rosegold-hover">
              SIDE-BY-SIDE CURATION COMPARE
            </p>
            <h2 className="font-editorial text-lg sm:text-xl font-semibold text-charcoal">
              선택한 제품 제형 · 성분 · 퍼스널 매칭 비교
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="비교 모달 닫기"
            className="p-2 rounded-full bg-white border border-hairline text-charcoal-secondary hover:text-charcoal hover:border-rosegold transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Comparison Grid */}
        <div className="p-5 sm:p-7 grid grid-cols-1 md:grid-cols-2 gap-5">
          {products.map((product) => {
            const saved = isInPouch(product.id);
            return (
              <div
                key={product.id}
                className="rounded-2xl bg-white border border-hairline overflow-hidden shadow-editorial flex flex-col"
              >
                <div className="relative">
                  <ProductVisual product={product} size="md" showSwatch />
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sage text-white text-xs font-semibold shadow-sm">
                    <Sparkles className="w-3 h-3" />
                    {product.matchScore}% 매칭
                  </span>
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/90 border border-hairline text-[11px] font-semibold text-charcoal">
                    {product.line === 'skincare' ? '기초' : '색조'} · {CATEGORY_LABELS[product.category]}
                  </span>
                </div>

                <div className="p-5 space-y-4 flex-1 flex flex-col">
                  <div>
                    <p className="text-xs text-charcoal-muted font-medium">{product.brand}</p>
                    <h3 className="text-base font-semibold text-charcoal mt-0.5 leading-snug break-keep">
                      {product.name}
                    </h3>
                    <p className="text-lg font-bold text-charcoal mt-1.5">
                      {formatPrice(product.price)}
                      <span className="text-xs font-normal text-charcoal-muted ml-1.5">
                        / {product.volume}
                      </span>
                    </p>
                  </div>

                  {/* Key Comparison Spec Table */}
                  <dl className="divide-y divide-hairline/70 text-xs border-y border-hairline/70">
                    <div className="py-2.5 flex justify-between gap-3">
                      <dt className="text-charcoal-muted shrink-0">제형 · 마무리감</dt>
                      <dd className="text-right font-medium text-charcoal">
                        {getTextureLabel(product.texture)} · {product.finishLabel}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-3">
                      <dt className="text-charcoal-muted shrink-0">개봉 권장기한(PAO)</dt>
                      <dd className="text-right font-medium text-charcoal">
                        개봉 후 {product.paoMonths}개월
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-3">
                      <dt className="text-charcoal-muted shrink-0">향 · 클린 속성</dt>
                      <dd className="text-right font-medium text-charcoal">
                        {product.isFragranceFree ? '무향' : '은은한 향'}
                        {product.isVegan ? ' · 비건' : ''}
                        {product.isHypoallergenic ? ' · 저자극' : ''}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-3">
                      <dt className="text-charcoal-muted shrink-0">핵심 성분</dt>
                      <dd className="text-right font-medium text-sage-deep">
                        {product.ingredients.map((i) => i.name).join(', ')}
                      </dd>
                    </div>
                    {product.swatch && (
                      <div className="py-2.5 flex items-center justify-between gap-3">
                        <dt className="text-charcoal-muted shrink-0">퍼스널 스워치</dt>
                        <dd className="flex items-center gap-1.5 font-medium text-charcoal">
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-hairline"
                            style={{ backgroundColor: product.swatch.hex }}
                          />
                          <span>
                            {product.swatch.bestTones
                              .slice(0, 2)
                              .map((t) => PERSONAL_COLOR_LABELS[t])
                              .join(' · ')}
                          </span>
                        </dd>
                      </div>
                    )}
                  </dl>

                  {/* Actions */}
                  <div className="pt-1 mt-auto flex flex-col gap-2">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => onTogglePouch(product.id)}
                        className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                          saved
                            ? 'bg-rosegold-soft border border-rosegold text-rosegold-hover'
                            : 'bg-rosegold hover:bg-rosegold-hover text-white'
                        }`}
                      >
                        {saved ? <Check className="w-3.5 h-3.5" /> : <Heart className="w-3.5 h-3.5" />}
                        <span>{saved ? '파우치 담김' : '파우치 담기'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelectDetail(product.id);
                        }}
                        className="inline-flex items-center justify-center px-3 py-2.5 rounded-xl bg-ivory hover:bg-sand border border-hairline text-xs font-semibold text-charcoal transition-colors"
                      >
                        상세 · 루틴 보기
                      </button>
                    </div>
                    <a
                      href={`https://search.shopping.naver.com/search/all?query=${encodeURIComponent(`${product.brand} ${product.name.split(' ').slice(0, 3).join(' ')}`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1 text-[11px] font-medium text-charcoal-secondary hover:text-rosegold transition-colors py-1"
                    >
                      <span>네이버 쇼핑 최저가 · 실리뷰 확인</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="px-5 sm:px-7 pb-5 text-[11px] text-charcoal-muted text-center">
          본 비교 정보는 화장품 선택을 돕는 비의료 뷰티 참고 가이드입니다.
        </div>
      </div>
    </div>
  );
}
