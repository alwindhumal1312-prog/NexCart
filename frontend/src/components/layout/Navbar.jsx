import { useState, useEffect, useRef } from 'react';
import nexcartLogo from '../../assets/logo.png';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, ShoppingCart, Heart, User, Menu, X, Sun, Moon,
  LogOut, Package, ChevronDown, LayoutDashboard, Zap, Tag
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useTheme } from '../../context/ThemeContext';
import { productService, categoryService } from '../../services/productService';
import { formatPrice } from '../../utils/helpers';

const NexCartLogo = () => (
  <img
    src={nexcartLogo}
    alt="NexCart Logo"
    className="h-20 w-auto object-contain block transition-transform duration-300 hover:scale-105"
  />
);

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [search, setSearch] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  
  // Custom dropdown & search suggestions states
  const [categories, setCategories] = useState([]);
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [matchedCategories, setMatchedCategories] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const userMenuRef = useRef(null);
  const categoryDropdownRef = useRef(null);
  const searchContainerRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fetch all categories on load
  useEffect(() => {
    categoryService.getCategories()
      .then(({ data }) => setCategories(data.categories || []))
      .catch((err) => console.error('Error fetching categories:', err));
  }, []);

  // Click outside to close dropdowns
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
      if (categoryDropdownRef.current && !categoryDropdownRef.current.contains(e.target)) {
        setCategoryMenuOpen(false);
      }
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setCategoryMenuOpen(false);
    setShowSuggestions(false);
  }, [location]);

  // Debounced search suggestions fetcher
  useEffect(() => {
    if (!search.trim()) {
      setSuggestions([]);
      setMatchedCategories([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      try {
        const { data } = await productService.getProducts({ keyword: search.trim(), limit: 5 });
        setSuggestions(data.products || []);
        
        // Find matching categories locally
        const matched = categories.filter((c) =>
          c.name.toLowerCase().includes(search.toLowerCase())
        ).slice(0, 3);
        setMatchedCategories(matched);
      } catch (err) {
        console.error('Error fetching search suggestions:', err);
      }
    }, 200);

    return () => clearTimeout(delayDebounce);
  }, [search, categories]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/products?keyword=${encodeURIComponent(search.trim())}`);
      setShowSuggestions(false);
    }
  };

  const highlightMatch = (text, query) => {
    if (!query) return text;
    const parts = text.split(new RegExp(`(${query})`, 'gi'));
    return (
      <span>
        {parts.map((part, i) =>
          part.toLowerCase() === query.toLowerCase() ? (
            <span key={i} className="text-brand font-bold bg-brand/10 px-0.5 rounded">
              {part}
            </span>
          ) : (
            part
          )
        )}
      </span>
    );
  };

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Products', path: '/products' },
    { label: 'Flash Deals', path: '/products?isFlashDeal=true', icon: <Zap size={14} className="text-orange-400" /> },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex flex-col">
      {/* Primary Header */}
      <nav
        className={`transition-all duration-300 ${
          scrolled ? 'glass-dark shadow-[0_2px_20px_rgba(0,0,0,0.5)] py-2' : 'bg-dark-2/95 border-b border-white/5 py-3'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            <NexCartLogo size={36} />
          </Link>

          {/* Search Bar with Suggestions */}
          <div ref={searchContainerRef} className="hidden md:block flex-1 max-w-xl mx-4 relative">
            <form onSubmit={handleSearchSubmit} className="w-full">
              <div className="relative w-full">
                <input
                  type="text"
                  value={search}
                  onFocus={() => setShowSuggestions(true)}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search products, brands, categories..."
                  className="w-full bg-white/5 border border-white/10 text-white placeholder-gray-400 rounded-full pl-5 pr-12 py-2.5 text-sm focus:outline-none focus:border-brand/50 focus:bg-white/8 focus:ring-2 focus:ring-brand/20 transition-all"
                />
                <button
                  type="submit"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-brand transition-colors"
                >
                  <Search size={18} />
                </button>
              </div>
            </form>

            {/* Suggestions Dropdown (Glassmorphism) */}
            <AnimatePresence>
              {showSuggestions && (search.trim() !== '') && (suggestions.length > 0 || matchedCategories.length > 0) && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.15 }}
                  className="absolute left-0 right-0 mt-2 bg-dark-2/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.6)] overflow-hidden z-50 p-2"
                >
                  {/* Matching Categories */}
                  {matchedCategories.length > 0 && (
                    <div className="p-2 border-b border-white/5">
                      <p className="text-[10px] uppercase font-bold text-gray-500 tracking-wider mb-1 px-2">Matched Categories</p>
                      {matchedCategories.map((cat) => (
                        <button
                          key={cat._id}
                          onClick={() => {
                            navigate(`/products?category=${cat._id}`);
                            setShowSuggestions(false);
                            setSearch('');
                          }}
                          className="w-full text-left flex items-center gap-2 px-2 py-1.5 rounded-lg text-sm text-gray-300 hover:bg-brand/10 hover:text-brand transition-colors"
                        >
                          <Tag size={12} /> {highlightMatch(cat.name, search)}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Matching Products */}
                  {suggestions.length > 0 && (
                    <div className="p-2">
                      <p className="text-[10px] uppercase font-bold text-gray-500 tracking-wider mb-1 px-2">Matched Products</p>
                      {suggestions.map((p) => (
                        <button
                          key={p._id}
                          onClick={() => {
                            navigate(`/products/${p._id}`);
                            setShowSuggestions(false);
                            setSearch('');
                          }}
                          className="w-full text-left flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-white/5 transition-colors group"
                        >
                          <img
                            src={p.images?.[0]?.url || 'https://via.placeholder.com/40'}
                            alt={p.name}
                            className="w-8 h-8 rounded-lg object-cover bg-white/5"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-white truncate group-hover:text-brand transition-colors">
                              {highlightMatch(p.name, search)}
                            </p>
                            <p className="text-[11px] text-gray-500">by {p.brand}</p>
                          </div>
                          <span className="text-xs font-bold text-brand">{formatPrice(p.discountPrice || p.price)}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Action Icons */}
          <div className="flex items-center gap-2 ml-auto">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-gray-400 hover:text-brand hover:bg-white/5 transition-all"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Wishlist */}
            {user && (
              <Link to="/wishlist" className="relative p-2 rounded-lg text-gray-400 hover:text-brand hover:bg-white/5 transition-all">
                <Heart size={18} />
                {wishlistCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-0.5 -right-0.5 bg-brand text-dark text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-brand"
                  >
                    {wishlistCount > 9 ? '9+' : wishlistCount}
                  </motion.span>
                )}
              </Link>
            )}

            {/* Cart */}
            <Link to="/cart" className="relative p-2 rounded-lg text-gray-400 hover:text-brand hover:bg-white/5 transition-all">
              <ShoppingCart size={18} />
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-0.5 -right-0.5 bg-brand text-dark text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-brand"
                >
                  {cartCount > 9 ? '9+' : cartCount}
                </motion.span>
              )}
            </Link>

            {/* User Menu */}
            {user ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-300 hover:text-white hover:bg-white/5 transition-all"
                >
                  <div className="w-7 h-7 rounded-full bg-brand text-dark flex items-center justify-center text-sm font-bold shadow-brand">
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.name} className="w-full h-full rounded-full object-cover" />
                    ) : (
                      user.name?.charAt(0).toUpperCase()
                    )}
                  </div>
                  <span className="hidden lg:block text-sm font-medium max-w-20 truncate">{user.name.split(' ')[0]}</span>
                  <ChevronDown size={14} className={`transition-transform duration-200 ${userMenuOpen ? 'rotate-180 text-brand' : ''}`} />
                </button>

                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full mt-2 w-52 bg-dark-3/95 backdrop-blur-xl rounded-2xl border border-white/10 py-2 shadow-xl"
                    >
                      <div className="px-4 py-2 border-b border-white/5 mb-1">
                        <p className="text-sm font-semibold text-white truncate">{user.name}</p>
                        <p className="text-xs text-gray-400 truncate">{user.email}</p>
                      </div>

                      {isAdmin && (
                        <Link
                          to="/admin/dashboard"
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-brand hover:bg-white/5 transition-colors"
                        >
                          <LayoutDashboard size={16} /> Admin Dashboard
                        </Link>
                      )}
                      <Link
                        to="/profile"
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
                      >
                        <User size={16} /> My Profile
                      </Link>
                      <Link
                        to="/orders"
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
                      >
                        <Package size={16} /> My Orders
                      </Link>
                      <div className="border-t border-white/5 mt-1 pt-1">
                        <button
                          onClick={() => {
                            logout();
                            navigate('/');
                            setUserMenuOpen(false);
                          }}
                          className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                        >
                          <LogOut size={16} /> Logout
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link to="/login" className="btn-primary py-2 px-4 text-sm">
                Login
              </Link>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-all"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Secondary Category Navigation Bar */}
      <div className="bg-dark-3/90 backdrop-blur-md border-b border-white/5 py-2">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-6 overflow-x-auto scrollbar-hide text-sm">
          {/* All Categories Dropdown */}
          <div className="relative flex-shrink-0" ref={categoryDropdownRef}>
            <button
              onClick={() => setCategoryMenuOpen(!categoryMenuOpen)}
              className="flex items-center gap-1.5 font-semibold text-gray-300 hover:text-brand transition-colors bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg"
            >
              <Menu size={16} />
              <span>All Categories</span>
              <ChevronDown
                size={14}
                className={`transition-transform duration-300 ${categoryMenuOpen ? 'rotate-180 text-brand' : 'text-gray-400'}`}
              />
            </button>

            {/* Dropdown Grid (Glassmorphism & Multi-column) */}
            <AnimatePresence>
              {categoryMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  transition={{ duration: 0.2 }}
                  className="absolute left-0 top-full mt-2 w-[85vw] max-w-[640px] bg-dark-2/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.6)] z-50 p-6 overflow-y-auto max-h-[70vh] scrollbar-hide"
                >
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Shop by Category</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {categories.map((cat) => (
                      <button
                        key={cat._id}
                        onClick={() => {
                          navigate(`/products?category=${cat._id}`);
                          setCategoryMenuOpen(false);
                        }}
                        className="flex items-center gap-3 text-left p-2.5 rounded-xl text-gray-300 hover:text-dark hover:bg-brand transition-all duration-200 group hover:-translate-y-0.5 hover:shadow-brand"
                      >
                        <span className="text-xl filter group-hover:scale-110 transition-transform">{cat.icon}</span>
                        <span className="text-sm font-semibold truncate">{cat.name}</span>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Quick-links for main categories */}
          <div className="flex items-center gap-4 overflow-x-auto scrollbar-hide">
            {categories.slice(0, 8).map((cat) => (
              <Link
                key={cat._id}
                to={`/products?category=${cat._id}`}
                className="text-gray-400 hover:text-white transition-colors flex items-center gap-1.5 flex-shrink-0"
              >
                <span>{cat.icon}</span>
                <span>{cat.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-dark-2/95 backdrop-blur-xl border-t border-white/5 px-4 py-4 space-y-3 shadow-lg"
          >
            {/* Mobile Search */}
            <form onSubmit={handleSearchSubmit}>
              <div className="relative">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search products..."
                  className="w-full input-field pr-10 text-sm py-2"
                />
                <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <Search size={16} />
                </button>
              </div>
            </form>
            
            {/* Direct Links */}
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-gray-300 hover:text-white hover:bg-white/5 transition-colors text-sm"
              >
                {link.icon}
                <span>{link.label}</span>
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
