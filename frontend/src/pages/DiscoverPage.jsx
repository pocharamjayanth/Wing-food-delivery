import { useMemo, useState } from "react";
import { Search, Leaf } from "lucide-react";
import { RESTAURANTS } from "../data/mockData";
import RestaurantCard from "../components/RestaurantCard";

export default function DiscoverPage() {
  const [search, setSearch] = useState("");
  const [cuisine, setCuisine] = useState("All");
  const [vegOnly, setVegOnly] = useState(false);

  const cuisines = useMemo(
    () => ["All", ...Array.from(new Set(RESTAURANTS.map((r) => r.cuisine)))],
    []
  );

  const filtered = useMemo(() => {
    return RESTAURANTS.filter((r) => {
      const matchesSearch =
        r.name.toLowerCase().includes(search.toLowerCase()) ||
        r.cuisine.toLowerCase().includes(search.toLowerCase());
      const matchesCuisine = cuisine === "All" || r.cuisine === cuisine;
      const matchesVeg = !vegOnly || r.pureVeg;
      return matchesSearch && matchesCuisine && matchesVeg;
    });
  }, [search, cuisine, vegOnly]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
            Discover Kitchens
          </h1>
          <p className="text-slate-500 mt-1">
            Order fresh meals from top-rated kitchens near you.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search restaurants or cuisines..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/15"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {cuisines.map((c) => (
          <button
            key={c}
            onClick={() => setCuisine(c)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium border transition ${
              cuisine === c
                ? "bg-slate-900 text-white border-slate-900"
                : "bg-white text-slate-600 border-slate-200 hover:border-slate-400"
            }`}
          >
            {c}
          </button>
        ))}

        <button
          onClick={() => setVegOnly((v) => !v)}
          className={`ml-auto px-4 py-1.5 rounded-full text-sm font-medium border inline-flex items-center gap-1.5 transition ${
            vegOnly
              ? "bg-emerald-50 text-emerald-700 border-emerald-500"
              : "bg-white text-slate-600 border-slate-200 hover:border-slate-400"
          }`}
        >
          <Leaf className="w-4 h-4" />
          Pure Veg
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500">
          No kitchens match your current filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((r) => (
            <RestaurantCard key={r.id} restaurant={r} />
          ))}
        </div>
      )}
    </div>
  );
}