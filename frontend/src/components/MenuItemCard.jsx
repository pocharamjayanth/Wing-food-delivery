import { Plus, Minus } from "lucide-react";

export default function MenuItemCard({ item, qty, onAdd, onUpdateQty }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between gap-4">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span
            className={`w-3.5 h-3.5 rounded-sm border-2 flex items-center justify-center ${
              item.veg ? "border-emerald-600" : "border-red-600"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                item.veg ? "bg-emerald-600" : "bg-red-600"
              }`}
            />
          </span>
          <h4 className="font-semibold text-slate-900">{item.name}</h4>
        </div>
        <p className="text-sm text-slate-500">{item.desc}</p>
        <p className="text-sm font-bold text-slate-900 pt-1">₹{item.price}</p>
      </div>

      {qty === 0 ? (
        <button
          onClick={onAdd}
          className="px-5 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 hover:bg-slate-900 hover:text-white hover:border-slate-900 transition"
        >
          Add
        </button>
      ) : (
        <div className="flex items-center gap-2.5 px-2 py-1 rounded-xl bg-slate-900 text-white">
          <button
            onClick={() => onUpdateQty(-1)}
            className="w-7 h-7 rounded-lg hover:bg-white/15 flex items-center justify-center"
            aria-label="Decrease quantity"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span className="text-sm font-semibold w-4 text-center">{qty}</span>
          <button
            onClick={() => onUpdateQty(1)}
            className="w-7 h-7 rounded-lg hover:bg-white/15 flex items-center justify-center"
            aria-label="Increase quantity"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}