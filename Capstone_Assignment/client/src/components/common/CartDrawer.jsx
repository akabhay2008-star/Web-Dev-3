import { AnimatePresence, motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight, Sparkles } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatPrice, getImageUrl } from '../../utils/formatters';

const CartDrawer = () => {
  const { items, summary, drawerOpen, closeDrawer, updateQuantity, removeItem } = useCart();
  const navigate = useNavigate();

  const threshold = summary.freeShippingThreshold || 1500;
  const remaining = Math.max(0, threshold - summary.subtotal);
  const progressPct = Math.min(100, Math.round((summary.subtotal / threshold) * 100));

  const goTo = (path) => {
    closeDrawer();
    navigate(path);
  };

  return (
    <AnimatePresence>
      {drawerOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-obsidian-900/60 backdrop-blur-sm"
          />

          {/* Slide-over Panel */}
          <div className="fixed inset-y-0 right-0 flex max-w-full pl-8">
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="w-screen max-w-md bg-white shadow-2xl border-l border-stone-200 flex flex-col"
            >
              {/* Header */}
              <div className="px-6 py-5 border-b border-stone-100 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center">
                    <ShoppingBag className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-stone-900">Your Bag</h2>
                    <p className="text-xs text-stone-500">
                      {summary.itemCount} item{summary.itemCount === 1 ? '' : 's'} saved in DB
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeDrawer}
                  className="p-2 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition"
                  aria-label="Close cart drawer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Free Shipping Progress */}
              {items.length > 0 && (
                <div className="px-6 py-3.5 bg-[#faf8f7] border-b border-stone-100">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    {remaining > 0 ? (
                      <span className="text-stone-600">
                        Add <strong className="text-brand-700">{formatPrice(remaining)}</strong> for{' '}
                        <strong>FREE Express Delivery</strong>
                      </span>
                    ) : (
                      <span className="text-fuchsia-800 font-semibold flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" />
                        Complimentary Express Shipping Unlocked
                      </span>
                    )}
                    <span className="font-mono text-[11px] text-stone-400">{progressPct}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-stone-200 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${progressPct}%` }}
                      transition={{ duration: 0.45, ease: 'easeOut' }}
                      className="h-full bg-gradient-to-r from-brand-700 to-fuchsia-600 rounded-full"
                    />
                  </div>
                </div>
              )}

              {/* Items List */}
              <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
                {items.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-12">
                    <div className="w-16 h-16 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mb-4">
                      <ShoppingBag className="w-8 h-8" />
                    </div>
                    <h3 className="text-base font-bold text-stone-900">Your bag is empty</h3>
                    <p className="text-xs text-stone-500 mt-1 max-w-xs">
                      Add studio tech, apparel, or lifestyle pieces to see them here.
                    </p>
                    <button
                      type="button"
                      onClick={() => goTo('/products')}
                      className="mt-5 px-5 py-2.5 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 transition"
                    >
                      Browse Catalog
                    </button>
                  </div>
                ) : (
                  <AnimatePresence initial={false}>
                    {items.map((item) => {
                      const { product } = item;
                      const variantText = [item.variant?.size, item.variant?.color]
                        .filter(Boolean)
                        .join(' • ');
                      return (
                        <motion.div
                          key={item._id}
                          layout
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: 40 }}
                          className="flex gap-3.5 p-3 rounded-2xl border border-stone-100 bg-white shadow-sm"
                        >
                          <Link
                            to={`/products/${product._id}`}
                            onClick={closeDrawer}
                            className="w-20 h-20 rounded-xl overflow-hidden bg-stone-100 shrink-0"
                          >
                            <img
                              src={getImageUrl(product.images?.[0])}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          </Link>

                          <div className="flex-1 min-w-0 flex flex-col justify-between">
                            <div>
                              <Link
                                to={`/products/${product._id}`}
                                onClick={closeDrawer}
                                className="text-sm font-semibold text-stone-900 hover:text-brand-600 line-clamp-1"
                              >
                                {product.name}
                              </Link>
                              {variantText && (
                                <p className="text-[11px] text-stone-400 mt-0.5">{variantText}</p>
                              )}
                            </div>

                            <div className="flex items-center justify-between mt-2">
                              <div className="inline-flex items-center border border-stone-200 rounded-lg">
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(item._id, item.quantity - 1)}
                                  disabled={item.quantity <= 1}
                                  className="p-1.5 text-stone-500 hover:text-stone-900 disabled:opacity-35"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="w-6 text-center text-xs font-bold">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(item._id, item.quantity + 1)}
                                  disabled={item.quantity >= product.stock}
                                  className="p-1.5 text-stone-500 hover:text-stone-900 disabled:opacity-35"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>

                              <div className="flex items-center gap-2">
                                <span className="text-sm font-bold text-stone-900">
                                  {formatPrice(item.lineTotal)}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => removeItem(item._id)}
                                  className="p-1 text-stone-400 hover:text-rose-600 transition"
                                  aria-label="Remove item"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                )}
              </div>

              {/* Footer Actions */}
              {items.length > 0 && (
                <div className="p-6 border-t border-stone-200 bg-[#faf8f7] space-y-4">
                  <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between text-stone-600">
                      <span>Subtotal</span>
                      <span className="font-semibold text-stone-900">
                        {formatPrice(summary.subtotal)}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs text-stone-500">
                      <span>Shipping & Tax calculated at checkout</span>
                      <span>{summary.shipping === 0 ? 'Free Shipping' : formatPrice(summary.shipping)}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => goTo('/cart')}
                      className="py-3 px-4 rounded-xl border border-stone-300 bg-white text-stone-800 text-xs font-semibold hover:bg-stone-50 transition"
                    >
                      View Full Bag
                    </button>
                    <button
                      type="button"
                      onClick={() => goTo('/checkout')}
                      className="inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 shadow-sm transition"
                    >
                      Checkout
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </motion.aside>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
