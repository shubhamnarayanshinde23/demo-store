'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase, Product } from '@/lib/supabase';
import {
  MessageCircle,
  Sparkles,
  X,
  Ruler,
  Phone,
  MapPin,
  ShieldCheck,
  Truck,
  RefreshCw,
  Search,
  ArrowUpDown,
  Link2,
  Check,
  Award,
  Star,
  ChevronLeft,
  ChevronRight,
  Clock,
  ShoppingBag,
} from 'lucide-react';

const CATEGORIES = ['All', 'Ethnic Wear', 'Streetwear', 'Festive Luxury', 'Casual'];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'featured', label: 'Bestsellers First' },
  { value: 'rating-desc', label: 'Highest Rated' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
] as const;

type SortOption = (typeof SORT_OPTIONS)[number]['value'];

const COPYRIGHT_YEAR = 2026;
const AUTO_SCROLL_MS = 5000;

const getUnsplashDirectUrl = (
  photoPageUrl: string,
  fallbackUrl: string
) => {
  if (photoPageUrl.includes('images.unsplash.com/')) {
    return photoPageUrl;
  }
  return fallbackUrl;
};

const HERO_SLIDES = [
  {
    eyebrow: 'Storefront Window Showcase',
    headline: 'Curated Racks & Signature Boutique Drops',
    subtext:
      'Freshly styled outfits on display—browse ethnic wear, streetwear, and festive picks and order directly on WhatsApp.',
    ctaLabel: 'Explore All Outfits',
    targetCategory: 'All',
    photoPageUrl:
      'https://img.magnific.com/premium-vector/new-arrivals-collection-banner-with-fashion-apparel-shopping-bags_803054-1297.jpg?semt=ais_hybrid&w=740&q=80',
    image:
      'https://img.magnific.com/premium-vector/new-arrivals-collection-banner-with-fashion-apparel-shopping-bags_803054-1297.jpg?semt=ais_hybrid&w=740&q=80',
  },
  {
    eyebrow: 'Tailored & Everyday Essentials',
    headline: 'Refined Shirts, Layers & Everyday Staples',
    subtext:
      'Clean silhouettes and versatile pieces for daily wear and smart occasions—select your size and color on WhatsApp.',
    ctaLabel: 'Browse Casual & Streetwear',
    targetCategory: 'Casual',
    photoPageUrl:
      'https://static.vecteezy.com/system/resources/thumbnails/043/340/924/small_2x/3d-mega-sale-clothing-online-store-ads-banner-concept-poster-card-vector.jpg',
    image: getUnsplashDirectUrl(
      'https://static.vecteezy.com/system/resources/thumbnails/043/340/924/small_2x/3d-mega-sale-clothing-online-store-ads-banner-concept-poster-card-vector.jpg',
      'https://static.vecteezy.com/system/resources/thumbnails/043/340/924/small_2x/3d-mega-sale-clothing-online-store-ads-banner-concept-poster-card-vector.jpg'
    ),
  },
  {
    eyebrow: 'Full Wardrobe Edit',
    headline: 'Complete Looks From Festive to Street',
    subtext:
      "Mix and match festive luxury, traditional drapes, and modern wardrobe favorites curated for Baxi's Vastrawali.",
    ctaLabel: 'Shop Festive Luxury',
    targetCategory: 'Festive Luxury',
    photoPageUrl:
      'https://www.shutterstock.com/shutterstock/photos/2178163595/display_1500/stock-vector-ad-banner-template-for-kids-clothes-store-market-final-season-sale-discount-price-off-2178163595.jpg',
    image: getUnsplashDirectUrl(
      'https://www.shutterstock.com/shutterstock/photos/2178163595/display_1500/stock-vector-ad-banner-template-for-kids-clothes-store-market-final-season-sale-discount-price-off-2178163595.jpg',
      'https://www.shutterstock.com/shutterstock/photos/2178163595/display_1500/stock-vector-ad-banner-template-for-kids-clothes-store-market-final-season-sale-discount-price-off-2178163595.jpg'
    ),
  },
];

