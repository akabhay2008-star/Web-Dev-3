import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, PackageSearch } from 'lucide-react';
import { categoryService } from '../services/categoryService';
import { productService } from '../services/productService';
import { useDebounce } from '../hooks/useDebounce';
import ProductCard from '../components/product/ProductCard';
import ProductFilters from '../components/product/ProductFilters';
import QuickViewModal from '../components/product/QuickViewModal';
import Pagination from '../components/common/Pagination';
import { ProductGridSkeleton } from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import { PageTransition, StaggerGrid, StaggerItem } from '../components/common/MotionPrimitives';

const CategoryPage = () => {
  const { slug } = useParams();
  const [category, setCategory] = useState(null);
  const [categoryError, setCategoryError] = useState('');
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const [filters, setFilters] = useState({
    search: '',
    minPrice: '',
    maxPrice: '',
    inStock: '',
    sort: 'newest',
    page: 1,
  });

  const debouncedSearch = useDebounce(filters.search, 350);

  useEffect(() => {
    setCategoryError('');
    categoryService
      .getBySlug(slug)
      .then((data) => setCategory(data.category))
      .catch(() => {
        setCategory(null);
        setCategoryError('This category does not exist.');
      });
  }, [slug]);

  useEffect(() => {
    const fetchCategoryProducts = async () => {
      setLoading(true);
      try {
        const params = {
          category: slug,
          page: filters.page,
          limit: 12,
          sort: filters.sort,
        };
        if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
        if (filters.minPrice !== '') params.minPrice = filters.minPrice;
        if (filters.maxPrice !== '') params.maxPrice = filters.maxPrice;
        if (filters.inStock === 'true') params.inStock = 'true';

        const data = await productService.getAll(params);
        setProducts(data.products || []);
        setPagination(data.pagination || { total: 0, page: 1, pages: 1 });
      } catch (error) {
        console.error('Failed to load category products:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategoryProducts();
  }, [slug, debouncedSearch, filters.minPrice, filters.maxPrice, filters.inStock, filters.sort, filters.page]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  const handleReset = () => {
    setFilters({
      search: '',
      minPrice: '',
      maxPrice: '',
      inStock: '',
      sort: 'newest',
      page: 1,
    });
  };

  if (categoryError) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <EmptyState
          icon={PackageSearch}
          title="Category Not Found"
          description={categoryError}
          actionLabel="Browse All Products"
          actionTo="/products"
        />
      </div>
    );
  }

  return (
    <PageTransition className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center gap-2 text-xs font-medium text-stone-500">
        <Link to="/" className="hover:text-brand-700">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/products" className="hover:text-brand-700">Products</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-stone-900 font-semibold">{category?.name || slug}</span>
      </div>

      <div className="relative overflow-hidden bg-obsidian-900 text-white rounded-3xl p-6 sm:p-8 border border-obsidian-700">
        <div className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full bg-brand-700/35 blur-3xl" />
        <h1 className="text-2xl sm:text-3xl font-bold relative z-10">
          {category?.name || 'Category'}
        </h1>
        {category?.description && (
          <p className="text-sm text-stone-300 mt-1.5 max-w-2xl relative z-10">
            {category.description}
          </p>
        )}
        <p className="text-xs font-semibold text-brand-300 mt-3 relative z-10">
          {pagination.total} item{pagination.total === 1 ? '' : 's'} curated
        </p>
      </div>

      <ProductFilters
        filters={filters}
        categories={[]}
        hideCategorySelect
        onChange={handleFilterChange}
        onReset={handleReset}
      />

      {loading ? (
        <ProductGridSkeleton count={4} />
      ) : products.length === 0 ? (
        <EmptyState
          icon={PackageSearch}
          title="No products in this view"
          description="Try resetting your filters or explore our full catalog."
          actionLabel="View All Products"
          actionTo="/products"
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

export default CategoryPage;
