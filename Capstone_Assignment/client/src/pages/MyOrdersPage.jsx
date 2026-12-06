import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Package, ChevronRight, CreditCard } from 'lucide-react';
import { orderService } from '../services/orderService';
import StatusBadge from '../components/common/StatusBadge';
import EmptyState from '../components/common/EmptyState';
import { PageLoader } from '../components/common/LoadingSkeleton';
import { PageTransition } from '../components/common/MotionPrimitives';
import { formatPrice, formatDate, getImageUrl, extractErrorMessage } from '../utils/formatters';

const MyOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderService
      .getMyOrders()
      .then((data) => setOrders(data.orders || []))
      .catch((err) => toast.error(extractErrorMessage(err, 'Failed to load orders')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader label="Loading your order history..." />;

  if (orders.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-10">
        <EmptyState
          icon={Package}
          title="No orders yet"
          description="Once you place an order, you can track its live status and history right here."
          actionLabel="Browse Catalog"
          actionTo="/products"
        />
      </div>
    );
  }

  return (
    <PageTransition className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">My Orders</h1>
        <p className="text-sm text-stone-500 mt-1">
          Track active shipments, view past orders, or cancel eligible orders.
        </p>
      </div>

      <div className="space-y-4">
        {orders.map((order, idx) => {
          const needsPayment =
            order.orderStatus !== 'Cancelled' &&
            ['pending', 'failed'].includes(order.paymentStatus);

          return (
            <motion.div
              key={order._id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm hover:border-brand-200 transition"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-100">
                <div>
                  <p className="text-xs text-stone-500">
                    Order <span className="font-mono font-semibold text-stone-800">#{order._id}</span>
                  </p>
                  <p className="text-xs text-stone-400 mt-0.5">
                    Placed on {formatDate(order.createdAt)}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <StatusBadge status={order.orderStatus} />
                  <StatusBadge
                    status={order.paymentStatus}
                    label={`Payment: ${order.paymentStatus}`}
                  />
                </div>
              </div>

              <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3 overflow-x-auto">
                  {order.itemsSnapshot.slice(0, 3).map((item, i) => (
                    <div key={i} className="flex items-center gap-2.5 shrink-0">
                      <img
                        src={getImageUrl(item.image)}
                        alt={item.name}
                        className="w-12 h-10 rounded-lg object-cover bg-stone-100 border border-stone-200"
                      />
                      <div className="max-w-[160px]">
                        <p className="text-xs font-semibold text-stone-800 truncate">{item.name}</p>
                        <p className="text-[11px] text-stone-500">Qty {item.quantity}</p>
                      </div>
                    </div>
                  ))}
                  {order.itemsSnapshot.length > 3 && (
                    <span className="text-xs font-medium text-stone-500 pl-2">
                      +{order.itemsSnapshot.length - 3} more
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                  <div className="sm:text-right">
                    <p className="text-xs text-stone-500">Total</p>
                    <p className="text-base font-bold text-stone-900">
                      {formatPrice(order.totals.total)}
                    </p>
                  </div>

                  {needsPayment && (
                    <Link
                      to={`/payment/${order._id}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-yellow-500 text-stone-950 text-xs font-semibold hover:bg-yellow-400 transition"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      Complete Test Pay
                    </Link>
                  )}

                  <Link
                    to={`/orders/${order._id}`}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-700 hover:bg-stone-50 transition"
                  >
                    Details
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </PageTransition>
  );
};

export default MyOrdersPage;
