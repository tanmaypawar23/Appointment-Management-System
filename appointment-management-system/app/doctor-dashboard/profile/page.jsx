"use client";

import { useEffect, useState } from "react";

import { useSession } from "next-auth/react";

import {
  User,
  Mail,
  Phone,
  MapPin,
  Stethoscope,
  GraduationCap,
  Save,
  Edit,
} from "lucide-react";

export default function DoctorProfile() {
  const { update } = useSession();

  const [doctor, setDoctor] = useState(null);

  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState(false);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    phoneNo: "",
    profileImage: "",
    clinicAddress: "",
    city: "",
    state: "",
  });

  // Fetch doctor profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch("/api/doctor/profile");

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message);
        }

        setDoctor(data.doctor);

        setFormData({
          name: data.doctor.name || "",
          phoneNo: data.doctor.phoneNo || "",
          profileImage: data.doctor.profileImage || "",
          clinicAddress: data.doctor.clinicAddress || "",
          city: data.doctor.city || "",
          state: data.doctor.state || "",
        });
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Update profile
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const res = await fetch("/api/doctor/profile", {
        method: "PUT",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message);
      }

      setDoctor(data.doctor);

      // Update displayed session name
      await update({
        user: {
          name: data.doctor.name,
        },
      });

      setEditing(false);

      alert("Profile updated successfully!");
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-8">Loading profile...</div>;
  }

  if (error && !doctor) {
    return <div className="p-8 text-red-600">{error}</div>;
  }

  if (!doctor) return null;

  return (
    <div className="p-5 md:p-8 bg-gray-50 min-h-screen">
      {/* Heading */}

      <div className="flex justify-between items-center mb-7">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-[#091534]">
            My Profile
          </h1>

          <p className="text-gray-500 mt-2">
            View and manage your professional profile.
          </p>
        </div>

        {!editing && (
          <button
            onClick={() => setEditing(true)}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg"
          >
            <Edit size={17} />
            Edit Profile
          </button>
        )}
      </div>

      {/* Error */}

      {error && (
        <p className="bg-red-50 text-red-600 p-3 rounded-lg mb-5">{error}</p>
      )}

      <form onSubmit={handleSubmit}>
        {/* Doctor Basic Information */}

        <div className="bg-white border rounded-xl p-6 mb-6">
          <div className="flex flex-col sm:flex-row items-center gap-5 mb-7">
            <img
              src={formData.profileImage || "/default-doctor.png"}
              alt={doctor.name}
              className="w-28 h-28 rounded-full object-cover border"
            />

            <div className="text-center sm:text-left">
              <h2 className="text-xl font-bold text-[#091534]">
                Dr. {doctor.name}
              </h2>

              <p className="text-blue-600 mt-1">{doctor.specialization}</p>

              <p className="text-gray-500 text-sm mt-1">{doctor.email}</p>
            </div>
          </div>

          <h2 className="text-lg font-bold mb-5">Personal Information</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="text-sm text-gray-500">Doctor Name</label>

              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                disabled={!editing}
                required
                className="w-full border rounded-lg p-3 mt-2 disabled:bg-gray-100"
              />
            </div>

            <div>
              <label className="text-sm text-gray-500">Email</label>

              <input
                value={doctor.email}
                disabled
                className="w-full border rounded-lg p-3 mt-2 bg-gray-100"
              />
            </div>

            <div>
              <label className="text-sm text-gray-500">Phone Number</label>

              <input
                name="phoneNo"
                value={formData.phoneNo}
                onChange={handleChange}
                disabled={!editing}
                className="w-full border rounded-lg p-3 mt-2 disabled:bg-gray-100"
              />
            </div>

            <div>
              <label className="text-sm text-gray-500">Profile Image URL</label>

              <input
                name="profileImage"
                value={formData.profileImage}
                onChange={handleChange}
                disabled={!editing}
                className="w-full border rounded-lg p-3 mt-2 disabled:bg-gray-100"
              />
            </div>
          </div>
        </div>

        {/* Professional Information */}

        <div className="bg-white border rounded-xl p-6 mb-6">
          <h2 className="text-lg font-bold mb-5 flex items-center gap-2">
            <Stethoscope className="text-blue-600" />
            Professional Information
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="text-sm text-gray-500">Specialization</label>

              <p className="font-semibold mt-2">{doctor.specialization}</p>
            </div>

            <div>
              <label className="text-sm text-gray-500">Qualification</label>

              <p className="font-semibold mt-2">
                {doctor.qualification?.join(", ")}
              </p>
            </div>

            <div>
              <label className="text-sm text-gray-500">Experience</label>

              <p className="font-semibold mt-2">{doctor.experience} Years</p>
            </div>

            <div>
              <label className="text-sm text-gray-500">Doctor Type</label>

              <p className="font-semibold mt-2">{doctor.doctorType}</p>
            </div>
          </div>
        </div>

        {/* Hospital Information */}

        <div className="bg-white border rounded-xl p-6 mb-6">
          <h2 className="text-lg font-bold mb-5 flex items-center gap-2">
            <MapPin className="text-blue-600" />
            Hospital Information
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="text-sm text-gray-500">Hospital Name</label>

              <p className="font-semibold mt-2">{doctor.hospitalName}</p>
            </div>

            <div>
              <label className="text-sm text-gray-500">Clinic Address</label>

              <input
                name="clinicAddress"
                value={formData.clinicAddress}
                onChange={handleChange}
                disabled={!editing}
                className="w-full border rounded-lg p-3 mt-2 disabled:bg-gray-100"
              />
            </div>

            <div>
              <label className="text-sm text-gray-500">City</label>

              <input
                name="city"
                value={formData.city}
                onChange={handleChange}
                disabled={!editing}
                className="w-full border rounded-lg p-3 mt-2 disabled:bg-gray-100"
              />
            </div>

            <div>
              <label className="text-sm text-gray-500">State</label>

              <input
                name="state"
                value={formData.state}
                onChange={handleChange}
                disabled={!editing}
                className="w-full border rounded-lg p-3 mt-2 disabled:bg-gray-100"
              />
            </div>
          </div>
        </div>

        {/* Account Information */}

        <div className="bg-white border rounded-xl p-6 mb-6">
          <h2 className="text-lg font-bold mb-5">Account Information</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <p className="text-sm text-gray-500">Account Status</p>

              <p className="font-semibold mt-2">{doctor.status}</p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Joining Date</p>

              <p className="font-semibold mt-2">
                {new Date(doctor.joiningDate).toLocaleDateString("en-IN")}
              </p>
            </div>
          </div>
        </div>

        {/* Save and Cancel Buttons */}

        {editing && (
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg disabled:opacity-50"
            >
              <Save size={18} />
              {saving ? "Saving..." : "Save Changes"}
            </button>

            <button
              type="button"
              onClick={() => {
                setFormData({
                  name: doctor.name || "",
                  phoneNo: doctor.phoneNo || "",
                  profileImage: doctor.profileImage || "",
                  clinicAddress: doctor.clinicAddress || "",
                  city: doctor.city || "",
                  state: doctor.state || "",
                });

                setEditing(false);
              }}
              className="bg-gray-200 px-6 py-3 rounded-lg"
            >
              Cancel
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
