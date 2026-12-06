import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingCart, Trash2, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import EmptyState from '../components/common/EmptyState';
import ConfirmModal from '../components/common/ConfirmModal';
import { PageLoader } from '../components/common/LoadingSkeleton';
import { PageTransition } from '../components/common/MotionPrimitives';
import { formatPrice, getImageUrl } from '../utils/formatters';

const CartPage = () => {
  const { items, summary, loading, updateQuantity, removeItem, clearCart } = useCart();
  const navigate = useNavigate();
  const [confirmClear, setConfirmClear] = useState(false);

  if (loading) return <PageLoader label="Loading your cart..." />;

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-10">
        <EmptyState
          icon={ShoppingCart}
          title="Your shopping bag is empty"
          description="Looks like you haven't added any items yet. Explore our catalog to find something you love."
          actionLabel="Start Shopping"
          actionTo="/products"
        />
      </div>
    );
  }

  const remainingForFreeShipping = Math.max(
    0,
    (summary.freeShippingThreshold || 1500) - summary.subtotal
  );

  return (
    <PageTransition className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">Shopping Bag</h1>
          <p className="text-sm text-stone-500 mt-1">
            {summary.itemCount} item{summary.itemCount === 1 ? '' : 's'} synced to your account
          </p>
        </div>

        <button
          type="button"
          onClick={() => setConfirmClear(true)}
          className="text-sm font-medium text-rose-600 hover:text-rose-700 px-3 py-1.5 rounded-xl hover:bg-rose-50 transition"
        >
          Clear Bag
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-4">
          <AnimatePresence initial={false}>
            {items.map((item) => {
              const { product } = item;
              const variantLabel = [item.variant?.size, item.variant?.color]
                .filter(Boolean)
                .join(' • ');
              const stockWarning = item.quantity > product.stock || product.stock === 0;

              return (
                <motion.div
                  key={item._id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -30 }}
                  className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row gap-4 sm:items-center"
                >
                  <Link
                    to={`/products/${product._id}`}
                    className="w-full sm:w-28 h-24 rounded-xl overflow-hidden bg-stone-100 shrink-0"
                  >
                    <img
                      src={getImageUrl(product.images?.[0])}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/products/${product._id}`}
                      className="font-semibold text-stone-900 hover:text-brand-700 transition line-clamp-1"
                    >
                      {product.name}
                    </Link>
                    {variantLabel && (
                      <p className="text-xs text-stone-500 mt-1">Option: {variantLabel}</p>
                    )}
                    <p className="text-sm font-bold text-stone-900 mt-1.5">
                      {formatPrice(product.price)}{' '}
                      <span className="text-xs font-normal text-stone-400">each</span>
                    </p>
                    {stockWarning && (
                      <p className="text-xs font-medium text-rose-600 mt-1">
                        Only {product.stock} available in stock
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <div className="inline-flex items-center border border-stone-200 rounded-xl">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item._id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        className="p-2 text-stone-600 hover:text-stone-900 disabled:opacity-40"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item._id, item.quantity + 1)}
                        disabled={item.quantity >= product.stock}
                        className="p-2 text-stone-600 hover:text-stone-900 disabled:opacity-40"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-right min-w-[80px]">
                      <p className="text-sm font-bold text-stone-900">
                        {formatPrice(item.lineTotal)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item._id)}
                      className="p-2 text-stone-400 hover:text-rose-600 rounded-xl hover:bg-rose-50 transition"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        <div className="lg:col-span-4">
          <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm sticky top-24 space-y-4">
            <h2 className="text-lg font-bold text-stone-900">Order Summary</h2>

            {remainingForFreeShipping > 0 ? (
              <div className="p-3 rounded-xl bg-brand-50 border border-brand-100 text-xs text-brand-800">
                Add <span className="font-bold">{formatPrice(remainingForFreeShipping)}</span> more to unlock{' '}
                <span className="font-bold">FREE Shipping</span>!
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-fuchsia-50 border border-fuchsia-200 text-xs text-fuchsia-900 font-medium">
                You unlocked FREE shipping on this order!
              </div>
            )}

            <div className="space-y-2.5 text-sm border-t border-stone-100 pt-4">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal</span>
                <span className="font-medium text-stone-900">{formatPrice(summary.subtotal)}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Shipping</span>
                <span className="font-medium text-stone-900">
                  {summary.shipping === 0 ? 'FREE' : formatPrice(summary.shipping)}
                </span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Estimated Tax (10%)</span>
                <span className="font-medium text-stone-900">{formatPrice(summary.tax)}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-stone-900 pt-3 border-t border-stone-100">
                <span>Total</span>
                <span>{formatPrice(summary.total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 transition shadow-sm"
            >
              Proceed to Checkout
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={confirmClear}
        title="Clear Shopping Bag?"
        message="This will remove all items currently stored in your bag."
        confirmLabel="Clear Bag"
        onConfirm={async () => {
          await clearCart();
          setConfirmClear(false);
        }}
        onCancel={() => setConfirmClear(false)}
      />
    </PageTransition>
  );
};

export default CartPage;
