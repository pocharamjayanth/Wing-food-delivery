import { useEffect, useMemo, useState } from 'react';
import AuthModal from './AuthModal';
import {
  fetchRestaurants,
  fetchRestaurantBySlug,
  placeOrder,
  fetchOrders,
} from './api';

const ORDER_STEPS = ['Placed', 'Preparing', 'Out for Delivery', 'Delivered'];

export default function App() {
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [orders, setOrders] = useState([]);
  const [view, setView] = useState('home'); // 'home' | 'menu' | 'orders'
  const [cart, setCart] = useState({});
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [search, setSearch] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [selectedCuisine, setSelectedCuisine] = useState('All');
  const [sortBy, setSortBy] = useState('recommended');
  const [paymentMethod, setPaymentMethod] = useState('cod');

  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null); // { message, type: 'success' | 'error' }

  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('wing_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [showAuth, setShowAuth] = useState(false);

  function showToast(message, type = 'success') {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3500);
  }

  function handleLogout() {
    localStorage.removeItem('wing_token');
    localStorage.removeItem('wing_user');
    setUser(null);
    showToast('Signed out successfully');
  }

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchRestaurants({ search, vegOnly })
      .then((data) => {
        if (active) {
          setRestaurants(data);
          setError('');
        }
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, vegOnly]);

  async function openMenu(slug) {
    setLoading(true);
    try {
      const data = await fetchRestaurantBySlug(slug);
      setSelectedRestaurant(data);
      setView('menu');
      setError('');
    } catch (err) {
      setError(err.message);
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  async function openOrders() {
    setLoading(true);
    setIsCartOpen(false);
    try {
      const data = await fetchOrders();
      setOrders(data);
      setView('orders');
      setError('');
    } catch (err) {
      setError(err.message);
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  function addToCart(dish, restaurantName) {
    setCart((prev) => {
      const existing = prev[dish.dishId];
      const nextQty = existing ? existing.qty + 1 : 1;
      return {
        ...prev,
        [dish.dishId]: { ...dish, qty: nextQty, restaurantName },
      };
    });
  }

  function removeFromCart(dishId) {
    setCart((prev) => {
      const existing = prev[dishId];
      if (!existing) return prev;
      if (existing.qty <= 1) {
        const updated = { ...prev };
        delete updated[dishId];
        return updated;
      }
      return {
        ...prev,
        [dishId]: { ...existing, qty: existing.qty - 1 },
      };
    });
  }

  function formatPaymentLabel(method) {
    if (method === 'upi') return 'UPI';
    if (method === 'card') return 'Card';
    return 'Cash on Delivery';
  }

  // Dynamic cuisine chips from loaded restaurants
  const cuisines = useMemo(() => {
    const set = new Set(['All']);
    restaurants.forEach((r) => {
      (r.cuisines || []).forEach((c) => set.add(c));
    });
    return Array.from(set);
  }, [restaurants]);

  // Filtered and sorted restaurants
  const filteredRestaurants = useMemo(() => {
    let list = [...restaurants];
    if (selectedCuisine !== 'All') {
      list = list.filter((r) => (r.cuisines || []).includes(selectedCuisine));
    }
    if (sortBy === 'rating') {
      list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortBy === 'fastest') {
      list.sort((a, b) => (a.etaMin || 0) - (b.etaMin || 0));
    } else if (sortBy === 'deliveryFee') {
      list.sort((a, b) => (a.deliveryFee || 0) - (b.deliveryFee || 0));
    }
    return list;
  }, [restaurants, selectedCuisine, sortBy]);

  // Cart calculations
  const cartItems = Object.values(cart);
  const cartCount = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const cartSubtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const cartTax = Math.round(cartSubtotal * 0.05);
  const cartDeliveryFee =
    cartItems.length > 0 ? (selectedRestaurant?.deliveryFee ?? 25) : 0;
  const cartGrandTotal = cartSubtotal + cartTax + cartDeliveryFee;

  // Orders KPI metrics
  const totalSpent = orders.reduce((sum, o) => sum + (o.total || 0), 0);
  const activeOrdersCount = orders.filter((o) => o.status !== 'Delivered').length;

  async function handleCheckout() {
    if (!user) {
      setIsCartOpen(false);
      setShowAuth(true);
      showToast('Please sign in to place your order', 'error');
      return;
    }
    setPlacingOrder(true);
    try {
      const saved = await placeOrder({
        restaurantId: selectedRestaurant?._id,
        items: cartItems,
        customerName: user?.name || 'Wing Customer',
        paymentMethod,
      });
      setCart({});
      setIsCartOpen(false);
      showToast(
        `Order #${saved.orderNumber} placed! (${formatPaymentLabel(saved.paymentMethod)})`
      );
      openOrders();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setPlacingOrder(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50/70 via-rose-50/40 to-amber-50/50 pb-28 text-slate-900">
      {/* Floating Toast Notification */}
      {toast && (
        <div
          className={`fixed right-5 top-20 z-50 flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-semibold text-white shadow-xl backdrop-blur-md transition ${
            toast.type === 'error'
              ? 'bg-gradient-to-r from-rose-600 to-red-500 shadow-rose-500/30'
              : 'bg-gradient-to-r from-emerald-600 to-teal-500 shadow-emerald-500/30'
          }`}
        >
          <span>{toast.message}</span>
          <button
            onClick={() => setToast(null)}
            className="ml-2 text-xs text-white/80 hover:text-white"
          >
            ✕
          </button>
        </div>
      )}

      {/* Glassmorphism Header */}
      <header className="sticky top-0 z-30 border-b border-orange-100/80 bg-white/80 shadow-sm shadow-orange-100/40 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-3.5">
          <button
            onClick={() => {
              setSelectedRestaurant(null);
              setView('home');
            }}
            className="flex items-center gap-2.5"
          >
            <span className="bg-gradient-to-r from-orange-600 via-rose-500 to-amber-500 bg-clip-text text-2xl font-black tracking-tight text-transparent">
              Wing
            </span>
            <span className="rounded-full border border-orange-200 bg-gradient-to-r from-orange-50 to-amber-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-orange-700">
              Indiranagar
            </span>
          </button>

          <div className="flex flex-1 items-center justify-end gap-3">
            {view === 'home' && (
              <div className="hidden flex-1 items-center gap-2 sm:flex sm:max-w-md">
                <input
                  type="text"
                  placeholder="Search restaurants or dishes..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-orange-200/80 bg-white/90 px-3.5 py-2 text-sm shadow-inner shadow-orange-50 transition focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200"
                />
                <button
                  onClick={() => setVegOnly((v) => !v)}
                  className={`whitespace-nowrap rounded-xl border px-3.5 py-2 text-sm font-semibold transition ${
                    vegOnly
                      ? 'border-emerald-600 bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-500/25'
                      : 'border-emerald-200 bg-white/90 text-emerald-700 hover:bg-emerald-50'
                  }`}
                >
                  Pure Veg
                </button>
              </div>
            )}

            <button
              onClick={() => setIsCartOpen(true)}
              className="relative whitespace-nowrap rounded-xl border border-orange-200 bg-white/90 px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:border-orange-300 hover:bg-orange-50"
            >
              Cart
              {cartCount > 0 && (
                <span className="ml-1.5 rounded-full bg-gradient-to-r from-orange-500 to-rose-500 px-2 py-0.5 text-[11px] font-bold text-white shadow-sm">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              onClick={openOrders}
              className={`whitespace-nowrap rounded-xl border px-3.5 py-2 text-sm font-semibold transition ${
                view === 'orders'
                  ? 'border-transparent bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-md shadow-orange-500/25'
                  : 'border-orange-200 bg-white/90 text-slate-700 hover:border-orange-300 hover:bg-orange-50'
              }`}
            >
              My Orders
            </button>

            {user ? (
              <div className="flex items-center gap-2">
                <span className="hidden rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 sm:inline">
                  Hi, {user.name}
                </span>
                <button
                  onClick={handleLogout}
                  className="whitespace-nowrap rounded-xl border border-slate-200 bg-white/90 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowAuth(true)}
                className="whitespace-nowrap rounded-xl bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 px-4 py-2 text-sm font-bold text-white shadow-md shadow-orange-500/25 transition hover:brightness-105"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        {error && (
          <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-sm font-medium text-rose-700 shadow-sm">
            {error}
          </div>
        )}

        {/* Skeleton Loader */}
        {loading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="overflow-hidden rounded-3xl border border-white/80 bg-white/80 shadow-sm"
              >
                <div className="h-44 w-full animate-pulse bg-gradient-to-r from-orange-100 via-rose-50 to-amber-100" />
                <div className="space-y-3 p-5">
                  <div className="h-5 w-2/3 animate-pulse rounded-lg bg-slate-200/80" />
                  <div className="h-4 w-1/2 animate-pulse rounded-lg bg-slate-100" />
                  <div className="h-3 w-1/3 animate-pulse rounded-lg bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Orders View (Colorful KPI Cards + Clean Table + Progress Bar) */}
        {!loading && view === 'orders' && (
          <div>
            <button
              onClick={() => {
                setSelectedRestaurant(null);
                setView('home');
              }}
              className="mb-4 inline-flex items-center gap-1 rounded-full bg-white/80 px-3.5 py-1.5 text-xs font-bold text-orange-600 shadow-sm ring-1 ring-orange-100 transition hover:bg-orange-50"
            >
              ← Back to restaurants
            </button>

            <h2 className="mb-6 bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-3xl font-black tracking-tight text-transparent">
              My Orders
            </h2>

            {/* Colorful KPI Summary Cards */}
            {orders.length > 0 && (
              <div className="mb-7 grid gap-4 sm:grid-cols-3">
                <div className="rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-500 to-violet-600 p-5 text-white shadow-lg shadow-indigo-500/20">
                  <p className="text-xs font-bold uppercase tracking-wider text-indigo-100">
                    Total Orders
                  </p>
                  <p className="mt-2 text-3xl font-black">{orders.length}</p>
                </div>
                <div className="rounded-3xl border border-orange-100 bg-gradient-to-br from-orange-500 to-rose-500 p-5 text-white shadow-lg shadow-orange-500/20">
                  <p className="text-xs font-bold uppercase tracking-wider text-orange-100">
                    Active Orders
                  </p>
                  <p className="mt-2 text-3xl font-black">{activeOrdersCount}</p>
                </div>
                <div className="rounded-3xl border border-emerald-100 bg-gradient-to-br from-emerald-500 to-teal-600 p-5 text-white shadow-lg shadow-emerald-500/20">
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-100">
                    Total Spent
                  </p>
                  <p className="mt-2 text-3xl font-black">₹{totalSpent}</p>
                </div>
              </div>
            )}

            {orders.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-orange-200 bg-white/80 p-12 text-center shadow-sm">
                <p className="text-lg font-bold text-slate-800">No orders yet</p>
                <p className="mt-1 text-sm text-slate-500">
                  Explore Indiranagar&apos;s best spots and place your first order!
                </p>
                <button
                  onClick={() => setView('home')}
                  className="mt-5 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-orange-500/25 transition hover:brightness-105"
                >
                  Browse Restaurants
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-3xl border border-white/80 bg-white/90 shadow-lg shadow-orange-100/40 backdrop-blur-sm">
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="border-b border-orange-100 bg-gradient-to-r from-orange-50 via-rose-50/60 to-amber-50 text-xs font-bold uppercase tracking-wider text-slate-600">
                    <tr>
                      <th className="px-5 py-4">Order</th>
                      <th className="px-5 py-4">Items &amp; Total</th>
                      <th className="px-5 py-4">Payment</th>
                      <th className="px-5 py-4">Delivery Details</th>
                      <th className="px-5 py-4">Live Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-orange-50">
                    {orders.map((order) => {
                      const currentStepIdx = Math.max(
                        0,
                        ORDER_STEPS.indexOf(order.status || 'Placed')
                      );
                      return (
                        <tr
                          key={order._id}
                          className="align-top transition hover:bg-orange-50/40"
                        >
                          <td className="px-5 py-4">
                            <p className="font-bold text-slate-900">
                              {order.restaurantName}
                            </p>
                            <p className="mt-0.5 text-xs font-semibold text-orange-600">
                              #{order.orderNumber}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-400">
                              {new Date(order.createdAt).toLocaleString()}
                            </p>
                          </td>

                          <td className="px-5 py-4">
                            <ul className="space-y-0.5 text-slate-700">
                              {order.items.map((item) => (
                                <li key={item.dishId}>
                                  {item.name} × {item.qty}
                                </li>
                              ))}
                            </ul>
                            <p className="mt-2 font-extrabold text-slate-900">
                              ₹{order.total}
                            </p>
                            <p className="text-xs text-slate-400">
                              Sub ₹{order.subtotal} • Tax ₹{order.tax} • Del ₹
                              {order.deliveryFee}
                            </p>
                          </td>

                          <td className="px-5 py-4">
                            <p className="font-semibold text-slate-800">
                              {formatPaymentLabel(order.paymentMethod)}
                            </p>
                            <span
                              className={`mt-1.5 inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${
                                order.paymentStatus === 'Paid'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-amber-100 text-amber-700'
                              }`}
                            >
                              {order.paymentStatus || 'Pending'}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-xs text-slate-700">
                            <p>
                              <span className="font-bold text-slate-900">
                                Partner:
                              </span>{' '}
                              {order.deliveryPartner?.name || 'Assigning...'}
                            </p>
                            {order.deliveryPartner?.phone && (
                              <p className="text-slate-500">
                                {order.deliveryPartner.phone}
                              </p>
                            )}
                            <p className="mt-1.5">
                              <span className="font-bold text-slate-900">
                                ETA:
                              </span>{' '}
                              <span className="font-semibold text-indigo-600">
                                {order.estimatedDeliveryTime || '30-40 mins'}
                              </span>
                            </p>
                            <p className="mt-0.5">
                              <span className="font-bold text-slate-900">
                                Distance:
                              </span>{' '}
                              {order.distanceKm
                                ? `${order.distanceKm} km away`
                                : 'Calculating...'}
                            </p>
                          </td>

                          <td className="min-w-[190px] px-5 py-4">
                            <span className="inline-block rounded-full bg-gradient-to-r from-orange-100 to-rose-100 px-3 py-1 text-xs font-bold text-orange-700">
                              {order.status}
                            </span>
                            <div className="mt-3 flex items-center gap-1">
                              {ORDER_STEPS.map((step, idx) => (
                                <div
                                  key={step}
                                  title={step}
                                  className={`h-2 flex-1 rounded-full transition-all ${
                                    idx <= currentStepIdx
                                      ? 'bg-gradient-to-r from-orange-500 to-rose-500 shadow-sm'
                                      : 'bg-slate-200'
                                  }`}
                                />
                              ))}
                            </div>
                            <p className="mt-1 text-[11px] font-medium text-slate-400">
                              Step {currentStepIdx + 1} of {ORDER_STEPS.length}
                            </p>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Restaurant Menu View */}
        {!loading && view === 'menu' && selectedRestaurant && (
          <div>
            <button
              onClick={() => {
                setSelectedRestaurant(null);
                setView('home');
              }}
              className="mb-4 inline-flex items-center gap-1 rounded-full bg-white/80 px-3.5 py-1.5 text-xs font-bold text-orange-600 shadow-sm ring-1 ring-orange-100 transition hover:bg-orange-50"
            >
              ← Back to restaurants
            </button>

            <div className="mb-8 overflow-hidden rounded-3xl border border-white/80 bg-white/90 shadow-lg shadow-orange-100/50">
              <div className="relative">
                <img
                  src={selectedRestaurant.imageUrl}
                  alt={selectedRestaurant.name}
                  className="h-64 w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 via-slate-900/15 to-transparent" />
                <div className="absolute bottom-5 left-6 right-6 flex items-end justify-between gap-4 text-white">
                  <div>
                    <h2 className="text-3xl font-black tracking-tight drop-shadow">
                      {selectedRestaurant.name}
                    </h2>
                    <p className="mt-1 text-sm text-white/90">
                      {selectedRestaurant.cuisines.join(', ')} •{' '}
                      {selectedRestaurant.address}
                    </p>
                  </div>
                  <span className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-3.5 py-1.5 text-sm font-black text-white shadow-lg">
                    {selectedRestaurant.rating} ★
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap gap-3 p-5 text-xs font-bold">
                <span className="rounded-full bg-orange-50 px-3.5 py-1.5 text-orange-700 ring-1 ring-orange-100">
                  {selectedRestaurant.etaMin}-{selectedRestaurant.etaMax} mins
                </span>
                <span className="rounded-full bg-indigo-50 px-3.5 py-1.5 text-indigo-700 ring-1 ring-indigo-100">
                  Delivery ₹{selectedRestaurant.deliveryFee}
                </span>
              </div>
            </div>

            <h3 className="mb-5 text-2xl font-black tracking-tight text-slate-900">
              Menu
            </h3>
            <div className="grid gap-4 md:grid-cols-2">
              {selectedRestaurant.menu.map((dish) => {
                const qty = cart[dish.dishId]?.qty || 0;
                return (
                  <div
                    key={dish.dishId}
                    className="flex items-center justify-between gap-4 rounded-2xl border border-white/80 bg-white/90 p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-md hover:shadow-orange-100/60"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-block h-3.5 w-3.5 rounded-sm border-2 ${
                            dish.isVeg
                              ? 'border-emerald-600 bg-emerald-500'
                              : 'border-rose-600 bg-rose-500'
                          }`}
                          title={dish.isVeg ? 'Veg' : 'Non-Veg'}
                        />
                        <h4 className="font-bold text-slate-900">{dish.name}</h4>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-500">
                        {dish.description}
                      </p>
                      <p className="mt-2 text-base font-extrabold text-slate-900">
                        ₹{dish.price}
                      </p>
                    </div>

                    <div className="flex flex-col items-center gap-2">
                      {dish.imageUrl && (
                        <img
                          src={dish.imageUrl}
                          alt={dish.name}
                          className="h-20 w-20 rounded-2xl object-cover shadow-sm"
                        />
                      )}
                      {qty === 0 ? (
                        <button
                          onClick={() => addToCart(dish, selectedRestaurant.name)}
                          className="w-20 rounded-xl border border-orange-300 bg-orange-50 px-3 py-1.5 text-xs font-extrabold text-orange-600 transition hover:bg-gradient-to-r hover:from-orange-500 hover:to-rose-500 hover:text-white hover:shadow-sm"
                        >
                          ADD
                        </button>
                      ) : (
                        <div className="flex w-20 items-center justify-between rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 px-2.5 py-1.5 text-xs font-bold text-white shadow-md shadow-orange-500/25">
                          <button onClick={() => removeFromCart(dish.dishId)}>
                            -
                          </button>
                          <span>{qty}</span>
                          <button
                            onClick={() => addToCart(dish, selectedRestaurant.name)}
                          >
                            +
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Restaurant Discovery Grid */}
        {!loading && view === 'home' && (
          <div>
            {/* Aesthetic Multi-Gradient Hero Banner */}
            <div className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 p-8 text-white shadow-xl shadow-orange-500/20 sm:p-10">
              <div className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-white/15 blur-2xl" />
              <div className="pointer-events-none absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-amber-300/25 blur-2xl" />

              <div className="relative z-10">
                <h1 className="text-3xl font-black tracking-tight sm:text-5xl">
                  Craving something delicious?
                </h1>
                <p className="mt-3 max-w-xl text-sm text-orange-50 sm:text-base">
                  Fresh food from Indiranagar&apos;s top restaurants, delivered fast with live order tracking and Cash on Delivery.
                </p>
                <div className="mt-6 flex flex-wrap gap-2.5 text-xs font-bold">
                  <span className="rounded-full bg-white/20 px-3.5 py-1.5 ring-1 ring-white/30 backdrop-blur-md">
                    30-min avg ETA
                  </span>
                  <span className="rounded-full bg-white/20 px-3.5 py-1.5 ring-1 ring-white/30 backdrop-blur-md">
                    Cash on Delivery &amp; UPI
                  </span>
                  <span className="rounded-full bg-white/20 px-3.5 py-1.5 ring-1 ring-white/30 backdrop-blur-md">
                    Live Partner Tracking
                  </span>
                </div>
              </div>
            </div>

            {/* Cuisine Filter Chips & Sort */}
            <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                {cuisines.map((c) => (
                  <button
                    key={c}
                    onClick={() => setSelectedCuisine(c)}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                      selectedCuisine === c
                        ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-md shadow-orange-500/25'
                        : 'border border-orange-100 bg-white/90 text-slate-700 hover:border-orange-300 hover:bg-orange-50'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-xl border border-orange-200 bg-white/90 px-3.5 py-2 text-xs font-bold text-slate-700 shadow-sm focus:border-orange-500 focus:outline-none"
              >
                <option value="recommended">Sort: Recommended</option>
                <option value="rating">Highest Rated</option>
                <option value="fastest">Fastest Delivery</option>
                <option value="deliveryFee">Lowest Delivery Fee</option>
              </select>
            </div>

            {!error && filteredRestaurants.length === 0 && (
              <p className="rounded-2xl bg-white/80 p-8 text-center text-slate-500 shadow-sm">
                No restaurants match your filter.
              </p>
            )}

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredRestaurants.map((r) => (
                <div
                  key={r._id}
                  onClick={() => openMenu(r.slug)}
                  className="group cursor-pointer overflow-hidden rounded-3xl border border-white/80 bg-white/90 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-orange-200/50"
                >
                  <div className="relative h-48 w-full overflow-hidden">
                    <img
                      src={r.imageUrl}
                      alt={r.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 via-transparent to-transparent" />
                    <span className="absolute bottom-3 left-3 rounded-xl bg-white/95 px-3 py-1 text-xs font-extrabold text-slate-800 shadow-md backdrop-blur-sm">
                      {r.etaMin}-{r.etaMax} mins
                    </span>
                  </div>
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-lg font-extrabold text-slate-900 transition group-hover:text-orange-600">
                        {r.name}
                      </h3>
                      <span className="rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 px-2.5 py-0.5 text-xs font-extrabold text-white shadow-sm">
                        {r.rating} ★
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-slate-600">
                      {r.cuisines.join(', ')}
                    </p>
                    <p className="mt-3 inline-block rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-orange-700">
                      Delivery ₹{r.deliveryFee}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Bottom Sticky Cart Bar */}
      {cartCount > 0 && view !== 'orders' && !isCartOpen && (
        <div className="fixed bottom-5 left-1/2 z-20 flex w-[92%] max-w-2xl -translate-x-1/2 items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 px-6 py-4 text-white shadow-2xl shadow-orange-500/35">
          <div>
            <p className="text-sm font-black">
              {cartCount} {cartCount === 1 ? 'item' : 'items'} | ₹{cartSubtotal}
            </p>
            <p className="text-xs text-orange-50">
              Extra charges may apply • Tap to review &amp; pay
            </p>
          </div>
          <button
            onClick={() => setIsCartOpen(true)}
            className="rounded-xl bg-white px-5 py-2 text-sm font-extrabold text-rose-600 shadow-sm transition hover:scale-105 hover:bg-orange-50"
          >
            View Cart →
          </button>
        </div>
      )}

      {/* Slide-Over Cart Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-40 flex justify-end bg-slate-900/40 backdrop-blur-[2px]">
          <div className="flex h-full w-full max-w-md flex-col bg-white/95 shadow-2xl backdrop-blur-xl">
            <div className="flex items-center justify-between border-b border-orange-100 bg-gradient-to-r from-orange-50 to-rose-50 px-6 py-4">
              <h3 className="text-lg font-black text-slate-900">
                Your Cart ({cartCount})
              </h3>
              <button
                onClick={() => setIsCartOpen(false)}
                className="rounded-xl p-1.5 text-slate-500 transition hover:bg-white hover:text-slate-900"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4">
              {cartItems.length === 0 ? (
                <p className="py-12 text-center text-sm text-slate-500">
                  Your cart is empty.
                </p>
              ) : (
                <div className="space-y-6">
                  <ul className="divide-y divide-orange-50">
                    {cartItems.map((item) => (
                      <li
                        key={item.dishId}
                        className="flex items-center justify-between gap-3 py-3.5"
                      >
                        <div>
                          <p className="font-bold text-slate-900">{item.name}</p>
                          <p className="text-xs text-slate-500">
                            ₹{item.price} each
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="flex w-20 items-center justify-between rounded-xl border border-orange-300 bg-orange-50 px-2.5 py-1 text-xs font-extrabold text-orange-600">
                            <button onClick={() => removeFromCart(item.dishId)}>
                              -
                            </button>
                            <span>{item.qty}</span>
                            <button
                              onClick={() => addToCart(item, item.restaurantName)}
                            >
                              +
                            </button>
                          </div>
                          <span className="w-14 text-right text-sm font-extrabold text-slate-900">
                            ₹{item.price * item.qty}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Payment Method Selector Cards */}
                  <div>
                    <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Payment Method
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'cod', label: 'Cash (COD)' },
                        { id: 'upi', label: 'UPI' },
                        { id: 'card', label: 'Card' },
                      ].map((pm) => (
                        <button
                          key={pm.id}
                          onClick={() => setPaymentMethod(pm.id)}
                          className={`rounded-xl border px-3 py-2.5 text-xs font-extrabold transition ${
                            paymentMethod === pm.id
                              ? 'border-transparent bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-md shadow-orange-500/25'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-orange-200 hover:bg-orange-50'
                          }`}
                        >
                          {pm.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Bill Breakdown */}
                  <div className="space-y-2 rounded-2xl border border-orange-100 bg-gradient-to-br from-orange-50/70 to-amber-50/50 p-4 text-sm">
                    <div className="flex justify-between text-slate-600">
                      <span>Subtotal</span>
                      <span className="font-semibold">₹{cartSubtotal}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Taxes (5%)</span>
                      <span className="font-semibold">₹{cartTax}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Delivery Fee</span>
                      <span className="font-semibold">₹{cartDeliveryFee}</span>
                    </div>
                    <div className="flex justify-between border-t border-orange-200/70 pt-2.5 text-base font-black text-slate-900">
                      <span>Grand Total</span>
                      <span className="text-orange-600">₹{cartGrandTotal}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {cartItems.length > 0 && (
              <div className="border-t border-orange-100 p-6">
                <button
                  disabled={placingOrder}
                  onClick={handleCheckout}
                  className="w-full rounded-2xl bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 py-3.5 text-sm font-black text-white shadow-lg shadow-orange-500/30 transition hover:brightness-105 disabled:opacity-60"
                >
                  {placingOrder
                    ? 'Placing Order...'
                    : `Place Order • ₹${cartGrandTotal}`}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {showAuth && (
        <AuthModal
          onClose={() => setShowAuth(false)}
          onSuccess={(loggedInUser) => {
            setUser(loggedInUser);
            setShowAuth(false);
            showToast(`Welcome back, ${loggedInUser.name}!`);
          }}
        />
      )}
    </div>
  );
}