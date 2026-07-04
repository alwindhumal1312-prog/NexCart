import { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { SlidersHorizontal, Grid3X3, List, Search, ChevronDown, X, Star } from 'lucide-react';
import { productService, categoryService } from '../services/productService';
import ProductCard from '../components/products/ProductCard';
import { ProductCardSkeleton } from '../components/ui/Skeleton';

const SORT_OPTIONS = [
  { label: 'Newest First', value: '-createdAt' },
  { label: 'Price: Low to High', value: 'discountPrice' },
  { label: 'Price: High to Low', value: '-discountPrice' },
  { label: 'Top Rated', value: '-ratings' },
  { label: 'Most Popular', value: '-numReviews' },
];

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  
  // API state
  const [apiProducts, setApiProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [gridCols, setGridCols] = useState(4);

  // URL parameters for database queries
  const keyword = searchParams.get('keyword') || '';
  const categoryId = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || '-createdAt';
  const page = parseInt(searchParams.get('page')) || 1;

  // Local filter states (instant filtering on fetched list)
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [minRating, setMinRating] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [minDiscount, setMinDiscount] = useState(0);
  const [fastDeliveryOnly, setFastDeliveryOnly] = useState(false);

  // Fetch base products from API when category or keyword changes
  const fetchBaseProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        keyword,
        category: categoryId,
        sort,
        limit: 200, // Fetch a large batch to allow rich client-side instant filtering & sorting
      };
      const { data } = await productService.getProducts(params);
      setApiProducts(data.products || []);
    } catch (err) {
      console.error('Error fetching base products:', err);
      setApiProducts([]);
    } finally {
      setLoading(false);
    }
  }, [keyword, categoryId, sort]);

  useEffect(() => {
    fetchBaseProducts();
  }, [fetchBaseProducts]);

  // Fetch categories on mount
  useEffect(() => {
    categoryService.getCategories()
      .then(({ data }) => setCategories(data.categories || []))
      .catch((err) => console.error(err));
  }, []);

  // Sync / clear filters when search queries change
  useEffect(() => {
    setMinPrice('');
    setMaxPrice('');
    setSelectedBrands([]);
    setMinRating(0);
    setInStockOnly(false);
    setMinDiscount(0);
    setFastDeliveryOnly(false);
  }, [keyword, categoryId]);

  // Compute unique brands from current base dataset to show dynamic brand checkboxes
  const availableBrands = useMemo(() => {
    const brands = apiProducts
      .map((p) => p.brand)
      .filter((b) => b && b.trim() !== '');
    return [...new Set(brands)];
  }, [apiProducts]);

  // Apply instant filters to fetched products list
  const filteredProducts = useMemo(() => {
    let result = [...apiProducts];

    // Price Filter
    if (minPrice !== '') {
      result = result.filter((p) => (p.discountPrice || p.price) >= parseFloat(minPrice));
    }
    if (maxPrice !== '') {
      result = result.filter((p) => (p.discountPrice || p.price) <= parseFloat(maxPrice));
    }

    // Brand Filter
    if (selectedBrands.length > 0) {
      result = result.filter((p) => selectedBrands.includes(p.brand));
    }

    // Rating Filter
    if (minRating > 0) {
      result = result.filter((p) => p.ratings >= minRating);
    }

    // Availability Filter
    if (inStockOnly) {
      result = result.filter((p) => p.stock > 0);
    }

    // Discount Filter
    if (minDiscount > 0) {
      result = result.filter((p) => {
        const discount = p.discountPrice ? Math.round(((p.price - p.discountPrice) / p.price) * 100) : 0;
        return discount >= minDiscount;
      });
    }

    // Delivery Filter (Fast Delivery)
    if (fastDeliveryOnly) {
      result = result.filter((p) => p.deliveryTime?.toLowerCase().includes('tomorrow') || p.deliveryTime?.toLowerCase().includes('1-2 days') || p.deliveryTime?.toLowerCase().includes('1 day'));
    }

    return result;
  }, [apiProducts, minPrice, maxPrice, selectedBrands, minRating, inStockOnly, minDiscount, fastDeliveryOnly]);

  // Handle client-side pagination of filtered results
  const itemsPerPage = 12;
  const totalCount = filteredProducts.length;
  const totalPages = Math.ceil(totalCount / itemsPerPage) || 1;
  const paginatedProducts = useMemo(() => {
    const startIdx = (page - 1) * itemsPerPage;
    return filteredProducts.slice(startIdx, startIdx + itemsPerPage);
  }, [filteredProducts, page, itemsPerPage]);

  const updateParam = (key, value) => {
    const p = new URLSearchParams(searchParams);
    if (value) p.set(key, value); else p.delete(key);
    p.set('page', '1');
    setSearchParams(p);
  };

  const handleBrandChange = (brand) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
    updateParam('page', '1');
  };

  const clearFilters = () => {
    setMinPrice('');
    setMaxPrice('');
    setSelectedBrands([]);
    setMinRating(0);
    setInStockOnly(false);
    setMinDiscount(0);
    setFastDeliveryOnly(false);
    setSearchParams({ page: '1', sort: '-createdAt' });
  };

  const hasFilters =
    categoryId ||
    minPrice ||
    maxPrice ||
    selectedBrands.length > 0 ||
    minRating > 0 ||
    inStockOnly ||
    minDiscount > 0 ||
    fastDeliveryOnly;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">
            {keyword ? `Results for "${keyword}"` : 'All Products'}
          </h1>
          <p className="text-gray-400 text-sm mt-0.5">{totalCount} products found</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Sort */}
          <div className="relative">
            <select
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="input-field py-2 text-sm pr-8 appearance-none cursor-pointer bg-dark-3 border-white/10"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>

          {/* Grid Toggle */}
          <div className="hidden sm:flex items-center gap-1 bg-dark-3 border border-white/10 rounded-lg p-1">
            {[3, 4].map((n) => (
              <button
                key={n}
                onClick={() => setGridCols(n)}
                className={`p-1.5 rounded transition-all cursor-pointer ${
                  gridCols === n ? 'bg-brand text-dark' : 'text-gray-400 hover:text-white'
                }`}
              >
                {n === 4 ? <Grid3X3 size={16} /> : <List size={16} />}
              </button>
            ))}
          </div>

          {/* Filter Toggle (Mobile) */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-white/10 bg-dark-3 text-sm text-gray-300 hover:text-white transition-all cursor-pointer"
          >
            <SlidersHorizontal size={16} />
            <span className="hidden sm:block">Filters</span>
            {hasFilters && <span className="w-2 h-2 rounded-full bg-brand" />}
          </button>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Sidebar Filters */}
        <AnimatePresence>
          {(showFilters || window.innerWidth >= 1024) && (
            <motion.aside
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className={`w-64 flex-shrink-0 ${showFilters ? 'fixed inset-0 z-40 bg-dark/95 p-6 overflow-y-auto' : 'block'}`}
            >
              <div className="glass border border-white/10 rounded-2xl p-5 sticky top-24 space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-white">Filters</h3>
                  {showFilters && (
                    <button onClick={() => setShowFilters(false)} className="lg:hidden text-gray-400 hover:text-white">
                      <X size={18} />
                    </button>
                  )}
                  {hasFilters && (
                    <button
                      onClick={clearFilters}
                      className="text-xs text-brand hover:text-brand-dark flex items-center gap-1 font-semibold"
                    >
                      <X size={12} /> Clear all
                    </button>
                  )}
                </div>

                {/* Category Filter */}
                <div>
                  <h4 className="text-sm font-medium text-gray-300 mb-3">Category</h4>
                  <div className="space-y-1 max-h-48 overflow-y-auto scrollbar-hide">
                    <button
                      onClick={() => updateParam('category', '')}
                      className={`w-full text-left text-sm px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                        !categoryId
                          ? 'bg-brand text-dark font-bold'
                          : 'text-gray-400 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      All Categories
                    </button>
                    {categories.map((cat) => (
                      <button
                        key={cat._id}
                        onClick={() => updateParam('category', cat._id)}
                        className={`w-full text-left text-sm px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                          categoryId === cat._id
                            ? 'bg-brand text-dark font-bold'
                            : 'text-gray-400 hover:text-white hover:bg-white/5'
                        }`}
                      >
                        {cat.icon} {cat.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price Range */}
                <div>
                  <h4 className="text-sm font-medium text-gray-300 mb-3">Price Range (₹)</h4>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      placeholder="Min"
                      value={minPrice}
                      onChange={(e) => {
                        setMinPrice(e.target.value);
                        updateParam('page', '1');
                      }}
                      className="input-field text-sm py-2 w-1/2"
                    />
                    <input
                      type="number"
                      placeholder="Max"
                      value={maxPrice}
                      onChange={(e) => {
                        setMaxPrice(e.target.value);
                        updateParam('page', '1');
                      }}
                      className="input-field text-sm py-2 w-1/2"
                    />
                  </div>
                </div>

                {/* Brand Filter */}
                {availableBrands.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-300 mb-3">Brand</h4>
                    <div className="space-y-2 max-h-48 overflow-y-auto scrollbar-hide">
                      {availableBrands.map((brand) => (
                        <label key={brand} className="flex items-center gap-2.5 cursor-pointer group">
                          <input
                            type="checkbox"
                            checked={selectedBrands.includes(brand)}
                            onChange={() => handleBrandChange(brand)}
                            className="w-4 h-4 accent-yellow-400 rounded"
                          />
                          <span className="text-sm text-gray-400 group-hover:text-white transition-colors">{brand}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* Rating Filter */}
                <div>
                  <h4 className="text-sm font-medium text-gray-300 mb-3">Customer Rating</h4>
                  <div className="space-y-2">
                    {[4, 3, 2].map((num) => (
                      <button
                        key={num}
                        onClick={() => {
                          setMinRating(num);
                          updateParam('page', '1');
                        }}
                        className={`flex items-center gap-1.5 w-full text-left text-sm px-2 py-1 rounded transition-all cursor-pointer ${
                          minRating === num ? 'text-brand font-bold bg-brand/10' : 'text-gray-400 hover:text-white'
                        }`}
                      >
                        <div className="flex">
                          {Array.from({ length: 5 }, (_, i) => (
                            <Star
                              key={i}
                              size={12}
                              className={i < num ? 'text-brand fill-brand' : 'text-gray-600 fill-gray-600'}
                            />
                          ))}
                        </div>
                        <span>& Up</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Discount Filter */}
                <div>
                  <h4 className="text-sm font-medium text-gray-300 mb-3">Offers & Discounts</h4>
                  <div className="space-y-2">
                    {[
                      { label: '10% Off or more', val: 10 },
                      { label: '25% Off or more', val: 25 },
                      { label: '50% Off or more', val: 50 },
                    ].map((d) => (
                      <button
                        key={d.val}
                        onClick={() => {
                          setMinDiscount(d.val);
                          updateParam('page', '1');
                        }}
                        className={`w-full text-left text-sm px-2 py-1 rounded transition-all cursor-pointer ${
                          minDiscount === d.val ? 'text-brand font-bold bg-brand/10' : 'text-gray-400 hover:text-white'
                        }`}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Extra Toggles */}
                <div>
                  <h4 className="text-sm font-medium text-gray-300 mb-3">Preferences</h4>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2.5 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={inStockOnly}
                        onChange={(e) => {
                          setInStockOnly(e.target.checked);
                          updateParam('page', '1');
                        }}
                        className="w-4 h-4 accent-yellow-400 rounded"
                      />
                      <span className="text-sm text-gray-400 group-hover:text-white transition-colors">Exclude Out of Stock</span>
                    </label>

                    <label className="flex items-center gap-2.5 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={fastDeliveryOnly}
                        onChange={(e) => {
                          setFastDeliveryOnly(e.target.checked);
                          updateParam('page', '1');
                        }}
                        className="w-4 h-4 accent-yellow-400 rounded"
                      />
                      <span className="text-sm text-gray-400 group-hover:text-white transition-colors">FREE One-Day Delivery</span>
                    </label>
                  </div>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Product Grid */}
        <div className="flex-1 min-w-0">
          {loading ? (
            <div className={`grid gap-4 ${gridCols === 4 ? 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4' : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3'}`}>
              {Array.from({ length: itemsPerPage }, (_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : paginatedProducts.length === 0 ? (
            <div className="text-center py-20 bg-dark-3/30 border border-white/5 rounded-3xl p-8">
              <Search size={48} className="text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">No products found</h3>
              <p className="text-gray-400">Try adjusting your filters or checking other categories.</p>
              <button onClick={clearFilters} className="btn-primary mt-6 cursor-pointer">
                Clear All Filters
              </button>
            </div>
          ) : (
            <>
              <motion.div
                className={`grid gap-4 ${gridCols === 4 ? 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4' : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3'}`}
                initial="initial"
                animate="animate"
                variants={{ animate: { transition: { staggerChildren: 0.05 } } }}
              >
                {paginatedProducts.map((p) => (
                  <motion.div key={p._id} variants={{ initial: { opacity: 0, y: 15 }, animate: { opacity: 1, y: 0 } }}>
                    <ProductCard product={p} />
                  </motion.div>
                ))}
              </motion.div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-10">
                  <button
                    onClick={() => updateParam('page', page - 1)}
                    disabled={page === 1}
                    className="px-4 py-2 rounded-lg border border-white/10 text-gray-400 hover:text-brand hover:border-brand/30 disabled:opacity-30 disabled:cursor-not-allowed text-sm transition-all cursor-pointer"
                  >
                    Previous
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => {
                    const p = i + 1;
                    return (
                      <button
                        key={p}
                        onClick={() => updateParam('page', p)}
                        className={`w-9 h-9 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                          page === p
                            ? 'bg-brand text-dark shadow-brand'
                            : 'border border-white/10 text-gray-400 hover:text-white hover:border-white/20'
                        }`}
                      >
                        {p}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => updateParam('page', page + 1)}
                    disabled={page === totalPages}
                    className="px-4 py-2 rounded-lg border border-white/10 text-gray-400 hover:text-brand hover:border-brand/30 disabled:opacity-30 disabled:cursor-not-allowed text-sm transition-all cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Products;
