import { useEffect, useState, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  XCircle,
} from 'lucide-react';
import { orderService } from '../services/orderService';
import StatusBadge from '../components/common/StatusBadge';
import ConfirmModal from '../components/common/ConfirmModal';
import EmptyState from '../components/common/EmptyState';
import { PageLoader } from '../components/common/LoadingSkeleton';
import { PageTransition } from '../components/common/MotionPrimitives';
import {
  formatPrice,
  formatDateTime,
  getImageUrl,
  extractErrorMessage,
} from '../utils/formatters';

const TRACKING_STEPS = ['Placed', 'Confirmed', 'Shipped', 'Delivered'];

const OrderDetailsPage = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const loadOrder = useCallback(async () => {
    try {
      const data = await orderService.getOrderById(id);
      setOrder(data.order);
    } catch {
      setOrder(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const handleCancelOrder = async () => {
    setCancelling(true);
    try {
      const data = await orderService.cancelOrder(order._id);
      setOrder(data.order);
      toast.success('Order cancelled and stock restored.');
      setConfirmCancel(false);
    } catch (error) {
      toast.error(extractErrorMessage(error));
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <PageLoader label="Loading order tracking..." />;

  if (!order) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <EmptyState
          title="Order not found"
          description="You may not have access to this order or it does not exist."
          actionLabel="Back to My Orders"
          actionTo="/orders"
        />
      </div>
    );
  }

  const isCancelled = order.orderStatus === 'Cancelled';
  const canCancel = ['Placed', 'Confirmed'].includes(order.orderStatus);
  const needsPayment =
    !isCancelled && ['pending', 'failed'].includes(order.paymentStatus);
  const currentStepIndex = TRACKING_STEPS.indexOf(order.orderStatus);

  return (
    <PageTransition className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/orders"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to My Orders
        </Link>

        <div className="flex items-center gap-3">
          {needsPayment && (
            <Link
              to={`/payment/${order._id}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-yellow-500 text-stone-950 text-xs font-semibold hover:bg-yellow-400 transition"
            >
              <CreditCard className="w-4 h-4" />
              Complete Test Payment
            </Link>
          )}
          {canCancel && (
            <button
              type="button"
              onClick={() => setConfirmCancel(true)}
              className="px-4 py-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100 transition"
            >
              Cancel Order
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-100 pb-5">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-stone-900">
              Order <span className="font-mono text-lg text-brand-700">#{order._id}</span>
            </h1>
            <p className="text-xs text-stone-500 mt-1">
              Placed on {formatDateTime(order.createdAt)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={order.orderStatus} />
            <StatusBadge
              status={order.paymentStatus}
              label={`Payment: ${order.paymentStatus}`}
            />
          </div>
        </div>

        {isCancelled ? (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-center gap-3 text-rose-800 text-sm">
            <XCircle className="w-5 h-5 shrink-0" />
            <span>
              This order has been <strong>Cancelled</strong>.
              {order.paymentStatus === 'refunded' &&
                ' Test payment status marked as refunded and stock restored.'}
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {TRACKING_STEPS.map((step, idx) => {
              const reached = idx <= currentStepIndex;
              return (
                <motion.div
                  key={step}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.08 }}
                  className={`p-3.5 rounded-xl border flex items-center gap-2.5 ${
                    reached
                      ? 'border-brand-200 bg-brand-50 text-brand-900'
                      : 'border-stone-200 bg-stone-50 text-stone-400'
                  }`}
                >
                  <CheckCircle2
                    className={`w-5 h-5 shrink-0 ${
                      reached ? 'text-brand-600' : 'text-stone-300'
                    }`}
                  />
                  <div>
                    <p className="text-xs font-bold">{step}</p>
                    <p className="text-[11px] opacity-75">
                      {reached ? 'Completed' : 'Pending'}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
            <h2 className="text-base font-bold text-stone-900 mb-4">Order Items</h2>
            <div className="divide-y divide-stone-100">
              {order.itemsSnapshot.map((item, idx) => (
                <div key={idx} className="py-3.5 flex items-center gap-4">
                  <img
                    src={getImageUrl(item.image)}
                    alt={item.name}
                    className="w-16 h-14 rounded-xl object-cover bg-stone-100 border border-stone-200"
                  />
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/products/${item.productId}`}
                      className="text-sm font-semibold text-stone-900 hover:text-brand-700 truncate block"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-stone-500 mt-0.5">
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

          <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
            <h2 className="text-base font-bold text-stone-900 mb-4 flex items-center gap-2">
              <Clock className="w-4 h-4 text-brand-600" />
              Status Timeline
            </h2>
            <div className="space-y-3">
              {[...(order.statusHistory || [])].reverse().map((entry, idx) => (
                <div key={idx} className="flex items-start gap-3 text-sm">
                  <span className="w-2.5 h-2.5 rounded-full bg-brand-600 mt-1.5 shrink-0" />
                  <div>
                    <p className="font-semibold text-stone-900">{entry.status}</p>
                    <p className="text-xs text-stone-600">{entry.note}</p>
                    <p className="text-[11px] text-stone-400 mt-0.5">
                      {formatDateTime(entry.updatedAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
            <h2 className="text-base font-bold text-stone-900 mb-3 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-brand-600" />
              Delivery Address Snapshot
            </h2>
            <div className="text-sm text-stone-600 space-y-1">
              <p className="font-semibold text-stone-900">{order.addressSnapshot.fullName}</p>
              <p>{order.addressSnapshot.line1}</p>
              {order.addressSnapshot.line2 && <p>{order.addressSnapshot.line2}</p>}
              <p>
                {order.addressSnapshot.city}, {order.addressSnapshot.state} —{' '}
                {order.addressSnapshot.pincode}
              </p>
              <p className="text-xs text-stone-500 pt-1">Phone: {order.addressSnapshot.phone}</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm space-y-2.5 text-sm">
            <h2 className="text-base font-bold text-stone-900 mb-2">Price Breakdown</h2>
            <div className="flex justify-between text-stone-600">
              <span>Subtotal</span>
              <span>{formatPrice(order.totals.subtotal)}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>Shipping</span>
              <span>
                {order.totals.shipping === 0 ? 'FREE' : formatPrice(order.totals.shipping)}
              </span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>Tax (10%)</span>
              <span>{formatPrice(order.totals.tax)}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-stone-900 pt-3 border-t border-stone-100">
              <span>Grand Total</span>
              <span>{formatPrice(order.totals.total)}</span>
            </div>
            {order.paymentDetails?.transactionId && (
              <p className="text-xs text-stone-400 pt-2">
                Test Txn ID: <span className="font-mono">{order.paymentDetails.transactionId}</span>
              </p>
            )}
          </div>
        </div>
      </div>

      <ConfirmModal
        open={confirmCancel}
        title="Cancel this order?"
        message="This will cancel your order immediately and restore product inventory back to stock."
        confirmLabel="Yes, Cancel Order"
        loading={cancelling}
        onConfirm={handleCancelOrder}
        onCancel={() => setConfirmCancel(false)}
      />
    </PageTransition>
  );
};

export default OrderDetailsPage;
