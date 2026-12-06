import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { X, ShoppingBag, Heart, Star, ArrowUpRight, Minus, Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../hooks/useWishlist';
import { formatPrice, getImageUrl, getStockMeta } from '../../utils/formatters';
import StatusBadge from '../common/StatusBadge';

const QuickViewModal = ({ product, open, onClose }) => {
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const navigate = useNavigate();

  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    setSelectedVariantIdx(0);
    setActiveImgIdx(0);
    setQuantity(1);
  }, [product?._id]);

  if (!product) return null;

  const isOutOfStock = product.stock <= 0;
  const stockMeta = getStockMeta(product.stock);
  const wishlisted = isInWishlist(product._id);
  const selectedVariant = product.variants?.[selectedVariantIdx] || {};

  const handleAdd = async () => {
    if (!isAuthenticated) {
      onClose();
      toast.error('Please sign in to add items to your cart.');
      navigate(`/login?redirect=${encodeURIComponent(`/products/${product._id}`)}`);
      return;
    }
    setAdding(true);
    const ok = await addToCart(product._id, quantity, selectedVariant);
    setAdding(false);
    if (ok) onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-obsidian-900/65 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="relative z-10 bg-white rounded-3xl border border-stone-200 shadow-2xl max-w-3xl w-full overflow-hidden grid grid-cols-1 md:grid-cols-12"
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/90 text-stone-600 hover:text-stone-900 border border-stone-200 shadow-sm"
              aria-label="Close quick view"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Gallery Side — Full-bleed edge-to-edge fill with floating thumbnails */}
            <div className="md:col-span-6 relative bg-[#f6f1f3] h-72 sm:h-80 md:h-auto md:min-h-[420px] overflow-hidden">
              <img
                src={getImageUrl(product.images?.[activeImgIdx] || product.images?.[0])}
                alt={product.name}
                className="w-full h-full object-cover"
              />

              {product.images?.length > 1 && (
                <div className="absolute bottom-3 left-3 flex gap-2 p-1.5 rounded-2xl bg-obsidian-900/55 backdrop-blur-md">
                  {product.images.map((img, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setActiveImgIdx(i)}
                      className={`w-12 h-10 rounded-xl overflow-hidden border-2 transition ${
                        i === activeImgIdx
                          ? 'border-white scale-105'
                          : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={getImageUrl(img)} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Info Side */}
            <div className="md:col-span-6 p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="flex items-center gap-2.5 flex-wrap pr-8">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-brand-700">
                    {product.categoryId?.name || 'Collection'}
                  </span>
                  <StatusBadge tone={stockMeta.tone} label={stockMeta.label} />
                </div>

                <h3 className="text-xl font-bold text-stone-900 leading-snug">{product.name}</h3>

                <div className="flex items-center gap-2 text-xs text-stone-500">
                  <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-400" />
                  <span className="font-semibold text-stone-800">
                    {product.averageRating > 0 ? product.averageRating.toFixed(1) : 'New'}
                  </span>
                  <span>({product.numReviews || 0} reviews)</span>
                </div>

                <p className="text-2xl font-extrabold text-stone-900">
                  {formatPrice(product.price)}
                </p>

                <p className="text-xs text-stone-600 leading-relaxed line-clamp-3">
                  {product.description}
                </p>

                {product.variants?.length > 0 && (
                  <div className="pt-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 mb-2">
                      Select Option
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {product.variants.map((v, idx) => {
                        const label = [v.size, v.color].filter(Boolean).join(' • ');
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setSelectedVariantIdx(idx)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                              idx === selectedVariantIdx
                                ? 'border-brand-600 bg-brand-50 text-brand-800'
                                : 'border-stone-200 text-stone-700 hover:border-stone-300'
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-3 pt-2 border-t border-stone-100">
                <div className="flex items-center gap-2.5">
                  <div className="inline-flex items-center border border-stone-200 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={isOutOfStock || quantity <= 1}
                      className="p-2.5 text-stone-600 disabled:opacity-40"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center text-xs font-bold">
                      {isOutOfStock ? 0 : quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                      disabled={isOutOfStock || quantity >= product.stock}
                      className="p-2.5 text-stone-600 disabled:opacity-40"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={isOutOfStock || adding}
                    onClick={handleAdd}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 disabled:bg-stone-200 disabled:text-stone-400 transition"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    {isOutOfStock ? 'Out of Stock' : adding ? 'Adding...' : 'Add to Bag'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (!isAuthenticated) {
                        onClose();
                        navigate('/login');
                        return;
                      }
                      toggleWishlist(product._id);
                    }}
                    className={`p-2.5 rounded-xl border transition ${
                      wishlisted
                        ? 'border-rose-300 bg-rose-50 text-rose-600'
                        : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                    }`}
                    aria-label="Wishlist toggle"
                  >
                    <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <Link
                  to={`/products/${product._id}`}
                  onClick={onClose}
                  className="inline-flex items-center justify-center gap-1 w-full text-xs font-semibold text-stone-600 hover:text-brand-700 py-1"
                >
                  View Full Specifications & Reviews
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default QuickViewModal;
