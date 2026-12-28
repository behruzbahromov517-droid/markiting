import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Heart,
  Plus,
  Scale,
  Search,
  ShieldCheck,
  Truck,
  CreditCard,
  CheckCircle2,
  X,
} from 'lucide-react';
import {
  CATEGORY_OPTIONS,
  FAQ_ITEMS,
  HERO_IMAGE,
  PRODUCTS,
  QUICK_ACCESSORIES,
} from './data/catalog';
import type {
  CartItem,
  CategoryFilter,
  Order,
  OrderStatus,
  Product,
  ProductVariant,
  QuickAccessory,
  RequestStatus,
  ServiceRequest,
  SortOption,
} from './types/store';
import { formatMonthly, formatSom } from './utils/format';
import { Header } from './components/Header';
import { SafeImage } from './components/SafeImage';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer, type DrawerMode } from './components/CartDrawer';
import { RepairSection } from './components/RepairSection';
import { CustomOrderSection } from './components/CustomOrderSection';
import { CompareModal } from './components/CompareModal';
import { OwnerPanelModal } from './components/OwnerPanelModal';

const CART_STORAGE_KEY = 'texnomarkaz_cart_v1';
const ORDERS_STORAGE_KEY = 'texnomarkaz_orders_v1';
const REQUESTS_STORAGE_KEY = 'texnomarkaz_requests_v1';
const WISHLIST_STORAGE_KEY = 'texnomarkaz_wishlist_v1';
const CUSTOM_PRODUCTS_STORAGE_KEY = 'texnomarkaz_custom_products_v1';

const ACCESSORY_GROUPS = [
  'Barchasi',
  'Zaryadlash',
  'Xotira',
  'Kabel va Xab',
  'Himoya',
] as const;

type AccessoryGroupFilter = (typeof ACCESSORY_GROUPS)[number];

