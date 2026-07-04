import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Search, ShoppingBag } from 'lucide-react';

const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center px-4 text-center">
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <div className="relative mb-8">
        <div className="text-[12rem] font-black text-dark-3 select-none leading-none">404</div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <span className="text-6xl">🛒</span>
            <p className="text-brand font-black text-2xl mt-2">Oops!</p>
          </div>
        </div>
      </div>
      <h1 className="text-3xl font-black text-white mb-3">Page Not Found</h1>
      <p className="text-gray-400 mb-8 max-w-md">
        The page you're looking for doesn't exist or has been moved. Let's get you back on track!
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link to="/" className="btn-primary flex items-center justify-center gap-2">
          <Home size={18} /> Go Home
        </Link>
        <Link to="/products" className="btn-secondary flex items-center justify-center gap-2">
          <ShoppingBag size={18} /> Browse Products
        </Link>
      </div>
    </motion.div>
  </div>
);

export default NotFound;
