import { motion } from 'framer-motion';
import { Heart, Trash2, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/helpers';
import Skeleton from '../components/ui/Skeleton';

const Wishlist = () => {
  const { wishlist, loading, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();

  if (loading) return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-64" />)}
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold text-white mb-8 flex items-center gap-2">
        <Heart size={24} className="text-red-400 fill-red-400" />
        My Wishlist <span className="text-gray-400 font-normal text-lg">({wishlist.length})</span>
      </h1>

      {wishlist.length === 0 ? (
        <div className="text-center py-20">
          <Heart size={64} className="text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">Your wishlist is empty</h3>
          <p className="text-gray-400 mb-6">Save products you love to your wishlist</p>
          <Link to="/products" className="btn-primary">Browse Products</Link>
        </div>
      ) : (
        <motion.div
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
          variants={{ animate: { transition: { staggerChildren: 0.06 } } }}
          initial="initial" animate="animate"
        >
          {wishlist.map((product) => {
            if (!product._id) return null;
            const price = product.discountPrice || product.price;
            return (
              <motion.div key={product._id}
                variants={{ initial: { opacity: 0, scale: 0.95 }, animate: { opacity: 1, scale: 1 } }}
                className="card group"
              >
                <Link to={`/products/${product._id}`}>
                  <div className="relative aspect-square bg-dark-4 rounded-t-card overflow-hidden">
                    <img src={product.images?.[0]?.url} alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    <button onClick={(e) => { e.preventDefault(); toggleWishlist(product._id); }}
                      className="absolute top-2 right-2 w-8 h-8 rounded-full bg-red-500/10 border border-red-500/30 text-red-400 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500/20">
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="p-4 space-y-2">
                    <p className="text-sm font-semibold text-white line-clamp-2 group-hover:text-brand transition-colors">
                      {product.name}
                    </p>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white">{formatPrice(price)}</span>
                      {product.discountPrice && <span className="text-xs text-gray-500 line-through">{formatPrice(product.price)}</span>}
                    </div>
                    <button
                      onClick={(e) => { e.preventDefault(); addToCart(product._id, 1); }}
                      disabled={product.stock === 0}
                      className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold bg-brand/10 border border-brand/20 text-brand hover:bg-brand hover:text-dark transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <ShoppingCart size={14} />
                      {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                    </button>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </div>
  );
};

export default Wishlist;
