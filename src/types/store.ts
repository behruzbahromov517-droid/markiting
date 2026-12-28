export type ProductCategory =
  | 'laptops'
  | 'smartphones'
  | 'desktops'
  | 'accessories';

export type CategoryFilter = 'all' | ProductCategory;

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name';

export type PaymentMethod = 'cash' | 'card' | 'installment';

export interface ProductVariant {
  id: string;
  label: string;
  sublabel?: string;
  priceDelta: number;
  inStock: boolean;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  brand: string;
  category: ProductCategory;
  categoryLabel: string;
  basePrice: number;
  oldPrice?: number;
  image: string;
  imageAlt: string;
  shortSpec: string;
  description: string;
  availability: string;
  warrantyMonths: number;
  inStock: boolean;
  featuredRank: number;
  tag?: string;
  isCustom?: boolean;
  variants: ProductVariant[];
  specs: ProductSpec[];
}

export interface QuickAccessory {
  id: string;
  sku: string;
  name: string;
  brand: string;
  group: 'Zaryadlash' | 'Xotira' | 'Kabel va Xab' | 'Himoya';
  spec: string;
  price: number;
  inStock: boolean;
  warrantyMonths: number;
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  brand: string;
  categoryLabel: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
  image?: string;
  isQuickAccessory?: boolean;
}

export interface OrderCustomer {
  fullName: string;
  phone: string;
  region: string;
  address: string;
  comment: string;
  paymentMethod: PaymentMethod;
  installmentMonths?: 6 | 12;
}

export type OrderStatus =
  | 'Qabul qilindi'
  | 'Tasdiqlandi'
  | 'Tayyorlanmoqda'
  | 'Yoʻlda'
  | 'Yetkazildi';

export interface Order {
  id: string;
  createdAt: string;
  items: CartItem[];
  subtotal: number;
  discount?: number;
  promoCode?: string;
  deliveryFee: number;
  total: number;
  customer: OrderCustomer;
  status: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export type RepairCategory = 'Smartfon' | 'Kompyuter' | 'Dasturiy';

export interface RepairService {
  id: string;
  name: string;
  category: RepairCategory;
  duration: string;
  warrantyMonths: number;
  priceFrom: number;
  description: string;
}

export type RequestType = 'repair' | 'custom_order' | 'trade_in';

export type RequestStatus =
  | 'Yangi ariza'
  | 'Koʻrib chiqilmoqda'
  | 'Narx aytildi'
  | 'Bajarildi';

export interface ServiceRequest {
  id: string;
  type: RequestType;
  createdAt: string;
  status: RequestStatus;
  customerName: string;
  customerPhone: string;
  title: string;
  details: string;
  budgetOrEstimate?: string;
  deliveryOption?: string;
  ownerNote?: string;
}
