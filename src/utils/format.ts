export const FREE_DELIVERY_THRESHOLD = 1_000_000;
export const STANDARD_DELIVERY_FEE = 35_000;

export function formatSom(amount: number): string {
  const rounded = Math.round(amount);
  const formatted = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${formatted} soʻm`;
}

export function formatMonthly(amount: number, months = 12): string {
  const perMonth = Math.ceil(amount / months / 1000) * 1000;
  return `${formatSom(perMonth)} / oy`;
}

export function generateOrderId(): string {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `TM-${randomDigits}`;
}

export function formatOrderDate(isoString: string): string {
  const date = new Date(isoString);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${day}.${month}.${year}, ${hours}:${minutes}`;
}

export function getPaymentLabel(method: 'cash' | 'card' | 'installment'): string {
  switch (method) {
    case 'cash':
      return 'Naqd pul (yetkazilganda)';
    case 'card':
      return 'Uzcard / Humo karta';
    case 'installment':
      return 'Muddatli toʻlov (12 oy)';
  }
}

export function generateRequestId(
  type: 'repair' | 'custom_order' | 'trade_in'
): string {
  const prefix =
    type === 'repair' ? 'US' : type === 'custom_order' ? 'ZK' : 'TI';
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${randomDigits}`;
}

export function getRequestTypeLabel(
  type: 'repair' | 'custom_order' | 'trade_in'
): string {
  switch (type) {
    case 'repair':
      return 'Usta xizmati';
    case 'custom_order':
      return 'Buyurtma (topib berish)';
    case 'trade_in':
      return 'Almashtirish (Trade-In)';
  }
}

export interface PromoResult {
  valid: boolean;
  code: string;
  discount: number;
  message: string;
}

export function evaluatePromoCode(
  rawCode: string,
  subtotal: number
): PromoResult {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return { valid: false, code: '', discount: 0, message: '' };
  }
  if (code === 'TEXNO5') {
    const discount = Math.round(subtotal * 0.05);
    return {
      valid: true,
      code,
      discount,
      message: '5% chegirma qoʻllandi.',
    };
  }
  if (code === 'YANGI100') {
    if (subtotal < 1_500_000) {
      return {
        valid: false,
        code,
        discount: 0,
        message: 'Ushbu kod 1 500 000 soʻmdan yuqori buyurtmalarda ishlaydi.',
      };
    }
    return {
      valid: true,
      code,
      discount: 100_000,
      message: '100 000 soʻm chegirma qoʻllandi.',
    };
  }
  return {
    valid: false,
    code,
    discount: 0,
    message: 'Promo kod topilmadi (TEXNO5 yoki YANGI100 ni sinab koʻring).',
  };
}

export function buildOrderReceiptText(order: {
  id: string;
  customer: {
    fullName: string;
    phone: string;
    region: string;
    address: string;
    paymentMethod: 'cash' | 'card' | 'installment';
    installmentMonths?: 6 | 12;
  };
  items: { name: string; variantLabel: string; quantity: number; unitPrice: number }[];
  subtotal: number;
  discount?: number;
  promoCode?: string;
  deliveryFee: number;
  total: number;
}): string {
  const lines = [
    `TexnoMarkaz — Buyurtma #${order.id}`,
    `Mijoz: ${order.customer.fullName} (${order.customer.phone})`,
    `Manzil: ${order.customer.region}, ${order.customer.address}`,
    `Toʻlov: ${getPaymentLabel(order.customer.paymentMethod)}${
      order.customer.paymentMethod === 'installment' && order.customer.installmentMonths
        ? ` (${order.customer.installmentMonths} oy)`
        : ''
    }`,
    '',
    'Mahsulotlar:',
    ...order.items.map(
      (i) =>
        `- ${i.name} (${i.variantLabel}) × ${i.quantity} = ${formatSom(i.unitPrice * i.quantity)}`
    ),
    '',
    `Oraliq summa: ${formatSom(order.subtotal)}`,
    ...(order.discount && order.discount > 0
      ? [`Chegirma (${order.promoCode ?? ''}): -${formatSom(order.discount)}`]
      : []),
    `Yetkazish: ${order.deliveryFee === 0 ? 'Bepul' : formatSom(order.deliveryFee)}`,
    `Jami: ${formatSom(order.total)}`,
  ];
  return lines.join('\n');
}
