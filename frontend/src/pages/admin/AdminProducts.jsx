import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit2, Trash2, Search, Package, X, Image } from 'lucide-react';
import { productService, categoryService } from '../../services/productService';
import { formatPrice, formatDate } from '../../utils/helpers';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Skeleton from '../../components/ui/Skeleton';
import toast from 'react-hot-toast';

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', price: '', discountPrice: '', category: '', brand: '', stock: '', tags: '', isFeatured: false, isFlashDeal: false, isBestSeller: false, isNewArrival: true });

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const { data } = await productService.getProducts({ keyword, page, limit: 15, isActive: 'true' });
      setProducts(data.products || []);
      setPages(data.pages || 1);
    } catch { setProducts([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchProducts(); }, [keyword, page]);
  useEffect(() => { categoryService.getCategories().then(({ data }) => setCategories(data.categories || [])); }, []);

  const openCreate = () => {
    setEditProduct(null);
    setForm({ name: '', description: '', price: '', discountPrice: '', category: '', brand: '', stock: '', tags: '', isFeatured: false, isFlashDeal: false, isBestSeller: false, isNewArrival: true });
    setShowModal(true);
  };

  const openEdit = (p) => {
    setEditProduct(p);
    setForm({ ...p, tags: p.tags?.join(', ') || '', category: p.category?._id || p.category || '' });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k !== 'tags') fd.append(k, v);
      });
      if (form.tags) {
        form.tags.split(',').forEach((t) => fd.append('tags', t.trim()));
      }

      if (editProduct) {
        await productService.updateProduct(editProduct._id, fd);
        toast.success('Product updated!');
      } else {
        await productService.createProduct(fd);
        toast.success('Product created!');
      }
      setShowModal(false);
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product');
    } finally { setFormLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    try {
      await productService.deleteProduct(id);
      toast.success('Product deleted');
      fetchProducts();
    } catch { toast.error('Delete failed'); }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Products</h1>
        <Button onClick={openCreate} leftIcon={<Plus size={16} />}>Add Product</Button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <input value={keyword} onChange={(e) => { setKeyword(e.target.value); setPage(1); }}
          placeholder="Search products..." className="input-field pl-10 text-sm" />
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
      </div>

      {/* Table */}
      <div className="glass border border-white/10 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-dark-3 border-b border-white/5">
              <tr>
                <th className="text-left px-5 py-3.5 text-gray-400 font-medium">Product</th>
                <th className="text-left px-5 py-3.5 text-gray-400 font-medium">Category</th>
                <th className="text-left px-5 py-3.5 text-gray-400 font-medium">Price</th>
                <th className="text-left px-5 py-3.5 text-gray-400 font-medium">Stock</th>
                <th className="text-left px-5 py-3.5 text-gray-400 font-medium">Status</th>
                <th className="text-left px-5 py-3.5 text-gray-400 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 8 }, (_, i) => (
                  <tr key={i} className="border-b border-white/5">
                    <td className="px-5 py-3" colSpan={6}><Skeleton className="h-8 w-full" /></td>
                  </tr>
                ))
              ) : products.map((p) => (
                <tr key={p._id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-dark-4 flex-shrink-0">
                        {p.images?.[0]?.url ? <img src={p.images[0].url} alt="" className="w-full h-full object-cover" /> : <Image size={16} className="m-auto mt-2.5 text-gray-600" />}
                      </div>
                      <div>
                        <p className="text-white font-medium max-w-48 truncate">{p.name}</p>
                        <p className="text-xs text-gray-500">{p.brand}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-gray-400">{p.category?.name}</td>
                  <td className="px-5 py-3">
                    <div>
                      <p className="text-white font-semibold">{formatPrice(p.discountPrice || p.price)}</p>
                      {p.discountPrice && <p className="text-xs text-gray-500 line-through">{formatPrice(p.price)}</p>}
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`font-medium ${p.stock === 0 ? 'text-red-400' : p.stock < 10 ? 'text-yellow-400' : 'text-green-400'}`}>
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex flex-wrap gap-1">
                      {p.isBestSeller && <span className="badge border bg-purple-500/20 text-purple-400 border-purple-500/30 text-[10px]">Best</span>}
                      {p.isFlashDeal && <span className="badge border bg-orange-500/20 text-orange-400 border-orange-500/30 text-[10px]">Flash</span>}
                      {p.isNewArrival && <span className="badge border bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-[10px]">New</span>}
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(p)} className="p-2 text-gray-400 hover:text-brand hover:bg-brand/10 rounded-lg transition-all">
                        <Edit2 size={14} />
                      </button>
                      <button onClick={() => handleDelete(p._id)} className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {pages > 1 && (
          <div className="flex justify-center gap-2 p-4 border-t border-white/5">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-ghost text-sm disabled:opacity-30">Previous</button>
            <span className="text-gray-400 text-sm py-2">Page {page} of {pages}</span>
            <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages} className="btn-ghost text-sm disabled:opacity-30">Next</button>
          </div>
        )}
      </div>

      {/* Product Form Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            className="bg-dark-2 border border-white/10 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <h2 className="text-lg font-bold text-white">{editProduct ? 'Edit Product' : 'Add New Product'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Input label="Product Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Description <span className="text-brand">*</span></label>
                  <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                    rows={3} className="input-field resize-none" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Category <span className="text-brand">*</span></label>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="input-field" required>
                    <option value="">Select category</option>
                    {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                  </select>
                </div>
                <Input label="Brand" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
                <Input label="Price (₹)" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
                <Input label="Discount Price (₹)" type="number" value={form.discountPrice} onChange={(e) => setForm({ ...form, discountPrice: e.target.value })} />
                <Input label="Stock" type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required />
                <div className="col-span-2">
                  <Input label="Tags (comma separated)" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="electronics, wireless, headphones" />
                </div>
                <div className="col-span-2">
                  <p className="text-sm font-medium text-gray-300 mb-2">Product Labels</p>
                  <div className="flex flex-wrap gap-4">
                    {[['isFeatured', 'Featured'], ['isFlashDeal', 'Flash Deal'], ['isBestSeller', 'Best Seller'], ['isNewArrival', 'New Arrival']].map(([key, label]) => (
                      <label key={key} className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
                          className="accent-yellow-400 w-4 h-4" />
                        <span className="text-sm text-gray-300">{label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="ghost" onClick={() => setShowModal(false)}>Cancel</Button>
                <Button type="submit" loading={formLoading}>
                  {editProduct ? 'Update Product' : 'Create Product'}
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
