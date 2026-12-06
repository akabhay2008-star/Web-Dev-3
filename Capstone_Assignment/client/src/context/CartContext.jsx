import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { cartService } from '../services/cartService';
import { useAuth } from './AuthContext';
import { extractErrorMessage } from '../utils/formatters';

const EMPTY_SUMMARY = {
  itemCount: 0,
  subtotal: 0,
  shipping: 0,
  tax: 0,
  total: 0,
  freeShippingThreshold: 1500,
};

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const syncStateFromResponse = (data) => {
    setItems(data.items || []);
    setSummary(data.summary || EMPTY_SUMMARY);
  };

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) {
      setItems([]);
      setSummary(EMPTY_SUMMARY);
      return;
    }

    setLoading(true);
    try {
      const data = await cartService.getCart();
      syncStateFromResponse(data);
    } catch (error) {
      console.error('Failed to load cart:', error);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (productId, quantity = 1, variant = {}, options = { openDrawer: true }) => {
    try {
      const data = await cartService.addItem({ productId, quantity, variant });
      syncStateFromResponse(data);
      toast.success(data.message || 'Added to cart');
      if (options?.openDrawer !== false) {
        setDrawerOpen(true);
      }
      return true;
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Could not add item to cart'));
      return false;
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    try {
      const data = await cartService.updateItem(itemId, quantity);
      syncStateFromResponse(data);
      return true;
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Could not update quantity'));
      return false;
    }
  };

  const removeItem = async (itemId) => {
    try {
      const data = await cartService.removeItem(itemId);
      syncStateFromResponse(data);
      toast.success('Removed from cart');
      return true;
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Could not remove item'));
      return false;
    }
  };

  const clearCart = async () => {
    try {
      const data = await cartService.clearCart();
      syncStateFromResponse(data);
    } catch (error) {
      toast.error(extractErrorMessage(error));
    }
  };

  return (
    <CartContext.Provider
      value={{
        items,
        summary,
        loading,
        drawerOpen,
        openDrawer: () => setDrawerOpen(true),
        closeDrawer: () => setDrawerOpen(false),
        refreshCart: fetchCart,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used inside a CartProvider');
  }
  return ctx;
};
