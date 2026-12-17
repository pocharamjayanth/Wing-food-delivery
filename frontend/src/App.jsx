import { useState, useMemo, useEffect } from "react";
import AuthModal from "./AuthModal";
// TODO: Match these imports to the exact exports in your frontend/src/api.js
// import { getRestaurants, placeOrderApi, getMyOrdersApi } from "./api";

const DEMO_RESTAURANTS = [
  {
    id: "r1",
    name: "Copper Chimney Kitchen",
    cuisine: "North Indian",
    rating: 4.6,
    deliveryTime: "25–30 min",
    pureVeg: false,
    costForTwo: 600,
    tag: "Bestseller",
    menu: [
      { id: "m1", name: "Butter Chicken Bowl", price: 320, veg: false, desc: "Creamy tomato gravy with saffron jeera rice." },
      { id: "m2", name: "Smoked Dal Makhani", price: 240, veg: true, desc: "Slow-cooked black lentils finished with white butter." },
      { id: "m3", name: "Garlic Butter Naan", price: 75, veg: true, desc: "Charred clay-oven flatbread with roasted garlic." },
    ],
  },
  {
    id: "r2",
    name: "Green Leaf Tiffins",
    cuisine: "South Indian",
    rating: 4.8,
    deliveryTime: "18–22 min",
    pureVeg: true,
    costForTwo: 300,
    tag: "Pure Veg",
    menu: [
      { id: "m4", name: "Ghee Roast Dosa", price: 140, veg: true, desc: "Crisp crepe served with coconut & ginger chutneys." },
      { id: "m5", name: "Filter Coffee Flask", price: 110, veg: true, desc: "Strong Kumbakonam decoction, serves 2." },
    ],
  },
  {
    id: "r3",
    name: "Deccan Dum House",
    cuisine: "Biryani",
    rating: 4.5,
    deliveryTime: "30–35 min",
    pureVeg: false,
    costForTwo: 550,
    tag: "Trending",
    menu: [
      { id: "m6", name: "Hyderabadi Chicken Dum Biryani", price: 290, veg: false, desc: "Long-grain basmati layered with caramelized onions & raita." },
      { id: "m7", name: "Subz Nizami Biryani", price: 250, veg: true, desc: "Spiced vegetables sealed in saffron rice." },
    ],
  },
];

const ORDER_STEPS = ["Placed", "Preparing", "Out for Delivery", "Delivered"];

