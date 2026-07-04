import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Package, Tag, ShoppingBag, Users, BarChart2,
  Warehouse, LogOut, ChevronRight, X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV = [
  { label: 'Dashboard', path: '/admin/dashboard', icon: <LayoutDashboard size={18} /> },
  { label: 'Products', path: '/admin/products', icon: <Package size={18} /> },
  { label: 'Categories', path: '/admin/categories', icon: <Tag size={18} /> },
  { label: 'Orders', path: '/admin/orders', icon: <ShoppingBag size={18} /> },
  { label: 'Customers', path: '/admin/users', icon: <Users size={18} /> },
  { label: 'Inventory', path: '/admin/inventory', icon: <Warehouse size={18} /> },
];

const AdminSidebar = ({ open, onClose }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xl font-black">Nex<span className="text-brand">Cart</span></span>
            <div className="text-xs text-brand font-medium mt-0.5">Admin Panel</div>
          </div>
          <button onClick={onClose} className="lg:hidden text-gray-400 hover:text-white"><X size={20} /></button>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {NAV.map((item) => {
          const active = location.pathname === item.path;
          return (
            <Link key={item.path} to={item.path} onClick={onClose}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                active ? 'bg-brand text-dark' : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}>
              {item.icon}
              {item.label}
              {active && <ChevronRight size={14} className="ml-auto" />}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10">
        <Link to="/" className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-gray-400 hover:text-white hover:bg-white/5 transition-all mb-1">
          <BarChart2 size={18} /> View Store
        </Link>
        <button onClick={() => { logout(); navigate('/'); }}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-red-400 hover:bg-red-500/10 transition-all">
          <LogOut size={18} /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex w-64 bg-dark-2 border-r border-white/5 flex-shrink-0 flex-col">
        <SidebarContent />
      </div>

      {/* Mobile Overlay */}
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="lg:hidden fixed inset-0 z-50 flex"
        >
          <div className="absolute inset-0 bg-black/60" onClick={onClose} />
          <motion.div
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            className="relative w-64 bg-dark-2 border-r border-white/10 flex flex-col"
          >
            <SidebarContent />
          </motion.div>
        </motion.div>
      )}
    </>
  );
};

export default AdminSidebar;
