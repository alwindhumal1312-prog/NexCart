import { createContext, useContext, useState, useEffect } from 'react';
import { cartService } from '../services/orderService';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [], couponCode: '', couponDiscount: 0 });
  const [loading, setLoading] = useState(false);

  const fetchCart = async () => {
    if (!user) return setCart({ items: [], couponCode: '', couponDiscount: 0 });
    try {
      setLoading(true);
      const { data } = await cartService.getCart();
      setCart(data.cart || { items: [], couponCode: '', couponDiscount: 0 });
    } catch { /* silent */ }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchCart(); }, [user]);

  const addToCart = async (productId, quantity = 1) => {
    try {
      const { data } = await cartService.addToCart(productId, quantity);
      setCart(data.cart);
      toast.success('Added to cart!');
      return true;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add to cart');
      return false;
    }
  };

  const updateItem = async (itemId, quantity) => {
    try {
      const { data } = await cartService.updateItem(itemId, quantity);
      setCart(data.cart);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const removeItem = async (itemId) => {
    try {
      const { data } = await cartService.removeItem(itemId);
      setCart(data.cart);
      toast.success('Item removed');
    } catch { toast.error('Remove failed'); }
  };

  const clearCart = async () => {
    try {
      await cartService.clearCart();
      setCart({ items: [], couponCode: '', couponDiscount: 0 });
    } catch { /* silent */ }
  };

  const applyCoupon = async (code) => {
    try {
      const { data } = await cartService.applyCoupon(code);
      setCart((prev) => ({ ...prev, couponCode: data.couponCode, couponDiscount: data.couponDiscount }));
      toast.success(`Coupon applied! Saved ₹${data.couponDiscount}`);
      return true;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid coupon');
      return false;
    }
  };

  const removeCoupon = async () => {
    try {
      await cartService.removeCoupon();
      setCart((prev) => ({ ...prev, couponCode: '', couponDiscount: 0 }));
      toast.success('Coupon removed');
    } catch { /* silent */ }
  };

  const cartTotal = cart.items?.reduce((sum, item) => sum + (item.price * item.quantity), 0) || 0;
  const cartCount = cart.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  return (
    <CartContext.Provider value={{
      cart, loading, cartTotal, cartCount,
      addToCart, updateItem, removeItem, clearCart,
      applyCoupon, removeCoupon, fetchCart,
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
