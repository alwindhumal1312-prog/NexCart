import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Users, Package, ShoppingBag, DollarSign, TrendingUp, AlertTriangle, Clock, BarChart2
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import { adminService } from '../../services/orderService';
import { formatPrice, formatDate, ORDER_STATUS_COLORS } from '../../utils/helpers';
import Skeleton from '../../components/ui/Skeleton';

const StatCard = ({ icon, label, value, change, color }) => (
  <div className="glass border border-white/10 rounded-2xl p-5">
    <div className="flex items-start justify-between mb-3">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
        {icon}
      </div>
      {change !== undefined && (
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${change >= 0 ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
          {change >= 0 ? '↑' : '↓'} {Math.abs(change)}%
        </span>
      )}
    </div>
    <p className="text-gray-400 text-sm">{label}</p>
    <p className="text-2xl font-black text-white mt-0.5">{value}</p>
  </div>
);

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService.getDashboard()
      .then(({ data: d }) => setData(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="p-6 space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-28" />)}
      </div>
      <Skeleton className="h-64 w-full" />
    </div>
  );

  const chartData = data?.monthlySales?.map((d) => ({
    name: MONTHS[d._id.month - 1],
    revenue: d.revenue,
    orders: d.orders,
  })) || [];

  const pieData = [
    { name: 'Delivered', value: 40, color: '#22C55E' },
    { name: 'Processing', value: 30, color: '#3B82F6' },
    { name: 'Pending', value: 20, color: '#F59E0B' },
    { name: 'Cancelled', value: 10, color: '#EF4444' },
  ];

  const stats = data?.stats || {};

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-400 text-sm">Welcome back, Admin! Here's what's happening.</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<DollarSign size={20} className="text-brand" />} label="Total Revenue"
          value={formatPrice(stats.totalRevenue || 0)} color="bg-brand/10" change={12} />
        <StatCard icon={<ShoppingBag size={20} className="text-blue-400" />} label="Total Orders"
          value={stats.totalOrders || 0} color="bg-blue-500/10" change={8} />
        <StatCard icon={<Users size={20} className="text-purple-400" />} label="Total Users"
          value={stats.totalUsers || 0} color="bg-purple-500/10" change={5} />
        <StatCard icon={<Package size={20} className="text-green-400" />} label="Active Products"
          value={stats.totalProducts || 0} color="bg-green-500/10" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 glass border border-white/10 rounded-2xl p-5">
          <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
            <TrendingUp size={16} className="text-brand" /> Monthly Revenue
          </h3>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#222" />
              <XAxis dataKey="name" tick={{ fill: '#888', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#888', fontSize: 12 }} axisLine={false} tickLine={false}
                tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
              <Tooltip contentStyle={{ background: '#1A1A1A', border: '1px solid #333', borderRadius: 12, color: '#fff' }}
                formatter={(v) => [formatPrice(v), 'Revenue']} />
              <Line type="monotone" dataKey="revenue" stroke="#FFD60A" strokeWidth={2.5}
                dot={{ fill: '#FFD60A', strokeWidth: 2, r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Order Status Pie */}
        <div className="glass border border-white/10 rounded-2xl p-5">
          <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
            <BarChart2 size={16} className="text-brand" /> Order Status
          </h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value">
                {pieData.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
              </Pie>
              <Tooltip contentStyle={{ background: '#1A1A1A', border: '1px solid #333', borderRadius: 12, color: '#fff' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {pieData.map((d) => (
              <div key={d.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
                  <span className="text-gray-400">{d.name}</span>
                </div>
                <span className="text-white font-medium">{d.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders + Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass border border-white/10 rounded-2xl p-5">
          <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
            <Clock size={16} className="text-brand" /> Recent Orders
          </h3>
          <div className="space-y-3">
            {data?.recentOrders?.map((order) => (
              <div key={order._id} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                <div>
                  <p className="text-sm font-mono text-white">#{order._id.slice(-6).toUpperCase()}</p>
                  <p className="text-xs text-gray-400">{order.user?.name} • {formatDate(order.createdAt)}</p>
                </div>
                <div className="text-right">
                  <span className={`badge border text-xs ${ORDER_STATUS_COLORS[order.status]}`}>{order.status}</span>
                  <p className="text-sm font-bold text-brand mt-1">{formatPrice(order.totalPrice)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass border border-white/10 rounded-2xl p-5">
          <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
            <TrendingUp size={16} className="text-brand" /> Top Selling Products
          </h3>
          <div className="space-y-3">
            {data?.topProducts?.map((p, i) => (
              <div key={p._id} className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-dark-4 text-gray-400 text-xs flex items-center justify-center font-bold">
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{p.name}</p>
                  <div className="h-1.5 bg-dark-4 rounded-full mt-1">
                    <div className="h-full bg-brand rounded-full" style={{ width: `${(p.totalSold / (data.topProducts[0]?.totalSold || 1)) * 100}%` }} />
                  </div>
                </div>
                <span className="text-sm text-brand font-bold">{p.totalSold} sold</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