export default function App() {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Order[]) : [];
    } catch {
      return [];
    }
  });

  const [requests, setRequests] = useState<ServiceRequest[]>(() => {
    try {
      const saved = localStorage.getItem(REQUESTS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as ServiceRequest[]) : [];
    } catch {
      return [];
    }
  });

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [customProducts, setCustomProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(CUSTOM_PRODUCTS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Product[]) : [];
    } catch {
      return [];
    }
  });

  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [brandFilter, setBrandFilter] = useState('all');
  const [sortOption, setSortOption] = useState<SortOption>('featured');
  const [accessoryGroup, setAccessoryGroup] =
    useState<AccessoryGroupFilter>('Barchasi');

  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [isOwnerPanelOpen, setIsOwnerPanelOpen] = useState(false);
  const [drawerInitialMode, setDrawerInitialMode] =
    useState<DrawerMode>('cart');
  const [openFaqId, setOpenFaqId] = useState<string>(FAQ_ITEMS[0].id);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(REQUESTS_STORAGE_KEY, JSON.stringify(requests));
    } catch {
      // Ignore storage quota errors
    }
  }, [requests]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      localStorage.setItem(
        CUSTOM_PRODUCTS_STORAGE_KEY,
        JSON.stringify(customProducts)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [customProducts]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const allProducts = useMemo(
    () => [...customProducts, ...PRODUCTS],
    [customProducts]
  );

  const brands = useMemo(() => {
    const unique = Array.from(new Set(allProducts.map((p) => p.brand)));
    return unique.sort((a, b) => a.localeCompare(b));
  }, [allProducts]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const list = allProducts.filter((product) => {
      if (showFavoritesOnly && !wishlistIds.includes(product.id)) {
        return false;
      }
      if (categoryFilter !== 'all' && product.category !== categoryFilter) {
        return false;
      }
      if (brandFilter !== 'all' && product.brand !== brandFilter) {
        return false;
      }
      if (query) {
        const haystack =
          `${product.name} ${product.brand} ${product.categoryLabel} ${product.shortSpec}`.toLowerCase();
        return haystack.includes(query);
      }
      return true;
    });

    return [...list].sort((a, b) => {
      switch (sortOption) {
        case 'price-asc':
          return a.basePrice - b.basePrice;
        case 'price-desc':
          return b.basePrice - a.basePrice;
        case 'name':
          return a.name.localeCompare(b.name);
        case 'featured':
        default:
          return a.featuredRank - b.featuredRank;
      }
    });
  }, [
    allProducts,
    showFavoritesOnly,
    wishlistIds,
    categoryFilter,
    brandFilter,
    searchQuery,
    sortOption,
  ]);

  const compareProducts = useMemo(
    () => allProducts.filter((p) => compareIds.includes(p.id)),
    [allProducts, compareIds]
  );

  const filteredAccessories = useMemo(() => {
    if (accessoryGroup === 'Barchasi') return QUICK_ACCESSORIES;
    return QUICK_ACCESSORIES.filter((item) => item.group === accessoryGroup);
  }, [accessoryGroup]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  const handleAddProductToCart = (
    product: Product,
    variant: ProductVariant,
    quantity = 1
  ) => {
    const key = `${product.id}::${variant.id}`;
    const unitPrice = product.basePrice + variant.priceDelta;

    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          brand: product.brand,
          categoryLabel: product.categoryLabel,
          variantLabel: variant.label,
          unitPrice,
          quantity,
          image: product.image,
        },
      ];
    });

    showToast(`«${product.name}» savatga qoʻshildi`);
  };

  const handleAddQuickAccessory = (item: QuickAccessory) => {
    const key = `acc::${item.id}`;
    setCart((prev) => {
      const existing = prev.find((cartItem) => cartItem.key === key);
      if (existing) {
        return prev.map((cartItem) =>
          cartItem.key === key
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        );
      }
      return [
        ...prev,
        {
          key,
          productId: item.id,
          name: item.name,
          brand: item.brand,
          categoryLabel: item.group,
          variantLabel: item.spec,
          unitPrice: item.price,
          quantity: 1,
          isQuickAccessory: true,
        },
      ];
    });
    showToast(`«${item.name}» savatga qoʻshildi`);
  };

  const handleUpdateQuantity = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const handlePlaceOrder = (order: Order) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
  };

  const handleCreateRequest = (request: ServiceRequest) => {
    setRequests((prev) => [request, ...prev]);
    showToast(`Ariza #${request.id} saqlandi`);
  };

  const handleUpdateRequestStatus = (id: string, status: RequestStatus) => {
    setRequests((prev) =>
      prev.map((req) => (req.id === id ? { ...req, status } : req))
    );
  };

  const handleUpdateRequestNote = (id: string, note: string) => {
    setRequests((prev) =>
      prev.map((req) => (req.id === id ? { ...req, ownerNote: note } : req))
    );
  };

  const handleDeleteRequest = (id: string) => {
    setRequests((prev) => prev.filter((req) => req.id !== id));
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, status } : order
      )
    );
  };

  const handleDeleteOrder = (orderId: string) => {
    setOrders((prev) => prev.filter((order) => order.id !== orderId));
  };

  const handleAddCustomProduct = (product: Product) => {
    setCustomProducts((prev) => [product, ...prev]);
    showToast(`«${product.name}» katalogga qoʻshildi`);
  };

  const handleDeleteCustomProduct = (productId: string) => {
    setCustomProducts((prev) => prev.filter((p) => p.id !== productId));
    setCompareIds((prev) => prev.filter((id) => id !== productId));
    setWishlistIds((prev) => prev.filter((id) => id !== productId));
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const handleToggleCompare = (productId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      }
      if (prev.length >= 3) {
        showToast('Bir vaqtda koʻpi bilan 3 ta mahsulotni taqqoslash mumkin');
        return prev;
      }
      return [...prev, productId];
    });
  };

  const openCartWithMode = (mode: DrawerMode) => {
    setDrawerInitialMode(mode);
    setIsCartOpen(true);
  };

  const resetFilters = () => {
    setCategoryFilter('all');
    setBrandFilter('all');
    setSearchQuery('');
    setSortOption('featured');
    setShowFavoritesOnly(false);
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F6F7F8] text-[#111318]">
      <Header
        cartCount={cartCount}
        onOpenCart={() => openCartWithMode('cart')}
        onSelectCategory={(category) => setCategoryFilter(category)}
      />

      <main className="flex-1">
        {/* SECTION 1: Split-Screen Hero + 4-Column Trust Strip */}
        <section className="border-b border-[#E4E6EA] bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              {/* Left Copy */}
              <div className="lg:col-span-5 flex flex-col justify-between gap-8">
                <div className="space-y-5">
                  <p className="text-xs font-medium text-[#5C6370]">
                    Toshkent va Oʻzbekiston boʻylab · Rasmiy kafolat
                  </p>
                  <h1 className="font-display text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.08] font-bold tracking-tight text-[#111318] text-balance">
                    Ish va kundalik hayot uchun ishonchli texnika.
                  </h1>
                  <p className="text-base leading-relaxed text-[#5C6370] max-w-md">
                    Sinovdan oʻtgan noutbuklar, original smartfonlar, stol
                    kompyuterlari va sifatli aksessuarlar. Har bir qurilma
                    tekshirilib, rasmiy kafolat bilan yetkazib beriladi.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <a
                    href="#catalog"
                    className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Katalogni koʻrish</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <a
                    href="#repair"
                    className="inline-flex items-center px-3 py-3 min-h-[44px] text-sm font-medium text-[#111318] hover:text-[#1D4ED8] underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                  >
                    Usta va zakaz
                  </a>
                </div>
              </div>

              {/* Right Full-Bleed Studio Image */}
              <div className="lg:col-span-7">
                <div className="w-full h-full min-h-[260px] aspect-[16/9] lg:aspect-auto lg:min-h-[420px] bg-[#ECEEF1] rounded-lg overflow-hidden border border-[#E4E6EA]">
                  <SafeImage
                    src={HERO_IMAGE}
                    alt="Minimalist stol ustidagi alyuminiy noutbuk, titan smartfon va simsiz naushnik"
                    fallbackTitle="TexnoMarkaz — Noutbuklar, Smartfonlar va Aksessuarlar"
                    loading="eager"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Full-width 4-column trust strip */}
            <div className="mt-10 lg:mt-14 pt-8 border-t border-[#E4E6EA] grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
              <div>
                <div className="font-mono text-lg sm:text-xl font-semibold text-[#111318] tabular-nums">
                  12 – 24 oy
                </div>
                <div className="mt-1 text-xs sm:text-sm text-[#5C6370]">
                  Rasmiy servis kafolati
                </div>
              </div>
              <div>
                <div className="font-mono text-lg sm:text-xl font-semibold text-[#111318] tabular-nums">
                  24 soatda
                </div>
                <div className="mt-1 text-xs sm:text-sm text-[#5C6370]">
                  Toshkent boʻylab yetkazish
                </div>
              </div>
              <div>
                <div className="font-mono text-lg sm:text-xl font-semibold text-[#111318] tabular-nums">
                  1 000 000 soʻm+
                </div>
                <div className="mt-1 text-xs sm:text-sm text-[#5C6370]">
                  Buyurtmalarga bepul yetkazish
                </div>
              </div>
              <div>
                <div className="font-mono text-lg sm:text-xl font-semibold text-[#111318] tabular-nums">
                  100% original
                </div>
                <div className="mt-1 text-xs sm:text-sm text-[#5C6370]">
                  UzIMEI va muhrlangan quti
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: Featured Product Catalog */}
        <section
          id="catalog"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 scroll-mt-16"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111318]">
                Asosiy katalog
              </h2>
              <p className="mt-1.5 text-sm text-[#5C6370]">
                Noutbuk, smartfon, stol kompyuteri va asosiy aksessuarlar
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-[#5C6370]">
              <button
                type="button"
                onClick={() => setIsOwnerPanelOpen(true)}
                className="font-medium text-[#111318] hover:text-[#1D4ED8] underline underline-offset-4 transition-colors whitespace-nowrap cursor-pointer"
              >
                Boshqaruv paneli
              </button>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums whitespace-nowrap">
                {filteredProducts.length} ta mahsulot
              </span>
            </div>
          </div>

          {/* Interactive Filter & Search Toolbar */}
          <div className="pb-6 mb-8 border-b border-[#E4E6EA] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Category segmented buttons */}
            <div
              className="flex flex-wrap items-center gap-1 p-1 bg-[#ECEEF1] rounded-md w-fit"
              role="group"
              aria-label="Kategoriyalar"
            >
              {CATEGORY_OPTIONS.map((option) => {
                const isActive =
                  categoryFilter === option.id && !showFavoritesOnly;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => {
                      setShowFavoritesOnly(false);
                      setCategoryFilter(option.id);
                    }}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-white text-[#111318] shadow-xs'
                        : 'text-[#5C6370] hover:text-[#111318]'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setShowFavoritesOnly((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  showFavoritesOnly
                    ? 'bg-white text-[#111318] shadow-xs'
                    : 'text-[#5C6370] hover:text-[#111318]'
                }`}
              >
                <Heart
                  className={`w-3.5 h-3.5 ${
                    showFavoritesOnly ? 'fill-[#1D4ED8] text-[#1D4ED8]' : ''
                  }`}
                />
                <span className="tabular-nums">
                  Sevimlilar ({wishlistIds.length})
                </span>
              </button>
            </div>

            {/* Search + Brand + Sort */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="relative flex-1 sm:w-56">
                <Search className="w-4 h-4 text-[#5C6370] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Model qidirish..."
                  aria-label="Mahsulot qidirish"
                  className="w-full h-10 pl-9 pr-8 text-sm bg-white border border-[#E4E6EA] rounded-md focus:border-[#1D4ED8] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Qidiruvni tozalash"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5C6370] hover:text-[#111318] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <select
                value={brandFilter}
                onChange={(e) => setBrandFilter(e.target.value)}
                aria-label="Brend boʻyicha saralash"
                className="h-10 px-3 text-sm bg-white border border-[#E4E6EA] rounded-md focus:border-[#1D4ED8] focus:outline-none cursor-pointer"
              >
                <option value="all">Barcha brendlar</option>
                {brands.map((brand) => (
                  <option key={brand} value={brand}>
                    {brand}
                  </option>
                ))}
              </select>

              <select
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value as SortOption)}
                aria-label="Tartiblash"
                className="h-10 px-3 text-sm bg-white border border-[#E4E6EA] rounded-md focus:border-[#1D4ED8] focus:outline-none cursor-pointer"
              >
                <option value="featured">Ommaboplar</option>
                <option value="price-asc">Avval arzonroq</option>
                <option value="price-desc">Avval qimmatroq</option>
                <option value="name">Nomi boʻyicha (A–Z)</option>
              </select>
            </div>
          </div>

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="py-16 text-center bg-white border border-[#E4E6EA] rounded-lg px-6">
              <p className="font-display text-lg font-semibold text-[#111318]">
                Qidiruvingiz boʻyicha mahsulot topilmadi
              </p>
              <p className="mt-1.5 text-sm text-[#5C6370]">
                Filtrlarni tozalab, barcha mahsulotlarni qayta koʻring.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 px-5 py-2.5 text-sm font-medium text-white bg-[#111318] hover:bg-[#1D4ED8] rounded-md transition-colors cursor-pointer"
              >
                Filtrlarni tozalash
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {filteredProducts.map((product) => {
                const isWished = wishlistIds.includes(product.id);
                const isCompared = compareIds.includes(product.id);
                return (
                  <article
                    key={product.id}
                    className="group bg-white border border-[#E4E6EA] rounded-lg overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-sm"
                  >
                    {/* Image trigger */}
                    <div className="relative aspect-[4/3] bg-[#ECEEF1] overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setActiveProduct(product)}
                        aria-label={`${product.name} tafsilotlarini koʻrish`}
                        className="block w-full h-full text-left cursor-pointer"
                      >
                        <SafeImage
                          src={product.image}
                          alt={product.imageAlt}
                          fallbackTitle={product.name}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleWishlist(product.id)}
                        aria-label={
                          isWished
                            ? `${product.name} ni sevimlilardan olib tashlash`
                            : `${product.name} ni sevimlilarga qoʻshish`
                        }
                        aria-pressed={isWished}
                        className="absolute top-3 right-3 w-9 h-9 inline-flex items-center justify-center bg-white/90 hover:bg-white rounded-md border border-[#E4E6EA] transition-colors cursor-pointer"
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            isWished
                              ? 'fill-[#1D4ED8] text-[#1D4ED8]'
                              : 'text-[#111318]'
                          }`}
                          strokeWidth={1.75}
                        />
                      </button>
                    </div>

                    {/* Card body with consistent field order */}
                    <div className="p-5 flex-1 flex flex-col">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#5C6370]">
                        <span className="truncate">
                          {product.categoryLabel} · {product.brand}
                        </span>
                        {product.tag && (
                          <span className="text-[#1D4ED8] font-medium shrink-0">
                            {product.tag}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setActiveProduct(product)}
                        className="mt-2 text-left cursor-pointer"
                      >
                        <h3 className="font-display text-lg font-semibold text-[#111318] group-hover:text-[#1D4ED8] transition-colors leading-snug">
                          {product.name}
                        </h3>
                      </button>

                      <p className="mt-1.5 text-xs text-[#5C6370] leading-relaxed">
                        {product.shortSpec}
                      </p>

                      {/* Price & Action aligned at baseline */}
                      <div className="mt-auto pt-5 flex flex-col gap-3">
                        <div className="flex items-baseline justify-between gap-2 pt-4 border-t border-[#E4E6EA]">
                          <div>
                            <div className="font-mono text-base font-semibold text-[#111318] tabular-nums">
                              {formatSom(product.basePrice)}
                            </div>
                            {product.oldPrice && (
                              <div className="font-mono text-xs text-[#5C6370] line-through tabular-nums">
                                {formatSom(product.oldPrice)}
                              </div>
                            )}
                          </div>
                          <span className="font-mono text-xs text-[#5C6370] tabular-nums">
                            {formatMonthly(product.basePrice, 12)}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleAddProductToCart(
                                product,
                                product.variants[0],
                                1
                              )
                            }
                            className="flex-1 h-10 px-4 bg-[#111318] hover:bg-[#1D4ED8] text-white text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer"
                          >
                            Savatga qoʻshish
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleCompare(product.id)}
                            aria-label={`${product.name} ni taqqoslash`}
                            aria-pressed={isCompared}
                            title="Taqqoslash"
                            className={`h-10 w-10 inline-flex items-center justify-center rounded-md border transition-colors shrink-0 cursor-pointer ${
                              isCompared
                                ? 'border-[#1D4ED8] bg-[#1D4ED8]/[0.08] text-[#1D4ED8]'
                                : 'border-[#E4E6EA] text-[#111318] hover:border-[#111318]'
                            }`}
                          >
                            <Scale className="w-4 h-4" strokeWidth={1.75} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveProduct(product)}
                            className="h-10 px-3 text-sm font-medium text-[#111318] border border-[#E4E6EA] hover:border-[#111318] rounded-md transition-colors whitespace-nowrap cursor-pointer"
                          >
                            Batafsil
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* SECTION 3: Quick-Order Accessories Spec List */}
        <section
          id="accessories"
          className="border-t border-[#E4E6EA] bg-white scroll-mt-16"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111318]">
                  Aksessuarlar va ehtiyot qismlar
                </h2>
                <p className="mt-1.5 text-sm text-[#5C6370] max-w-xl">
                  Noutbuk va smartfoningiz uchun kerakli zaryadlovchi, xotira,
                  xab va himoya vositalari — bir bosishda savatga qoʻshing.
                </p>
              </div>

              <div
                className="flex flex-wrap items-center gap-1 p-1 bg-[#F6F7F8] rounded-md w-fit"
                role="group"
                aria-label="Aksessuar guruhlari"
              >
                {ACCESSORY_GROUPS.map((group) => {
                  const isActive = accessoryGroup === group;
                  return (
                    <button
                      key={group}
                      type="button"
                      onClick={() => setAccessoryGroup(group)}
                      className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-white text-[#111318] shadow-xs'
                          : 'text-[#5C6370] hover:text-[#111318]'
                      }`}
                    >
                      {group}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-[#E4E6EA] divide-y divide-[#E4E6EA]">
              {filteredAccessories.map((item) => (
                <div
                  key={item.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F6F7F8]/60 transition-colors px-2 -mx-2 rounded-md"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                      <h3 className="text-sm sm:text-base font-semibold text-[#111318]">
                        {item.name}
                      </h3>
                      <span className="text-xs text-[#5C6370]">
                        {item.brand} · {item.group}
                      </span>
                    </div>
                    <p className="mt-1 text-xs sm:text-sm text-[#5C6370]">
                      {item.spec} · {item.warrantyMonths} oy kafolat
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-5 shrink-0">
                    <span className="font-mono text-sm sm:text-base font-semibold text-[#111318] tabular-nums">
                      {formatSom(item.price)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleAddQuickAccessory(item)}
                      className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs sm:text-sm font-medium text-[#111318] bg-white border border-[#E4E6EA] hover:border-[#1D4ED8] hover:text-[#1D4ED8] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Savatga</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 4: Technician & Repair Services */}
        <RepairSection onCreateRequest={handleCreateRequest} />

        {/* SECTION 5: Custom Sourcing & Trade-In Requests */}
        <CustomOrderSection
          requests={requests}
          onCreateRequest={handleCreateRequest}
          onUpdateStatus={handleUpdateRequestStatus}
          onUpdateNote={handleUpdateRequestNote}
          onDeleteRequest={handleDeleteRequest}
        />

        {/* SECTION 6: Service, Delivery & FAQ */}
        <section
          id="service"
          className="border-t border-[#E4E6EA] bg-[#F6F7F8] scroll-mt-16"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
              {/* Left: Service Commitments */}
              <div className="lg:col-span-5 space-y-6">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111318] text-balance">
                    Xarid qulay, kafolat aniq
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#5C6370]">
                    Har bir kompyuter va smartfon mijozga topshirilishidan oldin
                    mutaxassislarimiz tomonidan koʻrikdan oʻtkaziladi.
                  </p>
                </div>

                <div className="divide-y divide-[#E4E6EA] border-t border-b border-[#E4E6EA]">
                  <div className="py-4 flex items-start gap-3.5">
                    <Truck
                      className="w-5 h-5 text-[#111318] mt-0.5 shrink-0"
                      strokeWidth={1.6}
                    />
                    <div>
                      <h3 className="text-sm font-semibold text-[#111318]">
                        Butun Oʻzbekiston boʻylab yetkazish
                      </h3>
                      <p className="mt-0.5 text-xs sm:text-sm text-[#5C6370]">
                        Toshkent shahrida 24 soatda, viloyatlarga 2–3 ish
                        kunida eshikkacha yetkazib beramiz.
                      </p>
                    </div>
                  </div>

                  <div className="py-4 flex items-start gap-3.5">
                    <ShieldCheck
                      className="w-5 h-5 text-[#111318] mt-0.5 shrink-0"
                      strokeWidth={1.6}
                    />
                    <div>
                      <h3 className="text-sm font-semibold text-[#111318]">
                        Rasmiy servis va 10 kunlik almashtirish
                      </h3>
                      <p className="mt-0.5 text-xs sm:text-sm text-[#5C6370]">
                        Barcha mahsulotlarga 6 oydan 24 oygacha kafolat taloni
                        beriladi.
                      </p>
                    </div>
                  </div>

                  <div className="py-4 flex items-start gap-3.5">
                    <CreditCard
                      className="w-5 h-5 text-[#111318] mt-0.5 shrink-0"
                      strokeWidth={1.6}
                    />
                    <div>
                      <h3 className="text-sm font-semibold text-[#111318]">
                        Moslashuvchan toʻlov
                      </h3>
                      <p className="mt-0.5 text-xs sm:text-sm text-[#5C6370]">
                        Naqd, Uzcard/Humo yoki 6–12 oylik muddatli toʻlov —
                        mahsulotni tekshirib olgach toʻlaysiz.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: FAQ Accordion */}
              <div className="lg:col-span-7">
                <h3 className="font-display text-lg font-semibold text-[#111318] mb-4">
                  Koʻp soʻraladigan savollar
                </h3>
                <div className="border-t border-b border-[#E4E6EA] divide-y divide-[#E4E6EA]">
                  {FAQ_ITEMS.map((item) => {
                    const isOpen = openFaqId === item.id;
                    return (
                      <div key={item.id}>
                        <button
                          type="button"
                          onClick={() =>
                            setOpenFaqId(isOpen ? '' : item.id)
                          }
                          aria-expanded={isOpen}
                          className="w-full py-4 flex items-center justify-between gap-4 text-left cursor-pointer group"
                        >
                          <span className="text-sm sm:text-base font-medium text-[#111318] group-hover:text-[#1D4ED8] transition-colors">
                            {item.question}
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 text-[#5C6370] shrink-0 transition-transform duration-200 ${
                              isOpen ? 'rotate-180 text-[#111318]' : ''
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <div className="pb-4 pr-8 text-sm leading-relaxed text-[#5C6370]">
                            {item.answer}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet 4-Column Footer */}
      <footer className="border-t border-[#E4E6EA] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <div className="font-display text-lg font-bold text-[#111318]">
                TexnoMarkaz
              </div>
              <p className="mt-2.5 text-sm text-[#5C6370] leading-relaxed">
                Kompyuterlar, noutbuklar, smartfonlar va original aksessuarlar
                doʻkoni.
              </p>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-[#111318] mb-3">
                Boʻlimlar
              </h4>
              <ul className="space-y-2 text-sm text-[#5C6370]">
                <li>
                  <a
                    href="#catalog"
                    onClick={() => setCategoryFilter('laptops')}
                    className="hover:text-[#111318] transition-colors"
                  >
                    Noutbuklar
                  </a>
                </li>
                <li>
                  <a
                    href="#catalog"
                    onClick={() => setCategoryFilter('smartphones')}
                    className="hover:text-[#111318] transition-colors"
                  >
                    Smartfonlar
                  </a>
                </li>
                <li>
                  <a
                    href="#catalog"
                    onClick={() => setCategoryFilter('desktops')}
                    className="hover:text-[#111318] transition-colors"
                  >
                    Stol kompyuterlari
                  </a>
                </li>
                <li>
                  <a
                    href="#accessories"
                    className="hover:text-[#111318] transition-colors"
                  >
                    Aksessuarlar
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-[#111318] mb-3">
                Xaridorlarga
              </h4>
              <ul className="space-y-2 text-sm text-[#5C6370]">
                <li>
                  <a
                    href="#repair"
                    className="hover:text-[#111318] transition-colors"
                  >
                    Usta xizmatlari
                  </a>
                </li>
                <li>
                  <a
                    href="#custom-order"
                    className="hover:text-[#111318] transition-colors"
                  >
                    Zakaz va almashtirish ({requests.length})
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openCartWithMode('cart')}
                    className="hover:text-[#111318] transition-colors cursor-pointer"
                  >
                    Savat ({cartCount})
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openCartWithMode('orders')}
                    className="hover:text-[#111318] transition-colors cursor-pointer"
                  >
                    Buyurtmalarim ({orders.length})
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setIsOwnerPanelOpen(true)}
                    className="hover:text-[#111318] transition-colors cursor-pointer"
                  >
                    Doʻkon boshqaruvi
                  </button>
                </li>
                <li>
                  <a
                    href="/texnomarkaz-source.zip"
                    download="texnomarkaz-source.zip"
                    className="text-[#1D4ED8] hover:underline underline-offset-4 transition-colors"
                  >
                    Kodni yuklab olish (ZIP)
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-[#111318] mb-3">
                Bogʻlanish
              </h4>
              <ul className="space-y-2 text-sm text-[#5C6370]">
                <li className="font-mono text-[#111318] tabular-nums">
                  +998 71 200 45 45
                </li>
                <li>Toshkent sh., Shayxontohur tumani, Kichik halqa yoʻli</li>
                <li>Har kuni: 09:00 – 21:00</li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-[#E4E6EA] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#5C6370]">
            <span>© {new Date().getFullYear()} TexnoMarkaz. Barcha huquqlar himoyalangan.</span>
            <span>Narxlar Oʻzbekiston soʻmida koʻrsatilgan</span>
          </div>
        </div>
      </footer>

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onAddToCart={handleAddProductToCart}
      />

      {/* Side-by-Side Comparison Modal */}
      <CompareModal
        isOpen={isCompareOpen}
        products={compareProducts}
        onClose={() => setIsCompareOpen(false)}
        onRemoveProduct={(id) =>
          setCompareIds((prev) => prev.filter((item) => item !== id))
        }
        onAddToCart={handleAddProductToCart}
      />

      {/* Shop Owner Workspace Panel */}
      <OwnerPanelModal
        isOpen={isOwnerPanelOpen}
        orders={orders}
        requests={requests}
        customProducts={customProducts}
        onClose={() => setIsOwnerPanelOpen(false)}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onDeleteOrder={handleDeleteOrder}
        onUpdateRequestStatus={handleUpdateRequestStatus}
        onUpdateRequestNote={handleUpdateRequestNote}
        onDeleteRequest={handleDeleteRequest}
        onAddProduct={handleAddCustomProduct}
        onDeleteCustomProduct={handleDeleteCustomProduct}
      />

      {/* Cart & Checkout Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        initialMode={drawerInitialMode}
        items={cart}
        orders={orders}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onPlaceOrder={handlePlaceOrder}
      />

      {/* Compact Compare Dock (only appears when items selected) */}
      {compareIds.length > 0 && !toastMessage && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 inline-flex items-center gap-3 px-4 py-2 bg-[#111318] text-white text-xs sm:text-sm rounded-md shadow-lg max-w-[92vw]">
          <Scale className="w-4 h-4 text-[#93C5FD] shrink-0" />
          <span className="whitespace-nowrap tabular-nums">
            Taqqoslash: {compareIds.length} / 3
          </span>
          <button
            type="button"
            onClick={() => setIsCompareOpen(true)}
            className="px-3 py-1 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-medium rounded-sm whitespace-nowrap cursor-pointer"
          >
            Solishtirish
          </button>
          <button
            type="button"
            onClick={() => setCompareIds([])}
            aria-label="Taqqoslashni tozalash"
            className="text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Subtle Toast Confirmation */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-2.5 px-4 py-2.5 bg-[#111318] text-white text-sm rounded-md shadow-lg max-w-[90vw]"
        >
          <CheckCircle2 className="w-4 h-4 text-[#60A5FA] shrink-0" />
          <span className="truncate">{toastMessage}</span>
          {toastMessage.includes('Ariza') ? (
            <button
              type="button"
              onClick={() => {
                setToastMessage(null);
                document
                  .getElementById('requests-log')
                  ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }}
              className="text-xs font-medium text-[#93C5FD] hover:text-white underline underline-offset-2 ml-1 whitespace-nowrap cursor-pointer"
            >
              Arizalarni koʻrish
            </button>
          ) : toastMessage.includes('katalogga') ? (
            <button
              type="button"
              onClick={() => {
                setToastMessage(null);
                setIsOwnerPanelOpen(false);
                document
                  .getElementById('catalog')
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="text-xs font-medium text-[#93C5FD] hover:text-white underline underline-offset-2 ml-1 whitespace-nowrap cursor-pointer"
            >
              Katalogga oʻtish
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setToastMessage(null);
                openCartWithMode('cart');
              }}
              className="text-xs font-medium text-[#93C5FD] hover:text-white underline underline-offset-2 ml-1 whitespace-nowrap cursor-pointer"
            >
              Savatni ochish
            </button>
          )}
        </div>
      )}
    </div>
  );
}
