import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Star, Clock } from "lucide-react";
import { RESTAURANTS } from "../data/mockData";
import { useApp } from "../context/AppContext";
import MenuItemCard from "../components/MenuItemCard";
import CartSidebar from "../components/CartSidebar";

export default function MenuPage() {
  const { restaurantId } = useParams();
  const { cart, addToCart, updateQty } = useApp();

  const restaurant =
    RESTAURANTS.find((r) => r.id === restaurantId) || RESTAURANTS[0];

  const getQty = (itemId) => cart.find((i) => i.id === itemId)?.qty || 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
      <div className="lg:col-span-2 space-y-6">
        <Link
          to="/discover"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to kitchens
        </Link>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{restaurant.name}</h1>
            <p className="text-sm text-slate-500 mt-1">{restaurant.cuisine}</p>
            <div className="flex items-center gap-4 mt-3 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {restaurant.deliveryTime}
              </span>
              <span>₹{restaurant.costForTwo} for two</span>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-sm font-semibold">
            <Star className="w-3.5 h-3.5 fill-white" />
            {restaurant.rating}
          </span>
        </div>

        <div className="space-y-3">
          {restaurant.menu.map((item) => (
            <MenuItemCard
              key={item.id}
              item={item}
              qty={getQty(item.id)}
              onAdd={() => addToCart(item, restaurant)}
              onUpdateQty={(delta) => updateQty(item.id, delta)}
            />
          ))}
        </div>
      </div>

      <div className="lg:col-span-1">
        <CartSidebar />
      </div>
    </div>
  );
}