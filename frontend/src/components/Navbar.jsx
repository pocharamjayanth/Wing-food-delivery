import { Link, useLocation } from "react-router-dom";
import { ShoppingBag, UtensilsCrossed, ShieldCheck, User, LogOut } from "lucide-react";
import { useApp } from "../context/AppContext";

export default function Navbar() {
  const { user, setUser, cart, orders } = useApp();
  const { pathname } = useLocation();
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  const navClass = (path) =>
    `px-3.5 py-2 rounded-lg text-sm font-medium transition ${
      pathname.startsWith(path)
        ? "bg-slate-900 text-white"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link to="/discover" className="flex items-center gap-2 font-bold text-xl text-slate-900">
          <span className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center">
            <UtensilsCrossed className="w-5 h-5" />
          </span>
          Wing
        </Link>

        <nav className="flex items-center gap-1.5 sm:gap-2">
          <Link to="/discover" className={navClass("/discover")}>
            Discover
          </Link>
          <Link to="/checkout" className={`${navClass("/checkout")} flex items-center gap-1.5`}>
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Cart</span>
            {cartCount > 0 && (
              <span className="px-1.5 py-0.5 text-xs rounded-full bg-emerald-500 text-white font-semibold">
                {cartCount}
              </span>
            )}
          </Link>
          <Link to="/admin" className={`${navClass("/admin")} flex items-center gap-1.5`}>
            <ShieldCheck className="w-4 h-4" />
            <span className="hidden sm:inline">Admin</span>
            {orders.length > 0 && (
              <span className="px-1.5 py-0.5 text-xs rounded-full bg-slate-200 text-slate-700 font-semibold">
                {orders.length}
              </span>
            )}
          </Link>

          {user ? (
            <button
              onClick={() => setUser(null)}
              className="ml-2 flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">{user.name}</span>
            </button>
          ) : (
            <Link
              to="/auth"
              className="ml-2 flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 transition"
            >
              <User className="w-4 h-4" />
              <span>Sign In</span>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}