import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Eye } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import StatusBadge from '../../components/common/StatusBadge';
import Pagination from '../../components/common/Pagination';
import { TableSkeleton } from '../../components/common/LoadingSkeleton';
import { orderService } from '../../services/orderService';
import { formatPrice, formatDateTime, extractErrorMessage } from '../../utils/formatters';

const STATUS_OPTIONS = ['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

const AdminOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState('');

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const data = await orderService.getAllOrders({
        status: statusFilter !== 'all' ? statusFilter : undefined,
        page,
        limit: 15,
      });
      setOrders(data.orders || []);
      setPagination(data.pagination || { total: 0, page: 1, pages: 1 });
    } catch (error) {
      toast.error(extractErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleStatusChange = async (orderId, nextStatus) => {
    setUpdatingId(orderId);
    try {
      const data = await orderService.updateOrderStatus(orderId, { orderStatus: nextStatus });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data.order : o)));
      toast.success(`Order updated to ${nextStatus}`);
    } catch (error) {
      toast.error(extractErrorMessage(error));
    } finally {
      setUpdatingId('');
    }
  };

  return (
    <AdminLayout
      title="Order Management"
      subtitle={`${pagination.total} total order(s)`}
    >
      <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm flex flex-wrap gap-2">
        {['all', ...STATUS_OPTIONS].map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => {
              setStatusFilter(status);
              setPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
              statusFilter === status
                ? 'bg-brand-600 text-white'
                : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            {status === 'all' ? 'All Orders' : status}
          </button>
        ))}
      </div>

      {loading ? (
        <TableSkeleton rows={6} />
      ) : (
        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#faf8f7] text-xs uppercase text-stone-500 border-b border-stone-200">
                <tr>
                  <th className="py-3 px-4">Order</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Items</th>
                  <th className="py-3 px-4">Total</th>
                  <th className="py-3 px-4">Payment</th>
                  <th className="py-3 px-4">Fulfillment Status</th>
                  <th className="py-3 px-4 text-right">View</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-stone-500">
                      No orders found for this filter.
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => {
                    const locked = ['Cancelled', 'Delivered'].includes(order.orderStatus);
                    return (
                      <tr key={order._id} className="hover:bg-[#faf8f7]/80">
                        <td className="py-3.5 px-4">
                          <p className="font-mono text-xs font-semibold text-stone-800">
                            #{order._id.slice(-8)}
                          </p>
                          <p className="text-[11px] text-stone-400 mt-0.5">
                            {formatDateTime(order.createdAt)}
                          </p>
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-medium text-stone-900">
                            {order.userId?.name || order.addressSnapshot?.fullName}
                          </p>
                          <p className="text-xs text-stone-400">{order.userId?.email}</p>
                        </td>
                        <td className="py-3.5 px-4 text-stone-600">
                          {order.itemsSnapshot?.reduce((acc, i) => acc + i.quantity, 0)} item(s)
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-stone-900">
                          {formatPrice(order.totals?.total)}
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusBadge status={order.paymentStatus} />
                        </td>
                        <td className="py-3.5 px-4">
                          <select
                            value={order.orderStatus}
                            disabled={locked || updatingId === order._id}
                            onChange={(e) => handleStatusChange(order._id, e.target.value)}
                            className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white text-xs font-semibold text-stone-800 focus:border-brand-500 focus:outline-none disabled:opacity-60"
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <Link
                            to={`/orders/${order._id}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-200 text-xs font-medium text-stone-700 hover:bg-stone-100"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Inspect
                          </Link>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Pagination page={pagination.page} pages={pagination.pages} onPageChange={setPage} />
    </AdminLayout>
  );
};

export default AdminOrdersPage;
