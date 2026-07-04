import { useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, Package, ArrowRight, Home } from 'lucide-react';
import confetti from 'canvas-confetti';

const OrderSuccess = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    // Fire confetti 🎉
    const fire = () => {
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 }, colors: ['#FFD60A', '#ffffff', '#000000'] });
    };
    fire();
    setTimeout(fire, 500);
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-24">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        className="text-center max-w-md"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 300, delay: 0.2 }}
          className="w-24 h-24 rounded-full bg-brand/10 border-2 border-brand/30 flex items-center justify-center mx-auto mb-6"
        >
          <CheckCircle size={48} className="text-brand" />
        </motion.div>

        <h1 className="text-3xl font-black text-white mb-3">Order Placed! 🎉</h1>
        <p className="text-gray-400 mb-2">
          Your order has been placed successfully. We'll notify you when it's on its way.
        </p>
        <p className="text-sm text-brand font-mono bg-brand/5 border border-brand/20 rounded-lg px-4 py-2 inline-block mb-8">
          Order ID: #{id?.slice(-8).toUpperCase()}
        </p>

        <div className="glass border border-white/10 rounded-2xl p-6 mb-8 text-left space-y-3">
          <h3 className="font-semibold text-white text-sm">What's next?</h3>
          {[
            ['1', 'Order confirmed', 'We\'ve received your order'],
            ['2', 'Processing', 'We\'re preparing your items'],
            ['3', 'Shipped', 'Your order is on the way'],
            ['4', 'Delivered', 'Enjoy your purchase!'],
          ].map(([step, title, desc]) => (
            <div key={step} className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-full bg-brand text-dark text-xs font-bold flex items-center justify-center flex-shrink-0">
                {step}
              </div>
              <div>
                <p className="text-sm font-medium text-white">{title}</p>
                <p className="text-xs text-gray-400">{desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to={`/orders/${id}`} className="btn-primary flex items-center justify-center gap-2">
            <Package size={16} /> Track Order
          </Link>
          <Link to="/" className="btn-secondary flex items-center justify-center gap-2">
            <Home size={16} /> Continue Shopping
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default OrderSuccess;
