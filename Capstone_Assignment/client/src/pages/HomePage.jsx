import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  Sparkles,
  RefreshCw,
  Layers,
  Star,
} from 'lucide-react';
import { productService } from '../services/productService';
import { categoryService } from '../services/categoryService';
import ProductCard from '../components/product/ProductCard';
import QuickViewModal from '../components/product/QuickViewModal';
import { ProductGridSkeleton } from '../components/common/LoadingSkeleton';
import {
  PageTransition,
  RevealOnScroll,
  StaggerGrid,
  StaggerItem,
  AnimatedCounter,
} from '../components/common/MotionPrimitives';
import heroShowcase from '../assets/hero-showcase.jpg';
import { formatPrice, getImageUrl } from '../utils/formatters';

const MARQUEE_ITEMS = [
  'CURATED STUDIO COLLECTIONS',
  'FREE EXPRESS DELIVERY OVER ₹1,500',
  'REAL-TIME MONGODB INVENTORY',
  'TEST PAYMENT SANDBOX ENABLED',
  'ATOMIC STOCK PROTECTION',
  'INSTANT ORDER CANCELLATIONS',
];

const HomePage = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  useEffect(() => {
    const loadHomeData = async () => {
      setLoading(true);
      try {
        const [prodData, catData] = await Promise.all([
          productService.getAll({ limit: 8, sort: 'newest' }),
          categoryService.getAll(),
        ]);
        setFeaturedProducts(prodData.products || []);
        setCategories(catData.categories || []);
      } catch (error) {
        console.error('Failed to load storefront data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadHomeData();
  }, []);

  const spotlightProduct = featuredProducts[0];

  return (
    <PageTransition>
      {/* Editorial Dark Obsidian & Burgundy Hero */}
      <section className="relative overflow-hidden bg-obsidian-900 text-white">
        {/* Ambient Floating Orbs (Burgundy & Plum only — zero blue/green/orange) */}
        <div className="pointer-events-none absolute -top-28 -right-24 w-[460px] h-[460px] rounded-full bg-brand-700/30 blur-3xl animate-float-slow" />
        <div className="pointer-events-none absolute -bottom-32 -left-24 w-[380px] h-[380px] rounded-full bg-fuchsia-800/25 blur-3xl animate-float-slow" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 space-y-6"
            >
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-brand-400/30 text-xs font-semibold text-brand-200 tracking-wide">
                <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
                AUTUMN STUDIO FLAGSHIP EDITION
              </span>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]">
                Crafted objects for{' '}
                <span className="font-display italic text-transparent bg-clip-text bg-gradient-to-r from-brand-300 via-pink-200 to-fuchsia-200">
                  elevated living.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-stone-300 max-w-xl leading-relaxed">
                Discover flagship audio, tailored menswear, studio ceramics, and tactile stationery—backed by persistent MongoDB carts, verified stock locking, and live order tracking.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-brand-600 text-white font-semibold text-sm hover:bg-brand-500 shadow-lg shadow-brand-900/50 transition"
                >
                  Shop Collection
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/category/electronics"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 border border-white/20 text-white font-semibold text-sm hover:bg-white/15 transition"
                >
                  Explore Studio Tech
                </Link>
              </div>

              {/* Animated Metrics */}
              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/10 max-w-lg">
                <div>
                  <p className="text-2xl font-extrabold text-white">
                    <AnimatedCounter value={24} formatter={(n) => `${n}+`} />
                  </p>
                  <p className="text-xs text-stone-400 mt-0.5">Studio Products</p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-brand-200">
                    <AnimatedCounter value={6} />
                  </p>
                  <p className="text-xs text-stone-400 mt-0.5">Curated Categories</p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-yellow-300">₹1,500</p>
                  <p className="text-xs text-stone-400 mt-0.5">Free Express Tier</p>
                </div>
              </div>
            </motion.div>

            {/* Right Real Studio Flatlay Showcase + Floating Spotlight Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 relative"
            >
              <div className="relative rounded-3xl overflow-hidden border border-white/15 shadow-2xl shadow-black/60 group">
                <img
                  src={heroShowcase}
                  alt="AuraCart curated studio flatlay"
                  className="w-full aspect-[16/10] object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian-900/80 via-transparent to-transparent" />

                {spotlightProduct && (
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.45, duration: 0.5 }}
                    className="absolute bottom-4 left-4 right-4 bg-obsidian-900/85 backdrop-blur-md border border-white/15 rounded-2xl p-3.5 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={getImageUrl(spotlightProduct.images?.[0])}
                        alt={spotlightProduct.name}
                        className="w-12 h-12 rounded-xl object-cover border border-white/15 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-brand-300">
                          <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                          Featured Drop
                        </div>
                        <p className="text-sm font-semibold text-white truncate">
                          {spotlightProduct.name}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-extrabold text-brand-200 hidden sm:inline">
                        {formatPrice(spotlightProduct.price)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuickViewProduct(spotlightProduct)}
                        className="px-3.5 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-500 transition"
                      >
                        Quick View
                      </button>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Infinite Smooth Marquee Strip */}
      <div className="bg-brand-800 text-brand-100 py-2.5 overflow-hidden border-y border-brand-700">
        <div className="animate-marquee">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span
              key={idx}
              className="mx-6 text-[11px] font-bold tracking-[0.2em] uppercase inline-flex items-center gap-4 shrink-0"
            >
              <span>{item}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-yellow-300" />
            </span>
          ))}
        </div>
      </div>

      {/* Value Propositions */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        <RevealOnScroll>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <motion.div
              whileHover={{ y: -3 }}
              className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm flex items-center gap-4"
            >
              <div className="w-11 h-11 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center shrink-0">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-stone-900">Complimentary Express</h3>
                <p className="text-xs text-stone-500 mt-0.5">Free shipping on orders ₹1,500+</p>
              </div>
            </motion.div>

            <motion.div
              whileHover={{ y: -3 }}
              className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm flex items-center gap-4"
            >
              <div className="w-11 h-11 rounded-xl bg-fuchsia-50 text-fuchsia-800 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-stone-900">Verified Stock Checks</h3>
                <p className="text-xs text-stone-500 mt-0.5">Atomic inventory locking at checkout</p>
              </div>
            </motion.div>

            <motion.div
              whileHover={{ y: -3 }}
              className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm flex items-center gap-4"
            >
              <div className="w-11 h-11 rounded-xl bg-yellow-50 text-yellow-700 flex items-center justify-center shrink-0">
                <RefreshCw className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-stone-900">Instant Cancellations</h3>
                <p className="text-xs text-stone-500 mt-0.5">Cancel pre-dispatch with auto restock</p>
              </div>
            </motion.div>
          </div>
        </RevealOnScroll>
      </section>

      {/* Shop by Category */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-14">
        <RevealOnScroll className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-700">
              Collections
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 mt-1">
              Browse by Category
            </h2>
          </div>
          <Link
            to="/products"
            className="text-sm font-semibold text-brand-700 hover:text-brand-800 inline-flex items-center gap-1"
          >
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </RevealOnScroll>

        <StaggerGrid className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat) => (
            <StaggerItem key={cat._id}>
              <Link
                to={`/category/${cat.slug}`}
                className="group bg-white rounded-2xl border border-stone-200 p-4 hover:border-brand-300 hover:shadow-md transition flex flex-col justify-between min-h-[116px]"
              >
                <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center group-hover:bg-brand-600 group-hover:text-white transition">
                  <Layers className="w-4 h-4" />
                </div>
                <div className="mt-3">
                  <h3 className="text-sm font-semibold text-stone-900 group-hover:text-brand-700 transition">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-stone-400 mt-0.5">
                    {cat.productCount ?? 0} products
                  </p>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
        <RevealOnScroll className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-700">
              Studio Showcase
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 mt-1">
              Latest Arrivals
            </h2>
          </div>
          <Link
            to="/products"
            className="text-sm font-semibold text-brand-700 hover:text-brand-800 inline-flex items-center gap-1"
          >
            Explore Full Catalog <ArrowRight className="w-4 h-4" />
          </Link>
        </RevealOnScroll>

        {loading ? (
          <ProductGridSkeleton count={8} />
        ) : (
          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <StaggerItem key={product._id}>
                <ProductCard
                  product={product}
                  onQuickView={(p) => setQuickViewProduct(p)}
                />
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}
      </section>

      <QuickViewModal
        product={quickViewProduct}
        open={Boolean(quickViewProduct)}
        onClose={() => setQuickViewProduct(null)}
      />
    </PageTransition>
  );
};

export default HomePage;
