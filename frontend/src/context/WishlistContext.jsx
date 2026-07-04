import { createContext, useContext, useState, useEffect } from 'react';
import { wishlistService } from '../services/orderService';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchWishlist = async () => {
    if (!user) return setWishlist([]);
    try {
      setLoading(true);
      const { data } = await wishlistService.getWishlist();
      setWishlist(data.wishlist?.products || []);
    } catch { /* silent */ }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchWishlist(); }, [user]);

  const toggleWishlist = async (productId) => {
    try {
      const { data } = await wishlistService.toggleWishlist(productId);
      await fetchWishlist();
      if (data.added) toast.success('Added to wishlist ❤️');
      else toast.success('Removed from wishlist');
      return data.added;
    } catch { toast.error('Failed to update wishlist'); }
  };

  const isWishlisted = (productId) =>
    wishlist.some((p) => (p._id || p) === productId);

  const wishlistCount = wishlist.length;

  return (
    <WishlistContext.Provider value={{ wishlist, loading, wishlistCount, toggleWishlist, isWishlisted, fetchWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
};
