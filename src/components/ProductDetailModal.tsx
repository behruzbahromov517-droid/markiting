import { useEffect, useState } from 'react';
import { Check, Minus, Plus, ShieldCheck, Truck, X } from 'lucide-react';
import type { Product, ProductVariant } from '../types/store';
import { formatMonthly, formatSom } from '../utils/format';
import { SafeImage } from './SafeImage';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (
    product: Product,
    variant: ProductVariant,
    quantity: number
  ) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);

  useEffect(() => {
    if (product) {
      setSelectedVariantId(product.variants[0]?.id ?? '');
      setQuantity(1);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [product, onClose]);

  if (!product) return null;

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.variants[0];
  const unitPrice = product.basePrice + (activeVariant?.priceDelta ?? 0);
  const oldUnitPrice = product.oldPrice
    ? product.oldPrice + (activeVariant?.priceDelta ?? 0)
    : undefined;

  const handleSubmit = () => {
    onAddToCart(product, activeVariant, quantity);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#111318]/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-white rounded-lg border border-[#E4E6EA] grid grid-cols-1 lg:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Oynani yopish"
          className="absolute top-4 right-4 z-10 inline-flex items-center justify-center w-10 h-10 bg-white/90 hover:bg-[#F6F7F8] text-[#111318] rounded-md border border-[#E4E6EA] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left: Product image */}
        <div className="lg:col-span-6 bg-[#EFEFF2] flex flex-col justify-between">
          <div className="aspect-[4/3] lg:aspect-auto lg:h-full w-full overflow-hidden">
            <SafeImage
              src={product.image}
              alt={product.imageAlt}
              fallbackTitle={product.name}
              loading="eager"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#5C6370] mb-2">
              <span>{product.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{product.brand}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{product.sku}</span>
            </div>

            <h2
              id="pdp-title"
              className="font-display text-2xl sm:text-3xl font-semibold text-[#111318] tracking-tight pr-10"
            >
              {product.name}
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-[#5C6370]">
              {product.description}
            </p>
          </div>

          {/* Price block */}
          <div className="py-4 border-y border-[#E4E6EA] flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <div className="font-mono text-2xl font-semibold text-[#111318] tabular-nums">
                {formatSom(unitPrice)}
              </div>
              {oldUnitPrice && (
                <div className="font-mono text-sm text-[#5C6370] line-through tabular-nums mt-0.5">
                  {formatSom(oldUnitPrice)}
                </div>
              )}
            </div>
            <div className="text-right">
              <div className="text-xs text-[#5C6370]">Muddatli toʻlov (12 oy)</div>
              <div className="font-mono text-sm font-medium text-[#111318] tabular-nums">
                {formatMonthly(unitPrice, 12)}
              </div>
            </div>
          </div>

          {/* Variants */}
          {product.variants.length > 0 && (
            <div>
              <div className="text-xs font-semibold text-[#111318] mb-2.5">
                Variantni tanlang
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {product.variants.map((variant) => {
                  const isActive = variant.id === activeVariant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`text-left px-3.5 py-2.5 rounded-md border transition-colors cursor-pointer ${
                        isActive
                          ? 'border-[#1D4ED8] bg-[#1D4ED8]/[0.04] text-[#111318]'
                          : 'border-[#E4E6EA] bg-white text-[#111318] hover:border-[#5C6370]'
                      }`}
                    >
                      <div className="text-sm font-medium flex items-center justify-between gap-2">
                        <span>{variant.label}</span>
                        {isActive && (
                          <Check className="w-4 h-4 text-[#1D4ED8] shrink-0" />
                        )}
                      </div>
                      <div className="text-xs text-[#5C6370] mt-0.5 flex items-center justify-between gap-2">
                        <span>{variant.sublabel || 'Asosiy talqin'}</span>
                        {variant.priceDelta > 0 && (
                          <span className="font-mono tabular-nums">
                            +{formatSom(variant.priceDelta)}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Availability + Quantity + Add CTA */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between text-xs text-[#5C6370]">
              <span>Holati: {product.availability}</span>
              <span>Kafolat: {product.warrantyMonths} oy</span>
            </div>

            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-[#E4E6EA] rounded-md h-11">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Miqdorni kamaytirish"
                  className="w-10 h-full flex items-center justify-center text-[#111318] hover:bg-[#F6F7F8] cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center font-mono text-sm font-medium tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label="Miqdorni oshirish"
                  className="w-10 h-full flex items-center justify-center text-[#111318] hover:bg-[#F6F7F8] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleSubmit}
                className="flex-1 h-11 px-5 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                Savatga qoʻshish — {formatSom(unitPrice * quantity)}
              </button>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#5C6370]">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-[#111318]" strokeWidth={1.6} />
                Toshkentda 24 soatda yetkazish
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck
                  className="w-4 h-4 text-[#111318]"
                  strokeWidth={1.6}
                />
                {product.warrantyMonths} oylik rasmiy kafolat
              </span>
            </div>
          </div>

          {/* Technical specifications */}
          <div className="pt-4 border-t border-[#E4E6EA]">
            <h3 className="text-sm font-semibold text-[#111318] mb-3">
              Texnik xususiyatlar
            </h3>
            <dl className="divide-y divide-[#E4E6EA]">
              {product.specs.map((spec) => (
                <div
                  key={spec.label}
                  className="py-2 flex items-start justify-between gap-4 text-xs sm:text-sm"
                >
                  <dt className="text-[#5C6370] shrink-0">{spec.label}</dt>
                  <dd className="text-[#111318] text-right font-medium">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