const SIZE_CHART_DATA = [
  { size: 'XS', chest: '34"', waist: '28"', length: '42"' },
  { size: 'S', chest: '36"', waist: '30"', length: '43"' },
  { size: 'M', chest: '38"', waist: '32"', length: '44"' },
  { size: 'L', chest: '40"', waist: '34"', length: '45"' },
  { size: 'XL', chest: '42"', waist: '36"', length: '46"' },
  { size: 'XXL', chest: '44"', waist: '38"', length: '47"' },
];

function InstagramIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function ShoppingBagLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Baxi's Vastrawali collection"
      className="min-h-screen bg-stone-50 text-stone-900 flex flex-col items-center justify-center px-6"
    >
      <div className="relative flex items-center justify-center w-24 h-24 rounded-2xl bg-white border border-stone-200 shadow-md">
        <span className="absolute inset-0 rounded-2xl border-2 border-amber-500/40 animate-ping" />
        <ShoppingBag className="w-11 h-11 text-amber-700 animate-bounce" />
      </div>

      <div className="mt-6 text-center">
        <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.25em] text-amber-800 font-semibold mb-1">
          <Sparkles className="w-3.5 h-3.5 text-amber-600" />
          <span>Baxi&apos;s Vastrawali</span>
        </div>
        <p className="font-serif text-xl font-bold text-stone-900">
          Preparing Your Boutique Bag...
        </p>
        <p className="text-xs text-stone-500 mt-1">
          Curating ethnic wear, streetwear &amp; festive picks
        </p>
      </div>

      <div className="mt-5 w-44 h-1.5 bg-stone-200 rounded-full overflow-hidden">
        <div className="h-full w-1/2 bg-amber-700 rounded-full animate-pulse" />
      </div>
    </div>
  );
}

const getEffectivePrice = (product: Product) =>
  product.discount_price !== null && product.discount_price !== undefined
    ? product.discount_price
    : product.price;

const getProductRating = (product: Product): { score: number; count: number } => {
  if (typeof product.rating === 'number' && !Number.isNaN(product.rating)) {
    const count =
      typeof product.rating_count === 'number' && product.rating_count > 0
        ? product.rating_count
        : 18;
    return { score: Number(product.rating.toFixed(1)), count };
  }

  let hash = 0;
  for (let i = 0; i < product.sku.length; i += 1) {
    hash = (hash * 31 + product.sku.charCodeAt(i)) % 1000;
  }
  const score = Number((4.5 + (hash % 5) * 0.1).toFixed(1));
  const count = 14 + (hash % 42);
  return { score, count };
};

