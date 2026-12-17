import { useState } from "react";
import { Link } from "react-router-dom";
import { MapPin, Wallet } from "lucide-react";
import { useApp } from "../context/AppContext";
import OrderStepper from "../components/OrderStepper";

export default function CheckoutPage() {
  const { cart, orders, placeOrder } = useApp();
  const [address, setAddress] = useState("100 Feet Road, Indiranagar");
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [latestOrder, setLatestOrder] = useState(orders[0] || null);

  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const deliveryFee = cart.length > 0 ? 35 : 0;
  const total = subtotal + deliveryFee;

  const handleSubmit = (e) => {
    e.preventDefault();
    const created = placeOrder({ address, paymentMethod });
    if (created) setLatestOrder(created);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
      <div className="lg:col-span-2 space-y-6">
        <h1 className="text-3xl font-bold text-slate-900">Checkout & Tracking</h1>

        {cart.length > 0 ? (
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5"
          >
            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                <MapPin className="w-4 h-4 text-emerald-600" />
                Delivery Address
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/15"
              />
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                <Wallet className="w-4 h-4 text-emerald-600" />
                Payment Method
              </label>
              <div className="grid grid-cols-2 gap-3">
                {["COD", "UPI"].map((method) => (
                  <button
                    type="button"
                    key={method}
                    onClick={() => setPaymentMethod(method)}
                    className={`py-2.5 rounded-xl text-sm font-semibold border transition ${
                      paymentMethod === method
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-400"
                    }`}
                  >
                    {method === "COD" ? "Cash on Delivery" : "UPI / QR"}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-700 transition"
            >
              Place Order • ₹{total}
            </button>
          </form>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 flex items-center justify-between gap-4">
            <p className="text-sm text-slate-500">Your cart is empty.</p>
            <Link
              to="/discover"
              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800"
            >
              Browse Kitchens
            </Link>
          </div>
        )}

        {latestOrder && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-mono text-slate-500">{latestOrder.id}</p>
                <h2 className="text-lg font-bold text-slate-900">
                  {latestOrder.restaurantName}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {latestOrder.address} • {latestOrder.paymentMethod} • {latestOrder.createdAt}
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                {latestOrder.status}
              </span>
            </div>

            <OrderStepper currentStatus={latestOrder.status} />
          </div>
        )}
      </div>

      <aside className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h3 className="font-bold text-lg text-slate-900 border-b border-slate-100 pb-3">
          Order Summary
        </h3>
        {cart.length === 0 ? (
          <p className="text-sm text-slate-500">No items selected.</p>
        ) : (
          <>
            <div className="space-y-2 text-sm">
              {cart.map((item) => (
                <div key={item.id} className="flex justify-between">
                  <span className="text-slate-700">
                    {item.qty} × {item.name}
                  </span>
                  <span className="font-medium text-slate-900">
                    ₹{item.qty * item.price}
                  </span>
                </div>
              ))}
            </div>
            <div className="pt-3 border-t border-slate-100 space-y-1 text-sm">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal</span>
                <span>₹{subtotal}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Delivery</span>
                <span>₹{deliveryFee}</span>
              </div>
              <div className="flex justify-between font-bold text-slate-900 pt-1 text-base">
                <span>Total</span>
                <span>₹{total}</span>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}