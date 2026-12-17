import { useState, useEffect } from "react";
import {
  RESTAURANTS,
  MENU_ITEMS,
  ORDER_STATUS_STEPS,
  INITIAL_ORDERS,
  INITIAL_REVIEWS,
  formatINR,
} from "./data/mockData";

export default function App() {
  const [route, setRoute] = useState("discover"); // auth | discover | menu | checkout | orders | admin
  const [toasts, setToasts] = useState([]);

  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("wing_user");
    return saved
      ? JSON.parse(saved)
      : {
          name: "Jayanth",
          initials: "JP",
          email: "jayanth@indiranagar.in",
          phone: "+91 98450 12345",
          address:
            "42, 12th Main Rd, HAL 2nd Stage, Indiranagar, Bengaluru 560038",
        };
  });

  // Auth state
  const [authMode, setAuthMode] = useState("signin");
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("jayanth@indiranagar.in");

  // Discover state
  const [search, setSearch] = useState("");
  const [cuisine, setCuisine] = useState("All");
  const [vegOnly, setVegOnly] = useState(false);
  const [sortBy, setSortBy] = useState("recommended");

  // Menu state
  const [restaurantId, setRestaurantId] = useState("meghana-foods");
  const [menuCategory, setMenuCategory] = useState("All Dishes");
  const [menuVegOnly, setMenuVegOnly] = useState(false);

  // Cart & Checkout
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem("wing_cart");
    return saved
      ? JSON.parse(saved)
      : [
          {
            id: "dish-chicken-biryani",
            name: "Hyderabadi Chicken Dum Biryani",
            price: 380,
            qty: 1,
            veg: false,
            restaurantId: "meghana-foods",
          },
          {
            id: "dish-mango-lassi",
            name: "Alphonso Mango Lassi",
            price: 140,
            qty: 1,
            veg: true,
            restaurantId: "meghana-foods",
          },
        ];
  });
  const [address, setAddress] = useState(
    "42, 12th Main Rd, HAL 2nd Stage, Indiranagar, Bengaluru 560038"
  );
  const [phone, setPhone] = useState("+91 98450 12345");
  const [instructions, setInstructions] = useState(
    "Leave with security at gate, ring bell twice."
  );
  const [payment, setPayment] = useState("upi");

  // Orders, Admin & Reviews
  const [orders, setOrders] = useState(() => {
    const saved = localStorage.getItem("wing_orders");
    return saved ? JSON.parse(saved) : INITIAL_ORDERS;
  });
  const [adminFilter, setAdminFilter] = useState("All Orders");
  const [reviews, setReviews] = useState(INITIAL_REVIEWS);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState("");

  const showToast = (message, type = "success") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  };

  useEffect(() => {
    localStorage.setItem("wing_user", JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem("wing_cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("wing_orders", JSON.stringify(orders));
  }, [orders]);

  const navigate = (nextRoute, params = {}) => {
    if (params.restaurantId) {
      setRestaurantId(params.restaurantId);
      setMenuCategory("All Dishes");
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const currentRestaurant =
    RESTAURANTS.find((r) => r.id === restaurantId) || RESTAURANTS[0];
  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);
  const cartSubtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const activeOrdersCount = orders.filter((o) => o.status !== "Delivered").length;

  const addToCart = (dish) => {
    setCart((prev) => {
      const found = prev.find((c) => c.id === dish.id);
      if (found) {
        return prev.map((c) =>
          c.id === dish.id ? { ...c, qty: c.qty + 1 } : c
        );
      }
      return [
        ...prev,
        {
          id: dish.id,
          name: dish.name,
          price: dish.price,
          qty: 1,
          veg: dish.veg,
          restaurantId: currentRestaurant.id,
        },
      ];
    });
    showToast(`Added ${dish.name} to cart`, "success");
  };

  const updateCartQty = (dishId, delta) => {
    setCart((prev) =>
      prev
        .map((c) => (c.id === dishId ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0)
    );
  };

  const placeOrder = () => {
    if (cart.length === 0) {
      showToast("Your cart is empty!", "info");
      return;
    }
    const paymentLabel =
      payment === "upi"
        ? "UPI / PhonePe"
        : payment === "card"
        ? "Card •• 4242"
        : "Cash on Delivery";

    const newOrder = {
      id: "WNG-" + Math.floor(8500 + Math.random() * 1400),
      customer: user.name,
      restaurantId: currentRestaurant.id,
      restaurantName: currentRestaurant.name,
      items: cart.map((c) => ({ name: c.name, qty: c.qty, price: c.price })),
      total: cartSubtotal + currentRestaurant.fee,
      status: "Placed",
      placedAt: "Just now",
      eta: currentRestaurant.eta,
      address,
      payment: paymentLabel,
      rating: null,
      reviewText: "",
    };
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    showToast(`Order ${newOrder.id} placed successfully!`, "success");
    navigate("orders");
  };

  const advanceOrderStatus = (orderId) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const idx = ORDER_STATUS_STEPS.indexOf(o.status);
        if (idx >= ORDER_STATUS_STEPS.length - 1) return o;
        const nextStatus = ORDER_STATUS_STEPS[idx + 1];
        showToast(`Order ${o.id} updated to ${nextStatus}`, "success");
        return {
          ...o,
          status: nextStatus,
          eta: nextStatus === "Delivered" ? "Delivered" : o.eta,
        };
      })
    );
  };

  const submitOrderReview = (order) => {
    const text = reviewText.trim() || "Great food and prompt delivery!";
    setOrders((prev) =>
      prev.map((o) =>
        o.id === order.id ? { ...o, rating: reviewRating, reviewText: text } : o
      )
    );
    setReviews((prev) => [
      {
        id: "rev-" + Date.now(),
        restaurantId: order.restaurantId,
        author: user.name,
        rating: reviewRating,
        date: "Just now",
        text,
      },
      ...prev,
    ]);
    setReviewText("");
    showToast("Thank you for rating your order!", "success");
  };

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    const nextName =
      authMode === "signup" && authName.trim()
        ? authName.trim()
        : authEmail.split("@")[0] || user.name;

    setUser((prev) => ({
      ...prev,
      name: nextName,
      initials: nextName.slice(0, 2).toUpperCase(),
      email: authEmail,
    }));
    showToast(`Welcome back, ${nextName}!`, "success");
    navigate("discover");
  };

  // Filtered Restaurants
  let filteredRestaurants = RESTAURANTS.filter((r) => {
    const matchCuisine = cuisine === "All" || r.tags.includes(cuisine);
    const matchVeg = !vegOnly || r.pureVeg;
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      r.name.toLowerCase().includes(q) ||
      r.cuisine.toLowerCase().includes(q) ||
      r.desc.toLowerCase().includes(q);
    return matchCuisine && matchVeg && matchSearch;
  });
  if (sortBy === "fastest") {
    filteredRestaurants = [...filteredRestaurants].sort(
      (a, b) => a.etaMins - b.etaMins
    );
  } else if (sortBy === "rating") {
    filteredRestaurants = [...filteredRestaurants].sort(
      (a, b) => b.rating - a.rating
    );
  }

  const userOrders = orders.filter((o) => o.customer === user.name);
  const activeOrder =
    userOrders.find((o) => o.status !== "Delivered") || userOrders[0];

  const cuisines = [
    "All",
    "North Indian",
    "South Indian",
    "Biryani",
    "Andhra",
    "Sweets & Chaat",
  ];
  const categories = [
    "All Dishes",
    "Starters",
    "Biryani & Mains",
    "Breads",
    "Drinks & Sweets",
  ];
  const adminFilters = [
    "All Orders",
    "Placed",
    "Preparing",
    "Out for Delivery",
    "Delivered",
  ];

  const filteredDishes = MENU_ITEMS.filter((d) => {
    const matchCat = menuCategory === "All Dishes" || d.category === menuCategory;
    const matchVeg = !menuVegOnly || d.veg;
    return matchCat && matchVeg;
  });

  const restReviews = reviews.filter(
    (rv) => rv.restaurantId === currentRestaurant.id
  );
  const visibleAdminOrders =
    adminFilter === "All Orders"
      ? orders
      : orders.filter((o) => o.status === adminFilter);
  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Toasts */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center gap-2 px-4 py-3 rounded-xl border shadow-lg text-sm font-medium ${
              t.type === "success"
                ? "bg-light-primary text-light-on-primary border-light-primary"
                : "bg-light-secondary-container text-light-on-secondary-container border-light-secondary/30"
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">
              {t.type === "success" ? "check_circle" : "info"}
            </span>
            <span>{t.message}</span>
          </div>
        ))}
      </div>

      {/* Header */}
      {route === "admin" && (
        <header className="sticky top-0 z-40 bg-light-surface/95 backdrop-blur border-b border-light-outline-variant">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate("discover")}
                className="flex items-center gap-2"
              >
                <span className="w-9 h-9 rounded-xl bg-light-primary text-light-on-primary flex items-center justify-center font-display font-extrabold text-lg shadow-sm">
                  W
                </span>
                <span className="font-display font-extrabold text-xl tracking-tight text-light-primary">
                  Wing
                </span>
              </button>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-light-secondary-container text-light-on-secondary-container border border-light-secondary/20">
                <span className="w-1.5 h-1.5 rounded-full bg-light-secondary animate-pulse" />
                Kitchen Portal
              </span>
            </div>
            <button
              onClick={() => navigate("discover")}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium bg-light-surface-container-low hover:bg-light-surface-container border border-light-outline-variant text-light-primary transition"
            >
              <span className="material-symbols-outlined text-[18px]">
                storefront
              </span>
              <span>Customer View</span>
            </button>
          </div>
        </header>
      )}

      {route !== "auth" && route !== "admin" && (
        <header className="sticky top-0 z-40 bg-light-surface/95 backdrop-blur border-b border-light-outline-variant">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 sm:gap-5 min-w-0">
              <button
                onClick={() => navigate("discover")}
                className="flex items-center gap-2 shrink-0"
              >
                <span className="w-9 h-9 rounded-xl bg-light-primary text-light-on-primary flex items-center justify-center font-display font-extrabold text-lg shadow-sm">
                  W
                </span>
                <span className="font-display font-extrabold text-xl tracking-tight text-light-primary">
                  Wing
                </span>
              </button>
              <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-xs font-medium text-light-primary">
                <span className="material-symbols-outlined text-[16px] text-light-secondary">
                  location_on
                </span>
                <span className="truncate max-w-[160px]">
                  12th Main, Indiranagar
                </span>
                <span className="material-symbols-outlined text-[16px] text-light-on-surface-variant">
                  expand_more
                </span>
              </div>
            </div>

            <div className="hidden lg:flex flex-1 max-w-md mx-2">
              <div className="relative w-full">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-light-on-surface-variant">
                  search
                </span>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    if (route !== "discover") setRoute("discover");
                  }}
                  placeholder="Search biryani, dosa, paneer, kitchens..."
                  className="w-full pl-9 pr-4 py-2 rounded-full bg-light-surface-container-low border border-light-outline-variant text-sm focus:outline-none focus:ring-2 focus:ring-light-primary/20 focus:border-light-primary"
                />
              </div>
            </div>

            <nav className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                onClick={() => navigate("discover")}
                className={`hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium transition ${
                  route === "discover"
                    ? "bg-light-primary text-light-on-primary"
                    : "text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-primary"
                }`}
              >
                Discover
              </button>
              <button
                onClick={() => navigate("orders")}
                className={`relative inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium transition ${
                  route === "orders"
                    ? "bg-light-primary text-light-on-primary"
                    : "text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-primary"
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">
                  receipt_long
                </span>
                <span className="hidden md:inline">My Orders</span>
                {activeOrdersCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[11px] font-bold bg-light-secondary-container text-light-on-secondary-container">
                    {activeOrdersCount}
                  </span>
                )}
              </button>
              <button
                onClick={() => navigate("checkout")}
                className="relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary transition text-light-primary"
              >
                <span className="material-symbols-outlined text-[18px]">
                  shopping_bag
                </span>
                <span className="hidden sm:inline">Cart</span>
                <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-xs font-bold bg-light-primary text-light-on-primary">
                  {cartCount}
                </span>
              </button>
              <button
                onClick={() => navigate("admin")}
                className="hidden xl:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-semibold text-light-secondary bg-light-secondary-container/40 hover:bg-light-secondary-container transition border border-light-secondary/20"
              >
                <span className="material-symbols-outlined text-[16px]">
                  dashboard
                </span>
                Kitchen
              </button>
              <button
                onClick={() => navigate("auth")}
                className="inline-flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full border border-light-outline-variant hover:bg-light-surface-container-low transition"
              >
                <span className="w-7 h-7 rounded-full bg-light-primary text-light-on-primary text-xs font-bold flex items-center justify-center">
                  {user.initials}
                </span>
                <span className="hidden sm:inline text-xs font-semibold text-light-primary">
                  {user.name}
                </span>
              </button>
            </nav>
          </div>
        </header>
      )}

      {/* Main Content */}
      <main className="flex-1 w-full">
        {/* AUTH */}
        {route === "auth" && (
          <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 bg-light-surface view-fade">
            <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 rounded-xl overflow-hidden border border-light-outline-variant bg-light-surface-container-low shadow-xl">
              <div className="md:col-span-5 bg-light-primary text-light-on-primary p-8 flex flex-col justify-between">
                <div>
                  <button
                    onClick={() => navigate("discover")}
                    className="flex items-center gap-2 mb-8"
                  >
                    <span className="w-9 h-9 rounded-xl bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center font-display font-extrabold text-lg">
                      W
                    </span>
                    <span className="font-display font-extrabold text-2xl tracking-tight">
                      Wing
                    </span>
                  </button>
                  <p className="font-display font-bold text-2xl leading-snug mb-4">
                    “Indiranagar’s finest kitchens, delivered steaming hot before your table is even set.”
                  </p>
                  <p className="text-sm text-light-on-primary/75">
                    Fresh ghee roasts from 12th Main, fiery Andhra biryanis, and warm mithai — tracked live from tawa to doorstep.
                  </p>
                </div>
                <div className="mt-8 pt-6 border-t border-light-on-primary/15 flex items-center gap-3 text-xs text-light-on-primary/80">
                  <span className="material-symbols-outlined text-light-secondary-container">
                    verified
                  </span>
                  <span>Trusted by 18,000+ food lovers across HAL 2nd Stage</span>
                </div>
              </div>

              <div className="md:col-span-7 p-6 sm:p-10 bg-light-surface">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h1 className="font-display font-bold text-2xl text-light-primary">
                      {authMode === "signin"
                        ? "Welcome back"
                        : "Create your account"}
                    </h1>
                    <p className="text-sm text-light-on-surface-variant mt-1">
                      {authMode === "signin"
                        ? "Sign in to track live orders and reorder favorites."
                        : "Join Wing for fast Indiranagar deliveries."}
                    </p>
                  </div>
                  <button
                    onClick={() => navigate("discover")}
                    className="text-xs font-medium text-light-on-surface-variant hover:text-light-primary underline"
                  >
                    Skip
                  </button>
                </div>

                <div className="grid grid-cols-2 p-1 rounded-full bg-light-surface-container-low border border-light-outline-variant mb-6">
                  <button
                    onClick={() => setAuthMode("signin")}
                    className={`py-2 rounded-full text-sm font-semibold transition ${
                      authMode === "signin"
                        ? "bg-light-primary text-light-on-primary shadow-sm"
                        : "text-light-on-surface-variant hover:text-light-primary"
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => setAuthMode("signup")}
                    className={`py-2 rounded-full text-sm font-semibold transition ${
                      authMode === "signup"
                        ? "bg-light-primary text-light-on-primary shadow-sm"
                        : "text-light-on-surface-variant hover:text-light-primary"
                    }`}
                  >
                    Create Account
                  </button>
                </div>

                <form onSubmit={handleAuthSubmit} className="space-y-4">
                  {authMode === "signup" && (
                    <div>
                      <label className="block text-xs font-semibold text-light-primary mb-1.5">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={authName}
                        onChange={(e) => setAuthName(e.target.value)}
                        placeholder="Jayanth P."
                        className="w-full px-4 py-2.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-sm focus:outline-none focus:ring-2 focus:ring-light-primary/20 focus:border-light-primary"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-semibold text-light-primary mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-sm focus:outline-none focus:ring-2 focus:ring-light-primary/20 focus:border-light-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-light-primary mb-1.5">
                      Password
                    </label>
                    <input
                      type="password"
                      required
                      defaultValue="••••••••"
                      className="w-full px-4 py-2.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-sm focus:outline-none focus:ring-2 focus:ring-light-primary/20 focus:border-light-primary"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 rounded-full bg-light-primary hover:bg-light-primary-hover text-light-on-primary font-semibold text-sm transition flex items-center justify-center gap-2 shadow-sm"
                  >
                    <span>
                      {authMode === "signin" ? "Sign In" : "Create Account"}
                    </span>
                    <span className="material-symbols-outlined text-[18px]">
                      arrow_forward
                    </span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* DISCOVER */}
        {route === "discover" && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 view-fade">
            <section className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-6 sm:p-8 mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container text-xs font-semibold mb-4">
                  <span className="w-2 h-2 rounded-full bg-light-secondary" />
                  Delivering hot across 12th Main &amp; 100 Feet Rd
                </div>
                <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-light-primary leading-tight">
                  Craving Indiranagar’s finest Indian kitchens?
                </h1>
                <p className="text-sm sm:text-base text-light-on-surface-variant mt-2">
                  Handpicked neighbourhood legends — from ghee roast masala dosas to slow-cooked Hyderabadi dum biryani.
                </p>
              </div>

              {activeOrder && (
                <button
                  onClick={() => navigate("orders")}
                  className="text-left p-4 rounded-xl bg-light-surface border border-light-outline-variant hover:border-light-primary transition shadow-sm shrink-0 lg:w-72"
                >
                  <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                    <span className="inline-flex items-center gap-1.5 text-light-secondary">
                      <span className="w-2 h-2 rounded-full bg-light-secondary animate-pulse" />
                      Live Order • {activeOrder.id}
                    </span>
                    <span className="font-mono text-light-primary">
                      {activeOrder.eta}
                    </span>
                  </div>
                  <p className="font-display font-bold text-sm text-light-primary">
                    {activeOrder.restaurantName}
                  </p>
                  <p className="text-xs text-light-on-surface-variant mt-0.5">
                    Status:{" "}
                    <strong className="text-light-primary">
                      {activeOrder.status}
                    </strong>
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-light-primary mt-2">
                    Track live{" "}
                    <span className="material-symbols-outlined text-[15px]">
                      arrow_forward
                    </span>
                  </span>
                </button>
              )}
            </section>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {cuisines.map((c) => (
                  <button
                    key={c}
                    onClick={() => setCuisine(c)}
                    className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap border transition ${
                      cuisine === c
                        ? "bg-light-primary text-light-on-primary border-light-primary"
                        : "bg-light-surface-container-low text-light-on-surface-variant border-light-outline-variant hover:border-light-primary hover:text-light-primary"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <button
                  onClick={() => setVegOnly((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition ${
                    vegOnly
                      ? "bg-light-secondary-container text-light-on-secondary-container border-light-secondary/40"
                      : "bg-light-surface-container-low text-light-on-surface-variant border-light-outline-variant"
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-sm border border-light-secondary flex items-center justify-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-light-secondary" />
                  </span>
                  Pure Veg
                </button>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3.5 py-2 rounded-full text-xs font-semibold bg-light-surface-container-low border border-light-outline-variant text-light-primary focus:outline-none focus:border-light-primary"
                >
                  <option value="recommended">Sort: Recommended</option>
                  <option value="fastest">Fastest delivery</option>
                  <option value="rating">Top rated</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredRestaurants.map((r) => (
                <article
                  key={r.id}
                  onClick={() => navigate("menu", { restaurantId: r.id })}
                  className="group cursor-pointer rounded-xl overflow-hidden bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary transition-all duration-200 hover:shadow-md flex flex-col"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-light-surface-container">
                    <img
                      src={r.image}
                      alt={r.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-light-surface/95 text-light-primary backdrop-blur shadow-sm">
                        {r.eta}
                      </span>
                      {r.pureVeg && (
                        <span className="px-2 py-1 rounded-full text-[11px] font-bold bg-light-secondary-container text-light-on-secondary-container shadow-sm">
                          PURE VEG
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="font-display font-bold text-lg text-light-primary group-hover:underline">
                          {r.name}
                        </h2>
                        <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-light-secondary-container text-light-on-secondary-container text-xs font-bold shrink-0">
                          <span className="material-symbols-outlined filled text-[14px]">
                            star
                          </span>
                          {r.rating}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-light-on-surface-variant mt-0.5">
                        {r.tags.join(" • ")}
                      </p>
                      <p className="text-xs text-light-on-surface-variant mt-2 line-clamp-2">
                        {r.desc}
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-light-outline-variant flex items-center justify-between text-xs text-light-on-surface-variant">
                      <span>{r.reviews.toLocaleString("en-IN")} reviews</span>
                      <span className="font-semibold text-light-primary">
                        {formatINR(r.fee)} delivery
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* MENU */}
        {route === "menu" && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 view-fade">
            <button
              onClick={() => navigate("discover")}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-light-on-surface-variant hover:text-light-primary mb-5 transition"
            >
              <span className="material-symbols-outlined text-[18px]">
                arrow_back
              </span>
              Back to all kitchens
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-8 space-y-6">
                <div className="rounded-xl overflow-hidden bg-light-surface-container-low border border-light-outline-variant flex flex-col sm:flex-row">
                  <div className="sm:w-56 h-44 sm:h-auto shrink-0 bg-light-surface-container">
                    <img
                      src={currentRestaurant.image}
                      alt={currentRestaurant.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h1 className="font-display font-extrabold text-2xl text-light-primary">
                          {currentRestaurant.name}
                        </h1>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-light-secondary-container text-light-on-secondary-container text-xs font-bold">
                          <span className="material-symbols-outlined filled text-[15px]">
                            star
                          </span>{" "}
                          {currentRestaurant.rating}
                        </span>
                      </div>
                      <p className="text-xs text-light-on-surface-variant mt-1">
                        {currentRestaurant.address}
                      </p>
                      <p className="text-sm text-light-on-surface-variant mt-2">
                        {currentRestaurant.desc}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 mt-4 pt-3 border-t border-light-outline-variant text-xs font-semibold text-light-primary">
                      <span className="inline-flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px] text-light-secondary">
                          schedule
                        </span>{" "}
                        {currentRestaurant.eta}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px] text-light-secondary">
                          delivery_dining
                        </span>{" "}
                        {formatINR(currentRestaurant.fee)} fee
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px] text-light-secondary">
                          reviews
                        </span>{" "}
                        {currentRestaurant.reviews.toLocaleString("en-IN")}{" "}
                        ratings
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setMenuCategory(cat)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition ${
                          menuCategory === cat
                            ? "bg-light-primary text-light-on-primary border-light-primary"
                            : "bg-light-surface-container-low text-light-on-surface-variant border-light-outline-variant hover:border-light-primary"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => setMenuVegOnly((v) => !v)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border shrink-0 transition ${
                      menuVegOnly
                        ? "bg-light-secondary-container text-light-on-secondary-container border-light-secondary/40"
                        : "bg-light-surface-container-low text-light-on-surface-variant border-light-outline-variant"
                    }`}
                  >
                    Veg Only
                  </button>
                </div>

                <div className="space-y-4">
                  {filteredDishes.map((d) => {
                    const inCart = cart.find((c) => c.id === d.id);
                    return (
                      <div
                        key={d.id}
                        className="p-4 rounded-xl bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-4 hover:border-light-primary/40 transition"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span
                              className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center ${
                                d.veg ? "border-light-secondary" : "border-red-700"
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  d.veg ? "bg-light-secondary" : "bg-red-700"
                                }`}
                              />
                            </span>
                            <span className="text-xs font-semibold text-light-on-surface-variant">
                              {d.category}
                            </span>
                          </div>
                          <h3 className="font-display font-bold text-base text-light-primary">
                            {d.name}
                          </h3>
                          <p className="font-mono font-bold text-sm text-light-primary mt-0.5">
                            {formatINR(d.price)}
                          </p>
                          <p className="text-xs text-light-on-surface-variant mt-1.5 line-clamp-2">
                            {d.desc}
                          </p>
                        </div>
                        <div className="relative w-28 sm:w-32 shrink-0 flex flex-col items-center">
                          <img
                            src={d.image}
                            alt={d.name}
                            className="w-28 h-24 sm:w-32 sm:h-28 rounded-lg object-cover border border-light-outline-variant"
                          />
                          <div className="-mt-4 z-10">
                            {inCart ? (
                              <div className="inline-flex items-center rounded-full bg-light-primary text-light-on-primary shadow-md overflow-hidden border border-light-primary">
                                <button
                                  onClick={() => updateCartQty(d.id, -1)}
                                  className="px-2.5 py-1 text-sm font-bold hover:bg-light-primary-hover"
                                >
                                  −
                                </button>
                                <span className="px-2 text-xs font-mono font-bold">
                                  {inCart.qty}
                                </span>
                                <button
                                  onClick={() => updateCartQty(d.id, 1)}
                                  className="px-2.5 py-1 text-sm font-bold hover:bg-light-primary-hover"
                                >
                                  +
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => addToCart(d)}
                                className="px-4 py-1.5 rounded-full bg-light-surface border border-light-primary text-light-primary text-xs font-bold shadow-md hover:bg-light-primary hover:text-light-on-primary transition"
                              >
                                ADD +
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <section className="pt-4">
                  <h2 className="font-display font-bold text-lg text-light-primary mb-3">
                    Customer Reviews
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {(restReviews.length ? restReviews : reviews.slice(0, 2)).map(
                      (rv) => (
                        <div
                          key={rv.id}
                          className="p-4 rounded-xl bg-light-surface-container-low border border-light-outline-variant"
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="font-semibold text-sm text-light-primary">
                              {rv.author}
                            </span>
                            <span className="inline-flex items-center gap-0.5 text-xs font-bold text-light-secondary">
                              <span className="material-symbols-outlined filled text-[14px]">
                                star
                              </span>{" "}
                              {rv.rating}
                            </span>
                          </div>
                          <p className="text-xs text-light-on-surface-variant">
                            {rv.text}
                          </p>
                          <p className="text-[11px] text-light-outline mt-2">
                            {rv.date}
                          </p>
                        </div>
                      )
                    )}
                  </div>
                </section>
              </div>

              <aside className="lg:col-span-4 lg:sticky lg:top-24 rounded-xl bg-light-surface-container-low border border-light-outline-variant p-5 shadow-sm">
                <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
                  <h2 className="font-display font-bold text-lg text-light-primary">
                    Your Cart
                  </h2>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container">
                    {cartCount} items
                  </span>
                </div>

                {cart.length === 0 ? (
                  <div className="py-10 text-center text-light-on-surface-variant">
                    <span className="material-symbols-outlined text-4xl mb-2 opacity-50">
                      shopping_bag
                    </span>
                    <p className="text-sm font-medium">Your cart is empty</p>
                  </div>
                ) : (
                  <>
                    <div className="divide-y divide-light-outline-variant max-h-72 overflow-y-auto my-2">
                      {cart.map((item) => (
                        <div
                          key={item.id}
                          className="py-3 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-light-primary truncate">
                              {item.name}
                            </p>
                            <p className="text-xs font-mono text-light-on-surface-variant">
                              {formatINR(item.price)} each
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <div className="inline-flex items-center rounded-full border border-light-outline-variant bg-light-surface">
                              <button
                                onClick={() => updateCartQty(item.id, -1)}
                                className="px-2 py-0.5 text-xs font-bold text-light-primary"
                              >
                                −
                              </button>
                              <span className="px-1.5 text-xs font-mono font-bold">
                                {item.qty}
                              </span>
                              <button
                                onClick={() => updateCartQty(item.id, 1)}
                                className="px-2 py-0.5 text-xs font-bold text-light-primary"
                              >
                                +
                              </button>
                            </div>
                            <span className="font-mono text-xs font-bold w-12 text-right">
                              {formatINR(item.price * item.qty)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="pt-3 border-t border-light-outline-variant space-y-1.5 text-xs">
                      <div className="flex justify-between text-light-on-surface-variant">
                        <span>Item subtotal</span>
                        <span className="font-mono">
                          {formatINR(cartSubtotal)}
                        </span>
                      </div>
                      <div className="flex justify-between text-light-on-surface-variant">
                        <span>Delivery fee</span>
                        <span className="font-mono">
                          {formatINR(currentRestaurant.fee)}
                        </span>
                      </div>
                      <div className="flex justify-between font-bold text-sm text-light-primary pt-2 border-t border-light-outline-variant">
                        <span>To Pay</span>
                        <span className="font-mono">
                          {formatINR(cartSubtotal + currentRestaurant.fee)}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => navigate("checkout")}
                      className="w-full mt-4 py-3 rounded-full bg-light-primary hover:bg-light-primary-hover text-light-on-primary font-semibold text-sm transition flex items-center justify-center gap-2 shadow-sm"
                    >
                      <span>Proceed to Checkout</span>
                      <span className="material-symbols-outlined text-[18px]">
                        arrow_forward
                      </span>
                    </button>
                  </>
                )}
              </aside>
            </div>
          </div>
        )}

        {/* CHECKOUT & ORDERS */}
        {(route === "checkout" || route === "orders") && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 view-fade">
            <div className="inline-flex p-1 rounded-full bg-light-surface-container-low border border-light-outline-variant mb-6">
              <button
                onClick={() => navigate("checkout")}
                className={`px-5 py-2 rounded-full text-sm font-semibold transition ${
                  route === "checkout"
                    ? "bg-light-primary text-light-on-primary"
                    : "text-light-on-surface-variant hover:text-light-primary"
                }`}
              >
                Checkout ({cartCount})
              </button>
              <button
                onClick={() => navigate("orders")}
                className={`px-5 py-2 rounded-full text-sm font-semibold transition ${
                  route === "orders"
                    ? "bg-light-primary text-light-on-primary"
                    : "text-light-on-surface-variant hover:text-light-primary"
                }`}
              >
                Order Tracking ({userOrders.length})
              </button>
            </div>

            {route === "checkout" ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-7 space-y-6">
                  <div className="p-6 rounded-xl bg-light-surface-container-low border border-light-outline-variant space-y-4">
                    <h2 className="font-display font-bold text-lg text-light-primary flex items-center gap-2">
                      <span className="material-symbols-outlined text-light-secondary">
                        location_on
                      </span>
                      Delivery Details
                    </h2>
                    <div>
                      <label className="block text-xs font-semibold text-light-primary mb-1">
                        Indiranagar Address
                      </label>
                      <input
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-lg bg-light-surface border border-light-outline-variant text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-light-primary mb-1">
                          Phone Number
                        </label>
                        <input
                          type="text"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-lg bg-light-surface border border-light-outline-variant text-sm font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-light-primary mb-1">
                          Drop-off Instructions
                        </label>
                        <input
                          type="text"
                          value={instructions}
                          onChange={(e) => setInstructions(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-lg bg-light-surface border border-light-outline-variant text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="p-6 rounded-xl bg-light-surface-container-low border border-light-outline-variant space-y-3">
                    <h2 className="font-display font-bold text-lg text-light-primary flex items-center gap-2 mb-2">
                      <span className="material-symbols-outlined text-light-secondary">
                        payments
                      </span>
                      Payment Method
                    </h2>
                    {[
                      {
                        id: "upi",
                        label: "UPI / PhonePe / GPay",
                        sub: "Instant zero-fee verification",
                      },
                      {
                        id: "card",
                        label: "HDFC Card •• 4242",
                        sub: "Saved Visa Credit Card",
                      },
                      {
                        id: "cod",
                        label: "Cash on Delivery",
                        sub: "Pay at your doorstep",
                      },
                    ].map((pm) => (
                      <div
                        key={pm.id}
                        onClick={() => setPayment(pm.id)}
                        className={`flex items-center justify-between p-4 rounded-lg border cursor-pointer transition ${
                          payment === pm.id
                            ? "bg-light-surface border-light-primary ring-1 ring-light-primary"
                            : "bg-light-surface/60 border-light-outline-variant hover:border-light-primary/50"
                        }`}
                      >
                        <div>
                          <p className="text-sm font-bold text-light-primary">
                            {pm.label}
                          </p>
                          <p className="text-xs text-light-on-surface-variant">
                            {pm.sub}
                          </p>
                        </div>
                        <span
                          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                            payment === pm.id
                              ? "border-light-primary"
                              : "border-light-outline"
                          }`}
                        >
                          {payment === pm.id && (
                            <span className="w-2 h-2 rounded-full bg-light-primary" />
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <aside className="lg:col-span-5 p-6 rounded-xl bg-light-surface-container-low border border-light-outline-variant">
                  <h2 className="font-display font-bold text-lg text-light-primary pb-3 border-b border-light-outline-variant">
                    Order Summary
                  </h2>
                  {cart.length === 0 ? (
                    <div className="py-8 text-center">
                      <p className="text-sm text-light-on-surface-variant mb-3">
                        Your cart is currently empty.
                      </p>
                      <button
                        onClick={() => navigate("discover")}
                        className="px-5 py-2 rounded-full bg-light-primary text-light-on-primary text-xs font-semibold"
                      >
                        Browse Restaurants
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="divide-y divide-light-outline-variant my-3">
                        {cart.map((c) => (
                          <div
                            key={c.id}
                            className="py-2.5 flex justify-between text-sm"
                          >
                            <span className="text-light-primary">
                              <strong>{c.qty}×</strong> {c.name}
                            </span>
                            <span className="font-mono font-semibold">
                              {formatINR(c.price * c.qty)}
                            </span>
                          </div>
                        ))}
                      </div>
                      <div className="pt-3 border-t border-light-outline-variant space-y-1.5 text-sm">
                        <div className="flex justify-between text-light-on-surface-variant">
                          <span>Subtotal</span>
                          <span className="font-mono">
                            {formatINR(cartSubtotal)}
                          </span>
                        </div>
                        <div className="flex justify-between text-light-on-surface-variant">
                          <span>Delivery fee</span>
                          <span className="font-mono">
                            {formatINR(currentRestaurant.fee)}
                          </span>
                        </div>
                        <div className="flex justify-between font-bold text-base text-light-primary pt-2 border-t border-light-outline-variant">
                          <span>Total</span>
                          <span className="font-mono">
                            {formatINR(cartSubtotal + currentRestaurant.fee)}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={placeOrder}
                        className="w-full mt-5 py-3.5 rounded-full bg-light-primary hover:bg-light-primary-hover text-light-on-primary font-bold text-sm transition shadow-md"
                      >
                        Place Order •{" "}
                        {formatINR(cartSubtotal + currentRestaurant.fee)}
                      </button>
                    </>
                  )}
                </aside>
              </div>
            ) : (
              <div className="space-y-6">
                {activeOrder && (
                  <div className="p-6 sm:p-8 rounded-xl bg-light-surface-container-low border border-light-outline-variant">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-light-outline-variant">
                      <div>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-light-secondary-container text-light-on-secondary-container mb-2">
                          {activeOrder.status}
                        </span>
                        <h2 className="font-display font-extrabold text-2xl text-light-primary">
                          {activeOrder.restaurantName}
                        </h2>
                        <p className="text-xs text-light-on-surface-variant font-mono mt-0.5">
                          Order {activeOrder.id} • Placed {activeOrder.placedAt}{" "}
                          • {activeOrder.payment}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <p className="text-xs text-light-on-surface-variant">
                            Estimated Arrival
                          </p>
                          <p className="font-display font-extrabold text-xl text-light-primary">
                            {activeOrder.eta}
                          </p>
                        </div>
                        {activeOrder.status !== "Delivered" && (
                          <button
                            onClick={() => advanceOrderStatus(activeOrder.id)}
                            className="px-4 py-2.5 rounded-full bg-light-primary text-light-on-primary text-xs font-bold hover:bg-light-primary-hover transition shadow-sm"
                          >
                            Advance Status →
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 my-6">
                      {ORDER_STATUS_STEPS.map((step, i) => {
                        const currentIdx = ORDER_STATUS_STEPS.indexOf(
                          activeOrder.status
                        );
                        const done = i <= currentIdx;
                        return (
                          <div key={step} className="flex flex-col gap-1.5">
                            <div
                              className={`h-2 rounded-full transition-all ${
                                done
                                  ? "bg-light-secondary"
                                  : "bg-light-surface-container-high"
                              }`}
                            />
                            <span
                              className={`text-xs font-bold ${
                                done
                                  ? "text-light-primary"
                                  : "text-light-on-surface-variant"
                              }`}
                            >
                              {i + 1}. {step}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {activeOrder.status === "Delivered" &&
                      !activeOrder.rating && (
                        <div className="mt-6 p-5 rounded-xl bg-light-surface border border-light-outline-variant">
                          <h3 className="font-display font-bold text-base text-light-primary mb-2">
                            How was your order?
                          </h3>
                          <div className="flex items-center gap-1 mb-3">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <button
                                key={s}
                                onClick={() => setReviewRating(s)}
                                className={`text-2xl ${
                                  reviewRating >= s
                                    ? "text-amber-500"
                                    : "text-light-outline-variant"
                                }`}
                              >
                                ★
                              </button>
                            ))}
                          </div>
                          <div className="flex flex-col sm:flex-row gap-2">
                            <input
                              type="text"
                              value={reviewText}
                              onChange={(e) => setReviewText(e.target.value)}
                              placeholder="Share a quick review about the food & delivery..."
                              className="flex-1 px-4 py-2 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-sm"
                            />
                            <button
                              onClick={() => submitOrderReview(activeOrder)}
                              className="px-5 py-2 rounded-full bg-light-primary text-light-on-primary text-xs font-bold"
                            >
                              Submit Review
                            </button>
                          </div>
                        </div>
                      )}
                  </div>
                )}

                <div>
                  <h3 className="font-display font-bold text-lg text-light-primary mb-3">
                    Order History
                  </h3>
                  <div className="space-y-3">
                    {userOrders.map((o) => (
                      <div
                        key={o.id}
                        className="p-4 rounded-xl bg-light-surface-container-low border border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <p className="font-display font-bold text-sm text-light-primary">
                            {o.restaurantName}{" "}
                            <span className="font-mono text-xs text-light-on-surface-variant font-normal">
                              • {o.id}
                            </span>
                          </p>
                          <p className="text-xs text-light-on-surface-variant mt-0.5">
                            {o.items
                              .map((i) => `${i.qty}× ${i.name}`)
                              .join(", ")}
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="font-mono font-bold text-sm text-light-primary">
                            {formatINR(o.total)}
                          </span>
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                              o.status === "Delivered"
                                ? "bg-light-surface-container text-light-on-surface-variant"
                                : "bg-light-secondary-container text-light-on-secondary-container"
                            }`}
                          >
                            {o.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ADMIN */}
        {route === "admin" && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 view-fade">
            <div className="mb-6">
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-light-primary">
                Kitchen Admin Order Dashboard
              </h1>
              <p className="text-sm text-light-on-surface-variant mt-1">
                Manage live Indiranagar orders. Status updates sync instantly with Customer Order Tracking.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="p-5 rounded-xl bg-light-surface-container-low border border-light-outline-variant">
                <p className="text-xs font-semibold text-light-on-surface-variant">
                  Active Orders
                </p>
                <p className="font-display font-extrabold text-3xl text-light-primary mt-1">
                  {activeOrdersCount}
                </p>
                <p className="text-xs text-light-secondary font-medium mt-1">
                  Live in kitchen queue
                </p>
              </div>
              <div className="p-5 rounded-xl bg-light-surface-container-low border border-light-outline-variant">
                <p className="text-xs font-semibold text-light-on-surface-variant">
                  Today’s Revenue
                </p>
                <p className="font-display font-extrabold text-3xl text-light-primary mt-1 font-mono">
                  {formatINR(totalRevenue)}
                </p>
                <p className="text-xs text-light-secondary font-medium mt-1">
                  {orders.length} total orders
                </p>
              </div>
              <div className="p-5 rounded-xl bg-light-surface-container-low border border-light-outline-variant">
                <p className="text-xs font-semibold text-light-on-surface-variant">
                  Avg Prep Time
                </p>
                <p className="font-display font-extrabold text-3xl text-light-primary mt-1 font-mono">
                  14m
                </p>
                <p className="text-xs text-light-on-surface-variant mt-1">
                  Target: under 18 min
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar mb-4">
              {adminFilters.map((f) => (
                <button
                  key={f}
                  onClick={() => setAdminFilter(f)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap border transition ${
                    adminFilter === f
                      ? "bg-light-primary text-light-on-primary border-light-primary"
                      : "bg-light-surface-container-low text-light-on-surface-variant border-light-outline-variant hover:border-light-primary"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-light-surface-container text-xs font-semibold text-light-on-surface-variant border-b border-light-outline-variant">
                    <tr>
                      <th className="px-5 py-3.5">Order ID</th>
                      <th className="px-5 py-3.5">Customer &amp; Kitchen</th>
                      <th className="px-5 py-3.5">Items</th>
                      <th className="px-5 py-3.5">Total</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant">
                    {visibleAdminOrders.map((o) => {
                      const nextLabel =
                        o.status === "Placed"
                          ? "Mark Preparing"
                          : o.status === "Preparing"
                          ? "Mark Out for Delivery"
                          : o.status === "Out for Delivery"
                          ? "Mark Delivered"
                          : null;
                      return (
                        <tr
                          key={o.id}
                          className="hover:bg-light-surface/60 transition"
                        >
                          <td className="px-5 py-4 font-mono font-bold text-light-primary">
                            {o.id}
                          </td>
                          <td className="px-5 py-4">
                            <p className="font-semibold text-light-primary">
                              {o.customer}
                            </p>
                            <p className="text-xs text-light-on-surface-variant">
                              {o.restaurantName}
                            </p>
                          </td>
                          <td className="px-5 py-4 text-xs text-light-on-surface-variant max-w-xs">
                            {o.items
                              .map((i) => `${i.qty}× ${i.name}`)
                              .join(", ")}
                          </td>
                          <td className="px-5 py-4 font-mono font-bold text-light-primary">
                            {formatINR(o.total)}
                          </td>
                          <td className="px-5 py-4">
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                                o.status === "Delivered"
                                  ? "bg-light-surface-container text-light-on-surface-variant"
                                  : "bg-light-secondary-container text-light-on-secondary-container"
                              }`}
                            >
                              {o.status}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-right">
                            {nextLabel ? (
                              <button
                                onClick={() => advanceOrderStatus(o.id)}
                                className="px-3.5 py-1.5 rounded-full bg-light-primary hover:bg-light-primary-hover text-light-on-primary text-xs font-semibold transition"
                              >
                                {nextLabel}
                              </button>
                            ) : (
                              <span className="text-xs text-light-on-surface-variant font-medium">
                                Completed
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      {route !== "auth" && (
        <footer className="border-t border-light-outline-variant bg-light-surface-container-low mt-12 py-8 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-light-on-surface-variant">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-light-primary text-light-on-primary flex items-center justify-center font-display font-extrabold text-sm">
                W
              </span>
              <span className="font-display font-bold text-light-primary">
                Wing
              </span>
              <span>• Indiranagar, Bengaluru</span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <button
                onClick={() => navigate("discover")}
                className="hover:text-light-primary transition"
              >
                Discover
              </button>
              <button
                onClick={() => navigate("orders")}
                className="hover:text-light-primary transition"
              >
                My Orders
              </button>
              <button
                onClick={() => navigate("admin")}
                className="hover:text-light-primary transition"
              >
                Kitchen Admin Portal
              </button>
              <button
                onClick={() => navigate("auth")}
                className="hover:text-light-primary transition"
              >
                Account / Sign In
              </button>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}