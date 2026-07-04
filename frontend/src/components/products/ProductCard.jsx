import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingCart, Star, Eye, Zap } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { formatPrice, getDiscountPercent } from '../../utils/helpers';
import Badge from '../ui/Badge';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [imgLoaded, setImgLoaded] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);

  const wishlisted = isWishlisted(product._id);
  const discount = getDiscountPercent(product.price, product.discountPrice);
  const image = product.images?.[0]?.url || 'https://via.placeholder.com/400x400?text=No+Image';
  const sellPrice = product.discountPrice || product.price;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    setAddingToCart(true);
    await addToCart(product._id, 1);
    setAddingToCart(false);
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    await toggleWishlist(product._id);
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className="group relative"
    >
      <Link to={`/products/${product._id}`} className="block">
        <div className="card h-full">
          {/* Image Container */}
          <div className="relative overflow-hidden rounded-t-card bg-dark-4 aspect-square">
            {/* Badges */}
            <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
              {product.isFlashDeal && (
                <Badge variant="flash"><Zap size={10} /> Flash</Badge>
              )}
              {product.isNewArrival && !product.isFlashDeal && (
                <Badge variant="new">New</Badge>
              )}
              {product.isBestSeller && (
                <Badge variant="best">Best Seller</Badge>
              )}
              {discount > 0 && (
                <Badge variant="brand">-{discount}%</Badge>
              )}
            </div>

            {/* Wishlist Button */}
            <button
              onClick={handleWishlist}
              className={`absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200
                ${wishlisted
                  ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                  : 'bg-black/40 text-gray-400 border border-white/10 opacity-0 group-hover:opacity-100'
                }`}
            >
              <Heart size={14} fill={wishlisted ? 'currentColor' : 'none'} />
            </button>

            {/* Quick View */}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
              <div className="flex items-center gap-1 text-xs text-white bg-black/60 px-3 py-1.5 rounded-full">
                <Eye size={12} /> Quick View
              </div>
            </div>

            {/* Product Image */}
            <motion.img
              src={image}
              alt={product.name}
              onLoad={() => setImgLoaded(true)}
              className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-105 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
            />
            {!imgLoaded && <div className="absolute inset-0 skeleton" />}

            {/* Out of Stock */}
            {product.stock === 0 && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                <span className="text-gray-300 text-sm font-semibold border border-gray-500 px-3 py-1 rounded-full">
                  Out of Stock
                </span>
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="p-4 space-y-2">
            <p className="text-xs text-brand font-medium tracking-wide uppercase">
              {product.brand || product.category?.name}
            </p>
            <h3 className="text-sm font-semibold text-white leading-tight line-clamp-2 group-hover:text-brand transition-colors">
              {product.name}
            </h3>

            {/* Rating */}
            {product.numReviews > 0 && (
              <div className="flex items-center gap-1.5">
                <div className="flex">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star
                      key={i}
                      size={11}
                      className={i < Math.floor(product.ratings) ? 'text-brand fill-brand' : 'text-gray-600 fill-gray-600'}
                    />
                  ))}
                </div>
                <span className="text-xs text-gray-400">({product.numReviews})</span>
              </div>
            )}

            {/* Price */}
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-white">{formatPrice(sellPrice)}</span>
              {product.discountPrice && (
                <span className="text-xs text-gray-500 line-through">{formatPrice(product.price)}</span>
              )}
            </div>

            {/* Add to Cart */}
            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0 || addingToCart}
              className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200
                ${product.stock === 0
                  ? 'bg-dark-4 text-gray-500 cursor-not-allowed'
                  : 'bg-brand/10 border border-brand/30 text-brand hover:bg-brand hover:text-dark active:scale-95'
                }`}
            >
              {addingToCart ? (
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : <ShoppingCart size={14} />}
              {product.stock === 0 ? 'Out of Stock' : addingToCart ? 'Adding...' : 'Add to Cart'}
            </button>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default ProductCard;
