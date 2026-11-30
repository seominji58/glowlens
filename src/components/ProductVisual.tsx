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
  const { bg } = product.visualPalette;
  const swatchHex = product.swatch?.hex;
  const secondaryHex = product.swatch?.secondaryHex;

  const containerClass =
    size === 'sm'
      ? 'h-20 w-20 rounded-xl'
      : size === 'lg'
        ? 'h-72 sm:h-80 w-full rounded-2xl'
        : 'h-52 w-full rounded-t-2xl';

  return (
    <div
      className={`relative overflow-hidden flex items-center justify-center shrink-0 group ${containerClass} ${className}`}
      style={{ backgroundColor: bg }}
    >
      <img
        src={product.imageUrl}
        alt={`${product.brand} ${product.name}`}
        loading="lazy"
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
      />

      {/* Subtle warm editorial bottom gradient for legibility */}
      {size !== 'sm' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-charcoal/25 via-charcoal/5 to-transparent"
        />
      )}

      {/* Brand watermark pill on md / lg */}
      {size !== 'sm' && (
        <span className="pointer-events-none absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-white/88 backdrop-blur-sm border border-hairline text-[10px] font-semibold tracking-wider uppercase text-charcoal shadow-sm">
          {product.brandEn}
        </span>
      )}

      {/* Makeup color swatch badge */}
      {showSwatch && swatchHex && (
        <div
          className={`absolute flex items-center gap-1.5 rounded-full bg-white/92 backdrop-blur-sm border border-hairline shadow-sm ${
            size === 'sm' ? 'bottom-1.5 right-1.5 p-0.5' : 'bottom-3 right-3 px-2.5 py-1'
          }`}
          title={product.swatch?.shadeName}
        >
          <span
            className={`relative rounded-full border border-white shadow-inner overflow-hidden ${
              size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'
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
            <span className="text-[11px] font-semibold text-charcoal max-w-[130px] truncate">
              {product.swatch.shadeName.split(' (')[0]}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
