import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { User, Lock, MapPin, Plus, Pencil, Trash2, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import { addressService } from '../services/addressService';
import ConfirmModal from '../components/common/ConfirmModal';
import { PageLoader } from '../components/common/LoadingSkeleton';
import { PageTransition } from '../components/common/MotionPrimitives';
import { extractErrorMessage } from '../utils/formatters';

const EMPTY_ADDRESS = {
  fullName: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  pincode: '',
  isDefault: false,
};

const ProfilePage = () => {
  const { user, updateUserProfile } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [savingName, setSavingName] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [savingPassword, setSavingPassword] = useState(false);

  const [addresses, setAddresses] = useState([]);
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [addressForm, setAddressForm] = useState(EMPTY_ADDRESS);
  const [savingAddress, setSavingAddress] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    setName(user?.name || '');
  }, [user]);

  const fetchAddresses = async () => {
    try {
      const data = await addressService.getAll();
      setAddresses(data.addresses || []);
    } catch (error) {
      toast.error(extractErrorMessage(error));
    } finally {
      setLoadingAddresses(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  const handleSaveName = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast.error('Name must be at least 2 characters.');
      return;
    }
    setSavingName(true);
    try {
      await updateUserProfile({ name: name.trim() });
    } finally {
      setSavingName(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters.');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
      toast.error('New passwords do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      const data = await authService.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      toast.success(data.message || 'Password updated!');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
    } catch (error) {
      toast.error(extractErrorMessage(error));
    } finally {
      setSavingPassword(false);
    }
  };

  const openAddAddress = () => {
    setEditingAddressId(null);
    setAddressForm(EMPTY_ADDRESS);
    setShowAddressForm(true);
  };

  const openEditAddress = (addr) => {
    setEditingAddressId(addr._id);
    setAddressForm({
      fullName: addr.fullName,
      phone: addr.phone,
      line1: addr.line1,
      line2: addr.line2 || '',
      city: addr.city,
      state: addr.state,
      pincode: addr.pincode,
      isDefault: addr.isDefault,
    });
    setShowAddressForm(true);
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    setSavingAddress(true);
    try {
      if (editingAddressId) {
        await addressService.update(editingAddressId, addressForm);
        toast.success('Address updated');
      } else {
        await addressService.create(addressForm);
        toast.success('Address added');
      }
      setShowAddressForm(false);
      setEditingAddressId(null);
      setAddressForm(EMPTY_ADDRESS);
      await fetchAddresses();
    } catch (error) {
      toast.error(extractErrorMessage(error));
    } finally {
      setSavingAddress(false);
    }
  };

  const handleSetDefault = async (id) => {
    try {
      await addressService.setDefault(id);
      toast.success('Default address updated');
      await fetchAddresses();
    } catch (error) {
      toast.error(extractErrorMessage(error));
    }
  };

  const handleConfirmDeleteAddress = async () => {
    if (!deleteTarget) return;
    try {
      await addressService.remove(deleteTarget._id);
      toast.success('Address removed');
      setDeleteTarget(null);
      await fetchAddresses();
    } catch (error) {
      toast.error(extractErrorMessage(error));
    }
  };

  if (loadingAddresses) return <PageLoader label="Loading your profile..." />;

  return (
    <PageTransition className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">Account & Addresses</h1>
        <p className="text-sm text-stone-500 mt-1">
          Manage your personal details, password, and saved delivery addresses.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <User className="w-5 h-5 text-brand-600" />
            <h2 className="text-lg font-bold text-stone-900">Profile Details</h2>
          </div>

          <form onSubmit={handleSaveName} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-stone-500 mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-500 mb-1">Email</label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm text-stone-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-500 mb-1">Account Role</label>
              <span className="inline-block px-3 py-1 rounded-lg bg-brand-50 text-brand-700 text-xs font-bold uppercase">
                {user?.role}
              </span>
            </div>

            <button
              type="submit"
              disabled={savingName}
              className="px-5 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 disabled:opacity-50 transition"
            >
              {savingName ? 'Saving...' : 'Save Name'}
            </button>
          </form>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Lock className="w-5 h-5 text-brand-600" />
            <h2 className="text-lg font-bold text-stone-900">Change Password</h2>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-stone-500 mb-1">
                Current Password
              </label>
              <input
                type="password"
                value={passwordForm.currentPassword}
                onChange={(e) =>
                  setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))
                }
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-500 mb-1">
                New Password
              </label>
              <input
                type="password"
                value={passwordForm.newPassword}
                onChange={(e) =>
                  setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))
                }
                required
                placeholder="At least 6 characters"
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-500 mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                value={passwordForm.confirmNewPassword}
                onChange={(e) =>
                  setPasswordForm((p) => ({ ...p, confirmNewPassword: e.target.value }))
                }
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:border-brand-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={savingPassword}
              className="px-5 py-2.5 rounded-xl bg-obsidian-900 text-white text-sm font-semibold hover:bg-obsidian-800 disabled:opacity-50 transition"
            >
              {savingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-brand-600" />
            <h2 className="text-lg font-bold text-stone-900">Saved Delivery Addresses</h2>
          </div>

          <button
            type="button"
            onClick={openAddAddress}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 transition"
          >
            <Plus className="w-4 h-4" />
            Add Address
          </button>
        </div>

        {showAddressForm && (
          <form
            onSubmit={handleSaveAddress}
            className="mb-6 p-5 rounded-2xl bg-[#faf8f7] border border-stone-200 space-y-3"
          >
            <h3 className="text-sm font-bold text-stone-900">
              {editingAddressId ? 'Edit Delivery Address' : 'New Delivery Address'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Full Name *"
                value={addressForm.fullName}
                onChange={(e) => setAddressForm((p) => ({ ...p, fullName: e.target.value }))}
                className="px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:border-brand-500 focus:outline-none"
              />
              <input
                type="text"
                required
                placeholder="Phone Number *"
                value={addressForm.phone}
                onChange={(e) => setAddressForm((p) => ({ ...p, phone: e.target.value }))}
                className="px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:border-brand-500 focus:outline-none"
              />
            </div>
            <input
              type="text"
              required
              placeholder="Address Line 1 *"
              value={addressForm.line1}
              onChange={(e) => setAddressForm((p) => ({ ...p, line1: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:border-brand-500 focus:outline-none"
            />
            <input
              type="text"
              placeholder="Address Line 2 (Optional)"
              value={addressForm.line2}
              onChange={(e) => setAddressForm((p) => ({ ...p, line2: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:border-brand-500 focus:outline-none"
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="City *"
                value={addressForm.city}
                onChange={(e) => setAddressForm((p) => ({ ...p, city: e.target.value }))}
                className="px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:border-brand-500 focus:outline-none"
              />
              <input
                type="text"
                required
                placeholder="State *"
                value={addressForm.state}
                onChange={(e) => setAddressForm((p) => ({ ...p, state: e.target.value }))}
                className="px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:border-brand-500 focus:outline-none"
              />
              <input
                type="text"
                required
                placeholder="Pincode *"
                value={addressForm.pincode}
                onChange={(e) => setAddressForm((p) => ({ ...p, pincode: e.target.value }))}
                className="px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:border-brand-500 focus:outline-none"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-700">
              <input
                type="checkbox"
                checked={addressForm.isDefault}
                onChange={(e) => setAddressForm((p) => ({ ...p, isDefault: e.target.checked }))}
                className="rounded border-stone-300 text-brand-600"
              />
              Set as default delivery address
            </label>

            <div className="flex gap-2 pt-1">
              <button
                type="submit"
                disabled={savingAddress}
                className="px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 disabled:opacity-50"
              >
                {savingAddress ? 'Saving...' : 'Save Address'}
              </button>
              <button
                type="button"
                onClick={() => setShowAddressForm(false)}
                className="px-4 py-2 rounded-xl border border-stone-200 bg-white text-xs font-semibold text-stone-700 hover:bg-stone-50"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {addresses.length === 0 ? (
          <p className="text-sm text-stone-500 py-4">
            No saved addresses yet. Add your first delivery address above.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {addresses.map((addr) => (
              <div
                key={addr._id}
                className={`p-4 rounded-xl border ${
                  addr.isDefault ? 'border-brand-300 bg-brand-50/35' : 'border-stone-200'
                } flex flex-col justify-between gap-3`}
              >
                <div className="text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-stone-900">{addr.fullName}</span>
                    {addr.isDefault && (
                      <span className="px-2 py-0.5 rounded-full bg-fuchsia-100 text-fuchsia-900 text-[10px] font-bold uppercase">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="text-stone-600 mt-1">
                    {addr.line1}
                    {addr.line2 ? `, ${addr.line2}` : ''}
                  </p>
                  <p className="text-stone-600">
                    {addr.city}, {addr.state} — {addr.pincode}
                  </p>
                  <p className="text-xs text-stone-500 mt-1">Phone: {addr.phone}</p>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-stone-100">
                  {!addr.isDefault && (
                    <button
                      type="button"
                      onClick={() => handleSetDefault(addr._id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white text-xs font-medium text-stone-700 hover:bg-stone-50"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Set Default
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openEditAddress(addr)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white text-xs font-medium text-stone-700 hover:bg-stone-50"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(addr)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 bg-white text-xs font-medium text-rose-600 hover:bg-rose-50 ml-auto"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Saved Address?"
        message={`Are you sure you want to remove the address for ${deleteTarget?.fullName}?`}
        confirmLabel="Delete Address"
        onConfirm={handleConfirmDeleteAddress}
        onCancel={() => setDeleteTarget(null)}
      />
    </PageTransition>
  );
};

export default ProfilePage;
