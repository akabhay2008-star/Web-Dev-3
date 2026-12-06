import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';

const ProductFilters = ({
  filters,
  categories,
  hideCategorySelect = false,
  onChange,
  onReset,
}) => {
  return (
    <div className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-stone-800">
          <SlidersHorizontal className="w-4 h-4 text-brand-600" />
          Filter & Sort
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs font-medium text-stone-500 hover:text-brand-700 transition"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="lg:col-span-2">
          <label className="block text-xs font-medium text-stone-500 mb-1">Search</label>
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => onChange('search', e.target.value)}
              placeholder="Keyword..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-200 text-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none"
            />
          </div>
        </div>

        {!hideCategorySelect && (
          <div>
            <label className="block text-xs font-medium text-stone-500 mb-1">Category</label>
            <select
              value={filters.category}
              onChange={(e) => onChange('category', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm bg-white focus:border-brand-500 focus:outline-none"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-stone-500 mb-1">Min Price (₹)</label>
          <input
            type="number"
            min="0"
            value={filters.minPrice}
            onChange={(e) => onChange('minPrice', e.target.value)}
            placeholder="0"
            className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm focus:border-brand-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-stone-500 mb-1">Max Price (₹)</label>
          <input
            type="number"
            min="0"
            value={filters.maxPrice}
            onChange={(e) => onChange('maxPrice', e.target.value)}
            placeholder="Any"
            className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm focus:border-brand-500 focus:outline-none"
          />
        </div>

        <div className={hideCategorySelect ? 'lg:col-span-2' : ''}>
          <label className="block text-xs font-medium text-stone-500 mb-1">Sort By</label>
          <select
            value={filters.sort}
            onChange={(e) => onChange('sort', e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm bg-white focus:border-brand-500 focus:outline-none"
          >
            <option value="newest">Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
            <option value="name">Name (A–Z)</option>
          </select>
        </div>
      </div>

      <div className="pt-1 flex items-center gap-2">
        <label className="inline-flex items-center gap-2 text-sm text-stone-700 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={filters.inStock === 'true'}
            onChange={(e) => onChange('inStock', e.target.checked ? 'true' : '')}
            className="rounded border-stone-300 text-brand-600 focus:ring-brand-500"
          />
          Show in-stock items only
        </label>
      </div>
    </div>
  );
};

export default ProductFilters;
