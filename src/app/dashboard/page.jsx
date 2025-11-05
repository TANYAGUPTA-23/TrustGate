"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null); // from /api/me
  const [profile, setProfile] = useState(null); // from /api/profile
  const [err, setErr] = useState("");

useEffect(() => {
  const init = async () => {
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

      if (!token) {
        router.replace(`/login?next=${encodeURIComponent("/dashboard")}`);
        return;
      }

      const meRes = await fetch("/api/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (meRes.ok) {
        const me = await meRes.json();
        setUser(me);
      }

      const profRes = await fetch("/api/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (profRes.ok) {
        const prof = await profRes.json();
        setProfile(prof);
      }
    } catch (e) {
      setErr("Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };
  init();
}, [router]);


  if (loading) return null;

  const displayName = profile?.firstName?.trim()
    ? `${profile.firstName}${profile.lastName ? " " + profile.lastName : ""}`
    : user?.name || user?.email || "User";

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-b from-black to-gray-900 text-gray-100 relative">
      {/* 🔷 Animated Background Blobs */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-0 left-0 w-[400px] h-[400px] bg-purple-900/30 rounded-full blur-3xl animate-blob"></div>
        <div className="absolute bottom-0 right-0 w-[350px] h-[350px] bg-blue-900/30 rounded-full blur-3xl animate-blob delay-2000"></div>
        <div className="absolute top-[50%] left-[60%] w-[250px] h-[250px] bg-cyan-900/30 rounded-full blur-3xl animate-blob delay-4000"></div>
      </div>

      {/* 🔶 Dashboard Card */}
      <div className="relative z-10 bg-black/40 backdrop-blur-xl shadow-2xl rounded-2xl px-8 py-10 w-full max-w-2xl border border-gray-700/50">
        <div className="flex flex-col items-center mb-6">
          <div className="relative w-24 h-24 mb-4">
            {user?.avatar ? (
              <img 
                src={user.avatar} 
                alt="Profile" 
                className="w-full h-full rounded-full object-cover border-2 border-purple-500"
              />
            ) : (
              <div className="w-full h-full rounded-full bg-purple-600 flex items-center justify-center text-2xl font-bold">
                {displayName?.charAt(0) || 'U'}
              </div>
            )}
          </div>
          <h1 className="text-3xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-pink-300">
            Welcome, {displayName}!
          </h1>
        </div>
        <p className="text-gray-400 text-center">
          {profile
            ? "Your profile has been saved. You can update it anytime."
            : "You haven't created your profile yet."}
        </p>

        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
          {!profile ? (
            <button
              onClick={() => router.push("/createProfile")}
              className="px-6 py-3 w-full sm:w-auto bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-medium shadow-lg hover:shadow-pink-400/40 transition"
            >
              Create Your Profile
            </button>
          ) : (
            <>
              <button
                onClick={() => router.push("/Profile/view")}
                className="px-6 py-3 w-full sm:w-auto bg-gray-700 hover:bg-gray-800 text-gray-300 border border-gray-600 rounded-lg flex items-center justify-center gap-2 shadow-md transition"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                    clipRule="evenodd"
                  />
                </svg>
                View Profile
              </button>

              <button
                onClick={() => router.push("/Profile/update")}
                className="px-6 py-3 w-full sm:w-auto bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg flex items-center justify-center gap-2 shadow-lg hover:shadow-pink-400/40 transition"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.793.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                </svg>
                Update Profile
              </button>
            </>
          )}
        </div>

        {err && <p className="text-red-400 text-sm mt-6 text-center">{err}</p>}
      </div>

      {/* Keyframes */}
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
