import { Link } from 'react-router-dom';
import { Compass, Home, ShoppingBag } from 'lucide-react';
import { PageTransition } from '../components/common/MotionPrimitives';

const NotFoundPage = () => {
  return (
    <PageTransition className="min-h-[65vh] flex flex-col items-center justify-center px-4 text-center">
      <div className="w-16 h-16 rounded-2xl bg-brand-50 text-brand-700 flex items-center justify-center mb-4">
        <Compass className="w-8 h-8" />
      </div>
      <p className="text-sm font-bold text-brand-700 uppercase tracking-widest">404 Error</p>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-stone-900 mt-2">
        Page not found
      </h1>
      <p className="text-stone-500 mt-2 max-w-md text-sm leading-relaxed">
        The page you are looking for might have been moved, deleted, or never existed.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 transition"
        >
          <Home className="w-4 h-4" />
          Back to Home
        </Link>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-700 text-sm font-semibold hover:bg-stone-50 transition"
        >
          <ShoppingBag className="w-4 h-4" />
          Browse Products
        </Link>
      </div>
    </PageTransition>
  );
};

export default NotFoundPage;
