"use client";
import { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";

export default function VerifyOtpPage() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email");
  const next = searchParams.get("next");
  const [otp, setOtp] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!otp) return setErr("OTP required");
    setErr("");
    setLoading(true);

    try {
      const res = await fetch("/api/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Verification failed");

      localStorage.setItem("token", data.token);
      const dest = next && next.startsWith("/") ? next : "/dashboard";
      router.push(dest);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex justify-center items-center min-h-screen bg-black text-gray-200 overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-black to-gray-800"></div>
      <div className="absolute top-10 left-10 w-40 h-40 bg-purple-700 rounded-full mix-blend-multiply filter blur-2xl opacity-50 animate-pulse"></div>
      <div className="absolute bottom-10 right-10 w-60 h-60 bg-blue-600 rounded-full mix-blend-multiply filter blur-2xl opacity-50 animate-ping"></div>

      {/* OTP Card */}
      <div className="relative z-10 w-full max-w-md bg-gray-900/60 border border-gray-700 backdrop-blur-lg shadow-2xl rounded-2xl p-8 text-center">
        <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
          Verify OTP
        </h1>
        <p className="text-gray-400 text-sm mb-6">
          An OTP has been sent to <span className="text-gray-300 font-medium">{email}</span>
        </p>

        <form onSubmit={onSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Enter OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            className="w-full border border-gray-700 rounded-lg p-3 bg-gray-800/50 text-white 
              focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          />
          {err && <p className="text-red-400 text-sm">{err}</p>}
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 
            text-white py-2.5 rounded-lg font-semibold transition-all shadow-lg hover:shadow-xl disabled:opacity-50"
            disabled={loading}
          >
            {loading ? "Verifying..." : "Verify OTP"}
          </button>
        </form>
      </div>
    </div>
  );
}
