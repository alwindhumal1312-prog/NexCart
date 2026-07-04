import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Package, ChevronRight, Clock } from 'lucide-react';
import { orderService } from '../services/orderService';
import { formatPrice, formatDate, ORDER_STATUS_COLORS } from '../utils/helpers';
import Skeleton from '../components/ui/Skeleton';

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const { data } = await orderService.getMyOrders({ page, limit: 10 });
        setOrders(data.orders || []);
        setPages(data.pages || 1);
      } catch { setOrders([]); }
      finally { setLoading(false); }
    };
    fetch();
  }, [page]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold text-white mb-8 flex items-center gap-2">
        <Package size={24} className="text-brand" /> My Orders
      </h1>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20">
          <Package size={64} className="text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">No orders yet</h3>
          <p className="text-gray-400 mb-6">Start shopping to see your orders here</p>
          <Link to="/products" className="btn-primary">Start Shopping</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <motion.div key={order._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="glass border border-white/10 rounded-2xl p-5 hover:border-white/20 transition-all">
              <Link to={`/orders/${order._id}`}>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-sm font-mono text-brand">#{order._id.slice(-8).toUpperCase()}</p>
                    <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                      <Clock size={11} /> {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`badge border text-xs ${ORDER_STATUS_COLORS[order.status]}`}>
                      {order.status}
                    </span>
                    <ChevronRight size={16} className="text-gray-400" />
                  </div>
                </div>

                <div className="flex items-center gap-3 overflow-x-auto scrollbar-hide">
                  {order.items?.slice(0, 4).map((item) => (
                    <div key={item._id} className="flex items-center gap-2 flex-shrink-0">
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-dark-4">
                        {item.image && <img src={item.image} alt={item.name} className="w-full h-full object-cover" />}
                      </div>
                      <div>
                        <p className="text-xs text-white max-w-28 truncate">{item.name}</p>
                        <p className="text-xs text-gray-400">x{item.quantity}</p>
                      </div>
                    </div>
                  ))}
                  {order.items?.length > 4 && (
                    <span className="text-xs text-gray-400 flex-shrink-0">+{order.items.length - 4} more</span>
                  )}
                </div>

                <div className="flex justify-between items-center mt-4 pt-4 border-t border-white/5">
                  <span className="text-sm text-gray-400">{order.items?.length} items • {order.paymentMethod}</span>
                  <span className="font-bold text-brand">{formatPrice(order.totalPrice)}</span>
                </div>
              </Link>
            </motion.div>
          ))}

          {pages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="btn-secondary py-2 px-4 text-sm disabled:opacity-30">Previous</button>
              <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages}
                className="btn-secondary py-2 px-4 text-sm disabled:opacity-30">Next</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default OrderHistory;
