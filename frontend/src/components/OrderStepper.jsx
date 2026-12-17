import { Check } from "lucide-react";
import { ORDER_STEPS } from "../data/mockData";

export default function OrderStepper({ currentStatus }) {
  const activeIdx = ORDER_STEPS.indexOf(currentStatus);

  return (
    <div className="grid grid-cols-4 gap-2">
      {ORDER_STEPS.map((step, idx) => {
        const done = idx <= activeIdx;
        return (
          <div key={step} className="space-y-2">
            <div className="flex items-center gap-2">
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                  done ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-500"
                }`}
              >
                {done ? <Check className="w-3.5 h-3.5" /> : idx + 1}
              </div>
              <div
                className={`h-1 flex-1 rounded-full ${
                  idx < activeIdx ? "bg-emerald-600" : "bg-slate-200"
                }`}
              />
            </div>
            <p className={`text-xs font-medium ${done ? "text-slate-900" : "text-slate-400"}`}>
              {step}
            </p>
          </div>
        );
      })}
    </div>
  );
}