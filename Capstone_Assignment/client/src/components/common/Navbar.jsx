import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  ShoppingCart,
  Heart,
  User,
  LogOut,
  Package,
  LayoutDashboard,
  Menu,
  X,
  ChevronDown,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../hooks/useWishlist';
import { useDebounce } from '../../hooks/useDebounce';
import { productService } from '../../services/productService';
import { formatPrice, getImageUrl } from '../../utils/formatters';
import logo from '../../assets/logo.svg';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { summary, openDrawer } = useCart();
  const { wishlistCount } = useWishlist();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const debouncedQuery = useDebounce(searchQuery, 260);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const dropdownRef = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const q = debouncedQuery.trim();
    if (q.length < 2) {
      setSuggestions([]);
      return;
    }

    let cancelled = false;
    productService
      .getAll({ search: q, limit: 5 })
      .then((data) => {
        if (!cancelled) {
          setSuggestions(data.products || []);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery]);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setMobileOpen(false);
    setShowSuggestions(false);
    if (trimmed) {
      navigate(`/products?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/products');
    }
  };

  const handleLogout = () => {
    setDropdownOpen(false);
    setMobileOpen(false);
    logout();
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `relative text-sm font-medium py-1 whitespace-nowrap transition-colors ${
      isActive ? 'text-brand-700 font-semibold' : 'text-stone-600 hover:text-stone-900'
    }`;

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-b border-stone-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <motion.img
              whileHover={{ rotate: -6, scale: 1.06 }}
              transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              src={logo}
              alt="AuraCart logo"
              className="w-9 h-9"
            />
            <span className="text-xl font-extrabold tracking-tight text-stone-900">
              Aura<span className="text-brand-600">Cart</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-4 xl:gap-6 shrink-0">
            <NavLink to="/" end className={navLinkClass}>
              {({ isActive }) => (
                <>
                  Home
                  {isActive && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute -bottom-0.5 left-0 right-0 h-0.5 bg-brand-600 rounded-full"
                    />
                  )}
                </>
              )}
            </NavLink>
            <NavLink to="/products" className={navLinkClass}>
              {({ isActive }) => (
                <>
                  Shop All
                  {isActive && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute -bottom-0.5 left-0 right-0 h-0.5 bg-brand-600 rounded-full"
                    />
                  )}
                </>
              )}
            </NavLink>
            <NavLink to="/category/electronics" className={navLinkClass}>
              {({ isActive }) => (
                <>
                  Electronics
                  {isActive && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute -bottom-0.5 left-0 right-0 h-0.5 bg-brand-600 rounded-full"
                    />
                  )}
                </>
              )}
            </NavLink>
            <NavLink to="/category/fashion-apparel" className={navLinkClass}>
              {({ isActive }) => (
                <>
                  Fashion
                  {isActive && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute -bottom-0.5 left-0 right-0 h-0.5 bg-brand-600 rounded-full"
                    />
                  )}
                </>
              )}
            </NavLink>
            {isAdmin && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 text-sm font-semibold px-3 py-1.5 rounded-xl transition ${
                    isActive
                      ? 'bg-brand-600 text-white shadow-sm'
                      : 'bg-brand-50 text-brand-700 hover:bg-brand-100'
                  }`
                }
              >
                <LayoutDashboard className="w-4 h-4" />
                Admin
              </NavLink>
            )}
          </nav>

          {/* Desktop Search with Live Instant Suggestions */}
          <div ref={searchRef} className="hidden lg:block flex-1 max-w-sm relative">
            <form onSubmit={handleSearch} className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setShowSuggestions(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                placeholder="Search studio gear, apparel..."
                className="w-full pl-10 pr-4 py-2 text-sm bg-stone-100 border border-transparent rounded-xl focus:bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none transition"
              />
            </form>

            <AnimatePresence>
              {showSuggestions && suggestions.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.18 }}
                  className="absolute left-0 right-0 mt-2 bg-white rounded-2xl border border-stone-200 shadow-xl overflow-hidden z-50"
                >
                  <div className="divide-y divide-stone-100">
                    {suggestions.map((item) => (
                      <Link
                        key={item._id}
                        to={`/products/${item._id}`}
                        onClick={() => setShowSuggestions(false)}
                        className="flex items-center gap-3 p-3 hover:bg-[#faf8f7] transition"
                      >
                        <img
                          src={getImageUrl(item.images?.[0])}
                          alt={item.name}
                          className="w-11 h-11 rounded-lg object-cover bg-stone-100 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-stone-900 truncate">
                            {item.name}
                          </p>
                          <p className="text-[11px] text-stone-400">
                            {item.categoryId?.name}
                          </p>
                        </div>
                        <span className="text-xs font-bold text-brand-700 shrink-0">
                          {formatPrice(item.price)}
                        </span>
                      </Link>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handleSearch}
                    className="w-full px-3.5 py-2.5 bg-[#faf8f7] text-xs font-semibold text-brand-700 hover:bg-brand-50 flex items-center justify-center gap-1 border-t border-stone-100"
                  >
                    See all results for "{searchQuery.trim()}"
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/wishlist"
              className="relative p-2 rounded-xl text-stone-600 hover:text-brand-600 hover:bg-brand-50 transition"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <motion.span
                  key={wishlistCount}
                  initial={{ scale: 0.6 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center"
                >
                  {wishlistCount}
                </motion.span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => (isAuthenticated ? openDrawer() : navigate('/cart'))}
              className="relative p-2 rounded-xl text-stone-600 hover:text-brand-600 hover:bg-brand-50 transition"
              aria-label="Shopping cart"
            >
              <ShoppingCart className="w-5 h-5" />
              {summary.itemCount > 0 && (
                <motion.span
                  key={summary.itemCount}
                  initial={{ scale: 0.6 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-brand-600 text-white text-[10px] font-bold flex items-center justify-center"
                >
                  {summary.itemCount}
                </motion.span>
              )}
            </button>

            {isAuthenticated ? (
              <div className="relative hidden md:block" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen((o) => !o)}
                  className="flex items-center gap-2 pl-2.5 pr-3 py-1.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-sm font-medium text-stone-700 transition"
                >
                  <span className="w-7 h-7 rounded-lg bg-brand-100 text-brand-700 font-bold text-xs flex items-center justify-center uppercase">
                    {user.name?.charAt(0) || 'U'}
                  </span>
                  <span className="max-w-[110px] truncate">{user.name}</span>
                  <ChevronDown className="w-4 h-4 text-stone-400" />
                </button>

                <AnimatePresence>
                  {dropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.96 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-stone-200 shadow-xl py-2 z-50"
                    >
                      <div className="px-4 py-2 border-b border-stone-100">
                        <p className="text-xs font-semibold text-stone-900 truncate">{user.name}</p>
                        <p className="text-xs text-stone-500 truncate">{user.email}</p>
                        <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-brand-50 text-brand-700 text-[10px] font-semibold uppercase tracking-wide">
                          {user.role}
                        </span>
                      </div>

                      <Link
                        to="/profile"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-stone-700 hover:bg-stone-50"
                      >
                        <User className="w-4 h-4 text-stone-400" />
                        Profile & Addresses
                      </Link>
                      <Link
                        to="/orders"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-stone-700 hover:bg-stone-50"
                      >
                        <Package className="w-4 h-4 text-stone-400" />
                        My Orders
                      </Link>
                      {isAdmin && (
                        <Link
                          to="/admin"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-brand-700 font-medium hover:bg-brand-50"
                        >
                          <LayoutDashboard className="w-4 h-4" />
                          Admin Dashboard
                        </Link>
                      )}

                      <div className="border-t border-stone-100 mt-1 pt-1">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-rose-600 hover:bg-rose-50 text-left"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3.5 py-2 rounded-xl text-sm font-medium text-stone-700 hover:bg-stone-100 transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-xl text-sm font-semibold bg-brand-600 text-white hover:bg-brand-700 shadow-sm transition"
                >
                  Register
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              className="md:hidden p-2 rounded-xl text-stone-600 hover:bg-stone-100"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden overflow-hidden border-t border-stone-200"
            >
              <div className="py-4 space-y-4">
                <form onSubmit={handleSearch} className="relative">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search products..."
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-stone-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </form>

                <div className="flex flex-col space-y-1">
                  <Link
                    to="/"
                    onClick={() => setMobileOpen(false)}
                    className="px-3 py-2 rounded-xl text-sm font-medium text-stone-700 hover:bg-stone-100"
                  >
                    Home
                  </Link>
                  <Link
                    to="/products"
                    onClick={() => setMobileOpen(false)}
                    className="px-3 py-2 rounded-xl text-sm font-medium text-stone-700 hover:bg-stone-100"
                  >
                    Shop All Products
                  </Link>
                  <Link
                    to="/wishlist"
                    onClick={() => setMobileOpen(false)}
                    className="px-3 py-2 rounded-xl text-sm font-medium text-stone-700 hover:bg-stone-100"
                  >
                    Wishlist ({wishlistCount})
                  </Link>
                  <Link
                    to="/cart"
                    onClick={() => setMobileOpen(false)}
                    className="px-3 py-2 rounded-xl text-sm font-medium text-stone-700 hover:bg-stone-100"
                  >
                    Cart ({summary.itemCount})
                  </Link>

                  {isAuthenticated ? (
                    <>
                      <Link
                        to="/orders"
                        onClick={() => setMobileOpen(false)}
                        className="px-3 py-2 rounded-xl text-sm font-medium text-stone-700 hover:bg-stone-100"
                      >
                        My Orders
                      </Link>
                      <Link
                        to="/profile"
                        onClick={() => setMobileOpen(false)}
                        className="px-3 py-2 rounded-xl text-sm font-medium text-stone-700 hover:bg-stone-100"
                      >
                        Profile & Addresses
                      </Link>
                      {isAdmin && (
                        <Link
                          to="/admin"
                          onClick={() => setMobileOpen(false)}
                          className="px-3 py-2 rounded-xl text-sm font-semibold text-brand-700 bg-brand-50"
                        >
                          Admin Panel
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="px-3 py-2 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 text-left"
                      >
                        Sign Out
                      </button>
                    </>
                  ) : (
                    <div className="pt-2 flex gap-2">
                      <Link
                        to="/login"
                        onClick={() => setMobileOpen(false)}
                        className="flex-1 text-center py-2.5 rounded-xl border border-stone-200 text-sm font-medium text-stone-700"
                      >
                        Sign In
                      </Link>
                      <Link
                        to="/register"
                        onClick={() => setMobileOpen(false)}
                        className="flex-1 text-center py-2.5 rounded-xl bg-brand-600 text-white text-sm font-semibold"
                      >
                        Register
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
    <div className="h-[65px] shrink-0" aria-hidden="true" />
    </>
  );
};

export default Navbar;
