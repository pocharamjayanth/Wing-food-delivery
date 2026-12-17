import { ArrowRight } from "lucide-react";
import { useApp } from "../context/AppContext";
import { RESTAURANTS } from "../data/mockData";

export default function AdminPage() {
  const { orders, advanceOrderStatus } = useApp();

  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const activeOrders = orders.filter((o) => o.status !== "Delivered").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Kitchen Admin Portal</h1>
        <p className="text-slate-500 mt-1">
          Advance live orders — status changes sync across the app.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <p className="text-xs font-medium text-slate-500">Total Orders</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{orders.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <p className="text-xs font-medium text-slate-500">Active Kitchens</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{RESTAURANTS.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <p className="text-xs font-medium text-slate-500">Revenue ({activeOrders} active)</p>
          <p className="text-2xl font-bold text-emerald-700 mt-1">₹{totalRevenue}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase border-b border-slate-200">
              <tr>
                <th className="px-5 py-3.5">Order ID</th>
                <th className="px-5 py-3.5">Kitchen</th>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Total</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4 font-mono font-medium text-slate-900">
                    {order.id}
                  </td>
                  <td className="px-5 py-4 text-slate-700">{order.restaurantName}</td>
                  <td className="px-5 py-4 text-slate-600">{order.customer}</td>
                  <td className="px-5 py-4 font-semibold text-slate-900">
                    ₹{order.total}
                  </td>
                  <td className="px-5 py-4">
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                      {order.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    {order.status === "Delivered" ? (
                      <span className="text-xs text-slate-400 font-medium">Completed</span>
                    ) : (
                      <button
                        onClick={() => advanceOrderStatus(order.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 transition"
                      >
                        Advance
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}