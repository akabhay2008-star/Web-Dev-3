import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Eye, Heart, ShoppingBag, Star } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../hooks/useWishlist';
import { formatPrice, getImageUrl, getStockMeta } from '../../utils/formatters';
import StatusBadge from '../common/StatusBadge';

const ProductCard = ({ product, onQuickView }) => {
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const navigate = useNavigate();

  const [adding, setAdding] = useState(false);
  const [hovered, setHovered] = useState(false);

  const wishlisted = isInWishlist(product._id);
  const stockMeta = getStockMeta(product.stock);
  const isOutOfStock = product.stock <= 0;
  const primaryImg = product.images?.[0];
  const secondaryImg = product.images?.[1];

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      toast.error('Please sign in to add items to your cart.');
      navigate(`/login?redirect=${encodeURIComponent(`/products/${product._id}`)}`);
      return;
    }

    if (isOutOfStock) return;

    setAdding(true);
    const defaultVariant = product.variants?.[0] || {};
    await addToCart(product._id, 1, defaultVariant);
    setAdding(false);
  };

  const handleToggleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      toast.error('Please sign in to save items to your wishlist.');
      navigate('/login');
      return;
    }

    await toggleWishlist(product._id);
  };

  return (
    <motion.div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      whileHover={{ y: -5 }}
      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
      className="group bg-white rounded-2xl border border-stone-200/90 overflow-hidden shadow-sm hover:shadow-xl hover:border-brand-200 transition-shadow duration-300 flex flex-col h-full"
    >
      <Link
        to={`/products/${product._id}`}
        className="relative block aspect-[4/3] bg-[#f4eff1] overflow-hidden"
      >
        <img
          src={getImageUrl(primaryImg)}
          alt={product.name}
          className={`w-full h-full object-cover transition-all duration-500 ${
            secondaryImg && hovered ? 'opacity-0 scale-105' : 'group-hover:scale-105 opacity-100'
          }`}
          loading="lazy"
        />

        {secondaryImg && (
          <img
            src={getImageUrl(secondaryImg)}
            alt={`${product.name} alternate view`}
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ${
              hovered ? 'opacity-100 scale-105' : 'opacity-0 scale-100'
            }`}
            loading="lazy"
          />
        )}

        <div className="absolute top-3 right-3 flex flex-col gap-2 z-10">
          <motion.button
            type="button"
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.88 }}
            onClick={handleToggleWishlist}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className={`w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md border transition-colors ${
              wishlisted
                ? 'bg-brand-600 text-white border-brand-600 shadow-md'
                : 'bg-white/90 text-stone-700 border-stone-200 hover:text-brand-600'
            }`}
          >
            <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
          </motion.button>

          {onQuickView && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onQuickView(product);
              }}
              aria-label="Quick view product"
              className="w-9 h-9 rounded-full flex items-center justify-center bg-white/90 backdrop-blur-md text-stone-700 border border-stone-200 hover:bg-obsidian-900 hover:text-white hover:border-obsidian-900 opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all duration-200"
            >
              <Eye className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="absolute bottom-3 left-3 z-10">
          <StatusBadge tone={stockMeta.tone} label={stockMeta.label} />
        </div>
      </Link>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold text-brand-700 uppercase tracking-widest">
            {product.categoryId?.name || 'Collection'}
          </p>
          <Link to={`/products/${product._id}`}>
            <h3 className="mt-1 font-semibold text-stone-900 line-clamp-2 group-hover:text-brand-700 transition">
              {product.name}
            </h3>
          </Link>

          <div className="mt-2 flex items-center gap-1.5 text-xs text-stone-600">
            <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-400" />
            <span className="font-semibold text-stone-800">
              {product.averageRating > 0 ? product.averageRating.toFixed(1) : 'New'}
            </span>
            {product.numReviews > 0 && <span>({product.numReviews})</span>}
          </div>
        </div>

        <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
          <span className="text-lg font-extrabold text-stone-900">{formatPrice(product.price)}</span>
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={handleAddToCart}
            disabled={isOutOfStock || adding}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-obsidian-900 text-white text-xs font-semibold hover:bg-brand-600 disabled:bg-stone-200 disabled:text-stone-500 disabled:cursor-not-allowed transition-colors"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {isOutOfStock ? 'Sold Out' : adding ? 'Adding...' : 'Add'}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;