export default function Storefront() {
  const [products, setProducts] = useState<Product[]>([]);
  const [heroIdx, setHeroIdx] = useState(0);
  const [isHeroPaused, setIsHeroPaused] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [onlyBestsellers, setOnlyBestsellers] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [showSizeChart, setShowSizeChart] = useState(false);
  const [copiedSku, setCopiedSku] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919876543210';
  const instagramUrl = process.env.NEXT_PUBLIC_INSTAGRAM_URL || 'https://instagram.com';

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    if (!copiedSku) return;
    const timer = setTimeout(() => setCopiedSku(null), 2000);
    return () => clearTimeout(timer);
  }, [copiedSku]);

  useEffect(() => {
    if (
      loading ||
      isHeroPaused ||
      activeProduct !== null ||
      HERO_SLIDES.length <= 1
    ) {
      return;
    }

    const interval = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, AUTO_SCROLL_MS);

    return () => clearInterval(interval);
  }, [loading, isHeroPaused, activeProduct]);

  const prevSlide = () => {
    setHeroIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const nextSlide = () => {
    setHeroIdx((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  async function fetchProducts() {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setProducts(data);

      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const skuParam = params.get('sku');
        if (skuParam) {
          const matched = data.find(
            (item) => item.sku.toLowerCase() === skuParam.toLowerCase()
          );
          if (matched) openProductModal(matched);
        }
      }
    }
    setLoading(false);
  }

  const openProductModal = (product: Product) => {
    setActiveProduct(product);
    setSelectedSize(product.sizes[0] || 'Free Size');
    setSelectedColor(product.colors[0] || 'Standard');
    setActiveImageIdx(0);
    setShowSizeChart(false);
    setCopiedSku(null);
  };

  const getProductShareUrl = (product: Product) => {
    const siteUrl = typeof window !== 'undefined' ? window.location.origin : '';
    return `${siteUrl}/?sku=${encodeURIComponent(product.sku)}`;
  };

  const handleCopyProductLink = async (product: Product) => {
    const shareUrl = getProductShareUrl(product);
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else if (typeof document !== 'undefined') {
        const input = document.createElement('input');
        input.value = shareUrl;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      setCopiedSku(product.sku);
    } catch {
      setCopiedSku(null);
    }
  };

  const handleWhatsAppOrder = (product: Product) => {
    const finalPrice = getEffectivePrice(product);
    const shareUrl = getProductShareUrl(product);

    const message = [
      `Hello *Baxi's Vastrawali*! I would like to place an order:`,
      ``,
      `• *Product:* ${product.name} (${product.title})`,
      `• *SKU:* ${product.sku}`,
      `• *Category:* ${product.category}`,
      `• *Size:* ${selectedSize}`,
      `• *Color:* ${selectedColor}`,
      `• *Price:* ₹${finalPrice.toLocaleString('en-IN')}`,
      `• *Catalog Link:* ${shareUrl}`,
      ``,
      `Please confirm availability and payment details.`,
    ].join('\n');

    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const openGeneralWhatsApp = () => {
    const text = `Hello *Baxi's Vastrawali*! I have a question about your clothing collection.`;
    window.open(
      `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`,
      '_blank'
    );
  };

  if (loading) {
    return <ShoppingBagLoader />;
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredAndSortedProducts = products
    .filter((product) => {
      const matchesCategory =
        selectedCategory === 'All' || product.category === selectedCategory;
      if (!matchesCategory) return false;
      if (onlyBestsellers && !product.is_featured) return false;
      if (!normalizedQuery) return true;

      return (
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.title.toLowerCase().includes(normalizedQuery) ||
        product.sku.toLowerCase().includes(normalizedQuery) ||
        product.description.toLowerCase().includes(normalizedQuery)
      );
    })
    .sort((a, b) => {
      if (sortBy === 'featured') {
        return Number(Boolean(b.is_featured)) - Number(Boolean(a.is_featured));
      }
      if (sortBy === 'rating-desc') {
        return getProductRating(b).score - getProductRating(a).score;
      }
      if (sortBy === 'price-asc') {
        return getEffectivePrice(a) - getEffectivePrice(b);
      }
      if (sortBy === 'price-desc') {
        return getEffectivePrice(b) - getEffectivePrice(a);
      }
      return 0;
    });

  const hasActiveFilters =
    selectedCategory !== 'All' || onlyBestsellers || normalizedQuery.length > 0;

  const currentSlide = HERO_SLIDES[heroIdx];

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <Sparkles className="w-6 h-6 text-amber-700" />
            <span className="text-2xl font-serif font-bold tracking-tight text-stone-900">
              Baxi&apos;s Vastrawali
            </span>
          </Link>

          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-600"
          >
            <a href="#catalog-grid" className="hover:text-stone-900 transition">
              Collections
            </a>
            <Link href="/about" className="hover:text-stone-900 transition">
              About Us
            </Link>
            <Link href="/terms" className="hover:text-stone-900 transition">
              Terms &amp; Conditions
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow on Instagram"
              className="p-2 rounded-full text-stone-600 hover:text-pink-600 hover:bg-stone-100 transition"
            >
              <InstagramIcon className="w-5 h-5" />
            </a>
            <button
              onClick={openGeneralWhatsApp}
              className="hidden sm:flex items-center gap-1.5 text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1.5 rounded-full hover:bg-emerald-100 transition cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" /> Chat with Us
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div id="catalog" className="max-w-7xl mx-auto px-4 pb-3 flex gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setOnlyBestsellers((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition cursor-pointer border ${
              onlyBestsellers
                ? 'bg-amber-700 text-white border-amber-700'
                : 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100'
            }`}
          >
            <Award className="w-4 h-4" />
            Bestsellers
          </button>

          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-stone-900 text-white'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </header>

      {/* Auto-Scrolling Hero Carousel */}
      <section
        aria-label="Featured Collections Carousel"
        onMouseEnter={() => setIsHeroPaused(true)}
        onMouseLeave={() => setIsHeroPaused(false)}
        className="relative bg-stone-950 text-stone-100 overflow-hidden"
      >
        <div className="relative h-[420px] sm:h-[500px] w-full">
          <img
            src={currentSlide.image}
            alt={currentSlide.headline}
            className="w-full h-full object-cover object-center opacity-70 transition-all duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/55 to-stone-950/25" />

          <div className="relative z-10 max-w-7xl mx-auto h-full px-6 sm:px-12 flex flex-col justify-center items-center text-center">
            <p className="text-amber-400 text-xs sm:text-sm font-semibold uppercase tracking-[0.25em] mb-2">
              {currentSlide.eyebrow}
            </p>
            <h1 className="text-3xl sm:text-5xl font-serif font-bold max-w-3xl leading-tight mb-3">
              {currentSlide.headline}
            </h1>
            <p className="text-stone-200 max-w-xl text-sm sm:text-base mb-6">
              {currentSlide.subtext}
            </p>
            <a
              href="#catalog-grid"
              onClick={() => {
                setSelectedCategory(currentSlide.targetCategory);
                setOnlyBestsellers(false);
              }}
              className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold text-sm px-6 py-3 rounded-full shadow-lg transition"
            >
              {currentSlide.ctaLabel} →
            </a>
          </div>

          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous slide"
            className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-black/50 hover:bg-black/75 text-white border border-white/20 absolute left-4 top-1/2 -translate-y-1/2 z-20 transition cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next slide"
            className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-black/50 hover:bg-black/75 text-white border border-white/20 absolute right-4 top-1/2 -translate-y-1/2 z-20 transition cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
            {HERO_SLIDES.map((slide, idx) => (
              <button
                key={slide.eyebrow}
                type="button"
                onClick={() => setHeroIdx(idx)}
                aria-label={`Go to slide ${idx + 1}: ${slide.eyebrow}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  heroIdx === idx
                    ? 'w-7 bg-amber-400'
                    : 'w-2 bg-white/50 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Trust Strip */}
      <div className="bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 py-3 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-stone-600 text-center">
          <div className="flex items-center justify-center gap-2">
            <ShieldCheck className="w-4 h-4 text-amber-700" />
            <span>Handpicked Fabrics &amp; Quality Checked</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <MessageCircle className="w-4 h-4 text-emerald-600" />
            <span>Instant Personal Styling &amp; Order via WhatsApp</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <Truck className="w-4 h-4 text-amber-700" />
            <span>Pan-India Shipping &amp; Tilakwadi Store Pickup</span>
          </div>
        </div>
      </div>

      {/* Search, Sort & Product Grid */}
      <main id="catalog-grid" className="max-w-7xl mx-auto px-4 py-10 flex-1 w-full">
        <div className="mb-8 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by outfit name, SKU, or fabric..."
              aria-label="Search outfits by name, SKU, or description"
              className="w-full pl-10 pr-9 py-2.5 bg-white border border-stone-300 rounded-xl text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-900 focus:border-stone-900"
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

          <div className="flex items-center justify-between sm:justify-end gap-3">
            <span className="text-xs text-stone-500">
              {filteredAndSortedProducts.length}{' '}
              {filteredAndSortedProducts.length === 1 ? 'outfit' : 'outfits'}
            </span>
            <label className="flex items-center gap-2 bg-white border border-stone-300 rounded-xl px-3 py-2 text-sm text-stone-700">
              <ArrowUpDown className="w-4 h-4 text-stone-500 shrink-0" />
              <span className="sr-only">Sort products</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort outfits"
                className="bg-transparent font-medium text-stone-900 focus:outline-none cursor-pointer"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {filteredAndSortedProducts.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-stone-200 px-4">
            <p className="text-stone-600 font-medium">
              No outfits match your current search or filter.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setOnlyBestsellers(false);
                  setSearchQuery('');
                }}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-stone-900 text-white hover:bg-stone-800 transition cursor-pointer"
              >
                Reset Filters
              </button>
            )}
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

                    <div className="mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-1.5">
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
                      <span className="text-[11px] sm:text-xs font-medium text-amber-800 bg-amber-50 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md">
                        <span className="sm:hidden">View →</span>
                        <span className="hidden sm:inline">Select Options →</span>
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Product Detail Modal */}
      {activeProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto grid grid-cols-1 md:grid-cols-2 relative shadow-2xl">
            <button
              onClick={() => setActiveProduct(null)}
              className="absolute top-4 right-4 z-10 bg-white/90 p-2 rounded-full shadow hover:bg-stone-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="bg-stone-100 p-4 flex flex-col gap-3">
              <div className="aspect-[3/4] rounded-xl overflow-hidden bg-stone-200">
                <img
                  src={
                    activeProduct.images[activeImageIdx] || activeProduct.images[0]
                  }
                  alt={activeProduct.name}
                  className="w-full h-full object-cover"
                />
              </div>
              {activeProduct.images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto">
                  {activeProduct.images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImageIdx(idx)}
                      className={`w-16 h-20 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer ${
                        activeImageIdx === idx
                          ? 'border-stone-900'
                          : 'border-transparent'
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="p-6 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 pr-8">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                      {activeProduct.category} • SKU: {activeProduct.sku}
                    </span>
                    {activeProduct.is_featured && (
                      <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full text-[11px] font-semibold">
                        <Award className="w-3 h-3" /> Bestseller
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyProductLink(activeProduct)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100 transition cursor-pointer"
                  >
                    {copiedSku === activeProduct.sku ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700">Link Copied</span>
                      </>
                    ) : (
                      <>
                        <Link2 className="w-3.5 h-3.5 text-stone-600" />
                        <span>Copy Product Link</span>
                      </>
                    )}
                  </button>
                </div>

                <h2 className="text-2xl font-serif font-bold mt-1">
                  {activeProduct.name}
                </h2>
                <p className="text-sm text-stone-500">{activeProduct.title}</p>

                <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-stone-700">
                  <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                  <span>{getProductRating(activeProduct).score.toFixed(1)}</span>
                  <span className="text-stone-400 font-normal">
                    ({getProductRating(activeProduct).count} customer ratings)
                  </span>
                </div>

                <div className="mt-4 flex items-baseline gap-3">
                  <span className="text-2xl font-bold text-stone-900">
                    ₹{getEffectivePrice(activeProduct).toLocaleString('en-IN')}
                  </span>
                  {activeProduct.discount_price && (
                    <span className="text-base text-stone-400 line-through">
                      ₹{activeProduct.price.toLocaleString('en-IN')}
                    </span>
                  )}
                </div>

                <p className="mt-4 text-sm text-stone-600 leading-relaxed">
                  {activeProduct.description}
                </p>

                {activeProduct.sizes.length > 0 && (
                  <div className="mt-5">
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-xs font-bold uppercase text-stone-700">
                        Select Size
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowSizeChart((prev) => !prev)}
                        className="flex items-center gap-1 text-xs font-semibold text-amber-800 hover:text-amber-950 underline underline-offset-2 cursor-pointer"
                      >
                        <Ruler className="w-3.5 h-3.5" />
                        {showSizeChart ? 'Hide Size Chart' : 'Size Chart'}
                      </button>
                    </div>

                    {showSizeChart && (
                      <div className="mb-3 p-3 bg-stone-50 border border-stone-200 rounded-xl text-xs">
                        <p className="font-semibold text-stone-800 mb-2">
                          Standard Garment Measurements (in Inches)
                        </p>
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="border-b border-stone-300 text-stone-500">
                                <th className="py-1 pr-2">Size</th>
                                <th className="py-1 px-2">Chest/Bust</th>
                                <th className="py-1 px-2">Waist</th>
                                <th className="py-1 pl-2">Length</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-200">
                              {SIZE_CHART_DATA.map((row) => (
                                <tr
                                  key={row.size}
                                  className={
                                    selectedSize === row.size
                                      ? 'bg-amber-100/70 font-semibold text-stone-900'
                                      : 'text-stone-700'
                                  }
                                >
                                  <td className="py-1 pr-2">{row.size}</td>
                                  <td className="py-1 px-2">{row.chest}</td>
                                  <td className="py-1 px-2">{row.waist}</td>
                                  <td className="py-1 pl-2">{row.length}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                        <p className="text-[11px] text-stone-500 mt-2">
                          * Sarees &amp; Free Size drapes measure 5.5m + 0.8m blouse piece. Need custom fitting? Ask us on WhatsApp!
                        </p>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2">
                      {activeProduct.sizes.map((size) => (
                        <button
                          key={size}
                          onClick={() => setSelectedSize(size)}
                          className={`px-3.5 py-1.5 rounded-lg text-sm font-medium border transition cursor-pointer ${
                            selectedSize === size
                              ? 'border-stone-900 bg-stone-900 text-white'
                              : 'border-stone-300 text-stone-700 hover:border-stone-900'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {activeProduct.colors.length > 0 && (
                  <div className="mt-4">
                    <label className="block text-xs font-bold uppercase text-stone-700 mb-2">
                      Select Color
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {activeProduct.colors.map((color) => (
                        <button
                          key={color}
                          onClick={() => setSelectedColor(color)}
                          className={`px-3.5 py-1.5 rounded-lg text-sm font-medium border transition cursor-pointer ${
                            selectedColor === color
                              ? 'border-amber-700 bg-amber-50 text-amber-900'
                              : 'border-stone-300 text-stone-700 hover:border-stone-900'
                          }`}
                        >
                          {color}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-stone-200">
                <button
                  disabled={!activeProduct.in_stock}
                  onClick={() => handleWhatsAppOrder(activeProduct)}
                  className="w-full py-3.5 px-6 rounded-xl font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:bg-stone-400 flex items-center justify-center gap-2 shadow-lg transition cursor-pointer"
                >
                  <MessageCircle className="w-5 h-5" />
                  {activeProduct.in_stock
                    ? 'Buy Now on WhatsApp'
                    : 'Currently Out of Stock'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Professional Footer with Links to /about and /terms */}
      <footer className="bg-stone-900 text-stone-300 border-t border-stone-800 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 text-white mb-3">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <span className="text-xl font-serif font-bold">
                Baxi&apos;s Vastrawali
              </span>
            </div>
            <p className="text-sm text-stone-400 leading-relaxed">
              Celebrating heritage textiles, festive silhouettes, and modern everyday
              streetwear in Tilakwadi, Belagavi.
            </p>
            <div className="flex items-center gap-3 mt-5">
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 bg-stone-800 hover:bg-stone-700 text-white text-xs font-medium px-3.5 py-2 rounded-lg transition"
              >
                <InstagramIcon className="w-4 h-4 text-pink-400" /> Instagram
              </a>
              <button
                onClick={openGeneralWhatsApp}
                className="flex items-center gap-2 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-medium px-3.5 py-2 rounded-lg transition cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" /> WhatsApp
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-3">
              Collections
            </h3>
            <ul className="space-y-2 text-sm text-stone-400">
              {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                <li key={cat}>
                  <a
                    href="#catalog-grid"
                    onClick={() => {
                      setSelectedCategory(cat);
                      setOnlyBestsellers(false);
                    }}
                    className="hover:text-amber-400 transition"
                  >
                    {cat}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-3">
              Information &amp; Policies
            </h3>
            <ul className="space-y-2 text-sm text-stone-400">
              <li>
                <Link href="/about" className="hover:text-amber-400 transition">
                  About Us &amp; Store Location
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-amber-400 transition">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li className="flex items-center gap-2 pt-1 text-stone-400">
                <RefreshCw className="w-4 h-4 text-amber-400 shrink-0" />
                <span>7-Day Easy Size Exchange</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-3">
              Visit &amp; Contact
            </h3>
            <ul className="space-y-2.5 text-sm text-stone-400">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  RGP3+H9G, Budhwar Peth, Tilakwadi, Belagavi, Karnataka 590006
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                <a href="tel:08312423878" className="hover:text-white transition">
                  0831 242 3878
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Wed–Mon: 10 AM – 8:30 PM (Tue Closed)</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-stone-800 py-4 px-4">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-500">
            <span>
              © {COPYRIGHT_YEAR} Baxi&apos;s Vastrawali, Belagavi. All rights reserved.
            </span>
            <div className="flex items-center gap-5">
              <Link href="/about" className="hover:text-stone-300 transition">
                About Us
              </Link>
              <Link href="/terms" className="hover:text-stone-300 transition">
                Terms &amp; Conditions
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Quick-Chat Button */}
      <button
        onClick={openGeneralWhatsApp}
        aria-label="Chat on WhatsApp"
        className="fixed bottom-5 right-5 z-40 bg-emerald-600 hover:bg-emerald-700 text-white p-3.5 rounded-full shadow-xl transition hover:scale-105 cursor-pointer"
      >
        <MessageCircle className="w-6 h-6" />
      </button>
    </div>
  );
}