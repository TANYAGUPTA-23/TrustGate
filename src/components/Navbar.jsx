"use client";
import { useEffect, useState, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  const loadUser = useCallback(async () => {
    try {
      const token =
        typeof window !== "" ? localStorage.getItem("token") : null;
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }
      const res = await fetch("/api/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("unauth");
      const data = await res.json();
      setUser(data);
    } catch (_) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser, pathname]);

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === "token") {
        loadUser();
      }
    };
    if (typeof window !== "undefined") {
      window.addEventListener("storage", onStorage);
    }
    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("storage", onStorage);
      }
    };
  }, [loadUser]);

  const logout = () => {
    if (typeof window !== "undefined") {
      localStorage.clear();
    }
    setUser(null);
    router.push("/");
  };

  return (
    <header className="sticky top-0 left-0 w-full flex justify-between items-center py-4 px-6 bg-black/80 backdrop-blur-xl z-50 border-b border-gray-700/50 shadow-[0_0_12px_rgba(0,0,0,0.6)]">
      {/* Logo */}
      <h1
        className="text-2xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-purple-300 via-pink-300 to-cyan-300 cursor-pointer hover:drop-shadow-[0_0_8px_#f0f]"
        onClick={() => router.push("/")}
      >
        TrustGate
      </h1>

      {/* Nav */}
      <nav className="space-x-3 flex items-center">
        {loading ? null : user ? (
          <>
            <span className="text-gray-300 tracking-wide">
              {/* Hello, {user.name || user.email} */}
            </span>
            <button
              onClick={logout}
              className="px-4 py-2 rounded-full bg-gradient-to-r from-red-700 to-red-500 text-white font-semibold shadow-lg hover:shadow-red-400/40 hover:scale-105 transition-all duration-200"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => router.push("/login")}
              className="px-4 py-2 rounded-full border border-cyan-400 text-cyan-300 hover:bg-cyan-400/20 hover:scale-105 transition-all duration-200"
            >
              Login
            </button>
            <button
              onClick={() => router.push("/signup")}
              className="px-4 py-2 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold shadow-lg hover:shadow-pink-400/40 hover:scale-105 transition-all duration-200"
            >
              Sign Up
            </button>
          </>
        )}
      </nav>
    </header>
  );
}
