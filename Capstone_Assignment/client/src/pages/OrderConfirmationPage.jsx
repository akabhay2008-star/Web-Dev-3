import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, MapPin, Package, ShoppingBag } from 'lucide-react';
import { orderService } from '../services/orderService';
import { PageLoader } from '../components/common/LoadingSkeleton';
import StatusBadge from '../components/common/StatusBadge';
import EmptyState from '../components/common/EmptyState';
import { PageTransition } from '../components/common/MotionPrimitives';
import { formatPrice, formatDateTime, getImageUrl } from '../utils/formatters';

const OrderConfirmationPage = () => {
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

  if (loading) return <PageLoader label="Loading order confirmation..." />;

  if (!order) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <EmptyState
          title="Order not found"
          description="We could not locate this order confirmation."
          actionLabel="View My Orders"
          actionTo="/orders"
        />
      </div>
    );
  }

  return (
    <PageTransition className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <div className="bg-white rounded-3xl border border-stone-200 shadow-lg p-6 sm:p-8 space-y-6">
        <div className="text-center border-b border-stone-100 pb-6">
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 280, damping: 20 }}
            className="w-14 h-14 mx-auto rounded-full bg-fuchsia-100 text-fuchsia-700 flex items-center justify-center mb-3"
          >
            <CheckCircle className="w-8 h-8" />
          </motion.div>
          <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">
            Thank you for your order!
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Order <span className="font-mono font-semibold text-stone-800">#{order._id}</span> placed on{' '}
            {formatDateTime(order.createdAt)}
          </p>
          <div className="mt-3 flex items-center justify-center gap-2">
            <StatusBadge status={order.orderStatus} />
            <StatusBadge
              status={order.paymentStatus}
              label={`Test Payment: ${order.paymentStatus}`}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#faf8f7] rounded-2xl p-4 border border-stone-200">
            <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5 mb-2">
              <MapPin className="w-3.5 h-3.5 text-brand-600" />
              Delivery Address
            </h2>
            <p className="text-sm font-semibold text-stone-900">{order.addressSnapshot.fullName}</p>
            <p className="text-sm text-stone-600 mt-0.5">
              {order.addressSnapshot.line1}
              {order.addressSnapshot.line2 ? `, ${order.addressSnapshot.line2}` : ''}
            </p>
            <p className="text-sm text-stone-600">
              {order.addressSnapshot.city}, {order.addressSnapshot.state} — {order.addressSnapshot.pincode}
            </p>
            <p className="text-xs text-stone-500 mt-1">Phone: {order.addressSnapshot.phone}</p>
          </div>

          <div className="bg-[#faf8f7] rounded-2xl p-4 border border-stone-200 space-y-2 text-sm">
            <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
              Payment Summary
            </h2>
            <div className="flex justify-between text-stone-600">
              <span>Subtotal</span>
              <span>{formatPrice(order.totals.subtotal)}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>Shipping</span>
              <span>{order.totals.shipping === 0 ? 'FREE' : formatPrice(order.totals.shipping)}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>Tax (10%)</span>
              <span>{formatPrice(order.totals.tax)}</span>
            </div>
            <div className="flex justify-between font-bold text-stone-900 pt-2 border-t border-stone-200">
              <span>Total</span>
              <span>{formatPrice(order.totals.total)}</span>
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-bold text-stone-900 mb-3">Items Ordered</h2>
          <div className="divide-y divide-stone-100 border border-stone-200 rounded-xl overflow-hidden">
            {order.itemsSnapshot.map((item, idx) => (
              <div key={`${item.productId}-${idx}`} className="p-3.5 flex items-center gap-4 bg-white">
                <img
                  src={getImageUrl(item.image)}
                  alt={item.name}
                  className="w-14 h-12 rounded-lg object-cover bg-stone-100"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-stone-900 truncate">{item.name}</p>
                  <p className="text-xs text-stone-500">
                    Qty {item.quantity} × {formatPrice(item.price)}
                    {item.variant?.size || item.variant?.color
                      ? ` • ${[item.variant.size, item.variant.color].filter(Boolean).join(' / ')}`
                      : ''}
                  </p>
                </div>
                <p className="text-sm font-bold text-stone-900">
                  {formatPrice(item.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Link
            to={`/orders/${order._id}`}
            className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 transition"
          >
            <Package className="w-4 h-4" />
            Track Order Status
          </Link>
          <Link
            to="/products"
            className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-stone-200 text-stone-700 text-sm font-semibold hover:bg-stone-50 transition"
          >
            <ShoppingBag className="w-4 h-4" />
            Continue Shopping
          </Link>
        </div>
      </div>
    </PageTransition>
  );
};

export default OrderConfirmationPage;
