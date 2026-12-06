import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ChevronRight,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Star,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { productService } from '../services/productService';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../hooks/useWishlist';
import ImageGallery from '../components/product/ImageGallery';
import ReviewSection from '../components/product/ReviewSection';
import StatusBadge from '../components/common/StatusBadge';
import { PageLoader } from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import { PageTransition } from '../components/common/MotionPrimitives';
import { formatPrice, getStockMeta } from '../utils/formatters';

const ProductDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [activeTab, setActiveTab] = useState('details');

  const loadProductAndReviews = useCallback(async () => {
    try {
      const [prodRes, revRes] = await Promise.all([
        productService.getById(id),
        productService.getReviews(id),
      ]);
      setProduct(prodRes.product);
      setReviews(revRes.reviews || []);
      setNotFound(false);
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    setLoading(true);
    setQuantity(1);
    setSelectedVariantIdx(0);
    loadProductAndReviews();
  }, [loadProductAndReviews]);

  if (loading) return <PageLoader label="Loading product details..." />;

  if (notFound || !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <EmptyState
          title="Product not found"
          description="This item may have been removed or is currently unavailable."
          actionLabel="Back to Shop"
          actionTo="/products"
        />
      </div>
    );
  }

  const stockMeta = getStockMeta(product.stock);
  const isOutOfStock = product.stock <= 0;
  const wishlisted = isInWishlist(product._id);
  const selectedVariant = product.variants?.[selectedVariantIdx] || {};

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.error('Please sign in to add items to your cart.');
      navigate(`/login?redirect=${encodeURIComponent(`/products/${product._id}`)}`);
      return;
    }

    setAdding(true);
    await addToCart(product._id, quantity, selectedVariant);
    setAdding(false);
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) {
      toast.error('Please sign in to save items to your wishlist.');
      navigate(`/login?redirect=${encodeURIComponent(`/products/${product._id}`)}`);
      return;
    }
    await toggleWishlist(product._id);
  };

  return (
    <PageTransition className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <nav className="flex items-center gap-2 text-xs font-medium text-stone-500 mb-6 flex-wrap">
        <Link to="/" className="hover:text-brand-700">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/products" className="hover:text-brand-700">Products</Link>
        {product.categoryId && (
          <>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link to={`/category/${product.categoryId.slug}`} className="hover:text-brand-700">
              {product.categoryId.name}
            </Link>
          </>
        )}
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-stone-900 font-semibold truncate max-w-xs">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-6 lg:sticky lg:top-24">
          <ImageGallery images={product.images} productName={product.name} />
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              {product.categoryId && (
                <Link
                  to={`/category/${product.categoryId.slug}`}
                  className="text-xs font-bold uppercase tracking-widest text-brand-700 hover:underline"
                >
                  {product.categoryId.name}
                </Link>
              )}
              <StatusBadge tone={stockMeta.tone} label={stockMeta.label} />
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 mt-2">
              {product.name}
            </h1>

            <div className="flex items-center gap-3 mt-3">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-yellow-500 fill-yellow-400" />
                <span className="text-sm font-semibold text-stone-800">
                  {product.averageRating > 0 ? product.averageRating.toFixed(1) : 'No ratings yet'}
                </span>
              </div>
              <span className="text-stone-300">•</span>
              <span className="text-sm text-stone-500">
                {product.numReviews} review{product.numReviews === 1 ? '' : 's'}
              </span>
            </div>
          </div>

          <div className="text-3xl font-extrabold text-stone-900">
            {formatPrice(product.price)}
          </div>

          {/* Animated Tab Bar for Details / Shipping */}
          <div>
            <div className="flex gap-6 border-b border-stone-200 mb-4">
              {[
                { id: 'details', label: 'Overview' },
                { id: 'shipping', label: 'Delivery & Guarantee' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative pb-2.5 text-sm font-semibold transition ${
                    activeTab === tab.id ? 'text-brand-700' : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  {tab.label}
                  {activeTab === tab.id && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-600 rounded-full" />
                  )}
                </button>
              ))}
            </div>

            {activeTab === 'details' ? (
              <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
                {product.description}
              </p>
            ) : (
              <div className="text-sm text-stone-600 space-y-2 leading-relaxed">
                <p>Complimentary express courier shipping on orders ₹1,500 and above (₹99 flat otherwise).</p>
                <p>Orders can be cancelled before dispatch with automatic inventory restoration.</p>
              </div>
            )}
          </div>

          {product.variants?.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2.5">
                Select Option / Variant
              </p>
              <div className="flex flex-wrap gap-2.5">
                {product.variants.map((variant, idx) => {
                  const label = [variant.size, variant.color].filter(Boolean).join(' • ');
                  const active = idx === selectedVariantIdx;
                  return (
                    <button
                      key={`${label}-${idx}`}
                      type="button"
                      onClick={() => setSelectedVariantIdx(idx)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors duration-150 ${
                        active
                          ? 'border-brand-600 bg-brand-50 text-brand-800 ring-2 ring-brand-100'
                          : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300'
                      }`}
                    >
                      {label || `Option ${idx + 1}`}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="pt-2 space-y-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="inline-flex items-center border border-stone-200 rounded-xl bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={isOutOfStock || quantity <= 1}
                  className="p-3 text-stone-600 hover:text-stone-900 disabled:opacity-40"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold text-stone-900">
                  {isOutOfStock ? 0 : quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  disabled={isOutOfStock || quantity >= product.stock}
                  className="p-3 text-stone-600 hover:text-stone-900 disabled:opacity-40"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isOutOfStock || adding}
                className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 active:bg-brand-800 disabled:bg-stone-200 disabled:text-stone-400 disabled:cursor-not-allowed shadow-sm transition-colors duration-150"
              >
                <ShoppingBag className="w-4 h-4" />
                {isOutOfStock ? 'Out of Stock' : adding ? 'Adding to Cart...' : 'Add to Bag'}
              </button>

              <button
                type="button"
                onClick={handleWishlist}
                className={`inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl border text-sm font-semibold transition-colors duration-150 ${
                  wishlisted
                    ? 'border-rose-300 bg-rose-50 text-rose-700'
                    : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
                }`}
              >
                <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
                {wishlisted ? 'Saved' : 'Wishlist'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-[#f4eff1] text-xs text-stone-600">
                <Truck className="w-4 h-4 text-brand-700 shrink-0" />
                <span>Free delivery on orders ₹1,500+ (otherwise ₹99)</span>
              </div>
              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-[#f4eff1] text-xs text-stone-600">
                <ShieldCheck className="w-4 h-4 text-fuchsia-800 shrink-0" />
                <span>Available units in DB: {product.stock}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ReviewSection
        productId={product._id}
        reviews={reviews}
        onReviewsChanged={loadProductAndReviews}
      />
    </PageTransition>
  );
};

export default ProductDetailsPage;
