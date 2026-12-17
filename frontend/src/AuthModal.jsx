import { useState, useRef } from "react";
// TODO: Swap these in once you match the exact export names in frontend/src/api.js
// import { sendOtpApi, verifyOtpApi } from "./api";

export default function AuthModal({ onClose, onSuccess }) {
  const [mode, setMode] = useState("signin"); // "signin" | "signup"
  const [step, setStep] = useState("form"); // "form" | "otp"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const inputRefs = useRef([]);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError("");
    if (!email.trim()) return setError("Please enter your email address.");
    if (mode === "signup" && !name.trim()) return setError("Please enter your name.");

    setLoading(true);
    try {
      // Real backend call:
      // await sendOtpApi({ name, email, mode });
      setStep("otp");
    } catch (err) {
      setError(err?.message || "Could not send OTP. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index, value) => {
    if (!/^\d?$/.test(value)) return;
    const next = [...otp];
    next[index] = value;
    setOtp(next);
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const code = otp.join("");
    if (code.length < 6) return setError("Enter all 6 digits.");

    setLoading(true);
    setError("");
    try {
      // Real backend call:
      // const data = await verifyOtpApi({ email, otp: code });
      // localStorage.setItem("wing_token", data.token);
      // onSuccess(data.user);

      // Temporary fallback until wired to api.js:
      onSuccess({ name: name || email.split("@")[0], email });
    } catch (err) {
      setError(err?.message || "Invalid OTP code.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-wing-primary/40 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-wing-surface rounded-2xl border border-wing-border p-6 shadow-xl space-y-5 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full hover:bg-wing-surface-low flex items-center justify-center text-wing-muted"
          aria-label="Close modal"
        >
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>

        <div className="space-y-1">
          <div className="w-10 h-10 rounded-xl bg-wing-primary text-wing-secondary-soft flex items-center justify-center mb-3">
            <span className="material-symbols-outlined text-[20px]">lunch_dining</span>
          </div>
          <h2 className="font-headline font-bold text-2xl text-wing-primary">
            {step === "otp" ? "Verify your email" : mode === "signin" ? "Welcome back" : "Create account"}
          </h2>
          <p className="text-sm text-wing-muted">
            {step === "otp"
              ? `We sent a 6-digit code to ${email}`
              : "Sign in to place orders and track live deliveries."}
          </p>
        </div>

        {error && (
          <div className="px-3.5 py-2.5 rounded-xl bg-wing-error-soft text-wing-error text-xs font-medium">
            {error}
          </div>
        )}

        {step === "form" ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div className="flex p-1 rounded-full bg-wing-surface-low border border-wing-border/50">
              {["signin", "signup"].map((tab) => (
                <button
                  type="button"
                  key={tab}
                  onClick={() => setMode(tab)}
                  className={`flex-1 py-1.5 rounded-full text-xs font-semibold transition ${
                    mode === tab ? "bg-wing-primary text-white" : "text-wing-muted"
                  }`}
                >
                  {tab === "signin" ? "Sign In" : "Create Account"}
                </button>
              ))}
            </div>

            {mode === "signup" && (
              <div className="space-y-1">
                <label className="text-xs font-medium text-wing-muted">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jayanth P"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-wing-surface-low border border-wing-border text-sm focus:outline-none focus:ring-2 focus:ring-wing-primary/20"
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-medium text-wing-muted">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-wing-surface-low border border-wing-border text-sm focus:outline-none focus:ring-2 focus:ring-wing-primary/20"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-full bg-wing-primary text-white text-sm font-semibold hover:bg-wing-primary-hover transition disabled:opacity-60"
            >
              {loading ? "Sending..." : "Send OTP"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-5">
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
                  className="w-11 h-12 text-center font-mono text-lg font-bold rounded-xl bg-wing-surface-low border border-wing-border text-wing-primary focus:outline-none focus:ring-2 focus:ring-wing-primary"
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-full bg-wing-primary text-white text-sm font-semibold hover:bg-wing-primary-hover transition disabled:opacity-60"
            >
              {loading ? "Verifying..." : "Verify & Continue"}
            </button>

            <button
              type="button"
              onClick={() => {
                setStep("form");
                setOtp(["", "", "", "", "", ""]);
              }}
              className="w-full text-xs font-medium text-wing-muted hover:text-wing-primary"
            >
              ← Change email address
            </button>
          </form>
        )}
      </div>
    </div>
  );
}