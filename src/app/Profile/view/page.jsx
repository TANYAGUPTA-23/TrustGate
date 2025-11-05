"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  User,
  Mail,
  Briefcase,
  MapPin,
  Globe,
  Heart,
  GraduationCap,
  Building,
  FileText,
  ArrowLeft,
  Edit,
} from "lucide-react";

export default function ViewProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    const init = async () => {
      try {
        const token =
          typeof window !== "undefined" ? localStorage.getItem("token") : null;
        if (!token) {
          router.replace(`/login?next=${encodeURIComponent("/Profile/view")}`);
          return;
        }
        const res = await fetch("/api/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || "Failed to load profile");
        }
        const data = await res.json();
        setProfile(data);
      } catch (e) {
        setErr(e.message);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [router]);

  if (loading)
    return (
      <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-black via-gray-900 to-gray-800">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-gray-500 border-solid"></div>
      </div>
    );

  const fullName = `${profile?.firstName || ""} ${profile?.lastName || ""}`.trim();

  return (
    <div className="min-h-screen bg-gradient-to-b from-black to-gray-900 text-gray-100 relative">
      {/* Animated Gradient Blobs */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-0 left-0 w-[400px] h-[400px] bg-purple-900/30 rounded-full blur-3xl animate-blob"></div>
        <div className="absolute bottom-0 right-0 w-[350px] h-[350px] bg-blue-900/30 rounded-full blur-3xl animate-blob delay-2000"></div>
        <div className="absolute top-[50%] left-[60%] w-[250px] h-[250px] bg-cyan-900/30 rounded-full blur-3xl animate-blob delay-4000"></div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Profile Header */}
        <div className="relative bg-black/40 backdrop-blur-xl rounded-2xl p-6 mb-8 border border-gray-700/50 shadow-lg">
          {/* Buttons in top-right */}
          <div className="absolute top-4 right-4 flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => router.push("/dashboard")}
              className="px-4 py-2 bg-gray-700/50 border border-gray-600/40 rounded-lg text-gray-200 flex items-center gap-2 hover:bg-gray-600/60 hover:scale-105 transition-all font-medium shadow-md"
            >
              <ArrowLeft size={16} /> Dashboard
            </button>
            <button
              onClick={() => router.push("/Profile/update")}
              className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg text-white flex items-center gap-2 hover:shadow-lg hover:shadow-pink-400/30 hover:scale-105 transition-all font-semibold"
            >
              <Edit size={16} /> Update
            </button>
          </div>

          <div className="flex flex-col md:flex-row items-center gap-6 mt-8">
            
            <div className="text-center md:text-left mt-4 md:mt-0">
              <h1 className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-purple-300 to-pink-300">
                {fullName || "Unnamed User"}
              </h1>
              <p className="text-gray-400 mt-2 flex items-center justify-center md:justify-start gap-2">
                <Mail size={18} /> {profile?.email}
              </p>
            </div>
          </div>
        </div>

        {err && (
          <div className="mb-8 p-4 bg-red-900/30 border border-red-700/50 rounded-lg text-red-200 text-center">
            {err}
          </div>
        )}

        {!profile ? (
          <div className="text-center py-20 bg-black/40 backdrop-blur-xl rounded-2xl p-8 border border-gray-700/50">
            <p className="text-gray-400 text-lg mb-6">You haven't created your profile yet.</p>
            <button
              onClick={() => router.push("/createProfile")}
              className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-pink-400/30 hover:scale-105 transition-all duration-200"
            >
              Create Your Profile
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            <Section title="Personal Information">
              <Field label="Date of Birth" value={profile.dob ? new Date(profile.dob).toLocaleDateString() : ""} icon={<FileText />} />
              <Field label="Address" value={profile.address} icon={<MapPin />} />
              <Field label="Location" value={profile.location} icon={<MapPin />} />
            </Section>

            <Section title="Professional Details">
              <Field label="Profession" value={profile.profession} icon={<Briefcase />} />
              <Field label="Company Name" value={profile.companyName} icon={<Building />} />
              <Field label="Company Details" value={profile.companyDetails} icon={<FileText />} />
            </Section>

            <Section title="Education & Skills">
              <Field label="Education" value={profile.education} icon={<GraduationCap />} />
              <Field label="Skills" value={profile.skills} icon={<FileText />} />
            </Section>

            <Section title="More About You">
              <Field label="Hobbies" value={profile.hobbies} icon={<Heart />} />
              <Field label="Website" value={profile.website} icon={<Globe />} />
              <Field label="Bio" value={profile.bio} icon={<FileText />} />
            </Section>
          </div>
        )}
      </div>

      {/* Blob Animation Keyframes */}
      <style jsx>{`
        @keyframes blob {
          0%, 100% { transform: scale(1) translate(0, 0); }
          33% { transform: scale(1.2) translate(30px, -20px); }
          66% { transform: scale(0.8) translate(-20px, 30px); }
        }
        .animate-blob { animation: blob 8s infinite; }
      `}</style>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="bg-black/40 backdrop-blur-xl border border-gray-700/50 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 hover:border-gray-600/70">
      <h3 className="text-xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-pink-300 mb-4 pb-2 border-b border-gray-600/50">
        {title}
      </h3>
      <div className="grid grid-cols-1 gap-4">{children}</div>
    </div>
  );
}

function Field({ label, value, icon }) {
  return (
    <div className="bg-gray-900/50 border border-gray-700/50 rounded-xl p-4 hover:bg-gray-800/30 transition-colors">
      <div className="flex items-center gap-2 text-cyan-300 text-sm font-medium mb-1">
        {React.cloneElement(icon, { size: 16 })} {label}
      </div>
      <div className="text-gray-200 mt-1 text-sm">
        {value || <span className="text-gray-500">Not specified</span>}
      </div>
    </div>
  );
}
