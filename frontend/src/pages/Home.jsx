import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ShoppingBag, Zap, TrendingUp, Sparkles, Star, Shield, Truck, RefreshCw, Clock } from 'lucide-react';
import { productService, categoryService } from '../services/productService';
import ProductCard from '../components/products/ProductCard';
import { ProductCardSkeleton } from '../components/ui/Skeleton';
import { formatPrice } from '../utils/helpers';

const fadeUp = { initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5 } };
const stagger = { animate: { transition: { staggerChildren: 0.08 } } };

const CountdownTimer = ({ endsAt }) => {
  const [time, setTime] = useState({ h: 0, m: 0, s: 0 });

  useEffect(() => {
    const update = () => {
      const diff = Math.max(0, new Date(endsAt) - new Date());
      setTime({
        h: Math.floor(diff / 3600000),
        m: Math.floor((diff % 3600000) / 60000),
        s: Math.floor((diff % 60000) / 1000),
      });
    };
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, [endsAt]);

  const pad = (n) => String(n).padStart(2, '0');
  return (
    <div className="flex items-center gap-1.5 text-sm font-mono">
      {[time.h, time.m, time.s].map((v, i) => (
        <span key={i} className="flex items-center gap-1">
          <span className="bg-dark-3 border border-white/10 px-2 py-1 rounded-lg text-white font-bold">{pad(v)}</span>
          {i < 2 && <span className="text-brand font-bold">:</span>}
        </span>
      ))}
    </div>
  );
};

const SectionHeader = ({ title, subtitle, viewAllPath, icon }) => (
  <div className="flex items-start justify-between mb-8">
    <div>
      <div className="flex items-center gap-2 mb-1">
        {icon && <span className="text-brand">{icon}</span>}
        <h2 className="text-2xl font-bold text-white">{title}</h2>
      </div>
      {subtitle && <p className="text-gray-400 text-sm">{subtitle}</p>}
    </div>
    {viewAllPath && (
      <Link
        to={viewAllPath}
        className="flex items-center gap-1 text-sm text-brand hover:text-brand-dark transition-colors font-medium"
      >
        View all <ArrowRight size={14} />
      </Link>
    )}
  </div>
);

const CategoryCard = ({ category }) => (
  <Link to={`/products?category=${category._id}`}>
    <motion.div
      whileHover={{ y: -4, scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className="relative overflow-hidden rounded-2xl aspect-square group cursor-pointer"
    >
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10" />
      {category.image ? (
        <img src={category.image} alt={category.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
      ) : (
        <div className="w-full h-full bg-dark-4 flex items-center justify-center text-4xl">
          {category.icon}
        </div>
      )}
      <div className="absolute bottom-0 left-0 right-0 p-4 z-20">
        <span className="text-3xl block mb-1">{category.icon}</span>
        <h3 className="text-white font-bold text-sm">{category.name}</h3>
      </div>
    </motion.div>
  </Link>
);

const features = [
  { icon: <Truck size={22} />, title: 'Free Shipping', subtitle: 'On orders above ₹500' },
  { icon: <RefreshCw size={22} />, title: 'Easy Returns', subtitle: '30-day hassle-free returns' },
  { icon: <Shield size={22} />, title: 'Secure Payment', subtitle: '100% protected transactions' },
  { icon: <Clock size={22} />, title: '24/7 Support', subtitle: 'Always here for you' },
];

const Home = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [flashDeals, setFlashDeals] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [categories, setCategories] = useState([]);
  const [flashEndTime] = useState(() => new Date(Date.now() + 8 * 3600000).toISOString());

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [fd, bs, na, cats] = await Promise.all([
          productService.getFlashDeals(),
          productService.getBestSellers(),
          productService.getNewArrivals(),
          categoryService.getCategories(),
        ]);
        setFlashDeals(fd.data.products || []);
        setBestSellers(bs.data.products || []);
        setNewArrivals(na.data.products || []);
        setCategories(cats.data.categories || []);
      } catch { /* silent */ }
      finally { setLoading(false); }
    };
    fetchAll();
  }, []);

  return (
    <div className="min-h-screen">
      {/* ─── Hero Section ─────────────────────────────────────────────────── */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 bg-dark">
          <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 20% 50%, rgba(255,214,10,0.08) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(255,140,0,0.06) 0%, transparent 50%)' }} />
          <div className="absolute inset-0 opacity-[0.03]"
            style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)', backgroundSize: '50px 50px' }}
          />
        </div>

        {/* Floating orbs */}
        <div className="absolute top-1/4 right-1/4 w-80 h-80 rounded-full opacity-5 blur-3xl" style={{ background: 'radial-gradient(circle, #FFD60A, transparent)' }} />
        <div className="absolute bottom-1/4 left-1/3 w-64 h-64 rounded-full opacity-4 blur-3xl" style={{ background: 'radial-gradient(circle, #FF8C00, transparent)' }} />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20">
          <div className="max-w-3xl">
            <motion.div {...fadeUp} className="inline-flex items-center gap-2 bg-brand/10 border border-brand/20 text-brand text-sm px-4 py-2 rounded-full mb-6">
              <Sparkles size={14} /> Premium Shopping Experience
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-5xl sm:text-6xl lg:text-7xl font-black leading-tight tracking-tight mb-6"
            >
              Shop beyond{' '}
              <span className="gradient-text">Limits</span>
              <br />with{' '}
              <span className="text-brand">NexCart</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-gray-400 text-lg sm:text-xl leading-relaxed mb-8 max-w-xl font-medium"
            >
              SHOP BEYOND LIMITS with NexCart. Discover thousands of premium products at unbeatable prices.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-wrap gap-4"
            >
              <button onClick={() => navigate('/products')} className="btn-primary flex items-center gap-2 text-base px-8 py-4">
                <ShoppingBag size={18} /> Start Shopping
              </button>
              <button onClick={() => navigate('/products?isFlashDeal=true')} className="btn-secondary flex items-center gap-2 text-base px-8 py-4">
                <Zap size={18} /> Flash Deals
              </button>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="flex flex-wrap gap-8 mt-12"
            >
              {[['50K+', 'Products'], ['200K+', 'Happy Customers'], ['4.8★', 'Avg Rating']].map(([num, label]) => (
                <div key={label}>
                  <div className="text-2xl font-black text-white">{num}</div>
                  <div className="text-sm text-gray-400">{label}</div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── Features Bar ─────────────────────────────────────────────────── */}
      <section className="border-y border-white/5 bg-dark-2 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {features.map((f) => (
              <div key={f.title} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand/10 border border-brand/20 flex items-center justify-center text-brand flex-shrink-0">
                  {f.icon}
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{f.title}</p>
                  <p className="text-xs text-gray-400">{f.subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Categories ───────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <SectionHeader
          title="Shop by Category"
          subtitle="Explore our wide range of product categories"
          viewAllPath="/products"
        />
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="aspect-square skeleton rounded-2xl" />
            ))}
          </div>
        ) : (
          <motion.div
            variants={stagger}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4"
          >
            {categories.slice(0, 8).map((cat) => (
              <motion.div key={cat._id} variants={fadeUp}>
                <CategoryCard category={cat} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </section>

      {/* ─── Flash Deals ──────────────────────────────────────────────────── */}
      {(loading || flashDeals.length > 0) && (
        <section className="py-16 bg-gradient-to-b from-orange-500/5 to-transparent">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex items-start justify-between mb-8">
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <Zap size={24} className="text-orange-400 fill-orange-400" />
                  <h2 className="text-2xl font-bold text-white">Flash Deals</h2>
                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <span>Ends in:</span>
                    <CountdownTimer endsAt={flashEndTime} />
                  </div>
                </div>
                <p className="text-gray-400 text-sm">Lightning deals that won't last long!</p>
              </div>
              <Link to="/products?isFlashDeal=true" className="flex items-center gap-1 text-sm text-brand hover:text-brand-dark transition-colors font-medium">
                View all <ArrowRight size={14} />
              </Link>
            </div>

            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {Array.from({ length: 5 }, (_, i) => <ProductCardSkeleton key={i} />)}
              </div>
            ) : (
              <motion.div
                variants={stagger}
                initial="initial"
                whileInView="animate"
                viewport={{ once: true }}
                className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4"
              >
                {flashDeals.slice(0, 5).map((p) => (
                  <motion.div key={p._id} variants={fadeUp}>
                    <ProductCard product={p} />
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        </section>
      )}

      {/* ─── Best Sellers ─────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <SectionHeader
          title="Best Sellers"
          subtitle="Our most loved products by customers"
          viewAllPath="/products?isBestSeller=true"
          icon={<TrendingUp size={20} />}
        />
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }, (_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        ) : (
          <motion.div
            variants={stagger}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
          >
            {bestSellers.slice(0, 8).map((p) => (
              <motion.div key={p._id} variants={fadeUp}>
                <ProductCard product={p} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </section>

      {/* ─── Promo Banner ─────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl p-10 md:p-16 text-center"
          style={{ background: 'linear-gradient(135deg, #1A1A1A 0%, #2A2A2A 50%, #1A1A1A 100%)' }}
        >
          <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at center, rgba(255,214,10,0.12) 0%, transparent 70%)' }} />
          <div className="relative">
            <span className="inline-block bg-brand/20 text-brand text-sm px-4 py-1.5 rounded-full font-medium mb-4 border border-brand/30">
              🎟️ Exclusive Coupons Available
            </span>
            <h2 className="text-3xl md:text-5xl font-black text-white mb-4">
              Get <span className="text-brand">10% Off</span> Your First Order!
            </h2>
            <p className="text-gray-400 text-lg mb-8 max-w-lg mx-auto">
              Use code <span className="text-brand font-mono font-bold bg-brand/10 px-2 py-0.5 rounded">WELCOME50</span> for up to 50% off your first purchase.
            </p>
            <button onClick={() => navigate('/products')} className="btn-primary text-lg px-10 py-4">
              Shop Now & Save
            </button>
          </div>
        </motion.div>
      </section>

      {/* ─── New Arrivals ─────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <SectionHeader
          title="New Arrivals"
          subtitle="Fresh picks just landed — be the first to get them!"
          viewAllPath="/products?isNewArrival=true"
          icon={<Sparkles size={20} />}
        />
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }, (_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        ) : (
          <motion.div
            variants={stagger}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
          >
            {newArrivals.slice(0, 8).map((p) => (
              <motion.div key={p._id} variants={fadeUp}>
                <ProductCard product={p} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </section>
    </div>
  );
};

export default Home;
