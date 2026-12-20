import React, { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Check,
  Database,
  Eye,
  EyeOff,
  LogIn,
  LogOut,
  Package,
  Plus,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  PRIMARY_ADMIN_EMAIL,
  signInWithGoogle,
  signOutAccount,
} from '../lib/firebase';
import {
  ORDER_STAGE_LABELS,
  type OrderRecord,
  type StoreReview,
  checkIsAdmin,
  deleteOrderAtomic,
  deleteProductDoc,
  deleteReviewDoc,
  fetchAdminOrders,
  fetchAdminReviews,
  fetchPublicProducts,
  saveOrderAtomic,
  saveProductDoc,
  seedStarterData,
  setReviewApproval,
} from '../lib/storeService';
import type { Product, ProductCategory } from '../data/products';

interface AdminPanelProps {
  open: boolean;
  user: User | null;
  onClose: () => void;
  onDataChanged: () => void;
  onNotify: (msg: string) => void;
}

type AdminTab = 'orders' | 'products' | 'reviews';

const PRODUCT_CATEGORIES: Exclude<ProductCategory, 'All'>[] = [
  'Macrame Shelves',
  'Plant Hangers',
  'Wall Mirrors & Swings',
  'Organizers',
  'Jute & Table Decor',
];

export const AdminPanel: React.FC<AdminPanelProps> = ({
  open,
  user,
  onClose,
  onDataChanged,
  onNotify,
}) => {
  const [tab, setTab] = useState<AdminTab>('orders');
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingRole, setCheckingRole] = useState(false);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [products, setProducts] = useState<(Product & { inStock?: boolean })[]>([]);
  const [reviews, setReviews] = useState<StoreReview[]>([]);

  // Order create/edit form
  const [newOrderRef, setNewOrderRef] = useState('DT-');
  const [orderName, setOrderName] = useState('');
  const [orderPhone, setOrderPhone] = useState('');
  const [orderItem, setOrderItem] = useState('Macrame Hanging Shelf');
  const [orderSpecs, setOrderSpecs] = useState('Two Tier (18 in) · Natural Cream · Qty: 1');
  const [orderArea, setOrderArea] = useState('Inside Dhaka');
  const [orderCourier, setOrderCourier] = useState('Direct Doorstep Rider · COD');
  const [orderExpected, setOrderExpected] = useState('Est. dispatch in 3 days');
  const [orderStep, setOrderStep] = useState(0);
  const [orderNote, setOrderNote] = useState('');

  // Product create form
  const [prodName, setProdName] = useState('');
  const [prodBn, setProdBn] = useState('');
  const [prodCat, setProdCat] = useState<Exclude<ProductCategory, 'All'>>('Macrame Shelves');
  const [prodSub, setProdSub] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodMat, setProdMat] = useState('100% Cotton Cord');
  const [prodSizes, setProdSizes] = useState('Standard, Large, Custom Size');
  const [prodTag, setProdTag] = useState('');
  const [prodImg, setProdImg] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [ordList, prodList, revList] = await Promise.all([
        fetchAdminOrders(),
        fetchPublicProducts(),
        fetchAdminReviews(),
      ]);
      setOrders(ordList);
      setProducts(prodList);
      setReviews(revList);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load admin records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    let active = true;
    const verify = async () => {
      if (!user) {
        setIsAdmin(false);
        return;
      }
      setCheckingRole(true);
      const allowed = await checkIsAdmin(user);
      if (!active) return;
      setIsAdmin(allowed);
      setCheckingRole(false);
      if (allowed) {
        void loadAll();
      }
    };
    void verify();
    return () => {
      active = false;
    };
  }, [open, user, loadAll]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSignIn = async () => {
    setError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in cancelled.');
    }
  };

  const handleSeed = async () => {
    if (!user) return;
    setBusy(true);
    setError(null);
    try {
      const counts = await seedStarterData(user.uid);
      onNotify(
        `Seeded ${counts.products} products, ${counts.orders} orders, and ${counts.reviews} reviews.`
      );
      await loadAll();
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Seeding failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOrderRef.trim() || !orderName.trim() || !orderPhone.trim() || !orderItem.trim()) {
      setError('Please fill in order code, customer name, phone, and item.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await saveOrderAtomic({
        ref: newOrderRef,
        customerName: orderName,
        phone: orderPhone,
        item: orderItem,
        specs: orderSpecs,
        deliveryArea: orderArea,
        courier: orderCourier,
        expectedDate: orderExpected,
        currentStep: orderStep,
        statusNote: orderNote,
        isNew: true,
      });
      setNewOrderRef(`DT-${Math.floor(2050 + Math.random() * 800)}`);
      setOrderName('');
      setOrderPhone('');
      setOrderNote('');
      onNotify('Order saved and synced to live tracking.');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save order.');
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateOrderStage = async (order: OrderRecord, nextStep: number) => {
    setBusy(true);
    setError(null);
    try {
      await saveOrderAtomic({
        ...order,
        currentStep: nextStep,
        isNew: false,
      });
      onNotify(`${order.ref} moved to "${ORDER_STAGE_LABELS[nextStep]}".`);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update status.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteOrder = async (ref: string) => {
    setBusy(true);
    try {
      await deleteOrderAtomic(ref);
      onNotify(`Order ${ref} deleted.`);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete order.');
    } finally {
      setBusy(false);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName.trim() || !prodBn.trim() || !prodSub.trim()) {
      setError('Please enter English name, Bengali name, and short subtitle.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await saveProductDoc({
        name: prodName,
        bengaliName: prodBn,
        category: prodCat,
        subtitle: prodSub,
        description: prodDesc || prodSub,
        material: prodMat,
        sizeOptions: prodSizes.split(',').map((s) => s.trim()).filter(Boolean),
        tag: prodTag || undefined,
        image: prodImg || undefined,
        inStock: true,
        isNew: true,
      });
      setProdName('');
      setProdBn('');
      setProdSub('');
      setProdDesc('');
      setProdTag('');
      setProdImg('');
      onNotify('New product added to Dream Touch catalog.');
      await loadAll();
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add product.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleProductStock = async (product: Product & { inStock?: boolean }) => {
    setBusy(true);
    try {
      await saveProductDoc({
        id: product.id,
        name: product.name,
        bengaliName: product.bengaliName,
        category: product.category,
        subtitle: product.subtitle,
        description: product.description,
        material: product.material,
        sizeOptions: product.sizeOptions,
        tag: product.tag,
        image: product.image,
        illustration: product.illustration,
        inStock: !(product.inStock ?? true),
        isNew: false,
      });
      onNotify(`${product.name} availability updated.`);
      await loadAll();
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    setBusy(true);
    try {
      await deleteProductDoc(id);
      onNotify(`${name} removed from catalog.`);
      await loadAll();
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleReview = async (rev: StoreReview) => {
    setBusy(true);
    try {
      await setReviewApproval(rev.id, !rev.approved);
      onNotify(rev.approved ? 'Review hidden from storefront.' : 'Review approved and published.');
      await loadAll();
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteReview = async (id: string) => {
    setBusy(true);
    try {
      await deleteReviewDoc(id);
      onNotify('Review deleted.');
      await loadAll();
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-5 bg-footer/65 backdrop-blur-xs animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Dream Touch Admin Panel"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl h-full sm:h-[88vh] bg-linen border border-line sm:rounded-xl shadow-2xl flex flex-col overflow-hidden animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="px-5 sm:px-7 py-4 bg-cream border-b border-line flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShieldCheck className="w-5 h-5 text-brand shrink-0" />
            <h2 className="font-serif text-2xl font-semibold text-charcoal truncate">
              Dream Touch Admin
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {user && (
              <button
                type="button"
                onClick={() => void signOutAccount()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-line bg-linen text-xs font-medium text-charcoal hover:border-brand/40 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close admin panel"
              className="w-9 h-9 inline-flex items-center justify-center rounded-full border border-line bg-linen text-charcoal hover:bg-sand cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Auth Gate */}
        {!user ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <ShieldCheck className="w-10 h-10 text-brand mb-3" strokeWidth={1.5} />
            <h3 className="font-serif text-2xl font-semibold text-charcoal mb-2">
              Admin Sign-In Required
            </h3>
            <p className="text-sm text-ink-muted max-w-md mb-6">
              Sign in with your authorized Google account ({PRIMARY_ADMIN_EMAIL})
              to manage live order tracking statuses, catalog products, and
              customer reviews.
            </p>
            <button
              type="button"
              onClick={handleSignIn}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-brand text-linen text-sm font-semibold hover:bg-brand-dark cursor-pointer transition-colors"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign in with Google</span>
            </button>
            {error && (
              <p role="alert" className="mt-4 text-xs text-brand-dark">
                {error}
              </p>
            )}
          </div>
        ) : checkingRole ? (
          <div className="flex-1 flex items-center justify-center text-sm text-ink-muted">
            Verifying admin access…
          </div>
        ) : !isAdmin ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <h3 className="font-serif text-2xl font-semibold text-charcoal mb-2">
              Access Restricted
            </h3>
            <p className="text-sm text-ink-muted max-w-md mb-5">
              You are signed in as <strong>{user.email}</strong>. Only authorized
              Dream Touch admins can edit orders, products, or approve reviews.
            </p>
            <button
              type="button"
              onClick={() => void signOutAccount()}
              className="px-5 py-2.5 rounded-md border border-line bg-cream text-sm font-medium text-charcoal hover:bg-sand cursor-pointer"
            >
              Switch Account
            </button>
          </div>
        ) : (
          <>
            {/* Navigation Tabs + Quick Actions */}
            <div className="px-5 sm:px-7 py-3 border-b border-line bg-linen flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-1.5">
                {(
                  [
                    { id: 'orders', label: 'Orders', count: orders.length, icon: Package },
                    { id: 'products', label: 'Products', count: products.length, icon: ShoppingBag },
                    { id: 'reviews', label: 'Reviews', count: reviews.length, icon: Star },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTab(item.id)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                        active
                          ? 'bg-brand text-linen'
                          : 'text-ink-muted hover:text-charcoal hover:bg-sand/50'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{item.label}</span>
                      <span className="tabular-nums opacity-80">({item.count})</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleSeed}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-brand/35 bg-brand-soft text-brand text-xs font-semibold hover:bg-brand/15 cursor-pointer disabled:opacity-50"
                >
                  <Database className="w-3.5 h-3.5" />
                  <span>Seed Starter Data</span>
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void loadAll()}
                  aria-label="Refresh admin data"
                  className="w-8 h-8 inline-flex items-center justify-center rounded-md border border-line bg-cream text-charcoal hover:bg-sand cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="mx-5 sm:mx-7 mt-4 px-4 py-2.5 rounded-md bg-brand-soft border border-brand/30 text-xs text-brand-dark"
              >
                {error}
              </div>
            )}

            {/* Main Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6">
              {tab === 'orders' && (
                <>
                  <form
                    onSubmit={handleCreateOrder}
                    className="bg-cream border border-line rounded-lg p-5 space-y-3"
                  >
                    <h3 className="font-serif text-xl font-semibold text-charcoal">
                      Add New Order for Live Tracking
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        placeholder="Code (e.g., DT-2045)"
                        value={newOrderRef}
                        onChange={(e) => setNewOrderRef(e.target.value)}
                        className="px-3 py-2 rounded-md border border-line bg-linen text-xs text-charcoal"
                      />
                      <input
                        placeholder="Customer Name"
                        value={orderName}
                        onChange={(e) => setOrderName(e.target.value)}
                        className="px-3 py-2 rounded-md border border-line bg-linen text-xs text-charcoal"
                      />
                      <input
                        placeholder="Phone (private)"
                        value={orderPhone}
                        onChange={(e) => setOrderPhone(e.target.value)}
                        className="px-3 py-2 rounded-md border border-line bg-linen text-xs text-charcoal"
                      />
                      <input
                        placeholder="Product Name"
                        value={orderItem}
                        onChange={(e) => setOrderItem(e.target.value)}
                        className="px-3 py-2 rounded-md border border-line bg-linen text-xs text-charcoal"
                      />
                      <input
                        placeholder="Specs (Size, color, qty)"
                        value={orderSpecs}
                        onChange={(e) => setOrderSpecs(e.target.value)}
                        className="px-3 py-2 rounded-md border border-line bg-linen text-xs text-charcoal"
                      />
                      <select
                        value={orderStep}
                        onChange={(e) => setOrderStep(Number(e.target.value))}
                        className="px-3 py-2 rounded-md border border-line bg-linen text-xs text-charcoal"
                      >
                        {ORDER_STAGE_LABELS.map((label, idx) => (
                          <option key={label} value={idx}>
                            {idx + 1}. {label}
                          </option>
                        ))}
                      </select>
                      <input
                        placeholder="Delivery Area"
                        value={orderArea}
                        onChange={(e) => setOrderArea(e.target.value)}
                        className="px-3 py-2 rounded-md border border-line bg-linen text-xs text-charcoal"
                      />
                      <input
                        placeholder="Courier & Payment"
                        value={orderCourier}
                        onChange={(e) => setOrderCourier(e.target.value)}
                        className="px-3 py-2 rounded-md border border-line bg-linen text-xs text-charcoal"
                      />
                      <input
                        placeholder="Expected Date"
                        value={orderExpected}
                        onChange={(e) => setOrderExpected(e.target.value)}
                        className="px-3 py-2 rounded-md border border-line bg-linen text-xs text-charcoal"
                      />
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        placeholder="Public studio note (no phone/address)"
                        value={orderNote}
                        onChange={(e) => setOrderNote(e.target.value)}
                        className="flex-1 px-3 py-2 rounded-md border border-line bg-linen text-xs text-charcoal"
                      />
                      <button
                        type="submit"
                        disabled={busy}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-brand text-linen text-xs font-semibold hover:bg-brand-dark cursor-pointer whitespace-nowrap disabled:opacity-50"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Save Order</span>
                      </button>
                    </div>
                  </form>

                  <div className="space-y-3">
                    {orders.length === 0 ? (
                      <p className="text-sm text-ink-muted py-8 text-center">
                        No orders in Firestore yet. Add one above or click “Seed Starter Data”.
                      </p>
                    ) : (
                      orders.map((order) => (
                        <div
                          key={order.ref}
                          className="bg-cream/65 border border-line rounded-lg p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                        >
                          <div className="min-w-0">
                            <p className="text-xs text-ink-muted tabular-nums">
                              <strong className="text-brand">{order.ref}</strong> · {order.customerName} · {order.phone}
                            </p>
                            <p className="font-serif text-lg font-semibold text-charcoal leading-tight">
                              {order.item}
                            </p>
                            <p className="text-xs text-ink-muted">
                              {order.specs} · {order.deliveryArea}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <select
                              aria-label={`Stage for ${order.ref}`}
                              value={order.currentStep}
                              disabled={busy}
                              onChange={(e) =>
                                void handleUpdateOrderStage(order, Number(e.target.value))
                              }
                              className="px-3 py-1.5 rounded-md border border-line bg-linen text-xs font-medium text-charcoal"
                            >
                              {ORDER_STAGE_LABELS.map((label, idx) => (
                                <option key={label} value={idx}>
                                  {label}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              disabled={busy}
                              aria-label={`Delete ${order.ref}`}
                              onClick={() => void handleDeleteOrder(order.ref)}
                              className="w-8 h-8 inline-flex items-center justify-center rounded-md border border-line bg-linen text-ink-muted hover:text-brand cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </>
              )}

              {tab === 'products' && (
                <>
                  <form
                    onSubmit={handleCreateProduct}
                    className="bg-cream border border-line rounded-lg p-5 space-y-3"
                  >
                    <h3 className="font-serif text-xl font-semibold text-charcoal">
                      Add New Catalog Product
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        placeholder="English Name"
                        value={prodName}
                        onChange={(e) => setProdName(e.target.value)}
                        className="px-3 py-2 rounded-md border border-line bg-linen text-xs text-charcoal"
                      />
                      <input
                        placeholder="Bengali Name (বাংলা নাম)"
                        value={prodBn}
                        onChange={(e) => setProdBn(e.target.value)}
                        className="px-3 py-2 rounded-md border border-line bg-linen text-xs text-charcoal"
                      />
                      <select
                        value={prodCat}
                        onChange={(e) => setProdCat(e.target.value as Exclude<ProductCategory, 'All'>)}
                        className="px-3 py-2 rounded-md border border-line bg-linen text-xs text-charcoal"
                      >
                        {PRODUCT_CATEGORIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                      <input
                        placeholder="Short Subtitle"
                        value={prodSub}
                        onChange={(e) => setProdSub(e.target.value)}
                        className="px-3 py-2 rounded-md border border-line bg-linen text-xs text-charcoal"
                      />
                      <input
                        placeholder="Material (e.g., 100% Cotton)"
                        value={prodMat}
                        onChange={(e) => setProdMat(e.target.value)}
                        className="px-3 py-2 rounded-md border border-line bg-linen text-xs text-charcoal"
                      />
                      <input
                        placeholder="Sizes (comma separated)"
                        value={prodSizes}
                        onChange={(e) => setProdSizes(e.target.value)}
                        className="px-3 py-2 rounded-md border border-line bg-linen text-xs text-charcoal"
                      />
                      <input
                        placeholder="Optional Tag (e.g., New)"
                        value={prodTag}
                        onChange={(e) => setProdTag(e.target.value)}
                        className="px-3 py-2 rounded-md border border-line bg-linen text-xs text-charcoal"
                      />
                      <input
                        placeholder="Photo URL (https:// or /src/...)"
                        value={prodImg}
                        onChange={(e) => setProdImg(e.target.value)}
                        className="sm:col-span-2 px-3 py-2 rounded-md border border-line bg-linen text-xs text-charcoal"
                      />
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        placeholder="Description"
                        value={prodDesc}
                        onChange={(e) => setProdDesc(e.target.value)}
                        className="flex-1 px-3 py-2 rounded-md border border-line bg-linen text-xs text-charcoal"
                      />
                      <button
                        type="submit"
                        disabled={busy}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-brand text-linen text-xs font-semibold hover:bg-brand-dark cursor-pointer whitespace-nowrap disabled:opacity-50"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Product</span>
                      </button>
                    </div>
                  </form>

                  <div className="space-y-2.5">
                    {products.length === 0 ? (
                      <p className="text-sm text-ink-muted py-8 text-center">
                        No products in Firestore yet. Click “Seed Starter Data” to import your 7 catalog pieces.
                      </p>
                    ) : (
                      products.map((prod) => (
                        <div
                          key={prod.id}
                          className="bg-cream/65 border border-line rounded-lg p-4 flex items-center justify-between gap-4"
                        >
                          <div className="min-w-0">
                            <p className="font-serif text-lg font-semibold text-charcoal leading-tight">
                              {prod.name}{' '}
                              <span className="font-sans text-xs font-normal text-jute-dark">
                                · {prod.bengaliName}
                              </span>
                            </p>
                            <p className="text-xs text-ink-muted">
                              {prod.category} · {prod.inStock === false ? 'Paused' : 'Available'}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleToggleProductStock(prod)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-line bg-linen text-xs font-medium text-charcoal hover:border-brand/40 cursor-pointer"
                            >
                              {prod.inStock === false ? (
                                <>
                                  <Eye className="w-3.5 h-3.5 text-brand" />
                                  <span>Enable</span>
                                </>
                              ) : (
                                <>
                                  <EyeOff className="w-3.5 h-3.5 text-ink-muted" />
                                  <span>Pause</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              aria-label={`Delete ${prod.name}`}
                              onClick={() => void handleDeleteProduct(prod.id, prod.name)}
                              className="w-8 h-8 inline-flex items-center justify-center rounded-md border border-line bg-linen text-ink-muted hover:text-brand cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </>
              )}

              {tab === 'reviews' && (
                <div className="space-y-3">
                  {reviews.length === 0 ? (
                    <p className="text-sm text-ink-muted py-8 text-center">
                      No reviews in Firestore yet. Click “Seed Starter Data” to import your 3 featured buyer reviews.
                    </p>
                  ) : (
                    reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="bg-cream/65 border border-line rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="min-w-0">
                          <p className="text-xs text-ink-muted">
                            <strong className="text-charcoal">{rev.name}</strong> · {rev.location} · {rev.rating}/5 ·{' '}
                            <span className={rev.approved ? 'text-brand font-semibold' : 'text-jute-dark font-semibold'}>
                              {rev.approved ? 'Published' : 'Pending Approval'}
                            </span>
                          </p>
                          <p className="text-sm text-charcoal mt-1 leading-relaxed">
                            “{rev.quote}”
                          </p>
                          <p className="text-xs text-ink-muted mt-0.5">{rev.item}</p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleToggleReview(rev)}
                            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                              rev.approved
                                ? 'border border-line bg-linen text-charcoal'
                                : 'bg-brand text-linen hover:bg-brand-dark'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>{rev.approved ? 'Hide' : 'Approve'}</span>
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            aria-label={`Delete review by ${rev.name}`}
                            onClick={() => void handleDeleteReview(rev.id)}
                            className="w-8 h-8 inline-flex items-center justify-center rounded-md border border-line bg-linen text-ink-muted hover:text-brand cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
