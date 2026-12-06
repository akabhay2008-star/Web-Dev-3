import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { MapPin, Plus, ShieldCheck, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { addressService } from '../services/addressService';
import { orderService } from '../services/orderService';
import EmptyState from '../components/common/EmptyState';
import { PageLoader } from '../components/common/LoadingSkeleton';
import { PageTransition } from '../components/common/MotionPrimitives';
import { formatPrice, getImageUrl, extractErrorMessage } from '../utils/formatters';

const EMPTY_ADDRESS = {
  fullName: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  pincode: '',
  isDefault: true,
};

const CheckoutPage = () => {
  const { items, summary, loading: cartLoading } = useCart();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [loadingAddresses, setLoadingAddresses] = useState(true);

  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState(EMPTY_ADDRESS);
  const [savingAddress, setSavingAddress] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);

  useEffect(() => {
    const fetchAddresses = async () => {
      try {
        const data = await addressService.getAll();
        const list = data.addresses || [];
        setAddresses(list);
        const def = list.find((a) => a.isDefault) || list[0];
        if (def) {
          setSelectedAddressId(def._id);
        } else {
          setShowNewAddressForm(true);
        }
      } catch (error) {
        toast.error(extractErrorMessage(error, 'Failed to load addresses'));
      } finally {
        setLoadingAddresses(false);
      }
    };

    fetchAddresses();
  }, []);

  if (cartLoading || loadingAddresses) {
    return <PageLoader label="Preparing checkout..." />;
  }

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-10">
        <EmptyState
          icon={ShoppingBag}
          title="No items ready for checkout"
          description="Add products to your cart before proceeding to delivery and test payment."
          actionLabel="Browse Products"
          actionTo="/products"
        />
      </div>
    );
  }

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    setSavingAddress(true);
    try {
      const data = await addressService.create(newAddress);
      const created = data.address;
      setAddresses((prev) => [
        created,
        ...prev.map((a) => (created.isDefault ? { ...a, isDefault: false } : a)),
      ]);
      setSelectedAddressId(created._id);
      setNewAddress(EMPTY_ADDRESS);
      setShowNewAddressForm(false);
      toast.success('Delivery address saved!');
    } catch (error) {
      toast.error(extractErrorMessage(error));
    } finally {
      setSavingAddress(false);
    }
  };

  const handleProceedToPayment = async () => {
    if (!selectedAddressId) {
      toast.error('Please select or add a delivery address.');
      return;
    }

    setPlacingOrder(true);
    try {
      const data = await orderService.createOrder({ addressId: selectedAddressId });
      toast.success('Order created! Proceed with Test Payment.');
      navigate(`/payment/${data.order._id}`);
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Unable to place order. Please review stock and address.'));
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <PageTransition className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">Checkout</h1>
        <p className="text-sm text-stone-500 mt-1">
          Choose your delivery address and review stock before proceeding to Test Payment.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-brand-600" />
                <h2 className="text-lg font-bold text-stone-900">Delivery Address</h2>
              </div>

              <button
                type="button"
                onClick={() => setShowNewAddressForm((s) => !s)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 hover:text-brand-800"
              >
                <Plus className="w-4 h-4" />
                {showNewAddressForm ? 'Cancel' : 'Add New Address'}
              </button>
            </div>

            {addresses.length > 0 && (
              <div className="space-y-3 mb-4">
                {addresses.map((addr) => (
                  <label
                    key={addr._id}
                    className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition ${
                      selectedAddressId === addr._id
                        ? 'border-brand-600 bg-brand-50/40 ring-2 ring-brand-100'
                        : 'border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="deliveryAddress"
                      checked={selectedAddressId === addr._id}
                      onChange={() => setSelectedAddressId(addr._id)}
                      className="mt-1 text-brand-600 focus:ring-brand-500"
                    />
                    <div className="flex-1 text-sm">
                      <div className="flex items-center gap-2">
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
                  </label>
                ))}
              </div>
            )}

            {showNewAddressForm && (
              <form onSubmit={handleSaveAddress} className="pt-4 border-t border-stone-100 space-y-3">
                <h3 className="text-sm font-semibold text-stone-800">Add a New Address</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Full Name *"
                    value={newAddress.fullName}
                    onChange={(e) => setNewAddress((p) => ({ ...p, fullName: e.target.value }))}
                    className="px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:border-brand-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Phone Number *"
                    value={newAddress.phone}
                    onChange={(e) => setNewAddress((p) => ({ ...p, phone: e.target.value }))}
                    className="px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <input
                  type="text"
                  required
                  placeholder="Address Line 1 (House / Street) *"
                  value={newAddress.line1}
                  onChange={(e) => setNewAddress((p) => ({ ...p, line1: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:border-brand-500 focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Address Line 2 (Landmark / Apt)"
                  value={newAddress.line2}
                  onChange={(e) => setNewAddress((p) => ({ ...p, line2: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:border-brand-500 focus:outline-none"
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="City *"
                    value={newAddress.city}
                    onChange={(e) => setNewAddress((p) => ({ ...p, city: e.target.value }))}
                    className="px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:border-brand-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    placeholder="State *"
                    value={newAddress.state}
                    onChange={(e) => setNewAddress((p) => ({ ...p, state: e.target.value }))}
                    className="px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:border-brand-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Pincode *"
                    value={newAddress.pincode}
                    onChange={(e) => setNewAddress((p) => ({ ...p, pincode: e.target.value }))}
                    className="px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingAddress}
                  className="px-4 py-2.5 rounded-xl bg-obsidian-900 text-white text-xs font-semibold hover:bg-obsidian-800 disabled:opacity-50 transition"
                >
                  {savingAddress ? 'Saving Address...' : 'Save Delivery Address'}
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-stone-900">Order Summary</h2>
              <Link to="/cart" className="text-xs font-semibold text-brand-700 hover:underline">
                Edit Bag
              </Link>
            </div>

            <div className="divide-y divide-stone-100 max-h-72 overflow-y-auto pr-1">
              {items.map((item) => {
                const variantLabel = [item.variant?.size, item.variant?.color]
                  .filter(Boolean)
                  .join(' • ');
                return (
                  <div key={item._id} className="py-3 flex items-center gap-3">
                    <img
                      src={getImageUrl(item.product.images?.[0])}
                      alt={item.product.name}
                      className="w-14 h-12 rounded-lg object-cover bg-stone-100 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-stone-900 truncate">
                        {item.product.name}
                      </p>
                      <p className="text-xs text-stone-500">
                        Qty: {item.quantity}
                        {variantLabel ? ` • ${variantLabel}` : ''}
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-stone-900">
                      {formatPrice(item.lineTotal)}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="space-y-2 text-sm border-t border-stone-100 pt-4">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal</span>
                <span>{formatPrice(summary.subtotal)}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Shipping</span>
                <span>{summary.shipping === 0 ? 'FREE' : formatPrice(summary.shipping)}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Tax (10%)</span>
                <span>{formatPrice(summary.tax)}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-stone-900 pt-2 border-t border-stone-100">
                <span>Payable Total</span>
                <span>{formatPrice(summary.total)}</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-yellow-50 border border-yellow-200 flex items-start gap-2.5 text-xs text-yellow-900">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-yellow-700" />
              <span>
                Next step uses our clearly labelled <strong>TEST PAYMENT</strong> gateway. No real credit/debit card details are ever collected.
              </span>
            </div>

            <button
              type="button"
              onClick={handleProceedToPayment}
              disabled={placingOrder || !selectedAddressId}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 disabled:opacity-50 transition shadow-sm"
            >
              {placingOrder ? 'Validating Stock & Creating Order...' : 'Proceed to Test Payment'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default CheckoutPage;
