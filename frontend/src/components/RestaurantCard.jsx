import { Link } from "react-router-dom";
import { Clock, Star, Leaf } from "lucide-react";

export default function RestaurantCard({ restaurant }) {
  return (
    <Link
      to={`/menu/${restaurant.id}`}
      className="group bg-white rounded-2xl border border-slate-200 p-5 hover:border-slate-400 hover:shadow-md transition flex flex-col justify-between gap-4"
    >
      <div className="space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
              {restaurant.tag}
            </span>
            {restaurant.pureVeg && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">
                <Leaf className="w-3 h-3" /> Veg
              </span>
            )}
          </div>
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold">
            <Star className="w-3 h-3 fill-white" />
            {restaurant.rating}
          </span>
        </div>

        <div>
          <h3 className="font-bold text-lg text-slate-900 group-hover:text-emerald-700 transition">
            {restaurant.name}
          </h3>
          <p className="text-sm text-slate-500">{restaurant.cuisine}</p>
        </div>
      </div>

      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-slate-500">
        <span className="inline-flex items-center gap-1">
          <Clock className="w-3.5 h-3.5" />
          {restaurant.deliveryTime}
        </span>
        <span className="text-slate-700 font-semibold">₹{restaurant.costForTwo} for two</span>
      </div>
    </Link>
  );
}