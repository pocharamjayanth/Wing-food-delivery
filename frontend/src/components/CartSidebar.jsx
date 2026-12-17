import { Link } from "react-router-dom";
import { ShoppingBag, Trash2 } from "lucide-react";
import { useApp } from "../context/AppContext";

export default function CartSidebar() {
  const { cart, updateQty, clearCart } = useApp();
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const deliveryFee = cart.length > 0 ? 35 : 0;
  const total = subtotal + deliveryFee;

  return (
    <aside className="lg:sticky lg:top-24 bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <ShoppingBag className="w-5 h-5 text-slate-900" />
          <h3 className="font-bold text-lg text-slate-900">Your Cart</h3>
        </div>
        {cart.length > 0 && (
          <button
            onClick={clearCart}
            className="text-xs font-medium text-red-600 hover:underline flex items-center gap-1"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear
          </button>
        )}
      </div>

      {cart.length === 0 ? (
        <p className="text-sm text-slate-500 text-center py-8">
          Your cart is empty. Add items from the menu to get started.
        </p>
      ) : (
        <>
          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div key={item.id} className="flex items-center justify-between text-sm">
                <div className="min-w-0 pr-2">
                  <p className="font-medium text-slate-900 truncate">{item.name}</p>
                  <p className="text-xs text-slate-500">₹{item.price} each</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => updateQty(item.id, -1)}
                    className="w-6 h-6 rounded-md border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-bold"
                  >
                    −
                  </button>
                  <span className="text-xs font-semibold w-4 text-center">{item.qty}</span>
                  <button
                    onClick={() => updateQty(item.id, 1)}
                    className="w-6 h-6 rounded-md border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-bold"
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-1.5 text-sm pt-3 border-t border-slate-100">
            <div className="flex justify-between text-slate-500">
              <span>Subtotal</span>
              <span>₹{subtotal}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>Delivery Fee</span>
              <span>₹{deliveryFee}</span>
            </div>
            <div className="flex justify-between font-bold text-slate-900 pt-1 text-base">
              <span>Total</span>
              <span>₹{total}</span>
            </div>
          </div>

          <Link
            to="/checkout"
            className="block w-full text-center py-3 rounded-xl bg-slate-900 text-white font-semibold text-sm hover:bg-slate-800 transition"
          >
            Proceed to Checkout • ₹{total}
          </Link>
        </>
      )}
    </aside>
  );
}