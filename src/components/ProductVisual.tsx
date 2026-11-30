import type { BeautyProduct } from '../types/curation';

interface ProductVisualProps {
  product: BeautyProduct;
  size?: 'sm' | 'md' | 'lg';
  showSwatch?: boolean;
  className?: string;
}

export function ProductVisual({
  product,
  size = 'md',
  showSwatch = true,
  className = '',
}: ProductVisualProps) {
  const swatchHex = product.swatch?.hex;
  const secondaryHex = product.swatch?.secondaryHex;

  const containerClass =
    size === 'sm'
      ? 'h-16 w-16 sm:h-20 sm:w-20 rounded-xl p-1.5 bg-white border border-hairline/70'
      : size === 'lg'
        ? 'h-60 sm:h-72 lg:h-80 w-full rounded-2xl p-5 sm:p-6 bg-white border border-hairline'
        : 'h-44 sm:h-52 w-full rounded-t-2xl p-4 sm:p-5 bg-white border-b border-hairline/60';

  return (
    <div
      className={`relative overflow-hidden flex items-center justify-center shrink-0 group ${containerClass} ${className}`}
    >
      <img
        src={product.imageUrl}
        alt={`${product.brand} ${product.name}`}
        loading="lazy"
        className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-105"
      />

      {/* Brand watermark pill on md / lg */}
      {size !== 'sm' && (
        <span className="pointer-events-none absolute bottom-2.5 left-2.5 max-w-[46%] truncate px-2.5 py-0.5 rounded-full bg-ivory/92 backdrop-blur-sm border border-hairline text-[10px] font-semibold tracking-wider uppercase text-charcoal shadow-sm">
          {product.brandEn}
        </span>
      )}

      {/* Makeup color swatch badge */}
      {showSwatch && swatchHex && (
        <div
          className={`absolute flex items-center gap-1.5 rounded-full bg-ivory/95 backdrop-blur-sm border border-hairline shadow-sm max-w-[48%] ${
            size === 'sm' ? 'bottom-1 right-1 p-0.5' : 'bottom-2.5 right-2.5 px-2.5 py-0.5'
          }`}
          title={product.swatch?.shadeName}
        >
          <span
            className={`relative rounded-full border border-white shadow-inner overflow-hidden shrink-0 ${
              size === 'sm' ? 'w-3.5 h-3.5' : 'w-3.5 h-3.5 sm:w-4 sm:h-4'
            }`}
            style={{ backgroundColor: swatchHex }}
          >
            {secondaryHex && (
              <span
                className="absolute inset-y-0 right-0 w-1/2"
                style={{ backgroundColor: secondaryHex }}
              />
            )}
          </span>
          {size !== 'sm' && product.swatch && (
            <span className="text-[11px] font-semibold text-charcoal truncate">
              {product.swatch.shadeName.split(' (')[0]}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
