import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingCart, Heart, Zap, Star, ChevronLeft, ChevronRight,
  Package, Shield, Truck, Check, Minus, Plus, Share2
} from 'lucide-react';
import { productService, reviewService } from '../services/productService';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/products/ProductCard';
import { ProductDetailSkeleton } from '../components/ui/Skeleton';
import RatingStars from '../components/ui/RatingStars';
import Badge from '../components/ui/Badge';
import { formatPrice, formatDate } from '../utils/helpers';
import toast from 'react-hot-toast';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [addingToCart, setAddingToCart] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [reviewLoading, setReviewLoading] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const [pRes, rRes] = await Promise.all([
          productService.getProductById(id),
          reviewService.getReviews(id),
        ]);
        setProduct(pRes.data.product);
        setReviews(rRes.data.reviews || []);
        productService.getRelated(id).then(({ data }) => setRelated(data.products || []));
      } catch { navigate('/404'); }
      finally { setLoading(false); }
    };
    fetch();
    setActiveImg(0);
    setQty(1);
  }, [id]);

  const handleAddToCart = async () => {
    if (!user) { navigate('/login'); return; }
    setAddingToCart(true);
    await addToCart(product._id, qty);
    setAddingToCart(false);
  };

  const handleBuyNow = async () => {
    if (!user) { navigate('/login'); return; }
    setAddingToCart(true);
    const ok = await addToCart(product._id, qty);
    setAddingToCart(false);
    if (ok) navigate('/cart');
  };

  const handleWishlist = () => {
    if (!user) { navigate('/login'); return; }
    toggleWishlist(product._id);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    if (!reviewForm.comment.trim()) { toast.error('Please write a review'); return; }
    setReviewLoading(true);
    try {
      const { data } = await reviewService.addReview(id, reviewForm);
      setReviews((prev) => [data.review, ...prev]);
      setReviewForm({ rating: 5, title: '', comment: '' });
      toast.success('Review submitted!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally { setReviewLoading(false); }
  };

  if (loading) return <div className="max-w-7xl mx-auto px-4 py-12"><ProductDetailSkeleton /></div>;
  if (!product) return null;

  const images = product.images?.length > 0 ? product.images : [{ url: 'https://via.placeholder.com/600' }];
  const wishlisted = isWishlisted(product._id);
  const finalPrice = product.discountPrice || product.price;
  const discount = product.discountPrice ? Math.round(((product.price - product.discountPrice) / product.price) * 100) : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-16">
      {/* ─── Product Main Section ─────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Images */}
        <div className="space-y-4">
          <div className="relative aspect-square bg-dark-3 rounded-2xl overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.img
                key={activeImg}
                src={images[activeImg]?.url}
                alt={product.name}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="w-full h-full object-cover"
              />
            </AnimatePresence>
            {images.length > 1 && (
              <>
                <button onClick={() => setActiveImg((activeImg - 1 + images.length) % images.length)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full glass-dark border border-white/10 flex items-center justify-center text-white hover:border-brand/30 transition-all">
                  <ChevronLeft size={16} />
                </button>
                <button onClick={() => setActiveImg((activeImg + 1) % images.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full glass-dark border border-white/10 flex items-center justify-center text-white hover:border-brand/30 transition-all">
                  <ChevronRight size={16} />
                </button>
              </>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto scrollbar-hide">
              {images.map((img, i) => (
                <button key={i} onClick={() => setActiveImg(i)}
                  className={`w-16 h-16 flex-shrink-0 rounded-xl overflow-hidden border-2 transition-all ${activeImg === i ? 'border-brand' : 'border-transparent opacity-60 hover:opacity-100'}`}>
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-5">
          {/* Badges */}
          <div className="flex flex-wrap gap-2">
            {product.isFlashDeal && <Badge variant="flash"><Zap size={10} /> Flash Deal</Badge>}
            {product.isBestSeller && <Badge variant="best">Best Seller</Badge>}
            {product.isNewArrival && <Badge variant="new">New Arrival</Badge>}
          </div>

          <div>
            <p className="text-brand text-sm font-medium mb-1">{product.brand || product.category?.name}</p>
            <h1 className="text-2xl md:text-3xl font-black text-white leading-tight">{product.name}</h1>
          </div>

          {/* Rating */}
          {product.numReviews > 0 && (
            <div className="flex items-center gap-3">
              <RatingStars rating={product.ratings} showValue count={product.numReviews} />
              <span className="text-sm text-gray-500">•</span>
              <span className="text-sm text-gray-400">{product.numReviews} reviews</span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-center gap-4">
            <span className="text-4xl font-black text-white">{formatPrice(finalPrice)}</span>
            {product.discountPrice && (
              <>
                <span className="text-xl text-gray-500 line-through">{formatPrice(product.price)}</span>
                <Badge variant="brand">{discount}% OFF</Badge>
              </>
            )}
          </div>

          {/* Stock */}
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${product.stock > 0 ? 'bg-green-400' : 'bg-red-400'}`} />
            <span className={`text-sm font-medium ${product.stock > 0 ? 'text-green-400' : 'text-red-400'}`}>
              {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </span>
          </div>

          {/* Delivery, Warranty, Seller */}
          <div className="border-t border-b border-white/5 py-3 space-y-2 text-sm text-gray-400">
            <div className="flex items-center justify-between">
              <span>Delivery:</span>
              <span className="text-white font-semibold flex items-center gap-1">
                <Truck size={14} className="text-brand" /> {product.deliveryTime || '3-5 business days'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>Warranty:</span>
              <span className="text-white font-semibold flex items-center gap-1">
                <Shield size={14} className="text-brand" /> {product.warranty || '1 Year Manufacturer Warranty'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>Seller:</span>
              <span className="text-white font-semibold flex items-center gap-1">
                <User size={14} className="text-brand" /> {product.seller || 'NexCart Retail'}
              </span>
            </div>
          </div>

          {/* Quantity */}
          {product.stock > 0 && (
            <div>
              <p className="text-sm text-gray-400 mb-2">Quantity</p>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-0 border border-white/10 rounded-xl overflow-hidden">
                  <button onClick={() => setQty(Math.max(1, qty - 1))}
                    className="px-4 py-2.5 text-gray-400 hover:text-white hover:bg-white/5 transition-all">
                    <Minus size={14} />
                  </button>
                  <span className="px-5 py-2.5 text-white font-semibold border-x border-white/10">{qty}</span>
                  <button onClick={() => setQty(Math.min(product.stock, qty + 1))}
                    className="px-4 py-2.5 text-gray-400 hover:text-white hover:bg-white/5 transition-all">
                    <Plus size={14} />
                  </button>
                </div>
                <span className="text-sm text-gray-500">Max {product.stock}</span>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button onClick={handleAddToCart} disabled={product.stock === 0 || addingToCart}
              className="flex-1 btn-secondary flex items-center justify-center gap-2">
              <ShoppingCart size={18} />
              {addingToCart ? 'Adding...' : 'Add to Cart'}
            </button>
            <button onClick={handleBuyNow} disabled={product.stock === 0}
              className="flex-1 btn-primary flex items-center justify-center gap-2">
              <Zap size={18} /> Buy Now
            </button>
            <button onClick={handleWishlist}
              className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-all ${wishlisted ? 'bg-red-500/10 border-red-500/30 text-red-400' : 'border-white/10 text-gray-400 hover:border-brand/30 hover:text-brand'}`}>
              <Heart size={18} fill={wishlisted ? 'currentColor' : 'none'} />
            </button>
          </div>

          {/* Trust Badges */}
          <div className="grid grid-cols-3 gap-3 pt-2">
            {[
              { icon: <Truck size={16} />, label: 'Free Shipping', sub: 'Orders ₹500+' },
              { icon: <Shield size={16} />, label: 'Secure Payment', sub: '100% Protected' },
              { icon: <Package size={16} />, label: 'Easy Returns', sub: '30 Day Policy' },
            ].map(({ icon, label, sub }) => (
              <div key={label} className="glass border border-white/5 rounded-xl p-3 text-center">
                <div className="text-brand mb-1 flex justify-center">{icon}</div>
                <p className="text-xs font-semibold text-white">{label}</p>
                <p className="text-[11px] text-gray-500">{sub}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── Tabs ─────────────────────────────────────────────────── */}
      <div>
        <div className="flex gap-2 border-b border-white/10 mb-6">
          {['description', 'specifications', 'reviews'].map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-5 py-2.5 text-sm font-semibold capitalize border-b-2 transition-all ${activeTab === tab ? 'border-brand text-brand' : 'border-transparent text-gray-400 hover:text-white'}`}>
              {tab}{tab === 'reviews' ? ` (${reviews.length})` : ''}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            {activeTab === 'description' && (
              <p className="text-gray-300 leading-relaxed max-w-3xl">{product.description}</p>
            )}

            {activeTab === 'specifications' && (
              <div className="max-w-xl">
                {product.specifications?.length > 0 ? (
                  <table className="w-full text-sm">
                    <tbody>
                      {product.specifications.map(({ key, value }, i) => (
                        <tr key={i} className={`border-b border-white/5 ${i % 2 === 0 ? 'bg-white/2' : ''}`}>
                          <td className="py-3 px-4 text-gray-400 font-medium w-1/3">{key}</td>
                          <td className="py-3 px-4 text-white">{value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="text-gray-500">No specifications available for this product.</p>
                )}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="space-y-6 max-w-2xl">
                {/* Write Review */}
                {user && (
                  <form onSubmit={handleReviewSubmit} className="glass border border-white/10 rounded-2xl p-6 space-y-4">
                    <h3 className="font-semibold text-white">Write a Review</h3>
                    <div>
                      <p className="text-sm text-gray-400 mb-2">Your Rating</p>
                      <div className="flex gap-1">
                        {Array.from({ length: 5 }, (_, i) => (
                          <button key={i} type="button" onClick={() => setReviewForm({ ...reviewForm, rating: i + 1 })}>
                            <Star size={24} className={i < reviewForm.rating ? 'text-brand fill-brand' : 'text-gray-600 fill-gray-600 hover:text-brand'} />
                          </button>
                        ))}
                      </div>
                    </div>
                    <input type="text" placeholder="Review title (optional)" value={reviewForm.title}
                      onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                      className="input-field text-sm" />
                    <textarea placeholder="Share your experience with this product..." value={reviewForm.comment}
                      onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                      rows={4} className="input-field text-sm resize-none" />
                    <button type="submit" disabled={reviewLoading} className="btn-primary py-2 px-6 text-sm">
                      {reviewLoading ? 'Submitting...' : 'Submit Review'}
                    </button>
                  </form>
                )}

                {/* Reviews List */}
                {reviews.length === 0 ? (
                  <p className="text-gray-500 text-sm">No reviews yet. Be the first to review this product!</p>
                ) : (
                  reviews.map((review) => (
                    <div key={review._id} className="glass border border-white/5 rounded-2xl p-5 space-y-2">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-brand text-dark flex items-center justify-center font-bold text-sm">
                            {review.user?.avatar ? (
                              <img src={review.user.avatar} className="w-full h-full rounded-full object-cover" alt="" />
                            ) : review.user?.name?.charAt(0)}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-white">{review.user?.name}</p>
                            <p className="text-xs text-gray-500">{formatDate(review.createdAt)}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {review.isVerifiedPurchase && <Badge variant="success"><Check size={10} /> Verified</Badge>}
                          <RatingStars rating={review.rating} size={12} />
                        </div>
                      </div>
                      {review.title && <p className="text-sm font-semibold text-white">{review.title}</p>}
                      <p className="text-sm text-gray-300">{review.comment}</p>
                    </div>
                  ))
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ─── Related Products ─────────────────────────────────────── */}
      {related.length > 0 && (
        <div>
          <h2 className="text-xl font-bold text-white mb-6">You May Also Like</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {related.slice(0, 4).map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetail;
