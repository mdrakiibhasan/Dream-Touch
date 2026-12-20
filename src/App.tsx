import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  ArrowRight,
  ExternalLink,
  Hand,
  Heart,
  MessageCircle,
  Package,
  Plus,
  Ruler,
  Search,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react';
import {
  BRAND,
  BagItem,
  CATEGORIES,
  CORD_COLORS,
  PRODUCTS,
  Product,
  ProductCategory,
} from './data/products';
import { useLanguage } from './context/LanguageContext';
import { auth } from './lib/firebase';
import {
  type StoreReview,
  fetchApprovedReviews,
  fetchPublicProducts,
} from './lib/storeService';
import { Navbar } from './components/Navbar';
import { ProductMedia } from './components/ProductMedia';
import { OrderInquiryModal } from './components/OrderInquiryModal';
import { InquiryBagDrawer } from './components/InquiryBagDrawer';
import { CustomWholesaleSection } from './components/CustomWholesaleSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { DeliveryInfoSection } from './components/DeliveryInfoSection';
import { OrderTrackingSection } from './components/OrderTrackingSection';
import { AdminPanel } from './components/AdminPanel';
import { FloatingContactButton } from './components/FloatingContactButton';
import { Toast } from './components/Toast';

type StoreProduct = Product & { inStock?: boolean };

const BAG_STORAGE_KEY = 'dream_touch_inquiry_bag_v1';
const WISHLIST_STORAGE_KEY = 'dream_touch_wishlist_v1';

