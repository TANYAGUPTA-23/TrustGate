"use client";
import { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";

export default function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    setMsg("");
    if (!password || !confirm) return setErr("All fields are required");
    if (password !== confirm) return setErr("Passwords do not match");
    setLoading(true);

    try {
      const res = await fetch("/api/resetPassword", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword: password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to reset password");
      setMsg("✅ Password updated successfully!");
      setTimeout(() => router.push("/login"), 2000);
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

      {/* Reset Password Card */}
      <div className="relative z-10 w-full max-w-md bg-black/40 backdrop-blur-xl border border-gray-700/50 shadow-2xl rounded-2xl p-10 text-center hover:-translate-y-1 hover:shadow-pink-400/30 transition-all duration-300">
        <h1 className="text-3xl font-extrabold mb-3 bg-clip-text text-transparent bg-gradient-to-r from-purple-300 via-pink-300 to-cyan-300">
          🔑 Reset Password
        </h1>
        <p className="text-gray-400 text-sm mb-8">
          Enter your new password below to secure your account.
        </p>

        <form onSubmit={onSubmit} className="space-y-5">
          <div className="text-left">
            <label className="text-sm font-medium text-gray-300 block mb-1">
              New Password
            </label>
            <input
              type="password"
              placeholder="Enter new password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-gray-600 rounded-lg p-3 bg-gray-800 text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
              required
            />
          </div>

          <div className="text-left">
            <label className="text-sm font-medium text-gray-300 block mb-1">
              Confirm Password
            </label>
            <input
              type="password"
              placeholder="Re-enter new password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="w-full border border-gray-600 rounded-lg p-3 bg-gray-800 text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
              required
            />
          </div>

          {err && (
            <p className="text-red-400 text-sm bg-red-900/50 border border-red-700 p-2 rounded-lg text-center animate-fadeIn">
              {err}
            </p>
          )}
          {msg && (
            <p className="text-green-400 text-sm bg-green-900/50 border border-green-700 p-2 rounded-lg text-center animate-fadeIn">
              {msg}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-lg font-semibold text-white text-lg transition-all duration-200 ${
              loading
                ? "bg-gray-500 cursor-not-allowed"
                : "bg-gradient-to-r from-purple-600 to-pink-600 hover:shadow-lg hover:shadow-pink-400/30 hover:scale-105"
            }`}
          >
            {loading ? "Updating..." : "Update Password"}
          </button>
        </form>

        <p className="text-sm text-gray-400 mt-6">
          Remembered your password?{" "}
          <button
            onClick={() => router.push("/login")}
            className="font-semibold bg-clip-text text-transparent bg-gradient-to-r from-purple-300 via-pink-300 to-cyan-300 hover:opacity-80"
          >
            Back to Login
          </button>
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
