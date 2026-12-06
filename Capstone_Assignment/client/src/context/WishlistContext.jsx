import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { wishlistService } from '../services/wishlistService';
import { useAuth } from './AuthContext';
import { extractErrorMessage } from '../utils/formatters';

const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setProducts([]);
      return;
    }

    setLoading(true);
    try {
      const data = await wishlistService.getWishlist();
      setProducts(data.products || []);
    } catch (error) {
      console.error('Failed to load wishlist:', error);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const isInWishlist = useCallback(
    (productId) => products.some((p) => p._id === productId),
    [products]
  );

  const toggleWishlist = async (productId) => {
    try {
      if (isInWishlist(productId)) {
        const data = await wishlistService.removeProduct(productId);
        setProducts(data.products || []);
        toast.success('Removed from wishlist');
      } else {
        const data = await wishlistService.addProduct(productId);
        setProducts(data.products || []);
        toast.success('Saved to wishlist');
      }
      return true;
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Could not update wishlist'));
      return false;
    }
  };

  const removeFromWishlist = async (productId) => {
    try {
      const data = await wishlistService.removeProduct(productId);
      setProducts(data.products || []);
      toast.success('Removed from wishlist');
    } catch (error) {
      toast.error(extractErrorMessage(error));
    }
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistProducts: products,
        wishlistCount: products.length,
        loading,
        isInWishlist,
        toggleWishlist,
        removeFromWishlist,
        refreshWishlist: fetchWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlistContext = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error('useWishlistContext must be used inside a WishlistProvider');
  }
  return ctx;
};
