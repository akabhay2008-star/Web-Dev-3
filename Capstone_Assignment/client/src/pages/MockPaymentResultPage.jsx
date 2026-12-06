import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, XCircle, RefreshCw, ArrowRight, ShoppingCart } from 'lucide-react';
import { orderService } from '../services/orderService';
import { PageLoader } from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import { PageTransition } from '../components/common/MotionPrimitives';
import { formatPrice, formatDateTime } from '../utils/formatters';

const MockPaymentResultPage = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderService
      .getOrderById(orderId)
      .then((data) => setOrder(data.order))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [orderId]);

  if (loading) return <PageLoader label="Loading test payment result..." />;

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <EmptyState
          title="Payment record not found"
          description="We could not locate this order payment status."
          actionLabel="Go to My Orders"
          actionTo="/orders"
        />
      </div>
    );
  }

  const isSuccess = order.paymentStatus === 'paid';

  return (
    <PageTransition className="max-w-xl mx-auto px-4 py-12">
      <div className="bg-white rounded-3xl border border-stone-200 shadow-lg p-8 text-center">
        <span className="inline-block px-3 py-1 rounded-full bg-stone-100 text-stone-600 text-[11px] font-bold uppercase tracking-wider mb-4">
          TEST PAYMENT RESULT
        </span>

        {isSuccess ? (
          <>
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18 }}
              className="w-16 h-16 mx-auto rounded-full bg-fuchsia-100 text-fuchsia-700 flex items-center justify-center mb-4"
            >
              <CheckCircle2 className="w-9 h-9" />
            </motion.div>
            <h1 className="text-2xl font-bold text-stone-900">Test Payment Successful!</h1>
            <p className="text-sm text-stone-600 mt-2">
              Your simulated payment of{' '}
              <span className="font-bold text-stone-900">{formatPrice(order.totals.total)}</span>{' '}
              has been recorded and inventory has been reserved.
            </p>

            <div className="mt-6 bg-[#faf8f7] rounded-xl border border-stone-200 p-4 text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-stone-500">Order ID</span>
                <span className="font-mono font-semibold text-stone-800">{order._id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Test Transaction ID</span>
                <span className="font-mono font-semibold text-stone-800">
                  {order.paymentDetails?.transactionId || 'TEST_TXN'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Processed At</span>
                <span className="text-stone-800">
                  {formatDateTime(order.paymentDetails?.paidAt || order.createdAt)}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <Link
                to={`/order-confirmation/${order._id}`}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 transition"
              >
                Order Confirmation
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to={`/orders/${order._id}`}
                className="flex-1 inline-flex items-center justify-center py-3 px-4 rounded-xl border border-stone-200 text-stone-700 text-sm font-semibold hover:bg-stone-50 transition"
              >
                Track Order
              </Link>
            </div>
          </>
        ) : (
          <>
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-16 h-16 mx-auto rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mb-4"
            >
              <XCircle className="w-9 h-9" />
            </motion.div>
            <h1 className="text-2xl font-bold text-stone-900">Test Payment Failed</h1>
            <p className="text-sm text-stone-600 mt-2">
              {order.paymentDetails?.failureReason ||
                'Your simulated test payment did not complete. Your bag items are still saved.'}
            </p>

            <div className="mt-6 bg-rose-50 rounded-xl border border-rose-200 p-4 text-left text-xs space-y-1.5 text-rose-900">
              <p>
                <strong>Order Reference:</strong>{' '}
                <span className="font-mono">{order._id}</span>
              </p>
              <p>
                <strong>Test Transaction ID:</strong>{' '}
                <span className="font-mono">{order.paymentDetails?.transactionId || 'N/A'}</span>
              </p>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <Link
                to={`/payment/${order._id}`}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 transition"
              >
                <RefreshCw className="w-4 h-4" />
                Retry Test Payment
              </Link>
              <Link
                to="/cart"
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-stone-200 text-stone-700 text-sm font-semibold hover:bg-stone-50 transition"
              >
                <ShoppingCart className="w-4 h-4" />
                Back to Bag
              </Link>
            </div>
          </>
        )}
      </div>
    </PageTransition>
  );
};

export default MockPaymentResultPage;
