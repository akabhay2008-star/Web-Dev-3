import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { ShieldAlert, CheckCircle2, XCircle, ArrowLeft, Lock } from 'lucide-react';
import { orderService } from '../services/orderService';
import { useCart } from '../context/CartContext';
import { PageLoader } from '../components/common/LoadingSkeleton';
import { PageTransition } from '../components/common/MotionPrimitives';
import { formatPrice, extractErrorMessage } from '../utils/formatters';

const MockPaymentPage = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { refreshCart } = useCart();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [failureReason, setFailureReason] = useState('Simulated Test Bank Decline');

  useEffect(() => {
    orderService
      .getOrderById(orderId)
      .then((data) => {
        setOrder(data.order);
        if (data.order.paymentStatus === 'paid') {
          navigate(`/order-confirmation/${orderId}`, { replace: true });
        }
      })
      .catch((err) => {
        toast.error(extractErrorMessage(err, 'Order not found'));
        navigate('/orders');
      })
      .finally(() => setLoading(false));
  }, [orderId, navigate]);

  const handleSimulate = async (outcome) => {
    setProcessing(true);
    try {
      const data = await orderService.processMockPayment(
        orderId,
        outcome,
        outcome === 'failure' ? failureReason : ''
      );
      if (data.paymentSuccess) {
        await refreshCart();
        toast.success('Test payment succeeded!');
      } else {
        toast.error('Simulated test payment failed.');
      }
      navigate(`/payment-result/${orderId}`);
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Could not process test payment'));
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <PageLoader label="Connecting to Test Payment Sandbox..." />;
  if (!order) return null;

  return (
    <PageTransition className="max-w-2xl mx-auto px-4 py-10">
      <Link
        to="/cart"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Bag
      </Link>

      <div className="bg-white rounded-3xl border border-stone-200 shadow-lg overflow-hidden">
        <div className="bg-yellow-50 border-b border-yellow-200 px-6 py-4 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-yellow-700 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-yellow-950">
              TEST PAYMENT MODE — SIMULATED SANDBOX
            </p>
            <p className="text-xs text-yellow-900 mt-0.5 leading-relaxed">
              This is a university capstone mock payment screen. Never enter real credit card, debit card, or banking credentials.
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 border-b border-stone-100">
            <div>
              <p className="text-xs font-medium text-stone-500 uppercase tracking-wider">
                Order Reference
              </p>
              <p className="text-sm font-mono font-semibold text-stone-800 mt-0.5">
                #{order._id}
              </p>
              <p className="text-xs text-stone-500 mt-1">
                Deliver to: {order.addressSnapshot.fullName} ({order.addressSnapshot.city})
              </p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs font-medium text-stone-500 uppercase tracking-wider">
                Amount Due
              </p>
              <p className="text-2xl font-extrabold text-stone-900 mt-0.5">
                {formatPrice(order.totals.total)}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <p className="text-sm font-semibold text-stone-800 flex items-center gap-2">
              <Lock className="w-4 h-4 text-brand-600" />
              Choose a Simulated Payment Outcome:
            </p>

            <motion.button
              type="button"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              disabled={processing}
              onClick={() => handleSimulate('success')}
              className="w-full flex items-center justify-between p-4 rounded-xl border-2 border-fuchsia-200 bg-fuchsia-50/60 hover:bg-fuchsia-50 hover:border-fuchsia-400 transition-colors text-left disabled:opacity-50"
            >
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-fuchsia-700 shrink-0" />
                <div>
                  <p className="text-sm font-bold text-fuchsia-950">
                    Simulate Test Payment Success
                  </p>
                  <p className="text-xs text-fuchsia-800 mt-0.5">
                    Marks order as paid, decrements stock atomically, and clears your DB bag.
                  </p>
                </div>
              </div>
              <span className="px-3 py-1.5 rounded-lg bg-fuchsia-700 text-white text-xs font-semibold shrink-0">
                {processing ? 'Wait...' : 'Pay (Test)'}
              </span>
            </motion.button>

            <div className="p-4 rounded-xl border-2 border-rose-200 bg-rose-50/50 space-y-3">
              <div className="flex items-start gap-3">
                <XCircle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-bold text-rose-950">
                    Simulate Test Payment Failure
                  </p>
                  <p className="text-xs text-rose-800 mt-0.5">
                    Marks payment as failed while keeping your bag intact so you can retry.
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 pl-9">
                <select
                  value={failureReason}
                  onChange={(e) => setFailureReason(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-lg border border-rose-200 bg-white text-xs text-stone-700 focus:outline-none"
                >
                  <option value="Simulated Test Bank Decline">Simulated Test Bank Decline</option>
                  <option value="Insufficient Test Balance">Insufficient Test Balance</option>
                  <option value="Simulated Gateway Timeout">Simulated Gateway Timeout</option>
                </select>
                <button
                  type="button"
                  disabled={processing}
                  onClick={() => handleSimulate('failure')}
                  className="px-4 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 disabled:opacity-50 transition"
                >
                  {processing ? 'Wait...' : 'Trigger Failure'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default MockPaymentPage;
