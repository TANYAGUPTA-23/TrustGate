"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const empty = {
  firstName: "",
  lastName: "",
  email: "",
  dob: "",
  address: "",
  location: "",
  companyName: "",
  companyDetails: "",
  profession: "",
  education: "",
  skills: "",
  hobbies: "",
  website: "",
  bio: "",
};

export default function UpdateProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(empty);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const init = async () => {
      try {
        const token =
          typeof window !== "undefined" ? localStorage.getItem("token") : null;
        if (!token) {
          router.replace(`/login?next=${encodeURIComponent("/profile/update")}`);
          return;
        }
        const res = await fetch("/api/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setForm({
            ...empty,
            ...data,
            dob: data.dob ? new Date(data.dob).toISOString().slice(0, 10) : "",
          });
        }
      } catch {
        setErr("Failed to load profile");
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [router]);

  const onChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    setMsg("");
    setSaving(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save profile");
      setMsg("Profile updated successfully");
      setTimeout(() => router.push("/dashboard"), 1200);
    } catch (e) {
      setErr(e.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div>Loading profile...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Update Your Profile</h1>
        <button
          onClick={() => router.push("/dashboard")}
          className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-2 rounded"
        >
          Back to Dashboard
        </button>
      </div>
      
      {err && (
        <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded">
          <p className="font-medium">Error</p>
          <p>{err}</p>
        </div>
      )}
      {msg && (
        <div className="bg-green-50 border-l-4 border-green-500 text-green-700 p-4 mb-6 rounded">
          <p className="font-medium">Success</p>
          <p>{msg}</p>
        </div>
      )}

      <div className="bg-white rounded-lg shadow p-6">
        <form onSubmit={onSubmit} className="space-y-8">
          <FormSection title="Personal Information">
            <Grid>
              <Input label="First Name" name="firstName" value={form.firstName} onChange={onChange} />
              <Input label="Last Name" name="lastName" value={form.lastName} onChange={onChange} />
              <Input label="Email" type="email" name="email" value={form.email} onChange={onChange} />
              <Input label="Date of Birth" type="date" name="dob" value={form.dob} onChange={onChange} />
              <Input label="Address" name="address" value={form.address} onChange={onChange} full />
              <Input label="Location" name="location" value={form.location} onChange={onChange} full />
            </Grid>
          </FormSection>

          <FormSection title="Professional Details">
            <Grid>
              <Input label="Profession" name="profession" value={form.profession} onChange={onChange} />
              <Input label="Company Name" name="companyName" value={form.companyName} onChange={onChange} />
              <TextArea label="Company Details" name="companyDetails" value={form.companyDetails} onChange={onChange} full />
              <Input label="Education" name="education" value={form.education} onChange={onChange} full />
              <Input label="Skills" name="skills" value={form.skills} onChange={onChange} full />
            </Grid>
          </FormSection>

          <FormSection title="Additional Information">
            <Grid>
              <Input label="Hobbies" name="hobbies" value={form.hobbies} onChange={onChange} full />
              <Input label="Website" type="url" name="website" value={form.website} onChange={onChange} full />
              <TextArea label="Bio" name="bio" value={form.bio} onChange={onChange} full />
            </Grid>
          </FormSection>

          <div className="flex justify-end space-x-4 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={() => router.push("/profile")}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* —————— Subcomponents —————— */
function FormSection({ title, children }) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900 mb-2">{title}</h3>
      <div className="border-t border-gray-200 pt-4">
        {children}
      </div>
    </div>
  );
}

function Grid({ children }) {
  return <div className="grid grid-cols-1 md:grid-cols-2 gap-6">{children}</div>;
}

function Input({ label, full, value, ...props }) {
  const safeValue = value == null ? '' : value;
  
  return (
    <div className={full ? 'col-span-2' : ''}>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      <input
        {...props}
        value={safeValue}
        className={`w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
      />
    </div>
  );
}

function TextArea({ label, full, value, ...props }) {
  const safeValue = value == null ? '' : value;
  
  return (
    <div className={full ? 'col-span-2' : ''}>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      <textarea
        {...props}
        value={safeValue}
        rows="4"
        className={`w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
      />
    </div>
  );
}
