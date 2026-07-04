import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Phone, Camera, Lock, Eye, EyeOff, MapPin, Plus, Trash2, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/authService';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [profileForm, setProfileForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [showPw, setShowPw] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [addressForm, setAddressForm] = useState({ fullName: '', phone: '', addressLine1: '', city: '', state: '', pincode: '', country: 'India', isDefault: false });
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressLoading, setAddressLoading] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    try {
      const formData = new FormData();
      formData.append('name', profileForm.name);
      formData.append('phone', profileForm.phone);
      const { data } = await userService.updateProfile(formData);
      updateUser(data.user);
      toast.success('Profile updated!');
    } catch { toast.error('Failed to update profile'); }
    finally { setProfileLoading(false); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) { toast.error('Passwords do not match'); return; }
    setPwLoading(true);
    try {
      await userService.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Password changed!');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally { setPwLoading(false); }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setAddressLoading(true);
    try {
      const { data } = await userService.addAddress(addressForm);
      updateUser({ ...user, addresses: data.addresses });
      setShowAddressForm(false);
      setAddressForm({ fullName: '', phone: '', addressLine1: '', city: '', state: '', pincode: '', country: 'India', isDefault: false });
      toast.success('Address added!');
    } catch { toast.error('Failed to add address'); }
    finally { setAddressLoading(false); }
  };

  const handleDeleteAddress = async (id) => {
    try {
      const { data } = await userService.deleteAddress(id);
      updateUser({ ...user, addresses: data.addresses });
      toast.success('Address removed');
    } catch { toast.error('Failed to remove address'); }
  };

  const tabs = ['profile', 'security', 'addresses'];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row gap-6">
        {/* Sidebar */}
        <div className="sm:w-56 flex-shrink-0">
          <div className="glass border border-white/10 rounded-2xl p-5 text-center mb-4">
            <div className="relative w-20 h-20 mx-auto mb-3">
              <div className="w-20 h-20 rounded-full bg-brand text-dark flex items-center justify-center text-2xl font-black overflow-hidden">
                {user?.avatar ? <img src={user.avatar} alt="" className="w-full h-full object-cover" /> : user?.name?.charAt(0)}
              </div>
              <label className="absolute bottom-0 right-0 w-7 h-7 bg-dark-3 border border-white/20 rounded-full flex items-center justify-center cursor-pointer hover:border-brand transition-all">
                <Camera size={14} className="text-gray-400" />
                <input type="file" accept="image/*" className="hidden" />
              </label>
            </div>
            <p className="font-semibold text-white">{user?.name}</p>
            <p className="text-xs text-gray-400 mt-0.5">{user?.email}</p>
            {user?.role === 'admin' && (
              <span className="inline-block mt-2 text-xs bg-brand/20 text-brand border border-brand/30 px-2 py-0.5 rounded-full">Admin</span>
            )}
          </div>

          <div className="glass border border-white/10 rounded-2xl overflow-hidden">
            {tabs.map((tab) => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={`w-full text-left px-4 py-3 text-sm capitalize transition-all ${activeTab === tab ? 'bg-brand/10 text-brand border-l-2 border-brand' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
                {tab === 'profile' ? '👤 Profile' : tab === 'security' ? '🔒 Security' : '📍 Addresses'}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1">
          <motion.div key={activeTab} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}>
            {activeTab === 'profile' && (
              <div className="glass border border-white/10 rounded-2xl p-6">
                <h2 className="text-lg font-bold text-white mb-6">Personal Information</h2>
                <form onSubmit={handleProfileSave} className="space-y-4">
                  <Input label="Full Name" value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} leftIcon={<User size={16} />} required />
                  <Input label="Email" value={user?.email || ''} disabled leftIcon={<Mail size={16} />} helperText="Email cannot be changed" />
                  <Input label="Phone Number" value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} leftIcon={<Phone size={16} />} placeholder="+91 9999999999" />
                  <Button type="submit" loading={profileLoading}>Save Changes</Button>
                </form>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="glass border border-white/10 rounded-2xl p-6">
                <h2 className="text-lg font-bold text-white mb-6">Change Password</h2>
                <form onSubmit={handlePasswordChange} className="space-y-4">
                  <Input label="Current Password" type={showPw ? 'text' : 'password'} value={pwForm.currentPassword}
                    onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} leftIcon={<Lock size={16} />}
                    rightIcon={<button type="button" onClick={() => setShowPw(!showPw)} className="text-gray-400 hover:text-white">{showPw ? <EyeOff size={16} /> : <Eye size={16} />}</button>} required />
                  <Input label="New Password" type={showPw ? 'text' : 'password'} value={pwForm.newPassword}
                    onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} leftIcon={<Lock size={16} />} required />
                  <Input label="Confirm New Password" type={showPw ? 'text' : 'password'} value={pwForm.confirmPassword}
                    onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })} leftIcon={<Lock size={16} />} required />
                  <Button type="submit" loading={pwLoading}>Update Password</Button>
                </form>
              </div>
            )}

            {activeTab === 'addresses' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-white">Saved Addresses</h2>
                  <button onClick={() => setShowAddressForm(!showAddressForm)} className="btn-secondary py-2 px-4 text-sm flex items-center gap-1">
                    <Plus size={14} /> Add New
                  </button>
                </div>

                {showAddressForm && (
                  <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                    className="glass border border-white/10 rounded-2xl p-5">
                    <h3 className="font-semibold text-white mb-4">New Address</h3>
                    <form onSubmit={handleAddAddress} className="grid grid-cols-2 gap-4">
                      <Input label="Full Name" value={addressForm.fullName} onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })} required />
                      <Input label="Phone" value={addressForm.phone} onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })} required />
                      <div className="col-span-2">
                        <Input label="Address" value={addressForm.addressLine1} onChange={(e) => setAddressForm({ ...addressForm, addressLine1: e.target.value })} required />
                      </div>
                      <Input label="City" value={addressForm.city} onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })} required />
                      <Input label="State" value={addressForm.state} onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })} required />
                      <Input label="Pincode" value={addressForm.pincode} onChange={(e) => setAddressForm({ ...addressForm, pincode: e.target.value })} required />
                      <div className="col-span-2 flex items-center gap-2">
                        <input type="checkbox" id="isDefault" checked={addressForm.isDefault}
                          onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })}
                          className="accent-yellow-400" />
                        <label htmlFor="isDefault" className="text-sm text-gray-300">Set as default address</label>
                      </div>
                      <div className="col-span-2 flex gap-3">
                        <Button type="submit" loading={addressLoading}>Save Address</Button>
                        <Button type="button" variant="ghost" onClick={() => setShowAddressForm(false)}>Cancel</Button>
                      </div>
                    </form>
                  </motion.div>
                )}

                {user?.addresses?.length === 0 ? (
                  <div className="glass border border-white/10 rounded-2xl p-10 text-center">
                    <MapPin size={40} className="text-gray-600 mx-auto mb-3" />
                    <p className="text-gray-400">No saved addresses</p>
                  </div>
                ) : (
                  user?.addresses?.map((addr) => (
                    <div key={addr._id} className="glass border border-white/10 rounded-2xl p-5">
                      <div className="flex items-start justify-between">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-white">{addr.fullName}</p>
                            {addr.isDefault && <span className="badge border bg-brand/20 text-brand border-brand/30 text-xs"><Check size={10} /> Default</span>}
                          </div>
                          <p className="text-sm text-gray-400">{addr.addressLine1}, {addr.city}, {addr.state} - {addr.pincode}</p>
                          <p className="text-sm text-gray-400">📞 {addr.phone}</p>
                        </div>
                        <button onClick={() => handleDeleteAddress(addr._id)} className="text-gray-500 hover:text-red-400 transition-colors p-1">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
