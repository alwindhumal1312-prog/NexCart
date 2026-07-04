const Badge = ({ children, variant = 'default', className = '' }) => {
  const variants = {
    default: 'bg-white/10 text-white border-white/20',
    brand: 'bg-brand/20 text-brand border-brand/30',
    success: 'bg-green-500/20 text-green-400 border-green-500/30',
    warning: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    error: 'bg-red-500/20 text-red-400 border-red-500/30',
    info: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    new: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    flash: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    best: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  };

  return (
    <span className={`badge border text-xs font-semibold ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
};

export default Badge;
