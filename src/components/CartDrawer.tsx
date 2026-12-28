import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import type {
  CartItem,
  Order,
  OrderCustomer,
  PaymentMethod,
} from '../types/store';
import { UZBEK_REGIONS } from '../data/catalog';
import {
  FREE_DELIVERY_THRESHOLD,
  STANDARD_DELIVERY_FEE,
  buildOrderReceiptText,
  evaluatePromoCode,
  formatMonthly,
  formatOrderDate,
  formatSom,
  generateOrderId,
  getPaymentLabel,
} from '../utils/format';
import { SafeImage } from './SafeImage';

export type DrawerMode = 'cart' | 'checkout' | 'success' | 'orders';

interface CartDrawerProps {
  isOpen: boolean;
  initialMode?: DrawerMode;
  items: CartItem[];
  orders: Order[];
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onPlaceOrder: (order: Order) => void;
}

const INITIAL_CUSTOMER: OrderCustomer = {
  fullName: '',
  phone: '+998 ',
  region: 'Toshkent shahri',
  address: '',
  comment: '',
  paymentMethod: 'cash',
  installmentMonths: 12,
};

export function CartDrawer({
  isOpen,
  initialMode = 'cart',
  items,
  orders,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onPlaceOrder,
}: CartDrawerProps) {
  const [mode, setMode] = useState<DrawerMode>(initialMode);
  const [customer, setCustomer] = useState<OrderCustomer>(INITIAL_CUSTOMER);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [lastOrder, setLastOrder] = useState<Order | null>(null);
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromoCode, setAppliedPromoCode] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<{
    valid: boolean;
    message: string;
  } | null>(null);
  const [copiedReceipt, setCopiedReceipt] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setErrors({});
      setCopiedReceipt(false);
    }
  }, [isOpen, initialMode]);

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

  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  const promoResult = appliedPromoCode
    ? evaluatePromoCode(appliedPromoCode, subtotal)
    : { valid: false, code: '', discount: 0, message: '' };

  const discount = promoResult.valid ? promoResult.discount : 0;
  const discountedSubtotal = Math.max(0, subtotal - discount);

  const deliveryFee =
    subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD
      ? 0
      : STANDARD_DELIVERY_FEE;
  const total = discountedSubtotal + deliveryFee;
  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const progressPct = Math.min(
    100,
    (subtotal / FREE_DELIVERY_THRESHOLD) * 100
  );

  const handleApplyPromo = () => {
    const result = evaluatePromoCode(promoInput, subtotal);
    if (result.valid) {
      setAppliedPromoCode(result.code);
      setPromoFeedback({ valid: true, message: result.message });
    } else {
      setAppliedPromoCode('');
      setPromoFeedback({
        valid: false,
        message: result.message || 'Promo kodni kiriting.',
      });
    }
  };

  const handleClearPromo = () => {
    setPromoInput('');
    setAppliedPromoCode('');
    setPromoFeedback(null);
  };

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (customer.fullName.trim().length < 3) {
      nextErrors.fullName = 'Ism va familiyangizni toʻliq kiriting.';
    }
    const digitsOnly = customer.phone.replace(/\D/g, '');
    if (digitsOnly.length < 9) {
      nextErrors.phone = 'Toʻgʻri telefon raqamini kiriting.';
    }
    if (customer.address.trim().length < 5) {
      nextErrors.address = 'Yetkazib berish manzilini kiriting.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleCheckoutSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!validate() || items.length === 0) return;

    const newOrder: Order = {
      id: generateOrderId(),
      createdAt: new Date().toISOString(),
      items: [...items],
      subtotal,
      discount: discount > 0 ? discount : undefined,
      promoCode: discount > 0 ? promoResult.code : undefined,
      deliveryFee,
      total,
      customer: { ...customer },
      status: 'Qabul qilindi',
    };

    onPlaceOrder(newOrder);
    setLastOrder(newOrder);
    setCustomer(INITIAL_CUSTOMER);
    setPromoInput('');
    setAppliedPromoCode('');
    setPromoFeedback(null);
    setCopiedReceipt(false);
    setMode('success');
  };

  const handleCopyReceipt = async () => {
    if (!lastOrder) return;
    const text = buildOrderReceiptText(lastOrder);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedReceipt(true);
      window.setTimeout(() => setCopiedReceipt(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#111318]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Savat va buyurtma rasmiylashtirish"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg h-full bg-white flex flex-col border-l border-[#E4E6EA]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-[#E4E6EA] flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {(mode === 'checkout' || mode === 'orders') && (
              <button
                type="button"
                onClick={() => setMode('cart')}
                aria-label="Savatga qaytish"
                className="w-8 h-8 inline-flex items-center justify-center rounded-md text-[#111318] hover:bg-[#F6F7F8] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-display text-lg font-semibold text-[#111318] truncate">
              {mode === 'cart' &&
                `Savat (${items.reduce((s, i) => s + i.quantity, 0)})`}
              {mode === 'checkout' && 'Buyurtmani rasmiylashtirish'}
              {mode === 'success' && 'Buyurtma qabul qilindi'}
              {mode === 'orders' && `Buyurtmalarim (${orders.length})`}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {mode === 'cart' && orders.length > 0 && (
              <button
                type="button"
                onClick={() => setMode('orders')}
                className="text-xs font-medium text-[#5C6370] hover:text-[#111318] underline underline-offset-4 px-2 py-1 whitespace-nowrap cursor-pointer"
              >
                Buyurtmalarim
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Savatni yopish"
              className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#111318] hover:bg-[#F6F7F8] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {/* CART MODE */}
          {mode === 'cart' && (
            <>
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-12 h-12 rounded-md bg-[#F6F7F8] flex items-center justify-center text-[#5C6370] mb-4">
                    <ShoppingBag className="w-6 h-6" strokeWidth={1.5} />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#111318]">
                    Savatingiz boʻsh
                  </h3>
                  <p className="mt-1.5 text-sm text-[#5C6370] max-w-xs">
                    Katalogdan noutbuk, smartfon yoki aksessuarlarni tanlab
                    savatga qoʻshing.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 px-5 py-2.5 text-sm font-medium text-white bg-[#111318] hover:bg-[#1D4ED8] rounded-md transition-colors cursor-pointer"
                  >
                    Katalogga qaytish
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-5">
                  {/* Free delivery threshold */}
                  <div className="pb-4 border-b border-[#E4E6EA]">
                    <div className="flex items-center justify-between text-xs text-[#5C6370] mb-2">
                      <span>
                        {remainingForFree > 0
                          ? `Bepul yetkazishga yana ${formatSom(remainingForFree)}`
                          : 'Bepul yetkazib berish faollashdi'}
                      </span>
                      <span className="font-mono tabular-nums">
                        {Math.round(progressPct)}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-[#ECEEF1] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#1D4ED8] transition-transform duration-200 origin-left"
                        style={{ transform: `scaleX(${progressPct / 100})` }}
                      />
                    </div>
                  </div>

                  {/* Cart items */}
                  <ul className="divide-y divide-[#E4E6EA]">
                    {items.map((item) => (
                      <li key={item.key} className="py-4 flex gap-4">
                        <div className="w-20 h-20 rounded-md bg-[#F2F3F5] overflow-hidden shrink-0 border border-[#E4E6EA]">
                          {item.image ? (
                            <SafeImage
                              src={item.image}
                              alt={item.name}
                              fallbackTitle={item.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[#5C6370]">
                              <Package className="w-6 h-6" strokeWidth={1.5} />
                            </div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="text-sm font-semibold text-[#111318] leading-snug truncate">
                                {item.name}
                              </h3>
                              <button
                                type="button"
                                onClick={() => onRemoveItem(item.key)}
                                aria-label={`${item.name} mahsulotini oʻchirish`}
                                className="text-[#5C6370] hover:text-[#111318] p-1 cursor-pointer shrink-0"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                            <p className="text-xs text-[#5C6370] mt-0.5 truncate">
                              {item.variantLabel}
                            </p>
                          </div>

                          <div className="mt-3 flex items-center justify-between gap-2">
                            <div className="inline-flex items-center border border-[#E4E6EA] rounded-md h-8">
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.key, -1)}
                                aria-label="Miqdorni kamaytirish"
                                className="w-7 h-full flex items-center justify-center hover:bg-[#F6F7F8] text-[#111318] cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-7 text-center font-mono text-xs tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.key, 1)}
                                aria-label="Miqdorni oshirish"
                                className="w-7 h-full flex items-center justify-center hover:bg-[#F6F7F8] text-[#111318] cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <span className="font-mono text-sm font-semibold text-[#111318] tabular-nums">
                              {formatSom(item.unitPrice * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Promo Code */}
                  <div className="pt-4 border-t border-[#E4E6EA]">
                    <label
                      htmlFor="cart-promo"
                      className="block text-xs font-semibold text-[#111318] mb-1.5"
                    >
                      Promo kod (masalan: TEXNO5 yoki YANGI100)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id="cart-promo"
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="Kodni kiriting"
                        className="flex-1 h-10 px-3 font-mono uppercase text-sm bg-white border border-[#E4E6EA] rounded-md focus:border-[#1D4ED8] focus:outline-none"
                      />
                      {appliedPromoCode ? (
                        <button
                          type="button"
                          onClick={handleClearPromo}
                          className="h-10 px-3.5 text-xs font-medium text-[#111318] border border-[#E4E6EA] hover:border-[#111318] rounded-md cursor-pointer whitespace-nowrap"
                        >
                          Bekor qilish
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleApplyPromo}
                          className="h-10 px-4 text-xs font-medium text-white bg-[#111318] hover:bg-[#1D4ED8] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Qoʻllash
                        </button>
                      )}
                    </div>
                    {promoFeedback && (
                      <p
                        className={`mt-1.5 text-xs ${
                          promoFeedback.valid
                            ? 'text-[#1D4ED8] font-medium'
                            : 'text-red-700'
                        }`}
                      >
                        {promoFeedback.message}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          {/* CHECKOUT MODE */}
          {mode === 'checkout' && (
            <form
              id="checkout-form"
              onSubmit={handleCheckoutSubmit}
              noValidate
              className="flex flex-col gap-5"
            >
              <div className="text-xs text-[#5C6370] pb-4 border-b border-[#E4E6EA]">
                Buyurtmani tasdiqlash uchun operatorimiz siz bilan telefon orqali
                bogʻlanadi. Toʻlovni mahsulotni tekshirib olgach amalga
                oshirishingiz mumkin.
              </div>

              <div>
                <label
                  htmlFor="co-name"
                  className="block text-xs font-semibold text-[#111318] mb-1.5"
                >
                  Ism va familiya
                </label>
                <input
                  id="co-name"
                  type="text"
                  value={customer.fullName}
                  onChange={(e) =>
                    setCustomer({ ...customer, fullName: e.target.value })
                  }
                  placeholder="Masalan: Jasur Karimov"
                  className="w-full h-11 px-3.5 text-sm bg-white border border-[#E4E6EA] rounded-md focus:border-[#1D4ED8] focus:outline-none"
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs text-red-700">{errors.fullName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="co-phone"
                  className="block text-xs font-semibold text-[#111318] mb-1.5"
                >
                  Telefon raqami
                </label>
                <input
                  id="co-phone"
                  type="tel"
                  value={customer.phone}
                  onChange={(e) =>
                    setCustomer({ ...customer, phone: e.target.value })
                  }
                  placeholder="+998 90 123 45 67"
                  className="w-full h-11 px-3.5 font-mono text-sm bg-white border border-[#E4E6EA] rounded-md focus:border-[#1D4ED8] focus:outline-none"
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-red-700">{errors.phone}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="co-region"
                  className="block text-xs font-semibold text-[#111318] mb-1.5"
                >
                  Shahar yoki viloyat
                </label>
                <select
                  id="co-region"
                  value={customer.region}
                  onChange={(e) =>
                    setCustomer({ ...customer, region: e.target.value })
                  }
                  className="w-full h-11 px-3 text-sm bg-white border border-[#E4E6EA] rounded-md focus:border-[#1D4ED8] focus:outline-none"
                >
                  {UZBEK_REGIONS.map((region) => (
                    <option key={region} value={region}>
                      {region}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="co-address"
                  className="block text-xs font-semibold text-[#111318] mb-1.5"
                >
                  Aniq manzil
                </label>
                <input
                  id="co-address"
                  type="text"
                  value={customer.address}
                  onChange={(e) =>
                    setCustomer({ ...customer, address: e.target.value })
                  }
                  placeholder="Tuman, koʻcha, uy va xonadon raqami"
                  className="w-full h-11 px-3.5 text-sm bg-white border border-[#E4E6EA] rounded-md focus:border-[#1D4ED8] focus:outline-none"
                />
                {errors.address && (
                  <p className="mt-1 text-xs text-red-700">{errors.address}</p>
                )}
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#111318] mb-2">
                  Toʻlov usuli
                </span>
                <div className="flex flex-col gap-2">
                  {(
                    [
                      ['cash', 'Naqd pul (yetkazib berilganda)'],
                      ['card', 'Uzcard / Humo bank kartasi'],
                      ['installment', 'Muddatli toʻlov (6 / 12 oy)'],
                    ] as [PaymentMethod, string][]
                  ).map(([value, label]) => {
                    const active = customer.paymentMethod === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() =>
                          setCustomer({ ...customer, paymentMethod: value })
                        }
                        className={`text-left px-3.5 py-2.5 text-sm rounded-md border transition-colors cursor-pointer ${
                          active
                            ? 'border-[#1D4ED8] bg-[#1D4ED8]/[0.05] text-[#111318] font-medium'
                            : 'border-[#E4E6EA] text-[#5C6370] hover:border-[#5C6370]'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>

                {customer.paymentMethod === 'installment' && (
                  <div className="mt-3 p-3 bg-[#F6F7F8] border border-[#E4E6EA] rounded-md space-y-2.5">
                    <div className="grid grid-cols-2 gap-2">
                      {([6, 12] as const).map((months) => {
                        const selected =
                          (customer.installmentMonths ?? 12) === months;
                        return (
                          <button
                            key={months}
                            type="button"
                            onClick={() =>
                              setCustomer({
                                ...customer,
                                installmentMonths: months,
                              })
                            }
                            className={`h-9 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                              selected
                                ? 'bg-white border-[#1D4ED8] text-[#111318]'
                                : 'bg-transparent border-[#E4E6EA] text-[#5C6370]'
                            }`}
                          >
                            {months} oy
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-[#5C6370]">Oylik toʻlov taxminan</span>
                      <span className="font-mono font-semibold text-[#111318] tabular-nums">
                        {formatMonthly(
                          total,
                          customer.installmentMonths ?? 12
                        )}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="co-comment"
                  className="block text-xs font-semibold text-[#111318] mb-1.5"
                >
                  Qoʻshimcha izoh (ixtiyoriy)
                </label>
                <textarea
                  id="co-comment"
                  rows={2}
                  value={customer.comment}
                  onChange={(e) =>
                    setCustomer({ ...customer, comment: e.target.value })
                  }
                  placeholder="Masalan: soat 18:00 dan keyin yetkazilsin"
                  className="w-full p-3 text-sm bg-white border border-[#E4E6EA] rounded-md focus:border-[#1D4ED8] focus:outline-none resize-none"
                />
              </div>
            </form>
          )}

          {/* SUCCESS MODE */}
          {mode === 'success' && lastOrder && (
            <div className="py-6 flex flex-col gap-6">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="w-7 h-7 text-[#1D4ED8] shrink-0 mt-0.5"
                  strokeWidth={1.75}
                />
                <div>
                  <h3 className="font-display text-xl font-semibold text-[#111318]">
                    Buyurtma #{lastOrder.id} tasdiqlandi
                  </h3>
                  <p className="mt-1 text-sm text-[#5C6370]">
                    Rahmat, {lastOrder.customer.fullName}. Tez orada menejerimiz{' '}
                    <span className="font-mono text-[#111318]">
                      {lastOrder.customer.phone}
                    </span>{' '}
                    raqamiga qoʻngʻiroq qiladi.
                  </p>
                </div>
              </div>

              <div className="border border-[#E4E6EA] rounded-md p-4 bg-[#F6F7F8] text-sm space-y-2.5">
                <div className="flex justify-between gap-4">
                  <span className="text-[#5C6370]">Hudud</span>
                  <span className="font-medium text-[#111318] text-right">
                    {lastOrder.customer.region}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#5C6370]">Manzil</span>
                  <span className="font-medium text-[#111318] text-right">
                    {lastOrder.customer.address}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#5C6370]">Toʻlov usuli</span>
                  <span className="font-medium text-[#111318] text-right">
                    {getPaymentLabel(lastOrder.customer.paymentMethod)}
                  </span>
                </div>
                {lastOrder.discount && lastOrder.discount > 0 ? (
                  <div className="flex justify-between gap-4 text-[#1D4ED8]">
                    <span>Chegirma ({lastOrder.promoCode})</span>
                    <span className="font-mono tabular-nums">
                      -{formatSom(lastOrder.discount)}
                    </span>
                  </div>
                ) : null}
                <div className="pt-2.5 border-t border-[#E4E6EA] flex justify-between gap-4">
                  <span className="font-semibold text-[#111318]">Jami summa</span>
                  <span className="font-mono font-semibold text-[#111318] tabular-nums">
                    {formatSom(lastOrder.total)}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleCopyReceipt}
                  className="inline-flex items-center justify-center gap-2 w-full h-11 text-sm font-medium border border-[#E4E6EA] hover:border-[#111318] text-[#111318] rounded-md transition-colors cursor-pointer"
                >
                  {copiedReceipt ? (
                    <>
                      <Check className="w-4 h-4 text-[#1D4ED8]" />
                      <span>Chek nusxalandi</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Buyurtma chekini nusxalash</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setMode('orders')}
                  className="w-full h-11 text-sm font-medium border border-[#E4E6EA] hover:border-[#111318] text-[#111318] rounded-md transition-colors cursor-pointer"
                >
                  Buyurtmalar tarixini koʻrish
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full h-11 text-sm font-medium bg-[#111318] hover:bg-[#1D4ED8] text-white rounded-md transition-colors cursor-pointer"
                >
                  Xaridni davom ettirish
                </button>
              </div>
            </div>
          )}

          {/* ORDERS HISTORY MODE */}
          {mode === 'orders' && (
            <div className="space-y-4">
              {orders.length === 0 ? (
                <p className="text-sm text-[#5C6370] py-12 text-center">
                  Hozircha saqlangan buyurtmalar yoʻq.
                </p>
              ) : (
                orders.map((order) => (
                  <div
                    key={order.id}
                    className="border border-[#E4E6EA] rounded-md p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-mono text-sm font-semibold text-[#111318]">
                          Buyurtma #{order.id}
                        </div>
                        <div className="text-xs text-[#5C6370] mt-0.5">
                          {formatOrderDate(order.createdAt)} ·{' '}
                          {order.customer.region}
                        </div>
                      </div>
                      <span className="font-mono text-sm font-semibold text-[#111318] tabular-nums shrink-0">
                        {formatSom(order.total)}
                      </span>
                    </div>

                    <div className="text-xs text-[#5C6370] pt-2 border-t border-[#E4E6EA] space-y-1">
                      {order.items.map((item) => (
                        <div
                          key={item.key}
                          className="flex justify-between gap-3"
                        >
                          <span className="truncate">
                            {item.name} ({item.quantity} dona)
                          </span>
                          <span className="font-mono tabular-nums shrink-0">
                            {formatSom(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="text-xs text-[#111318] pt-2 border-t border-[#E4E6EA] flex items-center justify-between gap-2">
                      <span>{order.status}</span>
                      <span className="text-[#5C6370]">
                        {getPaymentLabel(order.customer.paymentMethod)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        {(mode === 'cart' || mode === 'checkout') && items.length > 0 && (
          <div className="px-6 py-4 border-t border-[#E4E6EA] bg-[#F6F7F8] shrink-0 space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#5C6370]">
                <span>Mahsulotlar</span>
                <span className="font-mono tabular-nums">
                  {formatSom(subtotal)}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#1D4ED8]">
                  <span>Chegirma ({promoResult.code})</span>
                  <span className="font-mono tabular-nums">
                    -{formatSom(discount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#5C6370]">
                <span>Yetkazib berish</span>
                <span className="font-mono tabular-nums">
                  {deliveryFee === 0 ? 'Bepul' : formatSom(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between font-semibold text-[#111318] pt-2 border-t border-[#E4E6EA]">
                <span>Jami toʻlov</span>
                <span className="font-mono tabular-nums">
                  {formatSom(total)}
                </span>
              </div>
            </div>

            {mode === 'cart' ? (
              <button
                type="button"
                onClick={() => setMode('checkout')}
                className="w-full h-11 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
              >
                Buyurtma berish
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                className="w-full h-11 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
              >
                Buyurtmani tasdiqlash — {formatSom(total)}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
