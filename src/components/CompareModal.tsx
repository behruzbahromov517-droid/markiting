import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { Product, ProductVariant } from '../types/store';
import { formatMonthly, formatSom } from '../utils/format';
import { SafeImage } from './SafeImage';

interface CompareModalProps {
  isOpen: boolean;
  products: Product[];
  onClose: () => void;
  onRemoveProduct: (productId: string) => void;
  onAddToCart: (product: Product, variant: ProductVariant, quantity: number) => void;
}

export function CompareModal({
  isOpen,
  products,
  onClose,
  onRemoveProduct,
  onAddToCart,
}: CompareModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const allSpecLabels = Array.from(
    new Set(products.flatMap((p) => p.specs.map((s) => s.label)))
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#111318]/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[90vh] flex flex-col bg-white rounded-lg border border-[#E4E6EA] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#E4E6EA] flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2
              id="compare-title"
              className="font-display text-xl font-semibold text-[#111318]"
            >
              Mahsulotlarni taqqoslash ({products.length})
            </h2>
            <p className="text-xs text-[#5C6370] mt-0.5">
              Narx, kafolat va texnik koʻrsatkichlarni yonma-yon solishtiring
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Taqqoslash oynasini yopish"
            className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#111318] hover:bg-[#F6F7F8] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-6">
          {products.length === 0 ? (
            <div className="py-16 text-center text-sm text-[#5C6370]">
              Taqqoslash uchun mahsulot tanlanmagan.
            </div>
          ) : (
            <table className="w-full border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-[#E4E6EA]">
                  <th className="text-left align-top pb-5 pr-4 w-44 text-xs font-semibold text-[#5C6370]">
                    Koʻrsatkich
                  </th>
                  {products.map((product) => (
                    <th
                      key={product.id}
                      className="text-left align-top pb-5 px-3 font-normal"
                    >
                      <div className="space-y-3">
                        <div className="relative aspect-[4/3] bg-[#ECEEF1] rounded-md overflow-hidden border border-[#E4E6EA]">
                          <SafeImage
                            src={product.image}
                            alt={product.imageAlt}
                            fallbackTitle={product.name}
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => onRemoveProduct(product.id)}
                            aria-label={`${product.name} ni taqqoslashdan olib tashlash`}
                            className="absolute top-2 right-2 w-7 h-7 inline-flex items-center justify-center bg-white/90 hover:bg-white rounded-md border border-[#E4E6EA] text-[#111318] cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div>
                          <div className="text-xs text-[#5C6370]">
                            {product.categoryLabel} · {product.brand}
                          </div>
                          <div className="font-display text-base font-semibold text-[#111318] mt-0.5">
                            {product.name}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onAddToCart(product, product.variants[0], 1);
                          }}
                          className="w-full h-9 px-3 bg-[#111318] hover:bg-[#1D4ED8] text-white text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Savatga qoʻshish
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E6EA] text-sm">
                <tr>
                  <td className="py-3 pr-4 text-xs font-medium text-[#5C6370]">
                    Narxi
                  </td>
                  {products.map((p) => (
                    <td
                      key={p.id}
                      className="py-3 px-3 font-mono font-semibold text-[#111318] tabular-nums"
                    >
                      {formatSom(p.basePrice)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-xs font-medium text-[#5C6370]">
                    Oyiga (12 oy)
                  </td>
                  {products.map((p) => (
                    <td
                      key={p.id}
                      className="py-3 px-3 font-mono text-xs text-[#5C6370] tabular-nums"
                    >
                      {formatMonthly(p.basePrice, 12)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-xs font-medium text-[#5C6370]">
                    Kafolat
                  </td>
                  {products.map((p) => (
                    <td
                      key={p.id}
                      className="py-3 px-3 text-xs font-medium text-[#111318]"
                    >
                      {p.warrantyMonths} oy
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-xs font-medium text-[#5C6370]">
                    Mavjudligi
                  </td>
                  {products.map((p) => (
                    <td key={p.id} className="py-3 px-3 text-xs text-[#111318]">
                      {p.availability}
                    </td>
                  ))}
                </tr>
                {allSpecLabels.map((label) => (
                  <tr key={label}>
                    <td className="py-3 pr-4 text-xs font-medium text-[#5C6370]">
                      {label}
                    </td>
                    {products.map((p) => {
                      const match = p.specs.find((s) => s.label === label);
                      return (
                        <td
                          key={p.id}
                          className="py-3 px-3 text-xs text-[#111318]"
                        >
                          {match ? match.value : '—'}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
