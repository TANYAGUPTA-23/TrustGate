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
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-black via-gray-900 to-gray-800 p-6 relative overflow-hidden">
      {/* Background decorative blobs */}
      <div className="absolute -top-20 -right-20 w-72 h-72 bg-gray-700 rounded-full mix-blend-multiply blur-3xl opacity-30 animate-pulse"></div>
      <div className="absolute -bottom-20 -left-20 w-72 h-72 bg-gray-600 rounded-full mix-blend-multiply blur-3xl opacity-30 animate-pulse"></div>

      {/* Reset Password Card */}
      <div className="w-full max-w-md bg-gray-800/90 backdrop-blur-lg border border-gray-700 shadow-2xl rounded-3xl p-10 relative z-10">
        <h1 className="text-3xl font-extrabold text-center mb-4 text-gray-300 tracking-tight">
          🔑 Reset Password
        </h1>
        <p className="text-center text-gray-400 text-sm mb-8">
          Enter your new password below to secure your account
        </p>

        <form onSubmit={onSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1 group-hover:text-gray-300 transition">
              New Password
            </label>
            <input
              type="password"
              placeholder="Enter new password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-gray-600 rounded-lg px-3 py-2 text-gray-300 bg-gray-700 focus:ring-2 focus:ring-gray-500 focus:border-gray-500 outline-none transition-all shadow-inner hover:shadow-md"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1 group-hover:text-gray-300 transition">
              Confirm Password
            </label>
            <input
              type="password"
              placeholder="Re-enter new password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="w-full border border-gray-600 rounded-lg px-3 py-2 text-gray-300 bg-gray-700 focus:ring-2 focus:ring-gray-500 focus:border-gray-500 outline-none transition-all shadow-inner hover:shadow-md"
              required
            />
          </div>

          {err && (
            <p className="text-red-400 text-sm mb-4 text-center bg-red-900/50 border border-red-700 py-2 rounded-md">
              {err}
            </p>
          )}
          {msg && (
            <p className="text-green-400 text-sm mb-4 text-center bg-green-900/50 border border-green-700 py-2 rounded-md">
              {msg}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-xl font-semibold text-white text-lg transition-all duration-200 ${
              loading
                ? "bg-gray-600 cursor-not-allowed"
                : "bg-gray-600 hover:bg-gray-700 shadow-md hover:shadow-lg"
            }`}
          >
            {loading ? "Updating..." : "Update Password"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => router.push("/login")}
            className="px-5 py-2 bg-gray-700 border border-gray-600 text-gray-300 rounded-md shadow-sm hover:bg-gray-800 transition-all"
          >
            Back to Login
          </button>
        </div>
      </div>
    </div>
  );
}
