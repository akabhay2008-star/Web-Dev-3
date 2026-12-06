import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PackageSearch } from 'lucide-react';
import { productService } from '../services/productService';
import { categoryService } from '../services/categoryService';
import { useDebounce } from '../hooks/useDebounce';
import ProductCard from '../components/product/ProductCard';
import ProductFilters from '../components/product/ProductFilters';
import QuickViewModal from '../components/product/QuickViewModal';
import Pagination from '../components/common/Pagination';
import { ProductGridSkeleton } from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import { PageTransition, StaggerGrid, StaggerItem } from '../components/common/MotionPrimitives';

const ProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || 'all',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    inStock: searchParams.get('inStock') || '',
    sort: searchParams.get('sort') || 'newest',
    page: Number(searchParams.get('page')) || 1,
  });

  const debouncedSearch = useDebounce(filters.search, 350);

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  useEffect(() => {
    const urlSearch = searchParams.get('search') || '';
    setFilters((prev) =>
      prev.search !== urlSearch ? { ...prev, search: urlSearch, page: 1 } : prev
    );
  }, [searchParams]);

  useEffect(() => {
    categoryService
      .getAll()
      .then((data) => setCategories(data.categories || []))
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = {
          page: filters.page,
          limit: 12,
          sort: filters.sort,
        };
        if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
        if (filters.category && filters.category !== 'all') params.category = filters.category;
        if (filters.minPrice !== '') params.minPrice = filters.minPrice;
        if (filters.maxPrice !== '') params.maxPrice = filters.maxPrice;
        if (filters.inStock === 'true') params.inStock = 'true';

        const data = await productService.getAll(params);
        setProducts(data.products || []);
        setPagination(data.pagination || { total: 0, page: 1, pages: 1 });
      } catch (error) {
        console.error('Failed to fetch products:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [
    debouncedSearch,
    filters.category,
    filters.minPrice,
    filters.maxPrice,
    filters.inStock,
    filters.sort,
    filters.page,
  ]);

  const handleFilterChange = (key, value) => {
    const updated = { ...filters, [key]: value, page: 1 };
    setFilters(updated);

    const nextParams = new URLSearchParams();
    if (updated.search) nextParams.set('search', updated.search);
    if (updated.category && updated.category !== 'all') nextParams.set('category', updated.category);
    if (updated.minPrice) nextParams.set('minPrice', updated.minPrice);
    if (updated.maxPrice) nextParams.set('maxPrice', updated.maxPrice);
    if (updated.inStock) nextParams.set('inStock', updated.inStock);
    if (updated.sort && updated.sort !== 'newest') nextParams.set('sort', updated.sort);
    setSearchParams(nextParams, { replace: true });
  };

  const handleReset = () => {
    setFilters({
      search: '',
      category: 'all',
      minPrice: '',
      maxPrice: '',
      inStock: '',
      sort: 'newest',
      page: 1,
    });
    setSearchParams({}, { replace: true });
  };

  return (
    <PageTransition className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brand-700">Catalog</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 mt-1">
            {debouncedSearch ? `Search results for "${debouncedSearch}"` : 'All Products'}
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            {pagination.total} product{pagination.total === 1 ? '' : 's'} available
          </p>
        </div>
      </div>

      <ProductFilters
        filters={filters}
        categories={categories}
        onChange={handleFilterChange}
        onReset={handleReset}
      />

      {loading ? (
        <ProductGridSkeleton count={8} />
      ) : products.length === 0 ? (
        <EmptyState
          icon={PackageSearch}
          title="No matching products found"
          description="Try clearing your search keyword or adjusting the price and category filters."
          actionLabel="Reset Filters"
          onAction={handleReset}
        />
      ) : (
        <>
          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <StaggerItem key={product._id}>
                <ProductCard
                  product={product}
                  onQuickView={(p) => setQuickViewProduct(p)}
                />
              </StaggerItem>
            ))}
          </StaggerGrid>

          <Pagination
            page={pagination.page}
            pages={pagination.pages}
            onPageChange={(nextPage) => setFilters((prev) => ({ ...prev, page: nextPage }))}
          />
        </>
      )}

      <QuickViewModal
        product={quickViewProduct}
        open={Boolean(quickViewProduct)}
        onClose={() => setQuickViewProduct(null)}
      />
    </PageTransition>
  );
};

export default ProductsPage;
