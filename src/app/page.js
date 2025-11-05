"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState , useRef} from "react";

export default function HomePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [showSignup, setShowSignup] = useState(false);
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [form, setForm] = useState({ name: "", phone: "", avatar: null });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState(null);
  const [cameraOpen, setCameraOpen] = useState(false);


  // Check authentication status
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      fetch("/api/me", {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => {
          if (res.ok) router.push("/dashboard");
          else {
            localStorage.removeItem("token");
            setLoading(false);
          }
        })
        .catch(() => {
          localStorage.removeItem("token");
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, [router]);

  // Handle OTP sending
  const handleSendOtp = async () => {
    try {
      setError("");
      setMessage("");
      setLoading(true);
      
      const res = await fetch("/api/send-signup-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send OTP");
      
      setStep(2);
      setMessage(`OTP sent to ${email}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle OTP verification
  const handleVerifyOtp = async () => {
    try {
      setError("");
      setMessage("");
      setLoading(true);
      
      const res = await fetch("/api/verify-signup-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid OTP");

      if (data.isExistingUser) {
        // Existing user - store token and redirect
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        router.push("/dashboard");
      } else {
        // New user - show profile form
        setStep(3);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle profile submission and update
const handleSubmitDetails = async () => {
  try {
    setError("");
    setMessage("");
    setLoading(true);

    // 1. First, create the user account
    const formData = new FormData();
    formData.append("email", email);
    formData.append("name", form.name);
    formData.append("phone", form.phone);
    if (form.avatar) {
      formData.append("avatar", form.avatar);
    }

    // Sign up the user
    const signupRes = await fetch("/api/signup", {
      method: "POST",
      body: formData,
    });

    const signupData = await signupRes.json();
    if (!signupRes.ok) throw new Error(signupData.error || "Failed to create account");

    // Store user data and token
    const token = signupData.token;
    const user = signupData.user;
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));

    // 2. Update the user's profile with additional details
    try {
      const profileData = {
        firstName: form.name.split(' ')[0],
        lastName: form.name.split(' ').slice(1).join(' ') || '',
        email: email,
        phone: form.phone,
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
        // Continue even if profile update fails, as the account was created successfully
      }
    } catch (profileError) {
      console.error('Error updating profile:', profileError);
      // Continue to dashboard even if profile update fails
    }

    // Redirect to dashboard after successful signup and profile update attempt
    router.push("/dashboard");
  } catch (err) {
    console.error("Signup error:", err);
    setError(err.message || "Failed to create account. Please try again.");
  } finally {
    setLoading(false);
  }
};

  // File input refs
  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  // Ensure video attaches and plays when overlay opens
  useEffect(() => {
    if (!cameraOpen) return;
    const video = videoRef.current;
    const stream = streamRef.current;
    if (!video || !stream) return;
    video.srcObject = stream;
    const tryPlay = () => {
      video.play().catch(() => {});
    };
    video.addEventListener('loadedmetadata', tryPlay, { once: true });
    // Try immediately as well
    tryPlay();
    return () => {
      video.removeEventListener('loadedmetadata', tryPlay);
    };
  }, [cameraOpen]);

  // Handle file selection from device
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setForm({ ...form, avatar: file });
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Open camera using getUserMedia with desktop support
  const handleTakePhoto = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        // Fallback to file picker if camera API not available
        fileInputRef.current?.click();
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
      streamRef.current = stream;
      setCameraOpen(true);
    } catch (err) {
      // If permission denied or error, fallback to file picker
      fileInputRef.current?.click();
    }
  };

  const handleCaptureFromStream = async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    const width = video.videoWidth || 640;
    const height = video.videoHeight || 480;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, width, height);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const file = new File([blob], 'photo.jpg', { type: 'image/jpeg' });
      setForm({ ...form, avatar: file });
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
      // stop stream and close overlay
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
        streamRef.current = null;
      }
      setCameraOpen(false);
    }, 'image/jpeg', 0.92);
  };

  const handleCloseCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  
  // Check if device supports camera
  const isMobile = () => {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  };


  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gradient-to-b from-gray-900 to-black">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-t-transparent border-gray-400"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-black to-gray-900 text-gray-100 relative">
      <main className="text-center space-y-6 z-10">
        <h1 className="text-6xl font-extrabold">Welcome to TrustGate</h1>
        <p>Immersive OTP-auth system using Next.js, Prisma, PostgreSQL</p>
        <div className="flex flex-col gap-4 pt-4">
          <button
            onClick={() => setShowSignup(true)}
            className="px-8 py-3 text-lg font-semibold rounded-full bg-gradient-to-r from-purple-600 to-pink-600"
          >
            Start your journey
          </button>
        </div>

        {/* Signup Flow UI */}
        {showSignup && (
          <div className="mt-6 bg-gray-800 p-6 rounded-lg space-y-4 mx-auto w-full max-w-md">
            <h3 className="text-xl font-bold">Signup Process</h3>

            {/* Error and success messages */}
            {error && <p className="text-red-500">{error}</p>}
            {message && <p className="text-green-500">{message}</p>}

            {step === 1 && (
              <>
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="w-full p-3 rounded bg-gray-700"
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                />
                <button
                  onClick={handleSendOtp}
                  disabled={!email || loading}
                  className="w-full p-2 bg-blue-600 rounded disabled:opacity-50"
                >
                  {loading ? "Sending..." : "Send OTP"}
                </button>
              </>
            )}

            {step === 2 && (
              <>
                <input
                  type="text"
                  placeholder="Enter OTP"
                  className="w-full p-3 rounded bg-gray-700"
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  maxLength={6}
                  disabled={loading}
                />
                <button
                  onClick={handleVerifyOtp}
                  disabled={otp.length !== 6 || loading}
                  className="w-full p-2 bg-green-600 rounded disabled:opacity-50"
                >
                  {loading ? "Verifying..." : "Verify OTP"}
                </button>
              </>
            )}

            {step === 3 && (
              <>
                <input
                  type="text"
                  placeholder="Full Name"
                  className="w-full p-3 rounded bg-gray-700"
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  disabled={loading}
                />
                <input
                  type="tel"
                  placeholder="Contact No"
                  className="w-full p-3 rounded bg-gray-700"
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  disabled={loading}
                />
                {/* <input
                  type="file"
                  className="w-full p-3 rounded bg-gray-700"
                  onChange={handleFileChange}
                  disabled={loading}
                  accept="image/*"
                /> */}
                <div className="flex flex-col gap-3">
                  {/* Image Preview or Upload Buttons */}
                  {preview ? (
                    <div className="mt-4 flex flex-col items-center">
                      <img
                        src={preview}
                        alt="Preview"
                        className="w-32 h-32 rounded-full object-cover border-2 border-gray-600"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setPreview(null);
                          setForm({ ...form, avatar: null });
                        }}
                        className="mt-2 text-sm text-red-500 hover:text-red-400"
                      >
                        Remove photo
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {/* Camera and File Upload Buttons */}
                      <button
                        type="button"
                        onClick={handleTakePhoto}
                        className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center justify-center gap-2"
                        disabled={loading}
                      >
                        <span>📷</span> Take Photo
                      </button>
                      
                      {/* Hidden file input for regular file selection */}
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleFileChange} 
                        style={{ display: 'none' }} 
                        ref={fileInputRef}
                      />

                      
                      {/* Or Divider */}
                      <div className="relative flex items-center">
                        <div className="flex-grow border-t border-gray-600"></div>
                        <span className="px-3 text-gray-400 text-sm">or</span>
                        <div className="flex-grow border-t border-gray-600"></div>
                      </div>
                      
                      {/* Upload from Device */}
                      <button
                        type="button"
                        onClick={() => fileInputRef.current.click()}
                        className="w-full px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg flex items-center justify-center gap-2"
                        disabled={loading}
                      >
                        <span>📁</span> Choose from Device
                      </button>
                    </div>
                  )}
                </div>

              {/* Camera overlay */}
              {cameraOpen && (
                <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
                  <div className="w-full max-w-md bg-gray-900 rounded-lg overflow-hidden shadow-xl">
                    <div className="relative bg-black">
                      <video ref={videoRef} className="w-full h-auto" playsInline muted autoPlay />
                    </div>
                    <div className="p-4 flex gap-3 justify-between">
                      <button
                        type="button"
                        onClick={handleCaptureFromStream}
                        className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded"
                      >
                        Capture
                      </button>
                      <button
                        type="button"
                        onClick={handleCloseCamera}
                        className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                  {/* Offscreen canvas for capture */}
                  <canvas ref={canvasRef} style={{ display: 'none' }} />
                </div>
              )}

                <button
                  onClick={handleSubmitDetails}
                  disabled={!form.name || loading}
                  className="w-full p-2 bg-purple-600 rounded disabled:opacity-50"
                >
                  {loading ? "Creating Account..." : "Upload & Continue"}
                </button>
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
}