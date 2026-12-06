export const ProductCardSkeleton = () => (
  <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm">
    <div className="aspect-[4/3] bg-stone-200 skeleton-shimmer" />
    <div className="p-4 space-y-3">
      <div className="h-3 w-20 bg-stone-200 rounded skeleton-shimmer" />
      <div className="h-5 w-4/5 bg-stone-200 rounded skeleton-shimmer" />
      <div className="h-4 w-2/5 bg-stone-200 rounded skeleton-shimmer" />
      <div className="pt-2 flex justify-between items-center">
        <div className="h-6 w-24 bg-stone-200 rounded skeleton-shimmer" />
        <div className="h-9 w-24 bg-stone-200 rounded-lg skeleton-shimmer" />
      </div>
    </div>
  </div>
);

export const ProductGridSkeleton = ({ count = 8 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
    {Array.from({ length: count }).map((_, idx) => (
      <ProductCardSkeleton key={idx} />
    ))}
  </div>
);

export const PageLoader = ({ label = 'Loading...' }) => (
  <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3 text-stone-500">
    <div className="w-10 h-10 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin" />
    <p className="text-sm font-medium">{label}</p>
  </div>
);

export const TableSkeleton = ({ rows = 5 }) => (
  <div className="bg-white rounded-2xl border border-stone-200 p-4 space-y-3">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="h-12 bg-stone-100 rounded-xl skeleton-shimmer" />
    ))}
  </div>
);
