import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, CreditCard, Package, ChevronRight, Plus } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderService } from '../services/orderService';
import { formatPrice } from '../utils/helpers';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import toast from 'react-hot-toast';

const PAYMENT_METHODS = [
  { id: 'COD', label: 'Cash on Delivery', icon: '💵', desc: 'Pay when you receive' },
  { id: 'UPI', label: 'UPI Payment', icon: '📱', desc: 'Google Pay, PhonePe, Paytm' },
  { id: 'Card', label: 'Debit/Credit Card', icon: '💳', desc: 'Visa, Mastercard, RuPay' },
];

const Checkout = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cart, cartTotal, clearCart } = useCart();
  const [step, setStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState(
    user?.addresses?.find((a) => a.isDefault) || {
      fullName: user?.name || '', phone: '', addressLine1: '', addressLine2: '',
      city: '', state: '', pincode: '', country: 'India',
    }
  );
  const [errors, setErrors] = useState({});

  const items = cart?.items || [];
  const shippingPrice = cartTotal > 500 ? 0 : 49;
  const taxPrice = Math.round(cartTotal * 0.18);
  const couponDiscount = cart?.couponDiscount || 0;
  const finalTotal = cartTotal + shippingPrice + taxPrice - couponDiscount;

  const validateAddress = () => {
    const e = {};
    if (!address.fullName) e.fullName = 'Required';
    if (!address.phone || address.phone.length < 10) e.phone = 'Valid phone required';
    if (!address.addressLine1) e.addressLine1 = 'Required';
    if (!address.city) e.city = 'Required';
    if (!address.state) e.state = 'Required';
    if (!address.pincode || address.pincode.length !== 6) e.pincode = 'Valid 6-digit pincode required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handlePlaceOrder = async () => {
    if (!validateAddress()) { setStep(1); return; }
    setLoading(true);
    try {
      const { data } = await orderService.createOrder({
        shippingAddress: address,
        paymentMethod,
        couponCode: cart?.couponCode,
      });
      await clearCart();
      navigate(`/order-success/${data.order._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  if (!items.length) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold text-white mb-8">Checkout</h1>

      {/* Steps */}
      <div className="flex items-center gap-4 mb-8">
        {['Delivery Address', 'Payment', 'Review Order'].map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${step > i ? 'bg-brand text-dark' : step === i + 1 ? 'bg-brand text-dark' : 'bg-dark-4 text-gray-500'}`}>
              {step > i + 1 ? '✓' : i + 1}
            </div>
            <span className={`text-sm hidden sm:block ${step === i + 1 ? 'text-white font-semibold' : 'text-gray-500'}`}>{s}</span>
            {i < 2 && <ChevronRight size={16} className="text-gray-600" />}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Step 1: Address */}
          {step === 1 && (
            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
              {/* Saved Addresses */}
              {user?.addresses?.length > 0 && (
                <div className="glass border border-white/10 rounded-2xl p-5 mb-4">
                  <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
                    <MapPin size={16} className="text-brand" /> Saved Addresses
                  </h3>
                  <div className="space-y-3">
                    {user.addresses.map((addr) => (
                      <label key={addr._id} className="flex items-start gap-3 cursor-pointer group">
                        <input type="radio" name="savedAddr" className="mt-1 accent-yellow-400"
                          checked={address._id === addr._id}
                          onChange={() => setAddress(addr)} />
                        <div className={`flex-1 p-3 rounded-xl border transition-all ${address._id === addr._id ? 'border-brand/30 bg-brand/5' : 'border-white/5 group-hover:border-white/10'}`}>
                          <p className="text-sm font-semibold text-white">{addr.fullName}</p>
                          <p className="text-xs text-gray-400 mt-0.5">{addr.addressLine1}, {addr.city}, {addr.state} - {addr.pincode}</p>
                          <p className="text-xs text-gray-400">📞 {addr.phone}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <div className="glass border border-white/10 rounded-2xl p-5">
                <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
                  <Plus size={16} className="text-brand" />
                  {user?.addresses?.length > 0 ? 'Or Enter New Address' : 'Delivery Address'}
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <Input label="Full Name" value={address.fullName} onChange={(e) => setAddress({ ...address, fullName: e.target.value })} error={errors.fullName} required />
                  <Input label="Phone Number" value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} error={errors.phone} placeholder="10-digit number" required />
                  <div className="col-span-2">
                    <Input label="Address Line 1" value={address.addressLine1} onChange={(e) => setAddress({ ...address, addressLine1: e.target.value })} error={errors.addressLine1} placeholder="House/Flat No., Street" required />
                  </div>
                  <div className="col-span-2">
                    <Input label="Address Line 2 (Optional)" value={address.addressLine2} onChange={(e) => setAddress({ ...address, addressLine2: e.target.value })} placeholder="Landmark, Area" />
                  </div>
                  <Input label="City" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} error={errors.city} required />
                  <Input label="State" value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} error={errors.state} required />
                  <Input label="Pincode" value={address.pincode} onChange={(e) => setAddress({ ...address, pincode: e.target.value })} error={errors.pincode} placeholder="6-digit pincode" required />
                  <Input label="Country" value={address.country} onChange={(e) => setAddress({ ...address, country: e.target.value })} />
                </div>
              </div>

              <Button fullWidth size="lg" onClick={() => { if (validateAddress()) setStep(2); }} className="mt-4">
                Continue to Payment <ChevronRight size={18} />
              </Button>
            </motion.div>
          )}

          {/* Step 2: Payment */}
          {step === 2 && (
            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
              <div className="glass border border-white/10 rounded-2xl p-5">
                <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
                  <CreditCard size={16} className="text-brand" /> Payment Method
                </h3>
                <div className="space-y-3">
                  {PAYMENT_METHODS.map((pm) => (
                    <label key={pm.id} className="flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all hover:border-white/20"
                      style={{ borderColor: paymentMethod === pm.id ? 'rgba(255,214,10,0.3)' : 'rgba(255,255,255,0.1)', background: paymentMethod === pm.id ? 'rgba(255,214,10,0.05)' : 'transparent' }}>
                      <input type="radio" name="payment" value={pm.id} checked={paymentMethod === pm.id} onChange={() => setPaymentMethod(pm.id)} className="accent-yellow-400" />
                      <span className="text-2xl">{pm.icon}</span>
                      <div>
                        <p className="text-sm font-semibold text-white">{pm.label}</p>
                        <p className="text-xs text-gray-400">{pm.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 mt-4">
                <Button variant="secondary" onClick={() => setStep(1)}>← Back</Button>
                <Button fullWidth size="lg" onClick={() => setStep(3)}>
                  Review Order <ChevronRight size={18} />
                </Button>
              </div>
            </motion.div>
          )}

          {/* Step 3: Review */}
          {step === 3 && (
            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              <div className="glass border border-white/10 rounded-2xl p-5">
                <h3 className="font-semibold text-white mb-4">Order Items</h3>
                <div className="space-y-3">
                  {items.map((item) => (
                    <div key={item._id} className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-dark-4 flex-shrink-0">
                        <img src={item.product?.images?.[0]?.url} alt="" className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white truncate">{item.product?.name}</p>
                        <p className="text-xs text-gray-400">Qty: {item.quantity}</p>
                      </div>
                      <span className="text-sm font-semibold text-white">{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass border border-white/10 rounded-2xl p-5">
                <h3 className="font-semibold text-white mb-3">Delivery To</h3>
                <p className="text-sm text-gray-300">{address.fullName} • {address.phone}</p>
                <p className="text-sm text-gray-400">{address.addressLine1}, {address.city}, {address.state} - {address.pincode}</p>
                <p className="text-sm text-gray-400 mt-1">Payment: {paymentMethod}</p>
              </div>

              <div className="flex gap-3">
                <Button variant="secondary" onClick={() => setStep(2)}>← Back</Button>
                <Button fullWidth size="lg" loading={loading} onClick={handlePlaceOrder} leftIcon={<Package size={18} />}>
                  Place Order
                </Button>
              </div>
            </motion.div>
          )}
        </div>

        {/* Order Summary Sidebar */}
        <div className="glass border border-white/10 rounded-2xl p-5 h-fit sticky top-24">
          <h3 className="font-semibold text-white mb-4">Order Summary</h3>
          <div className="space-y-2 text-sm text-gray-400">
            <div className="flex justify-between"><span>Items ({items.length})</span><span className="text-white">{formatPrice(cartTotal)}</span></div>
            <div className="flex justify-between"><span>Shipping</span><span className={shippingPrice === 0 ? 'text-green-400' : 'text-white'}>{shippingPrice === 0 ? 'FREE' : formatPrice(shippingPrice)}</span></div>
            <div className="flex justify-between"><span>GST (18%)</span><span className="text-white">{formatPrice(taxPrice)}</span></div>
            {couponDiscount > 0 && <div className="flex justify-between text-green-400"><span>Coupon</span><span>-{formatPrice(couponDiscount)}</span></div>}
          </div>
          <div className="border-t border-white/10 mt-3 pt-3 flex justify-between">
            <span className="font-bold text-white">Total</span>
            <span className="text-xl font-black text-brand">{formatPrice(finalTotal)}</span>
          </div>
          {cart?.couponCode && (
            <div className="mt-3 text-xs text-green-400 bg-green-500/5 border border-green-500/20 rounded-lg px-3 py-2">
              ✓ Coupon <span className="font-mono">{cart.couponCode}</span> applied
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Checkout;
