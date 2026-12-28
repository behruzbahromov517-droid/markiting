import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import type {
  Order,
  OrderStatus,
  Product,
  ProductCategory,
  RequestStatus,
  RequestType,
  ServiceRequest,
} from '../types/store';
import {
  formatOrderDate,
  formatSom,
  getPaymentLabel,
  getRequestTypeLabel,
} from '../utils/format';
import { HERO_IMAGE } from '../data/catalog';

interface OwnerPanelModalProps {
  isOpen: boolean;
  orders: Order[];
  requests: ServiceRequest[];
  customProducts: Product[];
  onClose: () => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onDeleteOrder: (orderId: string) => void;
  onUpdateRequestStatus: (id: string, status: RequestStatus) => void;
  onUpdateRequestNote: (id: string, note: string) => void;
  onDeleteRequest: (id: string) => void;
  onAddProduct: (product: Product) => void;
  onDeleteCustomProduct: (productId: string) => void;
}

const ORDER_STATUSES: OrderStatus[] = [
  'Qabul qilindi',
  'Tasdiqlandi',
  'Tayyorlanmoqda',
  'Yoʻlda',
  'Yetkazildi',
];

const REQUEST_STATUSES: RequestStatus[] = [
  'Yangi ariza',
  'Koʻrib chiqilmoqda',
  'Narx aytildi',
  'Bajarildi',
];

const DEFAULT_IMAGES: Record<ProductCategory, string> = {
  laptops: '/src/assets/images/prod_laptop_silver_1798443493336.jpg',
  smartphones: '/src/assets/images/prod_phone_titanium_1798443493653.jpg',
  desktops: '/src/assets/images/prod_gaming_pc_1798443493785.jpg',
  accessories: '/src/assets/images/prod_audio_headphones_1798443494310.jpg',
};

const CATEGORY_LABELS: Record<ProductCategory, string> = {
  laptops: 'Noutbuk',
  smartphones: 'Smartfon',
  desktops: 'Stol kompyuteri',
  accessories: 'Aksessuar',
};

