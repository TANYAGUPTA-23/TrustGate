"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");

      const next = searchParams.get("next");
      const nextParam = next ? `&next=${encodeURIComponent(next)}` : "";
      router.push(`verifyOTP?email=${encodeURIComponent(email)}${nextParam}`);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-black to-gray-900 text-gray-100 relative overflow-hidden">
      {/* Animated Gradient Blobs */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-0 left-0 w-[350px] h-[350px] bg-purple-900/30 rounded-full blur-3xl animate-blob"></div>
        <div className="absolute bottom-0 right-0 w-[300px] h-[300px] bg-cyan-900/30 rounded-full blur-3xl animate-blob delay-2000"></div>
        <div className="absolute top-[60%] left-[65%] w-[200px] h-[200px] bg-pink-900/30 rounded-full blur-3xl animate-blob delay-4000"></div>
      </div>

      {/* Login Card */}
      <div className="relative z-10 bg-black/40 backdrop-blur-xl shadow-2xl rounded-2xl px-8 py-10 w-full max-w-md border border-gray-700/50">
        <h2 className="text-3xl font-extrabold text-center mb-6 bg-clip-text text-transparent bg-gradient-to-r from-purple-300 via-pink-300 to-cyan-300">
          Welcome Back 👋
        </h2>
        <p className="text-center text-gray-400 mb-8 text-sm">
          Log in to continue to your account
        </p>

        <form onSubmit={onSubmit} className="space-y-5">
          <div>
            <label className="text-sm font-medium text-gray-300 block mb-1">
              Email
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              className="w-full border border-gray-600 rounded-lg p-3 bg-gray-800 text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-300 block mb-1">
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              className="w-full border border-gray-600 rounded-lg p-3 bg-gray-800 text-gray-100 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <div className="text-right mt-1">
              <a
                href="/forgotPassword"
                className="text-sm text-cyan-300 hover:underline hover:text-cyan-200 transition"
              >
                Forgot Password?
              </a>
            </div>
          </div>

          {err && (
            <p className="text-red-400 text-sm bg-red-900/50 border border-red-700 p-2 rounded-lg text-center">
              {err}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-lg font-semibold text-white transition-all ${
              loading
                ? "bg-gray-500 cursor-not-allowed"
                : "bg-gradient-to-r from-purple-600 to-pink-600 hover:shadow-lg hover:shadow-pink-400/30 hover:scale-105"
            }`}
          >
            {loading ? "Sending OTP..." : "Login"}
          </button>
        </form>

        <p className="text-sm text-center mt-6 text-gray-400">
          Don’t have an account?{" "}
          <a
            href="/signup"
            className="font-semibold bg-clip-text text-transparent bg-gradient-to-r from-purple-300 via-pink-300 to-cyan-300 hover:opacity-80"
          >
            Sign Up
          </a>
        </p>
      </div>

      {/* Blob Animation Keyframes */}
      <style>{`
        @keyframes blob {
          0%, 100% {
            transform: scale(1) translate(0, 0);
          }
          33% {
            transform: scale(1.2) translate(30px, -20px);
          }
          66% {
            transform: scale(0.8) translate(-20px, 30px);
          }
        }
        .animate-blob {
          animation: blob 8s infinite;
        }
      `}</style>
    </div>
  );
}