export default function App() {
  const [view, setView] = useState("discover"); // discover | menu | orders
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("wing_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [showAuth, setShowAuth] = useState(false);

  const [restaurants, setRestaurants] = useState(DEMO_RESTAURANTS);
  const [selectedRestaurant, setSelectedRestaurant] = useState(DEMO_RESTAURANTS[0]);
  const [search, setSearch] = useState("");
  const [cuisineFilter, setCuisineFilter] = useState("All");
  const [vegOnly, setVegOnly] = useState(false);

  const [cart, setCart] = useState([]); // [{ id, name, price, veg, qty, restaurantName }]
  const [orders, setOrders] = useState([]);
  const [address, setAddress] = useState("100 Feet Road, Indiranagar");
  const [paymentMethod, setPaymentMethod] = useState("COD");

  // Optional: Load real restaurants from your backend on mount
  useEffect(() => {
    // getRestaurants().then((data) => { if (data?.length) setRestaurants(data); }).catch(() => {});
  }, []);

  const cuisines = useMemo(
    () => ["All", ...Array.from(new Set(restaurants.map((r) => r.cuisine)))],
    [restaurants]
  );

  const filteredRestaurants = useMemo(() => {
    return restaurants.filter((r) => {
      const matchesSearch =
        r.name.toLowerCase().includes(search.toLowerCase()) ||
        r.cuisine.toLowerCase().includes(search.toLowerCase());
      const matchesCuisine = cuisineFilter === "All" || r.cuisine === cuisineFilter;
      const matchesVeg = !vegOnly || r.pureVeg;
      return matchesSearch && matchesCuisine && matchesVeg;
    });
  }, [restaurants, search, cuisineFilter, vegOnly]);

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const deliveryFee = cart.length > 0 ? 35 : 0;
  const cartTotal = cartSubtotal + deliveryFee;

  const getItemQty = (id) => cart.find((i) => i.id === id)?.qty || 0;

  const addToCart = (item, restaurantName) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) => (i.id === item.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { ...item, qty: 1, restaurantName }];
    });
  };

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const handlePlaceOrder = () => {
    if (!cart.length) return;
    if (!user) {
      setShowAuth(true);
      return;
    }
    const newOrder = {
      id: `WNG-${Math.floor(1000 + Math.random() * 9000)}`,
      restaurantName: cart[0].restaurantName,
      items: cart,
      total: cartTotal,
      address,
      paymentMethod,
      status: "Placed",
      createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    setView("orders");
  };

  const advanceStatus = (orderId) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const idx = ORDER_STEPS.indexOf(o.status);
        return idx < ORDER_STEPS.length - 1 ? { ...o, status: ORDER_STEPS[idx + 1] } : o;
      })
    );
  };

  return (
    <div className="min-h-screen bg-wing-bg text-wing-ink flex flex-col">
      {/* Sticky Header */}
      <header className="sticky top-0 z-40 bg-wing-surface/95 backdrop-blur border-b border-wing-border/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setView("discover")}
              className="flex items-center gap-2 font-headline font-bold text-xl text-wing-primary tracking-tight"
            >
              <span className="w-8 h-8 rounded-xl bg-wing-primary text-wing-secondary-soft flex items-center justify-center">
                <span className="material-symbols-outlined text-[18px]">lunch_dining</span>
              </span>
              Wing
            </button>

            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-wing-surface-low border border-wing-border/50 text-xs font-medium text-wing-muted">
              <span className="material-symbols-outlined text-[15px] text-wing-secondary">location_on</span>
              <span className="truncate max-w-[180px]">{address}</span>
            </div>
          </div>

          <nav className="flex items-center gap-2">
            <button
              onClick={() => setView("discover")}
              className={`px-3.5 py-2 rounded-full text-sm font-medium transition ${
                view === "discover"
                  ? "bg-wing-primary text-white"
                  : "text-wing-muted hover:bg-wing-surface-mid"
              }`}
            >
              Discover
            </button>
            <button
              onClick={() => setView("orders")}
              className={`px-3.5 py-2 rounded-full text-sm font-medium transition flex items-center gap-1.5 ${
                view === "orders"
                  ? "bg-wing-primary text-white"
                  : "text-wing-muted hover:bg-wing-surface-mid"
              }`}
            >
              <span>Orders</span>
              {orders.length > 0 && (
                <span className="px-1.5 py-0.5 text-[11px] rounded-full bg-wing-secondary-soft text-wing-secondary-text font-mono">
                  {orders.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setView("menu")}
              className="relative p-2 rounded-full bg-wing-surface-low border border-wing-border/60 text-wing-primary hover:bg-wing-surface-mid transition"
              aria-label="Open Cart"
            >
              <span className="material-symbols-outlined text-[20px]">shopping_bag</span>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-wing-secondary text-white text-[11px] font-mono flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            {user ? (
              <button
                onClick={() => {
                  localStorage.removeItem("wing_user");
                  setUser(null);
                }}
                className="px-3 py-1.5 rounded-full border border-wing-border text-xs font-medium text-wing-primary hover:bg-wing-surface-low"
              >
                {user.name || "Sign out"}
              </button>
            ) : (
              <button
                onClick={() => setShowAuth(true)}
                className="px-4 py-2 rounded-full bg-wing-primary text-white text-sm font-medium hover:bg-wing-primary-hover transition"
              >
                Sign In
              </button>
            )}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {/* VIEW 1: DISCOVER */}
        {view === "discover" && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h1 className="font-headline font-bold text-3xl text-wing-primary tracking-tight">
                  Craving something warm?
                </h1>
                <p className="text-wing-muted mt-1">
                  Handpicked kitchens delivering fresh to your doorstep.
                </p>
              </div>

              <div className="relative w-full md:w-80">
                <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-wing-muted text-[18px]">
                  search
                </span>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search kitchens or cuisines..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-full bg-wing-surface border border-wing-border text-sm focus:outline-none focus:ring-2 focus:ring-wing-primary/20"
                />
              </div>
            </div>

            {/* Filter Chips */}
            <div className="flex flex-wrap items-center gap-2">
              {cuisines.map((c) => (
                <button
                  key={c}
                  onClick={() => setCuisineFilter(c)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium border transition ${
                    cuisineFilter === c
                      ? "bg-wing-primary text-white border-wing-primary"
                      : "bg-wing-surface text-wing-muted border-wing-border hover:border-wing-primary"
                  }`}
                >
                  {c}
                </button>
              ))}
              <button
                onClick={() => setVegOnly((v) => !v)}
                className={`ml-auto px-4 py-1.5 rounded-full text-sm font-medium border flex items-center gap-1.5 transition ${
                  vegOnly
                    ? "bg-wing-secondary-soft text-wing-secondary-text border-wing-secondary"
                    : "bg-wing-surface text-wing-muted border-wing-border"
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">eco</span>
                Pure Veg
              </button>
            </div>

            {/* Restaurant Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredRestaurants.map((r) => (
                <div
                  key={r.id}
                  onClick={() => {
                    setSelectedRestaurant(r);
                    setView("menu");
                  }}
                  className="group cursor-pointer bg-wing-surface rounded-2xl border border-wing-border/70 p-5 hover:border-wing-primary transition flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-wing-surface-low text-wing-muted mb-2">
                          {r.tag}
                        </span>
                        <h3 className="font-headline font-bold text-lg text-wing-primary group-hover:underline">
                          {r.name}
                        </h3>
                        <p className="text-sm text-wing-muted">{r.cuisine}</p>
                      </div>
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-wing-secondary-soft text-wing-secondary-text text-xs font-mono font-medium">
                        ★ {r.rating}
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-wing-surface-mid flex items-center justify-between text-xs text-wing-muted font-medium">
                    <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-[15px]">schedule</span>
                      {r.deliveryTime}
                    </span>
                    <span className="font-mono">₹{r.costForTwo} for two</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* VIEW 2: MENU + STICKY CART */}
        {view === "menu" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2 space-y-6">
              <button
                onClick={() => setView("discover")}
                className="inline-flex items-center gap-1 text-sm font-medium text-wing-muted hover:text-wing-primary"
              >
                <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                Back to kitchens
              </button>

              <div className="bg-wing-surface rounded-2xl border border-wing-border/70 p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="font-headline font-bold text-2xl text-wing-primary">
                      {selectedRestaurant.name}
                    </h2>
                    <p className="text-sm text-wing-muted mt-1">
                      {selectedRestaurant.cuisine} • {selectedRestaurant.deliveryTime}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-wing-secondary-soft text-wing-secondary-text text-sm font-mono font-medium">
                    ★ {selectedRestaurant.rating}
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                {selectedRestaurant.menu.map((item) => {
                  const qty = getItemQty(item.id);
                  return (
                    <div
                      key={item.id}
                      className="bg-wing-surface rounded-2xl border border-wing-border/70 p-5 flex items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-3 h-3 rounded-sm border flex items-center justify-center ${
                              item.veg ? "border-wing-secondary" : "border-wing-error"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                item.veg ? "bg-wing-secondary" : "bg-wing-error"
                              }`}
                            />
                          </span>
                          <h4 className="font-headline font-semibold text-wing-primary">
                            {item.name}
                          </h4>
                        </div>
                        <p className="text-sm text-wing-muted">{item.desc}</p>
                        <p className="text-sm font-mono font-medium text-wing-ink pt-1">
                          ₹{item.price}
                        </p>
                      </div>

                      {qty === 0 ? (
                        <button
                          onClick={() => addToCart(item, selectedRestaurant.name)}
                          className="px-5 py-2 rounded-full bg-wing-surface-low border border-wing-border text-sm font-semibold text-wing-primary hover:bg-wing-primary hover:text-white transition"
                        >
                          Add
                        </button>
                      ) : (
                        <div className="flex items-center gap-3 px-2 py-1 rounded-full bg-wing-primary text-white">
                          <button
                            onClick={() => updateQty(item.id, -1)}
                            className="w-7 h-7 rounded-full hover:bg-white/15 flex items-center justify-center font-mono"
                          >
                            −
                          </button>
                          <span className="text-sm font-mono w-4 text-center">{qty}</span>
                          <button
                            onClick={() => updateQty(item.id, 1)}
                            className="w-7 h-7 rounded-full hover:bg-white/15 flex items-center justify-center font-mono"
                          >
                            +
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Sticky Cart Sidebar */}
            <aside className="lg:sticky lg:top-24 bg-wing-surface rounded-2xl border border-wing-border/70 p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-wing-surface-mid pb-3">
                <h3 className="font-headline font-bold text-lg text-wing-primary">Your Bag</h3>
                <span className="text-xs font-mono text-wing-muted">{cartCount} items</span>
              </div>

              {cart.length === 0 ? (
                <p className="text-sm text-wing-muted py-6 text-center">
                  Add dishes from the menu to start your order.
                </p>
              ) : (
                <>
                  <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                    {cart.map((item) => (
                      <div key={item.id} className="flex items-center justify-between text-sm">
                        <div className="truncate pr-2">
                          <p className="font-medium text-wing-primary truncate">{item.name}</p>
                          <p className="text-xs font-mono text-wing-muted">
                            {item.qty} × ₹{item.price}
                          </p>
                        </div>
                        <span className="font-mono font-medium">₹{item.qty * item.price}</span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2 pt-3 border-t border-wing-surface-mid">
                    <label className="block text-xs font-medium text-wing-muted">
                      Delivery Address
                    </label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-wing-surface-low border border-wing-border/70 text-sm focus:outline-none"
                    />
                  </div>

                  <div className="flex gap-2">
                    {["COD", "UPI"].map((method) => (
                      <button
                        key={method}
                        onClick={() => setPaymentMethod(method)}
                        className={`flex-1 py-2 rounded-xl text-xs font-semibold border transition ${
                          paymentMethod === method
                            ? "bg-wing-primary text-white border-wing-primary"
                            : "bg-wing-surface-low text-wing-muted border-wing-border/60"
                        }`}
                      >
                        {method === "COD" ? "Cash on Delivery" : "UPI"}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-1.5 text-sm pt-2 border-t border-wing-surface-mid">
                    <div className="flex justify-between text-wing-muted">
                      <span>Subtotal</span>
                      <span className="font-mono">₹{cartSubtotal}</span>
                    </div>
                    <div className="flex justify-between text-wing-muted">
                      <span>Delivery fee</span>
                      <span className="font-mono">₹{deliveryFee}</span>
                    </div>
                    <div className="flex justify-between font-bold text-wing-primary pt-1">
                      <span>Total</span>
                      <span className="font-mono">₹{cartTotal}</span>
                    </div>
                  </div>

                  <button
                    onClick={handlePlaceOrder}
                    className="w-full py-3 rounded-full bg-wing-primary text-white font-semibold text-sm hover:bg-wing-primary-hover transition"
                  >
                    Place Order • ₹{cartTotal}
                  </button>
                </>
              )}
            </aside>
          </div>
        )}

        {/* VIEW 3: MY ORDERS & LIVE TRACKING */}
        {view === "orders" && (
          <div className="space-y-6">
            <h1 className="font-headline font-bold text-3xl text-wing-primary">My Orders</h1>

            {orders.length === 0 ? (
              <div className="bg-wing-surface rounded-2xl border border-wing-border/70 p-10 text-center space-y-3">
                <p className="text-wing-muted">You haven&apos;t placed any orders yet.</p>
                <button
                  onClick={() => setView("discover")}
                  className="px-5 py-2.5 rounded-full bg-wing-primary text-white text-sm font-medium"
                >
                  Browse Kitchens
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                {orders.map((order) => {
                  const currentStep = ORDER_STEPS.indexOf(order.status);
                  return (
                    <div
                      key={order.id}
                      className="bg-wing-surface rounded-2xl border border-wing-border/70 p-6 space-y-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <span className="text-xs font-mono text-wing-muted">{order.id}</span>
                          <h3 className="font-headline font-bold text-lg text-wing-primary">
                            {order.restaurantName}
                          </h3>
                          <p className="text-xs text-wing-muted">
                            {order.address} • {order.paymentMethod} • {order.createdAt}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="inline-block px-3 py-1 rounded-full bg-wing-secondary-soft text-wing-secondary-text text-xs font-semibold">
                            {order.status}
                          </span>
                          <p className="font-mono font-bold text-wing-primary mt-1">
                            ₹{order.total}
                          </p>
                        </div>
                      </div>

                      {/* 4-Step Progress Stepper */}
                      <div className="grid grid-cols-4 gap-2 pt-2">
                        {ORDER_STEPS.map((step, idx) => (
                          <div key={step} className="space-y-1.5">
                            <div
                              className={`h-1.5 rounded-full ${
                                idx <= currentStep ? "bg-wing-secondary" : "bg-wing-surface-mid"
                              }`}
                            />
                            <p
                              className={`text-[11px] font-medium ${
                                idx <= currentStep ? "text-wing-primary" : "text-wing-muted"
                              }`}
                            >
                              {step}
                            </p>
                          </div>
                        ))}
                      </div>

                      {order.status !== "Delivered" && (
                        <button
                          onClick={() => advanceStatus(order.id)}
                          className="text-xs font-medium text-wing-primary underline"
                        >
                          Simulate next status →
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Existing AuthModal */}
      {showAuth && (
        <AuthModal
          onClose={() => setShowAuth(false)}
          onSuccess={(loggedInUser) => {
            setUser(loggedInUser);
            localStorage.setItem("wing_user", JSON.stringify(loggedInUser));
            setShowAuth(false);
          }}
        />
      )}
    </div>
  );
}