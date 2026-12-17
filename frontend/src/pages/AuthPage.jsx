import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";

export default function AuthPage() {
  const { setUser } = useApp();
  const navigate = useNavigate();

  const [mode, setMode] = useState("signin");
  const [step, setStep] = useState("form");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const inputRefs = useRef([]);

  const handleOtpChange = (index, value) => {
    if (!/^\d?$/.test(value)) return;
    const next = [...otp];
    next[index] = value;
    setOtp(next);
    if (value && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleVerify = (e) => {
    e.preventDefault();
    setUser({
      name: name.trim() || email.split("@")[0] || "Guest",
      email,
    });
    navigate("/discover");
  };

  return (
    <div className="max-w-md mx-auto py-8">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {step === "otp"
              ? "Verify OTP"
              : mode === "signin"
              ? "Sign in to Wing"
              : "Create your account"}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {step === "otp"
              ? `Enter the 6-digit code sent to ${email}`
              : "Fast ordering and live delivery tracking."}
          </p>
        </div>

        {step === "form" ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setStep("otp");
            }}
            className="space-y-4"
          >
            <div className="flex p-1 rounded-xl bg-slate-100">
              {["signin", "signup"].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setMode(tab)}
                  className={`flex-1 py-2 rounded-lg text-xs font-semibold transition ${
                    mode === tab ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
                  }`}
                >
                  {tab === "signin" ? "Sign In" : "Create Account"}
                </button>
              ))}
            </div>

            {mode === "signup" && (
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jayanth P"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/15"
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/15"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition"
            >
              Send OTP
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerify} className="space-y-5">
            <div className="flex justify-between gap-2">
              {otp.map((digit, i) => (
                <input
                  key={i}
                  ref={(el) => (inputRefs.current[i] = el)}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(i, e.target.value)}
                  className="w-11 h-12 text-center font-mono text-lg font-bold rounded-xl bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              ))}
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition"
            >
              Verify & Continue
            </button>

            <button
              type="button"
              onClick={() => setStep("form")}
              className="w-full text-xs font-medium text-slate-500 hover:text-slate-900"
            >
              ← Change email address
            </button>
          </form>
        )}
      </div>
    </div>
  );
}