export default function App() {
  const { t } = useLanguage();
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [catalog, setCatalog] = useState<StoreProduct[]>(PRODUCTS);
  const [firestoreReviews, setFirestoreReviews] = useState<StoreReview[]>([]);
  const [toastState, setToastState] = useState<{
    message: string;
    actionLabel?: string;
    onAction?: () => void;
  } | null>(null);
  const [heroFailed, setHeroFailed] = useState(false);
  const toastTimer = useRef<number | null>(null);

  const [bagItems, setBagItems] = useState<BagItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(BAG_STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bagItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [bagItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        WISHLIST_STORAGE_KEY,
        JSON.stringify(wishlistIds)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlistIds]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  const refreshStorefrontData = useCallback(async () => {
    try {
      const [liveProducts, liveReviews] = await Promise.all([
        fetchPublicProducts(),
        fetchApprovedReviews(),
      ]);
      if (liveProducts.length > 0) {
        setCatalog(liveProducts);
      } else {
        setCatalog(PRODUCTS);
      }
      setFirestoreReviews(liveReviews);
    } catch {
      // Gracefully keep bundled catalog when offline or before rules/seed
    }
  }, []);

  useEffect(() => {
    void refreshStorefrontData();
  }, [refreshStorefrontData]);

  const showToast = (
    message: string,
    action?: { label: string; onClick: () => void }
  ) => {
    setToastState({
      message,
      actionLabel: action?.label,
      onAction: action?.onClick,
    });
    if (toastTimer.current) {
      window.clearTimeout(toastTimer.current);
    }
    toastTimer.current = window.setTimeout(() => {
      setToastState(null);
    }, 3600);
  };

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const wishlistSet = useMemo(() => new Set(wishlistIds), [wishlistIds]);

  const toggleWishlist = (product: StoreProduct) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(product.id);
      const next = exists
        ? prev.filter((id) => id !== product.id)
        : [...prev, product.id];
      showToast(
        exists
          ? `${product.name} removed from saved list.`
          : `${product.name} saved to your wishlist.`
      );
      return next;
    });
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalog.filter((product) => {
      if (activeCategory !== 'All' && product.category !== activeCategory) {
        return false;
      }
      if (savedOnly && !wishlistSet.has(product.id)) {
        return false;
      }
      if (q) {
        const haystack = [
          product.name,
          product.bengaliName,
          product.category,
          product.subtitle,
          product.material,
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      }
      return true;
    });
  }, [catalog, activeCategory, savedOnly, wishlistSet, searchQuery]);

  const totalBagCount = useMemo(
    () => bagItems.reduce((sum, item) => sum + item.quantity, 0),
    [bagItems]
  );

  const handleAddToBag = (payload: {
    product: Product;
    size: string;
    color: string;
    quantity: number;
  }) => {
    const key = `${payload.product.id}__${payload.size}__${payload.color}`;
    setBagItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + payload.quantity }
            : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: payload.product.id,
          name: payload.product.name,
          category: payload.product.category,
          size: payload.size,
          color: payload.color,
          quantity: payload.quantity,
          image: payload.product.image,
          illustration: payload.product.illustration,
        },
      ];
    });
    showToast(`${payload.product.name} added to your bag.`, {
      label: 'View Bag',
      onClick: () => {
        setToastState(null);
        setBagOpen(true);
      },
    });
  };

  const handleQuickAdd = (product: Product) => {
    handleAddToBag({
      product,
      size: product.sizeOptions[0],
      color: CORD_COLORS[0].name,
      quantity: 1,
    });
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setBagItems((prev) => prev.filter((item) => item.key !== key));
  };

  const trustCards = [
    {
      id: 'handmade',
      icon: Hand,
      title: t.trust.handmadeTitle,
      detail: t.trust.handmadeDetail,
    },
    {
      id: 'custom',
      icon: Ruler,
      title: t.trust.customTitle,
      detail: t.trust.customDetail,
    },
    {
      id: 'wholesale',
      icon: Package,
      title: t.trust.wholesaleTitle,
      detail: t.trust.wholesaleDetail,
    },
    {
      id: 'cod',
      icon: Truck,
      title: t.trust.codTitle,
      detail: t.trust.codDetail,
    },
  ];

  const clearAllFilters = () => {
    setActiveCategory('All');
    setSearchQuery('');
    setSavedOnly(false);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-cream text-charcoal">
        <Navbar bagCount={totalBagCount} onOpenBag={() => setBagOpen(true)} />

        <main className="flex-1">
          {/* 1. Full-Width Cozy Artisanal Hero */}
          <section
            id="home"
            className="relative w-full min-h-[540px] lg:min-h-[640px] flex items-center overflow-hidden bg-footer"
          >
            {!heroFailed ? (
              <img
                src={BRAND.heroImage}
                alt="Sunlit living room decorated with Dream Touch handmade macrame wall hangings, shelf, and natural jute rug"
                referrerPolicy="no-referrer"
                onError={() => setHeroFailed(true)}
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-[#1C1833] via-[#2A2442] to-[#110E24]" />
            )}

            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(95deg, rgba(17, 14, 36, 0.88) 0%, rgba(17, 14, 36, 0.68) 48%, rgba(17, 14, 36, 0.22) 100%)',
              }}
              aria-hidden="true"
            />

            <div className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 py-20 lg:py-24">
              <div className="max-w-2xl">
                <p className="text-sm font-medium tracking-wide text-[#E5D3B8] mb-3">
                  {t.hero.kicker}
                </p>

                <h1 className="text-[clamp(2.35rem,4.6vw,3.9rem)] font-bold leading-[1.18] text-[#FCFAF7] mb-3 tracking-tight">
                  {BRAND.bengaliTagline}
                </h1>

                <p className="font-serif italic text-2xl sm:text-3xl text-[#EDE4D8] mb-5 leading-snug">
                  {BRAND.englishTagline}
                </p>

                <p className="text-base sm:text-[17px] leading-relaxed text-[#E3E0EE] max-w-xl mb-8">
                  {t.hero.subtitle}
                </p>

                <div className="flex flex-wrap items-center gap-3.5">
                  <a
                    href="#shop"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-brand text-linen text-sm font-semibold hover:bg-brand-dark border border-white/15 transition-colors whitespace-nowrap min-h-[46px]"
                  >
                    <span>{t.hero.shopCta}</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>

                  <a
                    href={BRAND.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-md border border-[#FCFAF7]/65 bg-footer/35 backdrop-blur-xs text-[#FCFAF7] text-sm font-semibold hover:bg-[#FCFAF7] hover:text-brand transition-colors whitespace-nowrap min-h-[46px]"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>{t.hero.fbCta}</span>
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* 2. Trust Strip / Why Choose Us */}
          <section
            aria-label="Why Choose Dream Touch"
            className="bg-linen border-b border-line"
          >
            <div className="max-w-7xl mx-auto px-5 sm:px-8 py-9 sm:py-11">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6">
                {trustCards.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.id} className="flex items-start gap-3.5">
                      <div className="w-9 h-9 rounded-md bg-brand-soft text-brand flex items-center justify-center shrink-0 mt-0.5">
                        <Icon className="w-[18px] h-[18px]" strokeWidth={1.7} />
                      </div>
                      <div>
                        <h2 className="text-sm font-semibold text-charcoal leading-snug mb-1">
                          {item.title}
                        </h2>
                        <p className="text-xs leading-relaxed text-ink-muted">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 3. Product Search, Wishlist & Category Grid */}
          <section id="shop" className="py-20 sm:py-24 scroll-mt-16">
            <div className="max-w-7xl mx-auto px-5 sm:px-8">
              {/* Section heading */}
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
                <div className="max-w-xl">
                  <p className="text-xs tracking-widest text-jute-dark font-medium mb-2">
                    {t.shop.kicker}
                  </p>
                  <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-charcoal leading-tight mb-2">
                    {t.shop.heading}
                  </h2>
                  <p className="text-[15px] text-ink-muted leading-relaxed">
                    {t.shop.subtext}
                  </p>
                </div>

                <p className="text-xs text-ink-muted tabular-nums whitespace-nowrap shrink-0">
                  {t.shop.showing(filteredProducts.length, catalog.length)}
                </p>
              </div>

              {/* Search Bar + Saved Wishlist Toggle */}
              <div className="flex flex-col sm:flex-row gap-3 mb-5">
                <div className="relative flex-1 max-w-lg">
                  <Search
                    className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.shop.searchPlaceholder}
                    aria-label={t.shop.searchPlaceholder}
                    className="w-full pl-10 pr-9 py-2.5 rounded-md border border-line bg-linen text-sm text-charcoal placeholder:text-ink-muted/65 focus:border-brand transition-colors"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 inline-flex items-center justify-center rounded-full text-ink-muted hover:text-charcoal cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setSavedOnly((prev) => !prev)}
                  aria-pressed={savedOnly}
                  className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md border text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[42px] ${
                    savedOnly
                      ? 'bg-brand text-linen border-brand'
                      : 'bg-linen border-line text-charcoal hover:border-brand/40 hover:text-brand'
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 ${savedOnly ? 'fill-linen text-linen' : 'text-brand'}`}
                  />
                  <span>
                    {t.shop.savedOnly}{' '}
                    <span className="tabular-nums">({wishlistIds.length})</span>
                  </span>
                </button>
              </div>

              {/* Interactive Category Filter Bar */}
              <div
                role="tablist"
                aria-label="Filter products by category"
                className="flex flex-wrap items-center gap-2 pb-6 mb-8 border-b border-line"
              >
                {CATEGORIES.map((category) => {
                  const isActive = activeCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveCategory(category)}
                      className={`relative px-4 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[40px] ${
                        isActive
                          ? 'text-linen'
                          : 'bg-linen border border-line text-ink-muted hover:border-brand/40 hover:text-brand'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="active-category-indicator"
                          transition={{
                            type: 'spring',
                            stiffness: 420,
                            damping: 34,
                          }}
                          className="absolute inset-0 rounded-md bg-brand"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">
                        {t.categories[category]}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Empty state when search or wishlist yields zero items */}
              {filteredProducts.length === 0 ? (
                <div className="bg-linen border border-line rounded-xl py-16 px-6 text-center">
                  <p className="font-serif text-2xl font-semibold text-charcoal mb-1.5">
                    {t.shop.emptyTitle}
                  </p>
                  <p className="text-sm text-ink-muted mb-5">
                    {t.shop.emptyHint}
                  </p>
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="px-5 py-2.5 rounded-md bg-brand text-linen text-sm font-medium hover:bg-brand-dark cursor-pointer transition-colors"
                  >
                    {t.shop.clearFilters}
                  </button>
                </div>
              ) : (
                <motion.div
                  layout
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10 relative"
                >
                  <AnimatePresence mode="popLayout">
                    {filteredProducts.map((product, index) => {
                      const isSaved = wishlistSet.has(product.id);
                      const isPaused = product.inStock === false;
                      return (
                        <motion.article
                          key={product.id}
                          layout
                          initial={{ opacity: 0, scale: 0.94, y: 14 }}
                          animate={{
                            opacity: 1,
                            scale: 1,
                            y: 0,
                            transition: {
                              opacity: {
                                duration: 0.24,
                                ease: [0.16, 1, 0.3, 1],
                              },
                              scale: {
                                duration: 0.28,
                                ease: [0.16, 1, 0.3, 1],
                              },
                              y: {
                                duration: 0.3,
                                ease: [0.16, 1, 0.3, 1],
                                delay: Math.min(index * 0.03, 0.15),
                              },
                              layout: {
                                duration: 0.36,
                                ease: [0.22, 1, 0.36, 1],
                              },
                            },
                          }}
                          exit={{
                            opacity: 0,
                            scale: 0.94,
                            y: -8,
                            transition: {
                              duration: 0.18,
                              ease: [0.4, 0, 1, 1],
                            },
                          }}
                          whileHover={{
                            y: -3,
                            transition: {
                              duration: 0.18,
                              ease: [0.16, 1, 0.3, 1],
                            },
                          }}
                          className="group flex flex-col bg-linen border border-line rounded-xl overflow-hidden transition-shadow duration-200 hover:shadow-[0_14px_34px_-18px_rgba(24,0,173,0.22)]"
                        >
                          {/* 4:3 Image Frame with Wishlist Heart */}
                          <div className="relative aspect-[4/3] w-full overflow-hidden bg-sand/40">
                            <button
                              type="button"
                              onClick={() => setSelectedProduct(product)}
                              aria-label={`View details and inquire about ${product.name}`}
                              className="w-full h-full text-left cursor-pointer block"
                            >
                              <ProductMedia
                                name={product.name}
                                image={product.image}
                                illustration={product.illustration}
                              />
                            </button>

                            <button
                              type="button"
                              onClick={() => toggleWishlist(product)}
                              aria-pressed={isSaved}
                              aria-label={
                                isSaved
                                  ? t.shop.removeFromWishlist
                                  : t.shop.saveToWishlist
                              }
                              className="absolute top-3 right-3 z-10 w-9 h-9 inline-flex items-center justify-center rounded-full bg-cream/92 backdrop-blur-xs border border-line/90 text-charcoal hover:border-brand/50 transition-transform active:scale-90 cursor-pointer shadow-xs"
                            >
                              <Heart
                                className={`w-4 h-4 transition-colors ${
                                  isSaved
                                    ? 'fill-brand text-brand'
                                    : 'text-charcoal'
                                }`}
                              />
                            </button>
                          </div>

                          {/* Card Copy */}
                          <div className="flex-1 flex flex-col p-5 sm:p-6">
                            <div className="flex items-center justify-between gap-2 text-xs text-ink-muted mb-1.5">
                              <span className="truncate">
                                {t.categories[product.category]}
                              </span>
                              {isPaused ? (
                                <span className="text-jute-dark font-medium whitespace-nowrap shrink-0">
                                  {t.shop.outOfStock}
                                </span>
                              ) : product.tag ? (
                                <span className="text-brand font-medium whitespace-nowrap shrink-0">
                                  {product.tag}
                                </span>
                              ) : null}
                            </div>

                            <h3 className="font-serif text-[22px] font-semibold text-charcoal leading-snug mb-1">
                              <button
                                type="button"
                                onClick={() => setSelectedProduct(product)}
                                className="text-left hover:text-brand transition-colors cursor-pointer"
                              >
                                {product.name}
                              </button>
                            </h3>

                            <p className="text-xs text-jute-dark font-medium mb-2.5">
                              {product.bengaliName}
                            </p>

                            <p className="text-sm text-ink-muted leading-relaxed mb-5">
                              {product.subtitle}
                            </p>

                            {/* Bottom inquiry row */}
                            <div className="mt-auto pt-4 border-t border-line/80 flex items-center justify-between gap-3">
                              <span className="text-xs font-medium text-ink-muted">
                                {t.shop.messageForPrice}
                              </span>

                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleQuickAdd(product)}
                                  aria-label={`Add ${product.name} to inquiry bag`}
                                  title="Add to Inquiry Bag"
                                  className="w-9 h-9 inline-flex items-center justify-center rounded-md border border-line bg-cream text-charcoal hover:border-brand/40 hover:bg-brand-soft transition-colors cursor-pointer"
                                >
                                  <Plus className="w-4 h-4" />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setSelectedProduct(product)}
                                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-brand text-linen text-xs font-semibold hover:bg-brand-dark transition-colors cursor-pointer whitespace-nowrap min-h-[36px]"
                                >
                                  <span>{t.shop.inquireNow}</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        </motion.article>
                      );
                    })}
                  </AnimatePresence>
                </motion.div>
              )}
            </div>
          </section>

          {/* 4. Customer Testimonials & Buyer Photos */}
          <TestimonialsSection
            user={user}
            firestoreReviews={firestoreReviews}
            productOptions={catalog}
            onReviewsChanged={() => void refreshStorefrontData()}
            onNotify={showToast}
          />

          {/* 5. Inside vs Outside Dhaka Delivery Guide */}
          <DeliveryInfoSection />

          {/* 6. Order Tracking Status Checker */}
          <OrderTrackingSection />

          {/* 7. Custom Order & Wholesale Section */}
          <CustomWholesaleSection onNotify={showToast} />
        </main>

        {/* Footer */}
        <footer id="contact" className="bg-footer text-[#ECEAEF]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/12">
              <div className="md:col-span-5">
                <div className="inline-flex items-center gap-3 mb-3">
                  <img
                    src={BRAND.logoImage}
                    alt="Dream Touch logo"
                    className="w-11 h-11 rounded-full object-cover ring-2 ring-white/20 shrink-0"
                  />
                  <p className="font-serif text-3xl font-semibold text-[#FCFAF7]">
                    {BRAND.name}
                  </p>
                </div>
                <p className="text-sm text-[#D6C7B3] mb-4">
                  {BRAND.bengaliTagline}
                </p>
                <p className="text-sm leading-relaxed text-[#C7C4D3] max-w-sm">
                  {t.footer.tagline}
                </p>
              </div>

              <div className="md:col-span-3">
                <h3 className="font-serif text-lg font-semibold text-[#FCFAF7] mb-4">
                  {t.footer.quickLinks}
                </h3>
                <ul className="space-y-2.5 text-sm text-[#C7C4D3]">
                  <li>
                    <a
                      href="#home"
                      className="hover:text-[#FCFAF7] transition-colors"
                    >
                      {t.nav.home}
                    </a>
                  </li>
                  <li>
                    <a
                      href="#shop"
                      className="hover:text-[#FCFAF7] transition-colors"
                    >
                      {t.nav.shop}
                    </a>
                  </li>
                  <li>
                    <a
                      href="#custom-orders"
                      className="hover:text-[#FCFAF7] transition-colors"
                    >
                      {t.nav.custom}
                    </a>
                  </li>
                  <li>
                    <a
                      href="#delivery"
                      className="hover:text-[#FCFAF7] transition-colors"
                    >
                      Delivery Info
                    </a>
                  </li>
                  <li>
                    <a
                      href="#track-order"
                      className="hover:text-[#FCFAF7] transition-colors"
                    >
                      {t.nav.track}
                    </a>
                  </li>
                  <li>
                    <a
                      href="#reviews"
                      className="hover:text-[#FCFAF7] transition-colors"
                    >
                      {t.nav.reviews}
                    </a>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setAdminOpen(true)}
                      className="inline-flex items-center gap-1.5 text-[#D6C7B3] hover:text-[#FCFAF7] transition-colors cursor-pointer"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>{t.footer.adminLink}</span>
                    </button>
                  </li>
                </ul>
              </div>

              <div className="md:col-span-4">
                <h3 className="font-serif text-lg font-semibold text-[#FCFAF7] mb-4">
                  {t.footer.connectTitle}
                </h3>
                <p className="text-sm text-[#C7C4D3] leading-relaxed mb-4">
                  Send us a direct message on Facebook with a screenshot or
                  product name for custom quotes and Cash on Delivery across
                  Bangladesh.
                </p>
                <a
                  href={BRAND.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-brand text-linen text-sm font-medium hover:bg-brand-dark border border-white/15 transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{BRAND.facebookHandle}</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                </a>
              </div>
            </div>

            <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#A8A4B8]">
              <p>© {new Date().getFullYear()} Dream Touch. All rights reserved.</p>
              <p>100% Handmade in Bangladesh · Cash on Delivery Nationwide</p>
            </div>
          </div>
        </footer>

        {/* Order Inquiry Modal */}
        <OrderInquiryModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToBag={handleAddToBag}
          onNotify={showToast}
        />

        {/* Slide-out Inquiry Bag Drawer */}
        <InquiryBagDrawer
          open={bagOpen}
          items={bagItems}
          onClose={() => setBagOpen(false)}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveItem}
          onClearAll={() => {
            setBagItems([]);
            showToast('Inquiry bag cleared.');
          }}
          onNotify={showToast}
        />

        {/* Owner Admin Panel (Google Sign-In gated) */}
        <AdminPanel
          open={adminOpen}
          user={user}
          onClose={() => setAdminOpen(false)}
          onDataChanged={() => void refreshStorefrontData()}
          onNotify={showToast}
        />

        {/* Floating Quick-Chat Button (Messenger & WhatsApp) */}
        <FloatingContactButton />

        {/* Confirmation Toast */}
        <Toast
          message={toastState?.message ?? null}
          actionLabel={toastState?.actionLabel}
          onAction={toastState?.onAction}
        />
      </div>
    </MotionConfig>
  );
}
