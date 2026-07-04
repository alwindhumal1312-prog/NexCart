import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, ChevronDown } from 'lucide-react';
import { adminService } from '../../services/orderService';
import { formatPrice, formatDate, ORDER_STATUS_COLORS } from '../../utils/helpers';
import Skeleton from '../../components/ui/Skeleton';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled', 'Refunded'];

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const { data } = await adminService.getOrders({ page, limit: 20, status: statusFilter });
      setOrders(data.orders || []);
      setPages(data.pages || 1);
    } catch { setOrders([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchOrders(); }, [page, statusFilter]);

  const handleStatusUpdate = async (id, status) => {
    try {
      await adminService.updateOrderStatus(id, { status });
      toast.success(`Order marked as ${status}`);
      fetchOrders();
    } catch { toast.error('Failed to update status'); }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Orders</h1>
        <div className="flex items-center gap-3">
          <div className="relative">
            <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="input-field text-sm pr-8 appearance-none cursor-pointer py-2">
              <option value="">All Status</option>
              {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
        </div>
      </div>

      <div className="glass border border-white/10 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-dark-3 border-b border-white/5">
              <tr>
                {['Order ID', 'Customer', 'Items', 'Total', 'Payment', 'Status', 'Date', 'Actions'].map((h) => (
                  <th key={h} className="text-left px-5 py-3.5 text-gray-400 font-medium whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 10 }, (_, i) => (
                  <tr key={i} className="border-b border-white/5">
                    <td colSpan={8} className="px-5 py-3"><Skeleton className="h-8" /></td>
                  </tr>
                ))
              ) : orders.map((order) => (
                <tr key={order._id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                  <td className="px-5 py-3 font-mono text-brand text-xs">#{order._id.slice(-8).toUpperCase()}</td>
                  <td className="px-5 py-3">
                    <p className="text-white font-medium">{order.user?.name}</p>
                    <p className="text-xs text-gray-400">{order.user?.email}</p>
                  </td>
                  <td className="px-5 py-3 text-gray-400">{order.items?.length}</td>
                  <td className="px-5 py-3 font-bold text-brand">{formatPrice(order.totalPrice)}</td>
                  <td className="px-5 py-3 text-gray-400">{order.paymentMethod}</td>
                  <td className="px-5 py-3">
                    <span className={`badge border text-xs ${ORDER_STATUS_COLORS[order.status]}`}>{order.status}</span>
                  </td>
                  <td className="px-5 py-3 text-gray-400 text-xs whitespace-nowrap">{formatDate(order.createdAt)}</td>
                  <td className="px-5 py-3">
                    <div className="relative">
                      <select value={order.status} onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                        className="input-field text-xs py-1.5 pr-6 appearance-none cursor-pointer">
                        {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {pages > 1 && (
          <div className="flex justify-center gap-2 p-4 border-t border-white/5">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-ghost text-sm disabled:opacity-30">Previous</button>
            <span className="text-gray-400 text-sm py-2">Page {page} of {pages}</span>
            <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages} className="btn-ghost text-sm disabled:opacity-30">Next</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminOrders;