export function OwnerPanelModal({
  isOpen,
  orders,
  requests,
  customProducts,
  onClose,
  onUpdateOrderStatus,
  onDeleteOrder,
  onUpdateRequestStatus,
  onUpdateRequestNote,
  onDeleteRequest,
  onAddProduct,
  onDeleteCustomProduct,
}: OwnerPanelModalProps) {
  const [tab, setTab] = useState<'orders' | 'requests' | 'catalog'>('orders');
  const [reqFilter, setReqFilter] = useState<'all' | RequestType>('all');

  // Add product form state
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState<ProductCategory>('smartphones');
  const [priceInput, setPriceInput] = useState('');
  const [shortSpec, setShortSpec] = useState('');
  const [description, setDescription] = useState('');
  const [warrantyMonths, setWarrantyMonths] = useState('12');
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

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

  const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
  const openRequestsCount = requests.filter(
    (r) => r.status !== 'Bajarildi'
  ).length;
  const completedRequestsCount = requests.filter(
    (r) => r.status === 'Bajarildi'
  ).length;

  const visibleRequests =
    reqFilter === 'all'
      ? requests
      : requests.filter((r) => r.type === reqFilter);

  const handleAddProduct = (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const parsedPrice = Number(priceInput.replace(/\D/g, ''));
    if (name.trim().length < 2) {
      setFormError('Mahsulot nomini kiriting.');
      return;
    }
    if (brand.trim().length < 2) {
      setFormError('Brend nomini kiriting.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 10_000) {
      setFormError('Toʻgʻri narx kiriting (kamida 10 000 soʻm).');
      return;
    }

    const newProduct: Product = {
      id: `custom-${Date.now()}`,
      sku: `TX-${Math.floor(100 + Math.random() * 900)}`,
      name: name.trim(),
      brand: brand.trim(),
      category,
      categoryLabel: CATEGORY_LABELS[category],
      basePrice: parsedPrice,
      image: DEFAULT_IMAGES[category] || HERO_IMAGE,
      imageAlt: `${name.trim()} — ${brand.trim()}`,
      shortSpec:
        shortSpec.trim() || `${CATEGORY_LABELS[category]} · ${brand.trim()}`,
      description:
        description.trim() ||
        'Doʻkon tomonidan qoʻshilgan original mahsulot. Rasmiy kafolat va yetkazib berish bilan.',
      availability: 'Omborda mavjud',
      warrantyMonths: Number(warrantyMonths) || 12,
      inStock: true,
      featuredRank: 0,
      tag: 'Yangi',
      isCustom: true,
      variants: [
        {
          id: 'default',
          label: 'Asosiy talqin',
          sublabel: shortSpec.trim() || 'Standart komplekt',
          priceDelta: 0,
          inStock: true,
        },
      ],
      specs: [
        { label: 'Brend', value: brand.trim() },
        { label: 'Kategoriya', value: CATEGORY_LABELS[category] },
        {
          label: 'Asosiy koʻrsatkich',
          value: shortSpec.trim() || 'Standart',
        },
        { label: 'Kafolat', value: `${Number(warrantyMonths) || 12} oy` },
      ],
    };

    onAddProduct(newProduct);
    setFormSuccess(`«${newProduct.name}» katalogga qoʻshildi.`);
    setName('');
    setBrand('');
    setPriceInput('');
    setShortSpec('');
    setDescription('');
    setWarrantyMonths('12');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#111318]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-panel-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[90vh] flex flex-col bg-white rounded-lg border border-[#E4E6EA] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E4E6EA] flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2
              id="owner-panel-title"
              className="font-display text-xl font-semibold text-[#111318]"
            >
              Doʻkon boshqaruv paneli
            </h2>
            <p className="text-xs text-[#5C6370] mt-0.5">
              Buyurtmalar, usta/zakaz arizalari va katalogga yangi mahsulot
              qoʻshish
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Boshqaruv panelini yopish"
            className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#111318] hover:bg-[#F6F7F8] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Summary KPI Strip */}
        <div className="px-6 py-4 border-b border-[#E4E6EA] bg-[#F6F7F8] grid grid-cols-2 lg:grid-cols-4 gap-4 shrink-0">
          <div>
            <div className="text-xs text-[#5C6370]">Buyurtmalar</div>
            <div className="font-mono text-lg font-semibold text-[#111318] tabular-nums mt-0.5">
              {orders.length} ta
            </div>
          </div>
          <div>
            <div className="text-xs text-[#5C6370]">Jami savdo</div>
            <div className="font-mono text-lg font-semibold text-[#111318] tabular-nums mt-0.5">
              {formatSom(totalRevenue)}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#5C6370]">Ochiq arizalar</div>
            <div className="font-mono text-lg font-semibold text-[#111318] tabular-nums mt-0.5">
              {openRequestsCount} ta
            </div>
          </div>
          <div>
            <div className="text-xs text-[#5C6370]">Bajarilgan arizalar</div>
            <div className="font-mono text-lg font-semibold text-[#111318] tabular-nums mt-0.5">
              {completedRequestsCount} ta
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-6 py-3 border-b border-[#E4E6EA] flex flex-wrap items-center gap-2 shrink-0">
          <div className="inline-flex items-center gap-1 p-1 bg-[#ECEEF1] rounded-md">
            <button
              type="button"
              onClick={() => setTab('orders')}
              className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-sm transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'orders'
                  ? 'bg-white text-[#111318] shadow-xs'
                  : 'text-[#5C6370] hover:text-[#111318]'
              }`}
            >
              Buyurtmalar ({orders.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('requests')}
              className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-sm transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'requests'
                  ? 'bg-white text-[#111318] shadow-xs'
                  : 'text-[#5C6370] hover:text-[#111318]'
              }`}
            >
              Arizalar ({requests.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('catalog')}
              className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-sm transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'catalog'
                  ? 'bg-white text-[#111318] shadow-xs'
                  : 'text-[#5C6370] hover:text-[#111318]'
              }`}
            >
              Mahsulot qoʻshish ({customProducts.length})
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* ORDERS TAB */}
          {tab === 'orders' && (
            <div className="space-y-4">
              {orders.length === 0 ? (
                <p className="py-12 text-center text-sm text-[#5C6370]">
                  Hozircha doʻkon buyurtmalari kelib tushmagan.
                </p>
              ) : (
                orders.map((order) => (
                  <div
                    key={order.id}
                    className="border border-[#E4E6EA] rounded-lg p-4 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#5C6370]">
                          <span className="font-mono font-semibold text-[#111318]">
                            #{order.id}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{formatOrderDate(order.createdAt)}</span>
                          <span aria-hidden="true">·</span>
                          <span>{order.customer.region}</span>
                        </div>
                        <div className="mt-1 text-sm font-semibold text-[#111318]">
                          {order.customer.fullName} —{' '}
                          <span className="font-mono font-normal text-[#5C6370]">
                            {order.customer.phone}
                          </span>
                        </div>
                        <div className="text-xs text-[#5C6370] mt-0.5">
                          {order.customer.address} ·{' '}
                          {getPaymentLabel(order.customer.paymentMethod)}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          value={
                            ORDER_STATUSES.includes(order.status as OrderStatus)
                              ? order.status
                              : 'Qabul qilindi'
                          }
                          onChange={(e) =>
                            onUpdateOrderStatus(
                              order.id,
                              e.target.value as OrderStatus
                            )
                          }
                          aria-label={`Buyurtma #${order.id} holati`}
                          className="h-9 px-2.5 text-xs bg-[#F6F7F8] border border-[#E4E6EA] rounded-md text-[#111318] focus:border-[#1D4ED8] focus:outline-none cursor-pointer"
                        >
                          {ORDER_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => onDeleteOrder(order.id)}
                          aria-label={`Buyurtma #${order.id} ni oʻchirish`}
                          className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#5C6370] hover:text-[#111318] hover:bg-[#F6F7F8] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-[#E4E6EA] text-xs space-y-1 text-[#5C6370]">
                      {order.items.map((item) => (
                        <div
                          key={item.key}
                          className="flex justify-between gap-3"
                        >
                          <span className="truncate">
                            {item.name} ({item.variantLabel}) × {item.quantity}
                          </span>
                          <span className="font-mono tabular-nums shrink-0 text-[#111318]">
                            {formatSom(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      ))}
                      {order.discount && order.discount > 0 ? (
                        <div className="flex justify-between gap-3 text-[#1D4ED8]">
                          <span>Chegirma ({order.promoCode})</span>
                          <span className="font-mono tabular-nums">
                            -{formatSom(order.discount)}
                          </span>
                        </div>
                      ) : null}
                      <div className="pt-2 border-t border-[#E4E6EA] flex justify-between font-semibold text-[#111318]">
                        <span>Jami summa</span>
                        <span className="font-mono tabular-nums">
                          {formatSom(order.total)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* REQUESTS TAB */}
          {tab === 'requests' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    ['all', 'Barchasi'],
                    ['repair', 'Usta xizmati'],
                    ['custom_order', 'Zakaz'],
                    ['trade_in', 'Almashtirish'],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setReqFilter(value)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                      reqFilter === value
                        ? 'border-[#1D4ED8] bg-[#1D4ED8]/[0.06] text-[#111318]'
                        : 'border-[#E4E6EA] text-[#5C6370] hover:text-[#111318]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {visibleRequests.length === 0 ? (
                <p className="py-12 text-center text-sm text-[#5C6370]">
                  Bu boʻlimda hozircha arizalar yoʻq.
                </p>
              ) : (
                <div className="space-y-3">
                  {visibleRequests.map((req) => (
                    <div
                      key={req.id}
                      className="border border-[#E4E6EA] rounded-lg p-4 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-xs text-[#5C6370] flex flex-wrap items-center gap-x-2">
                            <span className="font-mono font-semibold text-[#111318]">
                              #{req.id}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{getRequestTypeLabel(req.type)}</span>
                            <span aria-hidden="true">·</span>
                            <span>{formatOrderDate(req.createdAt)}</span>
                          </div>
                          <div className="mt-1 text-sm font-semibold text-[#111318]">
                            {req.title}
                          </div>
                          <p className="text-xs text-[#5C6370] mt-0.5">
                            {req.details}
                            {req.budgetOrEstimate
                              ? ` · Taxmin: ${req.budgetOrEstimate}`
                              : ''}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <select
                            value={req.status}
                            onChange={(e) =>
                              onUpdateRequestStatus(
                                req.id,
                                e.target.value as RequestStatus
                              )
                            }
                            aria-label={`Ariza #${req.id} holati`}
                            className="h-8 px-2 text-xs bg-[#F6F7F8] border border-[#E4E6EA] rounded-md cursor-pointer"
                          >
                            {REQUEST_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => onDeleteRequest(req.id)}
                            aria-label={`Ariza #${req.id} ni oʻchirish`}
                            className="w-8 h-8 inline-flex items-center justify-center rounded-md text-[#5C6370] hover:text-[#111318] hover:bg-[#F6F7F8] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-2 border-t border-[#E4E6EA]">
                        <span className="text-xs text-[#111318] shrink-0">
                          {req.customerName} ({req.customerPhone})
                        </span>
                        <input
                          type="text"
                          value={req.ownerNote ?? ''}
                          onChange={(e) =>
                            onUpdateRequestNote(req.id, e.target.value)
                          }
                          placeholder="Mijozga aytilgan narx yoki izoh..."
                          className="flex-1 h-8 px-2.5 text-xs bg-[#F6F7F8] border border-[#E4E6EA] rounded-md focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ADD PRODUCT TAB */}
          {tab === 'catalog' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <form
                onSubmit={handleAddProduct}
                noValidate
                className="lg:col-span-7 space-y-4 bg-[#F6F7F8] border border-[#E4E6EA] rounded-lg p-5"
              >
                <h3 className="font-display text-base font-semibold text-[#111318]">
                  Katalogga yangi mahsulot qoʻshish
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="add-name"
                      className="block text-xs font-semibold text-[#111318] mb-1"
                    >
                      Mahsulot nomi
                    </label>
                    <input
                      id="add-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Masalan: Galaxy S25 Ultra"
                      className="w-full h-10 px-3 text-sm bg-white border border-[#E4E6EA] rounded-md focus:border-[#1D4ED8] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="add-brand"
                      className="block text-xs font-semibold text-[#111318] mb-1"
                    >
                      Brend
                    </label>
                    <input
                      id="add-brand"
                      type="text"
                      value={brand}
                      onChange={(e) => setBrand(e.target.value)}
                      placeholder="Masalan: Samsung"
                      className="w-full h-10 px-3 text-sm bg-white border border-[#E4E6EA] rounded-md focus:border-[#1D4ED8] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label
                      htmlFor="add-cat"
                      className="block text-xs font-semibold text-[#111318] mb-1"
                    >
                      Kategoriya
                    </label>
                    <select
                      id="add-cat"
                      value={category}
                      onChange={(e) =>
                        setCategory(e.target.value as ProductCategory)
                      }
                      className="w-full h-10 px-3 text-sm bg-white border border-[#E4E6EA] rounded-md focus:border-[#1D4ED8] focus:outline-none"
                    >
                      <option value="smartphones">Smartfon</option>
                      <option value="laptops">Noutbuk</option>
                      <option value="desktops">Stol kompyuteri</option>
                      <option value="accessories">Aksessuar</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="add-price"
                      className="block text-xs font-semibold text-[#111318] mb-1"
                    >
                      Narxi (soʻm)
                    </label>
                    <input
                      id="add-price"
                      type="text"
                      value={priceInput}
                      onChange={(e) => setPriceInput(e.target.value)}
                      placeholder="12500000"
                      className="w-full h-10 px-3 font-mono text-sm bg-white border border-[#E4E6EA] rounded-md focus:border-[#1D4ED8] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="add-warranty"
                      className="block text-xs font-semibold text-[#111318] mb-1"
                    >
                      Kafolat (oy)
                    </label>
                    <input
                      id="add-warranty"
                      type="number"
                      min={1}
                      max={36}
                      value={warrantyMonths}
                      onChange={(e) => setWarrantyMonths(e.target.value)}
                      className="w-full h-10 px-3 font-mono text-sm bg-white border border-[#E4E6EA] rounded-md focus:border-[#1D4ED8] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="add-spec"
                    className="block text-xs font-semibold text-[#111318] mb-1"
                  >
                    Qisqa xususiyatlar
                  </label>
                  <input
                    id="add-spec"
                    type="text"
                    value={shortSpec}
                    onChange={(e) => setShortSpec(e.target.value)}
                    placeholder="256 GB · 12 GB RAM · OLED 120Hz"
                    className="w-full h-10 px-3 text-sm bg-white border border-[#E4E6EA] rounded-md focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="add-desc"
                    className="block text-xs font-semibold text-[#111318] mb-1"
                  >
                    Batafsil tavsif (ixtiyoriy)
                  </label>
                  <textarea
                    id="add-desc"
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Holati, komplekti va kafolati haqida..."
                    className="w-full p-3 text-sm bg-white border border-[#E4E6EA] rounded-md focus:border-[#1D4ED8] focus:outline-none resize-none"
                  />
                </div>

                {formError && (
                  <p className="text-xs text-red-700">{formError}</p>
                )}
                {formSuccess && (
                  <p className="text-xs text-[#1D4ED8] font-medium">
                    {formSuccess}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 w-full h-11 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Katalogga qoʻshish</span>
                </button>
              </form>

              <div className="lg:col-span-5 space-y-3">
                <h3 className="font-display text-base font-semibold text-[#111318]">
                  Qoʻshilgan mahsulotlar ({customProducts.length})
                </h3>
                {customProducts.length === 0 ? (
                  <p className="text-xs text-[#5C6370] p-5 border border-dashed border-[#D1D5DB] rounded-lg">
                    Oʻzingiz qoʻshgan mahsulotlar shu yerda koʻrinadi va darhol
                    asosiy katalogda sotuvga chiqadi.
                  </p>
                ) : (
                  <div className="border border-[#E4E6EA] rounded-lg divide-y divide-[#E4E6EA]">
                    {customProducts.map((product) => (
                      <div
                        key={product.id}
                        className="p-3.5 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#111318] truncate">
                            {product.name}
                          </div>
                          <div className="text-xs text-[#5C6370] font-mono tabular-nums">
                            {product.categoryLabel} ·{' '}
                            {formatSom(product.basePrice)}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteCustomProduct(product.id)}
                          aria-label={`${product.name} ni oʻchirish`}
                          className="w-8 h-8 inline-flex items-center justify-center text-[#5C6370] hover:text-[#111318] hover:bg-[#F6F7F8] rounded-md shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
