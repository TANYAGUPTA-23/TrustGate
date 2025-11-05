"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SignupPage() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [verifyMsg, setVerifyMsg] = useState("");
  const router = useRouter();

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (name === "email") {
      setEmailVerified(false);
      setOtp("");
      setOtpSent(false);
      setVerifyMsg("");
    }
  };

  const validate = () => {
    if (!form.name || !form.email || !form.password)
      return "Name, email & password are required";
    if (form.phone && !/^\d{10}$/.test(form.phone))
      return "Phone must be 10 digits if provided";
    return null;
  };

  const sendSignupOtp = async () => {
    setErr("");
    setVerifyMsg("");
    if (!form.email) return setErr("Enter email first");
    try {
      const res = await fetch("/api/send-signup-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send OTP");
      setOtpSent(true);
      setVerifyMsg("OTP sent to your email");
    } catch (e) {
      setErr(e.message);
    }
  };

  const verifySignupOtp = async () => {
    setErr("");
    setVerifyMsg("");
    if (!otp) return setErr("Enter OTP to verify email");
    try {
      const res = await fetch("/api/verify-signup-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, otp }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to verify OTP");
      setEmailVerified(true);
      setVerifyMsg("Email verified successfully");
    } catch (e) {
      setErr(e.message);
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    const v = validate();
    if (v) return setErr(v);
    if (!emailVerified) return setErr("Verify your email first");
    setLoading(true);

    try {
      // 1. First, create the user account
      const signupRes = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      
      const signupData = await signupRes.json();
      if (!signupRes.ok) throw new Error(signupData.error || "Signup failed");

      // Store the authentication token
      const token = signupData.token;
      
      // 2. Update the user's profile with the form data
      try {
        const profileData = {
          firstName: form.name.split(' ')[0],
          lastName: form.name.split(' ').slice(1).join(' ') || '',
          email: form.email,
          phone: form.phone || '',
          // Add any other profile fields you want to update
        };

        const profileRes = await fetch('/api/profile', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(profileData)
        });

        if (!profileRes.ok) {
          const errorData = await profileRes.json();
          console.warn('Profile update warning:', errorData.message || 'Failed to update profile');
          // Continue even if profile update fails
        }
      } catch (profileError) {
        console.error('Error updating profile:', profileError);
        // Continue to login even if profile update fails
      }

      // Redirect to login after successful signup
      router.push("/login");
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-b from-black to-gray-900 text-gray-100 relative">
      {/* 🔷 Animated Background Blobs */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-0 left-0 w-[400px] h-[400px] bg-purple-900/30 rounded-full blur-3xl animate-blob"></div>
        <div className="absolute bottom-0 right-0 w-[350px] h-[350px] bg-blue-900/30 rounded-full blur-3xl animate-blob delay-2000"></div>
        <div className="absolute top-[50%] left-[60%] w-[250px] h-[250px] bg-cyan-900/30 rounded-full blur-3xl animate-blob delay-4000"></div>
      </div>

      {/* 🔶 Signup Card */}
      <div className="relative z-10 bg-black/40 backdrop-blur-xl shadow-2xl rounded-2xl px-8 py-10 w-full max-w-md border border-gray-700/50">
        <h1 className="text-3xl font-bold text-center mb-6 text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-pink-300">
          Create Account
        </h1>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block font-medium mb-1 text-gray-300">Full Name</label>
            <input
              name="name"
              value={form.name}
              onChange={onChange}
              className="w-full px-3 py-2 border border-gray-600 rounded-lg bg-gray-900/60 text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div>
            <label className="block font-medium mb-1 text-gray-300">Email</label>
            <div className="flex gap-2">
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={onChange}
                className="flex-1 px-3 py-2 border border-gray-600 rounded-lg bg-gray-900/60 text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <button
                type="button"
                onClick={sendSignupOtp}
                disabled={emailVerified}
                className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg text-white shadow-md hover:opacity-90 transition disabled:opacity-50"
              >
                {emailVerified ? "Verified" : "Verify"}
              </button>
            </div>

            {otpSent && !emailVerified && (
              <div className="mt-2 flex gap-2">
                <input
                  type="text"
                  placeholder="Enter OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-600 rounded-lg bg-gray-900/60 text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <button
                  type="button"
                  onClick={verifySignupOtp}
                  className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg text-white shadow-md hover:opacity-90 transition"
                >
                  Submit
                </button>
              </div>
            )}
            {verifyMsg && <p className="text-green-400 text-sm mt-1">{verifyMsg}</p>}
          </div>

          <div>
            <label className="block font-medium mb-1 text-gray-300">Phone (optional)</label>
            <input
              name="phone"
              value={form.phone}
              onChange={onChange}
              className="w-full px-3 py-2 border border-gray-600 rounded-lg bg-gray-900/60 text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div>
            <label className="block font-medium mb-1 text-gray-300">Password</label>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={onChange}
              className="w-full px-3 py-2 border border-gray-600 rounded-lg bg-gray-900/60 text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          {err && <p className="text-red-400 text-sm mt-2">{err}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 font-semibold rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg hover:shadow-pink-400/40 transition transform hover:scale-105 disabled:opacity-50"
          >
            {loading ? "Creating account..." : "Sign Up"}
          </button>
        </form>

        <p className="text-sm mt-4 text-center text-gray-400">
          Already have an account?{" "}
          <a href="/login" className="text-cyan-300 hover:underline">
            Login
          </a>
        </p>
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
