import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useWishlist } from '../hooks/useWishlist';
import { useCart } from '../context/CartContext';
import EmptyState from '../components/common/EmptyState';
import StatusBadge from '../components/common/StatusBadge';
import { PageLoader } from '../components/common/LoadingSkeleton';
import { PageTransition, StaggerGrid, StaggerItem } from '../components/common/MotionPrimitives';
import { formatPrice, getImageUrl, getStockMeta } from '../utils/formatters';

const WishlistPage = () => {
  const { wishlistProducts, loading, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  if (loading) return <PageLoader label="Loading your wishlist..." />;

  if (wishlistProducts.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-10">
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Tap the heart icon on any product to save it here for later."
          actionLabel="Explore Products"
          actionTo="/products"
        />
      </div>
    );
  }

  const handleMoveToCart = async (product) => {
    const defaultVariant = product.variants?.[0] || {};
    const ok = await addToCart(product._id, 1, defaultVariant);
    if (ok) {
      await removeFromWishlist(product._id);
    }
  };

  return (
    <PageTransition className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">Saved Wishlist</h1>
        <p className="text-sm text-stone-500 mt-1">
          {wishlistProducts.length} saved product{wishlistProducts.length === 1 ? '' : 's'}
        </p>
      </div>

      <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {wishlistProducts.map((product) => {
          const stockMeta = getStockMeta(product.stock);
          const isOutOfStock = product.stock <= 0;

          return (
            <StaggerItem key={product._id}>
              <motion.div
                whileHover={{ y: -4 }}
                transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col h-full"
              >
                <Link to={`/products/${product._id}`} className="relative aspect-[4/3] bg-stone-100">
                  <img
                    src={getImageUrl(product.images?.[0])}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-3 left-3">
                    <StatusBadge tone={stockMeta.tone} label={stockMeta.label} />
                  </div>
                </Link>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <Link
                      to={`/products/${product._id}`}
                      className="font-semibold text-stone-900 hover:text-brand-700 line-clamp-2"
                    >
                      {product.name}
                    </Link>
                    <p className="text-lg font-bold text-stone-900 mt-1.5">
                      {formatPrice(product.price)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-stone-100">
                    <button
                      type="button"
                      onClick={() => handleMoveToCart(product)}
                      disabled={isOutOfStock}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 disabled:bg-stone-200 disabled:text-stone-400 transition"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      {isOutOfStock ? 'Out of Stock' : 'Move to Bag'}
                    </button>

                    <button
                      type="button"
                      onClick={() => removeFromWishlist(product._id)}
                      className="p-2 rounded-xl border border-stone-200 text-stone-500 hover:text-rose-600 hover:bg-rose-50 transition"
                      aria-label="Remove from wishlist"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </StaggerItem>
          );
        })}
      </StaggerGrid>
    </PageTransition>
  );
};

export default WishlistPage;
