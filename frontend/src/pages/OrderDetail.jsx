import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Package, Truck, MapPin, CreditCard, ArrowLeft, Clock } from 'lucide-react';
import { orderService } from '../services/orderService';
import { formatPrice, formatDate, ORDER_STATUS_COLORS } from '../utils/helpers';
import Skeleton from '../components/ui/Skeleton';
import toast from 'react-hot-toast';

const STATUS_STEPS = ['Pending', 'Processing', 'Shipped', 'Delivered'];

const OrderDetail = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderService.getOrderById(id)
      .then(({ data }) => setOrder(data.order))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const handleCancel = async () => {
    try {
      const { data } = await orderService.cancelOrder(id);
      setOrder(data.order);
      toast.success('Order cancelled');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot cancel order');
    }
  };

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-8"><Skeleton className="h-96 w-full" /></div>;
  if (!order) return <div className="text-center py-20 text-gray-400">Order not found</div>;

  const stepIdx = STATUS_STEPS.indexOf(order.status);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/orders" className="flex items-center gap-2 text-gray-400 hover:text-brand transition-colors text-sm">
          <ArrowLeft size={14} /> Back to Orders
        </Link>
        <span className={`badge border ${ORDER_STATUS_COLORS[order.status]}`}>{order.status}</span>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Order #{order._id.slice(-8).toUpperCase()}</h1>
          <p className="text-sm text-gray-400 flex items-center gap-1 mt-0.5"><Clock size={12} /> {formatDate(order.createdAt)}</p>
        </div>
        {['Pending', 'Processing'].includes(order.status) && (
          <button onClick={handleCancel} className="text-sm text-red-400 border border-red-500/30 bg-red-500/5 hover:bg-red-500/10 px-4 py-2 rounded-lg transition-all">
            Cancel Order
          </button>
        )}
      </div>

      {/* Progress Tracker */}
      {!['Cancelled', 'Refunded'].includes(order.status) && (
        <div className="glass border border-white/10 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            {STATUS_STEPS.map((step, i) => (
              <div key={step} className="flex items-center flex-1">
                <div className="flex flex-col items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all ${i <= stepIdx ? 'bg-brand text-dark' : 'bg-dark-4 text-gray-500'}`}>
                    {i < stepIdx ? '✓' : i + 1}
                  </div>
                  <span className="text-xs text-gray-400 mt-2 text-center">{step}</span>
                </div>
                {i < STATUS_STEPS.length - 1 && (
                  <div className={`h-0.5 flex-1 mx-2 transition-all ${i < stepIdx ? 'bg-brand' : 'bg-dark-4'}`} />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Items */}
        <div className="glass border border-white/10 rounded-2xl p-5 md:col-span-2">
          <h3 className="font-semibold text-white mb-4 flex items-center gap-2"><Package size={16} className="text-brand" /> Order Items</h3>
          <div className="space-y-3">
            {order.items?.map((item) => (
              <div key={item._id} className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-dark-4 flex-shrink-0">
                  {item.image && <img src={item.image} alt={item.name} className="w-full h-full object-cover" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white font-medium truncate">{item.name}</p>
                  <p className="text-xs text-gray-400">Qty: {item.quantity} × {formatPrice(item.price)}</p>
                </div>
                <span className="text-sm font-bold text-white">{formatPrice(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-white/10 mt-4 pt-4 space-y-1.5">
            <div className="flex justify-between text-sm text-gray-400"><span>Subtotal</span><span className="text-white">{formatPrice(order.itemsPrice)}</span></div>
            <div className="flex justify-between text-sm text-gray-400"><span>Shipping</span><span className={order.shippingPrice === 0 ? 'text-green-400' : 'text-white'}>{order.shippingPrice === 0 ? 'FREE' : formatPrice(order.shippingPrice)}</span></div>
            <div className="flex justify-between text-sm text-gray-400"><span>Tax</span><span className="text-white">{formatPrice(order.taxPrice)}</span></div>
            {order.couponDiscount > 0 && <div className="flex justify-between text-sm text-green-400"><span>Discount</span><span>-{formatPrice(order.couponDiscount)}</span></div>}
            <div className="flex justify-between font-bold border-t border-white/10 pt-2 mt-2"><span className="text-white">Total</span><span className="text-brand text-lg">{formatPrice(order.totalPrice)}</span></div>
          </div>
        </div>

        {/* Delivery Address */}
        <div className="glass border border-white/10 rounded-2xl p-5">
          <h3 className="font-semibold text-white mb-3 flex items-center gap-2"><MapPin size={16} className="text-brand" /> Delivery Address</h3>
          <div className="text-sm space-y-1 text-gray-300">
            <p className="font-semibold text-white">{order.shippingAddress?.fullName}</p>
            <p>{order.shippingAddress?.addressLine1}</p>
            {order.shippingAddress?.addressLine2 && <p>{order.shippingAddress.addressLine2}</p>}
            <p>{order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}</p>
            <p>📞 {order.shippingAddress?.phone}</p>
          </div>
        </div>

        {/* Payment */}
        <div className="glass border border-white/10 rounded-2xl p-5">
          <h3 className="font-semibold text-white mb-3 flex items-center gap-2"><CreditCard size={16} className="text-brand" /> Payment</h3>
          <div className="text-sm space-y-2 text-gray-300">
            <p>Method: <span className="text-white font-medium">{order.paymentMethod}</span></p>
            <p>Status: <span className={order.isPaid ? 'text-green-400' : 'text-yellow-400'}>{order.isPaid ? 'Paid' : 'Pending'}</span></p>
            {order.couponCode && <p>Coupon: <span className="text-brand font-mono">{order.couponCode}</span></p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
