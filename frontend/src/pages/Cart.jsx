import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Trash2, Plus, Minus, Tag, ArrowRight, Package, Zap } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../utils/helpers';
import Button from '../components/ui/Button';

const Cart = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cart, cartTotal, updateItem, removeItem, applyCoupon, removeCoupon, loading } = useCart();
  const [couponInput, setCouponInput] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <ShoppingCart size={64} className="text-gray-600 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-white mb-3">Your cart is empty</h2>
        <p className="text-gray-400 mb-6">Please login to view and manage your cart</p>
        <Button onClick={() => navigate('/login')}>Login to Continue</Button>
      </div>
    );
  }

  const items = cart?.items || [];
  const shippingPrice = cartTotal > 500 ? 0 : 49;
  const taxPrice = Math.round(cartTotal * 0.18);
  const couponDiscount = cart?.couponDiscount || 0;
  const finalTotal = cartTotal + shippingPrice + taxPrice - couponDiscount;

  const handleCoupon = async (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setCouponLoading(true);
    await applyCoupon(couponInput);
    setCouponLoading(false);
    setCouponInput('');
  };

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <ShoppingCart size={64} className="text-gray-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-3">Your cart is empty!</h2>
          <p className="text-gray-400 mb-8">Looks like you haven't added anything yet.</p>
          <Button onClick={() => navigate('/products')} leftIcon={<Package size={18} />}>
            Start Shopping
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold text-white mb-8 flex items-center gap-2">
        <ShoppingCart size={24} className="text-brand" />
        Shopping Cart <span className="text-gray-400 font-normal text-lg">({items.length} items)</span>
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          <AnimatePresence>
            {items.map((item) => {
              const product = item.product;
              if (!product) return null;
              const image = product.images?.[0]?.url || '';

              return (
                <motion.div
                  key={item._id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20, height: 0 }}
                  className="glass border border-white/10 rounded-2xl p-5 flex gap-5"
                >
                  <Link to={`/products/${product._id}`} className="flex-shrink-0">
                    <div className="w-24 h-24 rounded-xl overflow-hidden bg-dark-4">
                      <img src={image} alt={product.name} className="w-full h-full object-cover hover:scale-105 transition-transform" />
                    </div>
                  </Link>

                  <div className="flex-1 min-w-0 space-y-2">
                    <Link to={`/products/${product._id}`} className="text-sm font-semibold text-white hover:text-brand transition-colors line-clamp-2">
                      {product.name}
                    </Link>

                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold text-white">{formatPrice(item.price)}</span>
                      {product.price > item.price && (
                        <span className="text-xs text-gray-500 line-through">{formatPrice(product.price)}</span>
                      )}
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center border border-white/10 rounded-lg overflow-hidden">
                        <button onClick={() => updateItem(item._id, item.quantity - 1)}
                          className="p-2 text-gray-400 hover:text-white hover:bg-white/5 transition-all">
                          <Minus size={14} />
                        </button>
                        <span className="px-4 text-white font-semibold text-sm border-x border-white/10">{item.quantity}</span>
                        <button onClick={() => updateItem(item._id, item.quantity + 1)}
                          disabled={item.quantity >= product.stock}
                          className="p-2 text-gray-400 hover:text-white hover:bg-white/5 transition-all disabled:opacity-30">
                          <Plus size={14} />
                        </button>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-brand">{formatPrice(item.price * item.quantity)}</span>
                        <button onClick={() => removeItem(item._id)}
                          className="text-gray-500 hover:text-red-400 transition-colors p-1">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {/* Continue Shopping */}
          <Link to="/products" className="flex items-center gap-2 text-sm text-brand hover:text-brand-dark transition-colors font-medium mt-4">
            <ArrowRight size={14} className="rotate-180" /> Continue Shopping
          </Link>
        </div>

        {/* Order Summary */}
        <div className="space-y-4">
          {/* Coupon */}
          <div className="glass border border-white/10 rounded-2xl p-5">
            <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
              <Tag size={16} className="text-brand" /> Coupon Code
            </h3>
            {cart?.couponCode ? (
              <div className="flex items-center justify-between bg-brand/5 border border-brand/20 rounded-xl px-4 py-3">
                <div>
                  <span className="text-brand font-mono font-bold text-sm">{cart.couponCode}</span>
                  <p className="text-xs text-green-400 mt-0.5">Saved {formatPrice(couponDiscount)}</p>
                </div>
                <button onClick={removeCoupon} className="text-gray-500 hover:text-red-400 transition-colors">
                  <Trash2 size={14} />
                </button>
              </div>
            ) : (
              <form onSubmit={handleCoupon} className="flex gap-2">
                <input type="text" placeholder="Enter coupon code" value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  className="input-field text-sm flex-1 py-2.5" />
                <Button type="submit" loading={couponLoading} size="sm" variant="secondary">
                  Apply
                </Button>
              </form>
            )}
            <div className="mt-3 text-xs text-gray-500 space-y-1">
              <p>Available: <span className="text-brand font-mono">NEXCART10</span> • <span className="text-brand font-mono">FLAT200</span></p>
            </div>
          </div>

          {/* Price Summary */}
          <div className="glass border border-white/10 rounded-2xl p-5 space-y-3">
            <h3 className="font-semibold text-white mb-4">Order Summary</h3>
            <div className="flex justify-between text-sm text-gray-400">
              <span>Subtotal ({items.length} items)</span>
              <span className="text-white">{formatPrice(cartTotal)}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-400">
              <span>Shipping</span>
              <span className={shippingPrice === 0 ? 'text-green-400' : 'text-white'}>
                {shippingPrice === 0 ? 'FREE' : formatPrice(shippingPrice)}
              </span>
            </div>
            <div className="flex justify-between text-sm text-gray-400">
              <span>Tax (18% GST)</span>
              <span className="text-white">{formatPrice(taxPrice)}</span>
            </div>
            {couponDiscount > 0 && (
              <div className="flex justify-between text-sm text-green-400">
                <span>Coupon Discount</span>
                <span>-{formatPrice(couponDiscount)}</span>
              </div>
            )}
            <div className="border-t border-white/10 pt-3 flex justify-between">
              <span className="font-bold text-white">Total</span>
              <span className="text-xl font-black text-brand">{formatPrice(finalTotal)}</span>
            </div>

            <Button onClick={() => navigate('/checkout')} fullWidth size="lg" className="mt-2"
              leftIcon={<Zap size={18} />}>
              Proceed to Checkout
            </Button>

            <div className="flex items-center justify-center gap-2 text-xs text-gray-500 mt-2">
              <span>🔒 Secure checkout</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
