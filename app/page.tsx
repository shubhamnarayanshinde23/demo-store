'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { supabase, Product } from '@/lib/supabase';
import TryOnModal from '@/components/TryOnModal';
import {
  Search,
  ShoppingBag,
  X,
  Star,
  Award,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  MapPin,
  Phone,
  Check,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';

function InstagramIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

type BannerDevice = 'mobile' | 'desktop';

type PromoBanner = {
  device: BannerDevice;
  slot: number;
  image_url: string;
  alt_text: string;
  target_category: string;
  only_bestsellers: boolean;
};

type CartItem = {
  key: string;
  product: Product;
  size: string;
  color: string;
  quantity: number;
};

const CART_STORAGE_KEY = 'baxis_vastrawali_cart_v1';

function readCartFromStorage(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        item &&
        typeof item.key === 'string' &&
        item.product &&
        typeof item.product.id === 'string' &&
        typeof item.quantity === 'number' &&
        item.quantity > 0
    );
  } catch {
    return [];
  }
}

function writeCartToStorage(items: CartItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

const CATEGORIES = [
  'All',
  'Ethnic Wear',
  'Festive Luxury',
  'Streetwear',
  'Casual',
] as const;

const FALLBACK_MOBILE_BANNERS: PromoBanner[] = [
  {
    device: 'mobile',
    slot: 1,
    image_url:
      'https://images.unsplash.com/photo-1772570824145-e996a55204fb?auto=format&fit=crop&w=900&q=80',
    alt_text: 'Mobile Deal of the Day',
    target_category: 'All',
    only_bestsellers: false,
  },
  {
    device: 'mobile',
    slot: 2,
    image_url:
      'https://images.unsplash.com/photo-1597983073493-88cd35cf91b0?auto=format&fit=crop&w=900&q=80',
    alt_text: 'Mobile Festive Luxury Offers',
    target_category: 'Festive Luxury',
    only_bestsellers: false,
  },
  {
    device: 'mobile',
    slot: 3,
    image_url:
      'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=80',
    alt_text: 'Mobile Bestsellers Collection',
    target_category: 'All',
    only_bestsellers: true,
  },
  {
    device: 'mobile',
    slot: 4,
    image_url:
      'https://images.unsplash.com/photo-1772570824145-e996a55204fb?auto=format&fit=crop&w=900&q=80',
    alt_text: 'Mobile Ethnic & Casual Specials',
    target_category: 'Ethnic Wear',
    only_bestsellers: false,
  },
];

const FALLBACK_DESKTOP_BANNERS: PromoBanner[] = [
  {
    device: 'desktop',
    slot: 1,
    image_url:
      'https://images.unsplash.com/photo-1597983073493-88cd35cf91b0?auto=format&fit=crop&w=1400&q=80',
    alt_text: 'Desktop Deal of the Day',
    target_category: 'All',
    only_bestsellers: false,
  },
  {
    device: 'desktop',
    slot: 2,
    image_url:
      'https://images.unsplash.com/photo-1772570824145-e996a55204fb?auto=format&fit=crop&w=1400&q=80',
    alt_text: 'Desktop Festive Luxury Offers',
    target_category: 'Festive Luxury',
    only_bestsellers: false,
  },
  {
    device: 'desktop',
    slot: 3,
    image_url:
      'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1400&q=80',
    alt_text: 'Desktop Bestsellers Collection',
    target_category: 'All',
    only_bestsellers: true,
  },
  {
    device: 'desktop',
    slot: 4,
    image_url:
      'https://images.unsplash.com/photo-1597983073493-88cd35cf91b0?auto=format&fit=crop&w=1400&q=80',
    alt_text: 'Desktop Ethnic & Casual Specials',
    target_category: 'Ethnic Wear',
    only_bestsellers: false,
  },
];

const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '918312423878';

const INSTAGRAM_URL =
  process.env.NEXT_PUBLIC_INSTAGRAM_URL ||
  'https://www.instagram.com/baxisvastrawali';

const GENERAL_CHAT_WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "Namaste Baxi's Vastrawali! I'm browsing your online collection and would like help with sizes, availability, or styling."
)}`;

export default function Storefront() {
  const [products, setProducts] = useState<Product[]>([]);
  const [promoBanners, setPromoBanners] = useState<PromoBanner[]>([]);
  const [loading, setLoading] = useState(true);

  // Desktop Single-Card Horizontal Strip State + Auto-Scroll
  const desktopTrackRef = useRef<HTMLDivElement | null>(null);
  const [desktopActiveIdx, setDesktopActiveIdx] = useState(0);
  const [isDesktopPaused, setIsDesktopPaused] = useState(false);

  // Mobile Horizontal Strip State + Auto-Scroll
  const mobileTrackRef = useRef<HTMLDivElement | null>(null);
  const [mobileActiveIdx, setMobileActiveIdx] = useState(0);
  const [isMobilePaused, setIsMobilePaused] = useState(false);

  // Filter, Search & Sort State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [onlyBestsellers, setOnlyBestsellers] = useState(false);
  const [sortBy, setSortBy] = useState<
    'featured' | 'newest' | 'price-asc' | 'price-desc'
  >('featured');

  // Product Modal & Session-Only AI Try-On State
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [tryOnProduct, setTryOnProduct] = useState<Product | null>(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');

  // Shopping Bag Drawer State + localStorage Persistence
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const isCartHydrated = useRef(false);

  useEffect(() => {
    const initialCart = readCartFromStorage();
    setCart(initialCart);
    isCartHydrated.current = true;
  }, []);

  useEffect(() => {
    if (!isCartHydrated.current) return;
    writeCartToStorage(cart);
  }, [cart]);

  useEffect(() => {
    async function loadStorefrontData() {
      setLoading(true);
      const [productsRes, bannersRes] = await Promise.all([
        supabase
          .from('products')
          .select('*')
          .order('created_at', { ascending: false }),
        supabase
          .from('promo_banners')
          .select('*')
          .order('slot', { ascending: true }),
      ]);

      if (productsRes.data) setProducts(productsRes.data);
      if (bannersRes.data) setPromoBanners(bannersRes.data as PromoBanner[]);
      setLoading(false);
    }

    loadStorefrontData();
  }, []);

  const mobileCards = useMemo(
    () =>
      [1, 2, 3, 4].map(
        (slot) =>
          promoBanners.find((b) => b.device === 'mobile' && b.slot === slot) ||
          FALLBACK_MOBILE_BANNERS.find((b) => b.slot === slot)!
      ),
    [promoBanners]
  );

  const desktopCards = useMemo(
    () =>
      [1, 2, 3, 4].map(
        (slot) =>
          promoBanners.find((b) => b.device === 'desktop' && b.slot === slot) ||
          FALLBACK_DESKTOP_BANNERS.find((b) => b.slot === slot)!
      ),
    [promoBanners]
  );

  function scrollDesktopToIndex(nextIdx: number) {
    const count = desktopCards.length;
    const wrapped = ((nextIdx % count) + count) % count;
    setDesktopActiveIdx(wrapped);
    const track = desktopTrackRef.current;
    if (track) {
      const child = track.children[wrapped] as HTMLElement | undefined;
      if (child) {
        track.scrollTo({
          left: child.offsetLeft - track.offsetLeft,
          behavior: 'smooth',
        });
      }
    }
  }

  function scrollMobileToIndex(nextIdx: number) {
    const count = mobileCards.length;
    const wrapped = ((nextIdx % count) + count) % count;
    setMobileActiveIdx(wrapped);
    const track = mobileTrackRef.current;
    if (track) {
      const child = track.children[wrapped] as HTMLElement | undefined;
      if (child) {
        track.scrollTo({
          left: child.offsetLeft - track.offsetLeft,
          behavior: 'smooth',
        });
      }
    }
  }

  useEffect(() => {
    if (isDesktopPaused) return;
    const timer = setInterval(() => {
      scrollDesktopToIndex(desktopActiveIdx + 1);
    }, 4500);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDesktopPaused, desktopActiveIdx, desktopCards.length]);

  useEffect(() => {
    if (isMobilePaused) return;
    const timer = setInterval(() => {
      scrollMobileToIndex(mobileActiveIdx + 1);
    }, 4500);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMobilePaused, mobileActiveIdx, mobileCards.length]);

  function handleDesktopScrollSync() {
    const track = desktopTrackRef.current;
    if (!track || track.clientWidth === 0) return;
    const idx = Math.round(track.scrollLeft / track.clientWidth);
    if (idx >= 0 && idx < desktopCards.length && idx !== desktopActiveIdx) {
      setDesktopActiveIdx(idx);
    }
  }

  function handleMobileScrollSync() {
    const track = mobileTrackRef.current;
    if (!track || track.children.length === 0) return;
    const firstChild = track.children[0] as HTMLElement;
    const step = firstChild.offsetWidth + 12;
    if (step <= 0) return;
    const idx = Math.round(track.scrollLeft / step);
    if (idx >= 0 && idx < mobileCards.length && idx !== mobileActiveIdx) {
      setMobileActiveIdx(idx);
    }
  }

  function getEffectivePrice(product: Product): number {
    return product.discount_price && product.discount_price > 0
      ? product.discount_price
      : product.price;
  }

  function getProductRating(product: Product) {
    const score =
      typeof product.rating === 'number' && !Number.isNaN(product.rating)
        ? product.rating
        : 4.8;
    const count =
      typeof product.rating_count === 'number' &&
      !Number.isNaN(product.rating_count)
        ? product.rating_count
        : 24;
    return { score, count };
  }

  const filteredAndSortedProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = products.filter((product) => {
      if (selectedCategory !== 'All' && product.category !== selectedCategory) {
        return false;
      }
      if (onlyBestsellers && !product.is_featured) {
        return false;
      }
      if (!q) return true;

      return (
        product.name.toLowerCase().includes(q) ||
        product.sku.toLowerCase().includes(q) ||
        product.title.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q)
      );
    });

    const sorted = [...filtered];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
    } else if (sortBy === 'featured') {
      sorted.sort(
        (a, b) => Number(Boolean(b.is_featured)) - Number(Boolean(a.is_featured))
      );
    }
    return sorted;
  }, [products, searchQuery, selectedCategory, onlyBestsellers, sortBy]);

  function openProductModal(product: Product) {
    setActiveProduct(product);
    setActiveImageIdx(0);
    setSelectedSize(product.sizes[0] || '');
    setSelectedColor(product.colors[0] || '');
  }

  function addToCart(product: Product, size: string, color: string) {
    if (!product.in_stock) return;
    const key = `${product.id}-${size}-${color}`;
    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      const next = existing
        ? prev.map((item) =>
            item.key === key ? { ...item, quantity: item.quantity + 1 } : item
          )
        : [...prev, { key, product, size, color, quantity: 1 }];
      writeCartToStorage(next);
      return next;
    });
    setActiveProduct(null);
    setIsCartOpen(true);
  }

  function updateCartQty(key: string, delta: number) {
    setCart((prev) => {
      const next = prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0);
      writeCartToStorage(next);
      return next;
    });
  }

  function clearCart() {
    setCart([]);
    writeCartToStorage([]);
  }

  function buildSingleProductWhatsAppUrl(
    product: Product,
    size: string,
    color: string
  ) {
    const price = getEffectivePrice(product).toLocaleString('en-IN');
    const message = [
      `Namaste Baxi's Vastrawali! I would like to inquire/order:`,
      `• Outfit: ${product.name} (${product.sku})`,
      size ? `• Size: ${size}` : null,
      color ? `• Color: ${color}` : null,
      `• Price: ₹${price}`,
      `Please confirm availability.`,
    ]
      .filter(Boolean)
      .join('\n');

    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  function buildBagWhatsAppUrl() {
    const lines = cart.map((item, idx) => {
      const lineTotal = (
        getEffectivePrice(item.product) * item.quantity
      ).toLocaleString('en-IN');
      return `${idx + 1}. ${item.product.name} (${item.product.sku}) | Size: ${item.size || 'Standard'} | Color: ${item.color || 'Default'} | Qty: ${item.quantity} — ₹${lineTotal}`;
    });

    const total = cartTotal.toLocaleString('en-IN');
    const message = [
      `Namaste Baxi's Vastrawali! I'd like to place an order for:`,
      ...lines,
      `Total Estimated Amount: ₹${total}`,
      `Please confirm stock and payment/pickup details.`,
    ].join('\n');

    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  const totalBagItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce(
    (sum, item) => sum + getEffectivePrice(item.product) * item.quantity,
    0
  );

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 flex flex-col">
      {/* Top Store Info Bar */}
      <div className="bg-stone-950 text-stone-300 text-xs py-2 px-4 border-b border-stone-800">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>Budhwar Peth, Tilakwadi, Belagavi 590006</span>
          </span>
          <div className="flex items-center gap-4">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-amber-300 transition"
            >
              <InstagramIcon className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>Instagram</span>
            </a>
            <a
              href="tel:9741441303"
              className="inline-flex items-center gap-1.5 hover:text-amber-300 transition"
            >
              <Phone className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>9741441303</span>
            </a>
             <a
              href="tel:9844232009"
              className="inline-flex items-center gap-1.5 hover:text-amber-300 transition"
            >
              <Phone className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>9844232009</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <Link href="/" className="flex flex-col">
            <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-stone-900">
              Baxi&apos;s Vastrawali
            </span>
            <span className="text-[11px] uppercase tracking-[0.2em] text-amber-800 font-medium">
              Belagavi Boutique
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-700">
            <a href="#catalog-grid" className="hover:text-amber-800 transition">
              Collection
            </a>
            <Link href="/about" className="hover:text-amber-800 transition">
              About Us
            </Link>
            <Link href="/terms" className="hover:text-amber-800 transition">
              Terms &amp; Conditions
            </Link>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-amber-800 transition"
            >
              <InstagramIcon className="w-4 h-4 text-amber-700" />
              <span>Instagram</span>
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <a
              href={GENERAL_CHAT_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat with us on WhatsApp"
              className="hidden sm:inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold transition"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat with Us</span>
            </a>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="Open shopping bag"
              className="relative inline-flex items-center gap-2 bg-stone-900 hover:bg-stone-800 text-white px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold transition cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 text-amber-400" />
              <span>Bag</span>
              {totalBagItems > 0 && (
                <span className="bg-amber-500 text-stone-950 font-bold text-xs px-2 py-0.5 rounded-full">
                  {totalBagItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile: Horizontally Scrollable Image-Only Offer Banners with Auto-Scroll */}
      <section
        aria-label="Mobile Offers and Deals of the Day"
        onTouchStart={() => setIsMobilePaused(true)}
        onTouchEnd={() => setIsMobilePaused(false)}
        className="md:hidden bg-stone-100 border-b border-stone-200 py-3.5"
      >
        <div
          ref={mobileTrackRef}
          onScroll={handleMobileScrollSync}
          className="flex gap-3 overflow-x-auto snap-x snap-mandatory px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {mobileCards.map((banner) => (
            <a
              key={`mobile-${banner.slot}`}
              href="#catalog-grid"
              onClick={() => {
                setSelectedCategory(banner.target_category || 'All');
                setOnlyBestsellers(Boolean(banner.only_bestsellers));
              }}
              className="relative w-[88vw] max-w-[360px] aspect-[21/10] shrink-0 snap-start rounded-2xl overflow-hidden border border-stone-200 bg-stone-900 shadow-sm block"
            >
              <img
                src={banner.image_url}
                alt={banner.alt_text || `Mobile Offer ${banner.slot}`}
                className="w-full h-full object-cover"
              />
            </a>
          ))}
        </div>
      </section>

      {/* Desktop: Single Full Card Horizontal Strip with Scroll Buttons & Auto-Scroll */}
      <section
        aria-label="Desktop Offers and Deals of the Day"
        onMouseEnter={() => setIsDesktopPaused(true)}
        onMouseLeave={() => setIsDesktopPaused(false)}
        className="hidden md:block bg-stone-100 border-b border-stone-200 py-5"
      >
        <div className="max-w-6xl mx-auto px-6">
          <div className="relative rounded-2xl overflow-hidden border border-stone-200 bg-stone-900 shadow-sm">
            <div
              ref={desktopTrackRef}
              onScroll={handleDesktopScrollSync}
              className="flex w-full overflow-x-auto snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {desktopCards.map((banner) => (
                <a
                  key={`desktop-${banner.slot}`}
                  href="#catalog-grid"
                  onClick={() => {
                    setSelectedCategory(banner.target_category || 'All');
                    setOnlyBestsellers(Boolean(banner.only_bestsellers));
                  }}
                  className="relative w-full aspect-[24/9] shrink-0 snap-start block"
                >
                  <img
                    src={banner.image_url}
                    alt={banner.alt_text || `Desktop Offer ${banner.slot}`}
                    className="w-full h-full object-cover"
                  />
                </a>
              ))}
            </div>

            <button
              type="button"
              onClick={() => scrollDesktopToIndex(desktopActiveIdx - 1)}
              aria-label="Previous deal banner"
              className="flex items-center justify-center w-10 h-10 rounded-full bg-black/55 hover:bg-black/80 text-white border border-white/20 absolute left-3 top-1/2 -translate-y-1/2 z-20 transition cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => scrollDesktopToIndex(desktopActiveIdx + 1)}
              aria-label="Next deal banner"
              className="flex items-center justify-center w-10 h-10 rounded-full bg-black/55 hover:bg-black/80 text-white border border-white/20 absolute right-3 top-1/2 -translate-y-1/2 z-20 transition cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 bg-black/35 px-3 py-1.5 rounded-full backdrop-blur-xs">
              {desktopCards.map((banner, idx) => (
                <button
                  key={`dot-${banner.slot}`}
                  type="button"
                  onClick={() => scrollDesktopToIndex(idx)}
                  aria-label={`View deal banner ${idx + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    desktopActiveIdx === idx
                      ? 'w-6 bg-amber-400'
                      : 'w-2 bg-white/60 hover:bg-white'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Catalog Controls & Grid */}
      <main
        id="catalog-grid"
        className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-6 sm:py-10 space-y-6"
      >
        {/* Search, Category Pills & Sort Bar */}
        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-stone-200 shadow-sm space-y-3.5">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search outfits by name, SKU (e.g. BV-104), or fabric..."
                className="w-full pl-10 pr-9 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-600"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 p-1 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <SlidersHorizontal className="w-4 h-4 text-stone-500 hidden sm:block" />
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(
                    e.target.value as
                      | 'featured'
                      | 'newest'
                      | 'price-asc'
                      | 'price-desc'
                  )
                }
                aria-label="Sort outfits"
                className="w-full sm:w-auto border border-stone-200 bg-stone-50 rounded-xl px-3 py-2.5 text-xs sm:text-sm font-medium text-stone-800"
              >
                <option value="featured">Sort: Featured First</option>
                <option value="newest">Sort: Newest Arrivals</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold shrink-0 border transition cursor-pointer ${
                  selectedCategory === category
                    ? 'bg-stone-900 text-white border-stone-900'
                    : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                }`}
              >
                {category}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setOnlyBestsellers((prev) => !prev)}
              className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-semibold shrink-0 border transition cursor-pointer ${
                onlyBestsellers
                  ? 'bg-amber-600 text-white border-amber-600'
                  : 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100'
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              <span>Bestsellers Only</span>
            </button>
          </div>
        </div>

        {/* Product Grid: 2 Columns on Mobile, 3 Columns on Desktop */}
        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-8">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="bg-white rounded-xl sm:rounded-2xl border border-stone-200 overflow-hidden animate-pulse"
              >
                <div className="aspect-[3/4] bg-stone-200" />
                <div className="p-3 sm:p-5 space-y-2.5">
                  <div className="h-3 bg-stone-200 rounded w-1/3" />
                  <div className="h-4 bg-stone-200 rounded w-3/4" />
                  <div className="h-4 bg-stone-200 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredAndSortedProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center space-y-3">
            <p className="font-serif text-xl font-bold text-stone-800">
              No outfits match your current filters
            </p>
            <p className="text-sm text-stone-500">
              Try clearing your search or switching back to all categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setOnlyBestsellers(false);
              }}
              className="inline-flex items-center gap-2 bg-stone-900 text-white text-xs font-semibold px-4 py-2.5 rounded-full hover:bg-stone-800 cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-8">
            {filteredAndSortedProducts.map((product) => {
              const rating = getProductRating(product);

              return (
                <div
                  key={product.id}
                  onClick={() => openProductModal(product)}
                  className="group bg-white rounded-xl sm:rounded-2xl overflow-hidden border border-stone-200 shadow-sm hover:shadow-md transition cursor-pointer flex flex-col"
                >
                  <div className="relative aspect-[3/4] bg-stone-200 overflow-hidden">
                    <img
                      src={product.images[0] || '/placeholder.png'}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute top-2 left-2 sm:top-3 sm:left-3 flex flex-wrap gap-1 sm:gap-1.5 pr-2">
                      <span className="bg-white/90 backdrop-blur px-2 py-0.5 sm:px-3 sm:py-1 rounded-full text-[10px] sm:text-xs font-medium text-stone-800">
                        {product.category}
                      </span>
                      {product.is_featured && (
                        <span className="inline-flex items-center gap-1 bg-amber-600 text-white px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-semibold shadow-sm">
                          <Award className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                          <span>Bestseller</span>
                        </span>
                      )}
                    </div>
                    {!product.in_stock && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <span className="bg-red-600 text-white px-3 py-1 sm:px-4 rounded-full text-xs sm:text-sm font-semibold">
                          Sold Out
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-3 sm:p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="text-[10px] sm:text-[11px] font-mono text-stone-400">
                          {product.sku}
                        </span>
                        <div
                          aria-label={`Rated ${rating.score} out of 5 from ${rating.count} reviews`}
                          className="inline-flex items-center gap-0.5 sm:gap-1 text-[10px] sm:text-xs font-semibold text-stone-800 bg-amber-50 border border-amber-200/80 px-1.5 sm:px-2 py-0.5 rounded-full"
                        >
                          <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-amber-500 text-amber-500" />
                          <span>{rating.score.toFixed(1)}</span>
                          <span className="hidden sm:inline text-stone-400 font-normal">
                            ({rating.count})
                          </span>
                        </div>
                      </div>
                      <h2 className="font-serif text-sm sm:text-xl font-bold text-stone-900 line-clamp-2 sm:line-clamp-1 leading-snug">
                        {product.name}
                      </h2>
                      <p className="text-xs sm:text-sm text-stone-500 line-clamp-1 mt-0.5">
                        {product.title}
                      </p>
                    </div>

                    <div className="mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-stone-100 space-y-2">
                      <div className="flex items-baseline justify-between gap-1.5">
                        <div className="flex items-baseline gap-1.5 sm:gap-2">
                          <span className="text-sm sm:text-lg font-bold text-stone-900">
                            ₹{getEffectivePrice(product).toLocaleString('en-IN')}
                          </span>
                          {product.discount_price && (
                            <span className="text-[11px] sm:text-sm text-stone-400 line-through">
                              ₹{product.price.toLocaleString('en-IN')}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] sm:text-xs font-medium text-stone-500">
                          <span className="sm:hidden">View →</span>
                          <span className="hidden sm:inline">Options →</span>
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setTryOnProduct(product);
                        }}
                        className="w-full inline-flex items-center justify-center gap-1.5 text-[11px] sm:text-xs font-semibold text-stone-900 bg-amber-100 hover:bg-amber-200 border border-amber-300 py-1.5 px-2.5 rounded-lg transition cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                        <span>Try on Me</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-stone-950 text-stone-400 border-t border-stone-800 mt-12 pb-20 sm:pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
          <div>
            <h3 className="font-serif text-lg font-bold text-white mb-2">
              Baxi&apos;s Vastrawali
            </h3>
            <p className="text-xs leading-relaxed text-stone-400">
              Curated ethnic wear, festive luxury, and everyday apparel in the
              heart of Belagavi. Order online via WhatsApp or visit our boutique
              in person.
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-4">
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-stone-900 hover:bg-stone-800 border border-stone-700 px-3 py-2 rounded-full transition"
              >
                <InstagramIcon className="w-3.5 h-3.5 text-amber-400" />
                <span>Follow on Instagram</span>
              </a>
              <a
                href={GENERAL_CHAT_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-600 px-3 py-2 rounded-full transition"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Chat with Us</span>
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-2">Store &amp; Contact</h4>
            <p className="text-xs leading-relaxed">
              Budhwar Peth, Tilakwadi, Belagavi, Karnataka 590006
            </p>
            <p className="text-xs mt-1">Phone: 0831 242 3878</p>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-2">Quick Links</h4>
            <ul className="space-y-1.5 text-xs">
              <li>
                <Link href="/about" className="hover:text-amber-400 transition">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-amber-400 transition">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-amber-400 transition"
                >
                  Instagram Updates
                </a>
              </li>
            </ul>
          </div>
        </div>
      </footer>

      {/* Floating Bottom-Right Instagram & Chat With Us Bar */}
      <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2.5">
        <a
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Follow Baxi's Vastrawali on Instagram"
          title="Follow us on Instagram"
          className="w-11 h-11 rounded-full bg-stone-900 hover:bg-stone-800 text-amber-400 border border-stone-700 shadow-lg flex items-center justify-center transition"
        >
          <InstagramIcon className="w-5 h-5" />
        </a>
        <a
          href={GENERAL_CHAT_WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with us on WhatsApp"
          className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs sm:text-sm px-4 py-3 rounded-full shadow-lg transition"
        >
          <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" />
          <span>Chat with Us</span>
        </a>
      </div>

      {/* Session-Only AI Try-On Modal */}
      <TryOnModal
        product={tryOnProduct}
        onClose={() => setTryOnProduct(null)}
        onAddToBag={(prod) =>
          addToCart(prod, prod.sizes[0] || '', prod.colors[0] || '')
        }
        whatsappUrl={
          tryOnProduct
            ? buildSingleProductWhatsAppUrl(
                tryOnProduct,
                tryOnProduct.sizes[0] || '',
                tryOnProduct.colors[0] || ''
              )
            : '#'
        }
      />

      {/* Product Detail Modal */}
      {activeProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
          onClick={() => setActiveProduct(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-stone-200 grid grid-cols-1 md:grid-cols-2"
          >
            {/* Gallery */}
            <div className="bg-stone-100 p-4 flex flex-col justify-between">
              <div className="aspect-[3/4] rounded-xl overflow-hidden bg-stone-200">
                <img
                  src={
                    activeProduct.images[activeImageIdx] ||
                    activeProduct.images[0] ||
                    '/placeholder.png'
                  }
                  alt={activeProduct.name}
                  className="w-full h-full object-cover"
                />
              </div>

              {activeProduct.images.length > 1 && (
                <div className="flex gap-2 mt-3 overflow-x-auto">
                  {activeProduct.images.map((imgUrl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      className={`w-14 h-16 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer ${
                        activeImageIdx === idx
                          ? 'border-amber-600'
                          : 'border-transparent opacity-70'
                      }`}
                    >
                      <img
                        src={imgUrl}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Details & Actions */}
            <div className="p-5 sm:p-6 flex flex-col justify-between space-y-5">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-mono text-stone-400">
                      {activeProduct.sku} • {activeProduct.category}
                    </span>
                    <h2 className="font-serif text-2xl font-bold text-stone-900 mt-0.5">
                      {activeProduct.name}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveProduct(null)}
                    aria-label="Close modal"
                    className="p-1.5 rounded-full hover:bg-stone-100 text-stone-500 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <p className="text-sm text-stone-600 mt-1">
                  {activeProduct.title}
                </p>

                <div className="flex items-baseline gap-2.5 mt-3">
                  <span className="text-2xl font-bold text-stone-900">
                    ₹{getEffectivePrice(activeProduct).toLocaleString('en-IN')}
                  </span>
                  {activeProduct.discount_price && (
                    <span className="text-sm text-stone-400 line-through">
                      ₹{activeProduct.price.toLocaleString('en-IN')}
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed mt-3">
                  {activeProduct.description}
                </p>

                {/* Sizes */}
                {activeProduct.sizes.length > 0 && (
                  <div className="mt-4">
                    <label className="block text-xs font-bold uppercase text-stone-500 mb-1.5">
                      Select Size
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {activeProduct.sizes.map((size) => (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setSelectedSize(size)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                            selectedSize === size
                              ? 'bg-stone-900 text-white border-stone-900'
                              : 'bg-stone-50 text-stone-700 border-stone-300 hover:bg-stone-100'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Colors */}
                {activeProduct.colors.length > 0 && (
                  <div className="mt-4">
                    <label className="block text-xs font-bold uppercase text-stone-500 mb-1.5">
                      Select Color
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {activeProduct.colors.map((color) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setSelectedColor(color)}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                            selectedColor === color
                              ? 'bg-amber-50 text-amber-900 border-amber-600'
                              : 'bg-stone-50 text-stone-700 border-stone-300 hover:bg-stone-100'
                          }`}
                        >
                          {selectedColor === color && (
                            <Check className="w-3.5 h-3.5 text-amber-700" />
                          )}
                          <span>{color}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* CTA Buttons */}
              <div className="space-y-2.5 pt-3 border-t border-stone-200">
                <button
                  type="button"
                  onClick={() => {
                    const target = activeProduct;
                    setActiveProduct(null);
                    setTryOnProduct(target);
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 bg-amber-100 hover:bg-amber-200 text-stone-900 border border-amber-300 font-semibold py-2.5 rounded-xl text-sm transition cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-amber-700" />
                  <span>Try on Me with AI</span>
                </button>

                {activeProduct.in_stock ? (
                  <>
                    <a
                      href={buildSingleProductWhatsAppUrl(
                        activeProduct,
                        selectedSize,
                        selectedColor
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3 rounded-xl text-sm transition"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Book on WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        addToCart(activeProduct, selectedSize, selectedColor)
                      }
                      className="w-full inline-flex items-center justify-center gap-2 bg-stone-900 hover:bg-stone-800 text-white font-semibold py-3 rounded-xl text-sm transition cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4 text-amber-400" />
                      <span>Add to Shopping Bag</span>
                    </button>
                  </>
                ) : (
                  <div className="w-full text-center bg-red-50 border border-red-200 text-red-700 font-semibold py-3 rounded-xl text-sm">
                    Currently Out of Stock
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Shopping Bag Drawer */}
      {isCartOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end"
          onClick={() => setIsCartOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md h-full flex flex-col justify-between p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-4 border-b border-stone-200">
              <h2 className="font-serif text-xl font-bold">
                Your Bag ({totalBagItems})
              </h2>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                aria-label="Close bag"
                className="p-1.5 rounded-full hover:bg-stone-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-3">
              {cart.length === 0 ? (
                <p className="text-sm text-stone-500 text-center py-12">
                  Your shopping bag is empty. Tap any outfit to add it.
                </p>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.key}
                    className="flex gap-3 p-3 rounded-xl border border-stone-200 bg-stone-50"
                  >
                    <img
                      src={item.product.images[0] || '/placeholder.png'}
                      alt={item.product.name}
                      className="w-16 h-20 object-cover rounded-lg shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm truncate">
                        {item.product.name}
                      </p>
                      <p className="text-xs text-stone-500">
                        {item.product.sku}
                        {item.size ? ` • Size: ${item.size}` : ''}
                        {item.color ? ` • ${item.color}` : ''}
                      </p>
                      <p className="text-sm font-bold text-stone-900 mt-1">
                        ₹
                        {(
                          getEffectivePrice(item.product) * item.quantity
                        ).toLocaleString('en-IN')}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.key, -1)}
                          className="w-6 h-6 rounded border border-stone-300 bg-white text-xs font-bold cursor-pointer"
                        >
                          -
                        </button>
                        <span className="text-xs font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.key, 1)}
                          className="w-6 h-6 rounded border border-stone-300 bg-white text-xs font-bold cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="pt-4 border-t border-stone-200 space-y-2.5">
                <div className="flex items-center justify-between text-base font-bold">
                  <span>Estimated Total</span>
                  <span>₹{cartTotal.toLocaleString('en-IN')}</span>
                </div>
                <a
                  href={buildBagWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3 rounded-xl text-sm transition"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Send Order on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={clearCart}
                  className="w-full text-xs font-semibold text-stone-500 hover:text-red-600 py-1.5 transition cursor-pointer"
                >
                  Clear Shopping Bag
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}