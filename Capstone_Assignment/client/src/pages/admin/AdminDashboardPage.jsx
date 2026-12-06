import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  IndianRupee,
  ShoppingBag,
  Package,
  Users,
  AlertTriangle,
  ArrowRight,
  BarChart3,
} from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import StatusBadge from '../../components/common/StatusBadge';
import { PageLoader } from '../../components/common/LoadingSkeleton';
import { AnimatedCounter, PageTransition } from '../../components/common/MotionPrimitives';
import { adminService } from '../../services/adminService';
import { formatPrice, formatDate, extractErrorMessage } from '../../utils/formatters';

const STATUS_BAR_COLORS = {
  Placed: 'bg-brand-500',
  Confirmed: 'bg-brand-700',
  Shipped: 'bg-yellow-500',
  Delivered: 'bg-fuchsia-700',
  Cancelled: 'bg-rose-500',
};

const AdminDashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService
      .getStats()
      .then((data) => setStats(data.stats))
      .catch((err) => toast.error(extractErrorMessage(err, 'Failed to load dashboard stats')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <AdminLayout title="Admin Dashboard" subtitle="Store metrics & inventory alerts">
        <PageLoader label="Loading store analytics..." />
      </AdminLayout>
    );
  }

  if (!stats) return null;

  const kpis = [
    {
      label: 'Total Revenue (Paid)',
      raw: stats.totalRevenue,
      formatter: formatPrice,
      sub: `${stats.paidOrdersCount} paid order(s)`,
      icon: IndianRupee,
      tone: 'bg-fuchsia-50 text-fuchsia-800',
    },
    {
      label: 'Total Orders',
      raw: stats.totalOrders,
      formatter: (n) => n,
      sub: 'Across all statuses',
      icon: ShoppingBag,
      tone: 'bg-brand-50 text-brand-700',
    },
    {
      label: 'Catalog Products',
      raw: stats.totalProducts,
      formatter: (n) => n,
      sub: `${stats.outOfStockCount} out of stock`,
      icon: Package,
      tone: 'bg-yellow-50 text-yellow-700',
    },
    {
      label: 'Registered Customers',
      raw: stats.totalCustomers,
      formatter: (n) => n,
      sub: `${stats.totalCategories} active categories`,
      icon: Users,
      tone: 'bg-stone-100 text-stone-800',
    },
  ];

  const maxStatusCount = Math.max(
    1,
    ...(stats.ordersByStatus?.map((s) => s.count) || [1])
  );

  return (
    <AdminLayout
      title="Admin Dashboard"
      subtitle="Live revenue, order pipeline, and low-stock monitoring"
    >
      <PageTransition className="space-y-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {kpis.map((kpi, idx) => {
            const Icon = kpi.icon;
            return (
              <motion.div
                key={kpi.label}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.06 }}
                whileHover={{ y: -3 }}
                className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-stone-500">{kpi.label}</span>
                  <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${kpi.tone}`}>
                    <Icon className="w-4 h-4" />
                  </span>
                </div>
                <p className="text-2xl font-extrabold text-stone-900 mt-3">
                  <AnimatedCounter value={kpi.raw} formatter={kpi.formatter} />
                </p>
                <p className="text-xs text-stone-400 mt-1">{kpi.sub}</p>
              </motion.div>
            );
          })}
        </div>

        {/* Animated Order Status Distribution Bar Chart */}
        <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-5 h-5 text-brand-600" />
            <h2 className="text-base font-bold text-stone-900">Order Pipeline Breakdown</h2>
          </div>

          {stats.ordersByStatus?.length > 0 ? (
            <div className="space-y-3">
              {stats.ordersByStatus.map((entry) => {
                const pct = Math.round((entry.count / maxStatusCount) * 100);
                return (
                  <div key={entry._id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <StatusBadge status={entry._id} />
                      <span className="font-bold text-stone-800">{entry.count} order(s)</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-stone-100 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                        className={`h-full rounded-full ${
                          STATUS_BAR_COLORS[entry._id] || 'bg-stone-500'
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-stone-500">No orders recorded yet.</p>
          )}
        </div>

        {/* Low Stock Items */}
        <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-yellow-600" />
              <h2 className="text-base font-bold text-stone-900">
                Low-Stock Alerts (≤ {stats.lowStockThreshold} units)
              </h2>
            </div>
            <Link
              to="/admin/products"
              className="text-xs font-semibold text-brand-700 hover:underline inline-flex items-center gap-1"
            >
              Manage Inventory <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {stats.lowStockItems?.length === 0 ? (
            <p className="text-sm text-fuchsia-900 bg-fuchsia-50 rounded-xl p-4">
              All products are well stocked!
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs uppercase text-stone-500 border-b border-stone-200">
                  <tr>
                    <th className="py-2.5 pr-4">Product</th>
                    <th className="py-2.5 pr-4">Category</th>
                    <th className="py-2.5 pr-4">Price</th>
                    <th className="py-2.5 pr-4">Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {stats.lowStockItems.map((item) => (
                    <tr key={item._id}>
                      <td className="py-3 pr-4 font-medium text-stone-900">{item.name}</td>
                      <td className="py-3 pr-4 text-stone-500">{item.categoryId?.name || '—'}</td>
                      <td className="py-3 pr-4 text-stone-700">{formatPrice(item.price)}</td>
                      <td className="py-3 pr-4">
                        <StatusBadge
                          tone={item.stock === 0 ? 'danger' : 'warning'}
                          label={item.stock === 0 ? 'Out of Stock' : `${item.stock} left`}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="text-base font-bold text-stone-900">Recent Orders</h2>
            <Link
              to="/admin/orders"
              className="text-xs font-semibold text-brand-700 hover:underline inline-flex items-center gap-1"
            >
              All Orders <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase text-stone-500 border-b border-stone-200">
                <tr>
                  <th className="py-2.5 pr-4">Order ID</th>
                  <th className="py-2.5 pr-4">Customer</th>
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5 pr-4">Total</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {stats.recentOrders?.map((order) => (
                  <tr key={order._id}>
                    <td className="py-3 pr-4 font-mono text-xs">
                      <Link to={`/orders/${order._id}`} className="text-brand-700 hover:underline">
                        #{order._id.slice(-8)}
                      </Link>
                    </td>
                    <td className="py-3 pr-4 text-stone-700">
                      {order.userId?.name || order.addressSnapshot?.fullName}
                    </td>
                    <td className="py-3 pr-4 text-stone-500 text-xs">{formatDate(order.createdAt)}</td>
                    <td className="py-3 pr-4 font-semibold text-stone-900">
                      {formatPrice(order.totals?.total)}
                    </td>
                    <td className="py-3 pr-4">
                      <StatusBadge status={order.orderStatus} />
                    </td>
                    <td className="py-3">
                      <StatusBadge status={order.paymentStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </PageTransition>
    </AdminLayout>
  );
};

export default AdminDashboardPage;
