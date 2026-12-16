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
  Building2,
  CalendarDays,
  BriefcaseMedical,
  ShieldCheck,
  X,
  Camera,
} from "lucide-react";

import styles from "@/style/DoctorProfile.module.css";

export default function DoctorProfile() {
  const { update } = useSession();

  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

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
          throw new Error(data.message || "Failed to fetch profile");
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

  // Save profile
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const res = await fetch("/api/doctor/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to update profile");
      }

      setDoctor(data.doctor);

      await update({
        user: {
          name: data.doctor.name,
        },
      });

      setEditing(false);
      setSuccess("Profile updated successfully!");
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  };

  // Cancel editing
  const handleCancel = () => {
    setFormData({
      name: doctor.name || "",
      phoneNo: doctor.phoneNo || "",
      profileImage: doctor.profileImage || "",
      clinicAddress: doctor.clinicAddress || "",
      city: doctor.city || "",
      state: doctor.state || "",
    });

    setEditing(false);
    setError("");
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (isNaN(parsedDate.getTime())) return "N/A";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className={styles.loadingState}>
        <div className={styles.loader}></div>
        <p>Loading doctor profile...</p>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className={styles.errorContainer}>
        <h2>Unable to load profile</h2>
        <p>{error || "Doctor profile not found."}</p>
      </div>
    );
  }

  return (
    <div className={styles.dashboard}>
      {/* Page Heading */}
      <div className={styles.pageHeader}>
        <div>
          <p className={styles.eyebrow}>DOCTOR DASHBOARD</p>
          <h1>My Profile</h1>
          <p>View and manage your personal and professional information.</p>
        </div>

        {!editing && (
          <button
            onClick={() => {
              setEditing(true);
              setSuccess("");
            }}
            className={styles.editButton}
          >
            <Edit size={17} />
            Edit Profile
          </button>
        )}
      </div>

      {/* Messages */}
      {error && (
        <div className={styles.errorMessage}>
          <X size={18} />
          {error}
        </div>
      )}

      {success && (
        <div className={styles.successMessage}>
          <ShieldCheck size={18} />
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Doctor Profile Header */}
        <section className={styles.profileHeader}>
          <div className={styles.profileMain}>
            <div className={styles.profileImageWrapper}>
              <img
                src={formData.profileImage || "/default-doctor.png"}
                alt={doctor.name}
                className={styles.profileImage}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "/default-doctor.png";
                }}
              />

              {editing && (
                <div className={styles.cameraIcon}>
                  <Camera size={16} />
                </div>
              )}
            </div>

            <div className={styles.profileText}>
              <h2>Dr. {doctor.name}</h2>

              <p className={styles.specialization}>
                <Stethoscope size={16} />
                {doctor.specialization || "Doctor"}
              </p>

              <p className={styles.profileEmail}>
                <Mail size={15} />
                {doctor.email}
              </p>

              <span className={styles.activeBadge}>
                <span></span>
                {doctor.status || "Active"}
              </span>
            </div>
          </div>
        </section>

        {/* Personal Information */}
        <section className={styles.infoCard}>
          <div className={styles.cardHeading}>
            <div className={styles.headingIcon}>
              <User size={21} />
            </div>

            <div>
              <h2>Personal Information</h2>
              <p>Your basic personal and contact details.</p>
            </div>
          </div>

          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label>Doctor Name</label>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                disabled={!editing}
                required
                placeholder="Enter doctor name"
              />
            </div>

            <div className={styles.formGroup}>
              <label>Email Address</label>
              <div className={styles.inputWithIcon}>
                <Mail size={17} />
                <input value={doctor.email || ""} disabled />
              </div>
            </div>

            <div className={styles.formGroup}>
              <label>Phone Number</label>
              <div className={styles.inputWithIcon}>
                <Phone size={17} />
                <input
                  name="phoneNo"
                  value={formData.phoneNo}
                  onChange={handleChange}
                  disabled={!editing}
                  placeholder="Enter phone number"
                />
              </div>
            </div>

            <div className={styles.formGroup}>
              <label>Profile Image URL</label>
              <input
                name="profileImage"
                value={formData.profileImage}
                onChange={handleChange}
                disabled={!editing}
                placeholder="Enter image URL"
              />
            </div>
          </div>
        </section>

        {/* Professional Information */}
        <section className={styles.infoCard}>
          <div className={styles.cardHeading}>
            <div className={styles.headingIcon}>
              <Stethoscope size={21} />
            </div>

            <div>
              <h2>Professional Information</h2>
              <p>Your medical qualifications and experience.</p>
            </div>
          </div>

          <div className={styles.infoGrid}>
            <div className={styles.detailItem}>
              <label>Specialization</label>
              <div className={styles.detailValue}>
                <Stethoscope size={17} />
                {doctor.specialization || "N/A"}
              </div>
            </div>

            <div className={styles.detailItem}>
              <label>Qualification</label>
              <div className={styles.detailValue}>
                <GraduationCap size={17} />
                {doctor.qualification?.join(", ") || "N/A"}
              </div>
            </div>

            <div className={styles.detailItem}>
              <label>Experience</label>
              <div className={styles.detailValue}>
                <BriefcaseMedical size={17} />
                {doctor.experience ?? 0} Years
              </div>
            </div>

            <div className={styles.detailItem}>
              <label>Doctor Type</label>
              <div className={styles.detailValue}>
                <User size={17} />
                {doctor.doctorType || "N/A"}
              </div>
            </div>
          </div>
        </section>

        {/* Hospital Information */}
        <section className={styles.infoCard}>
          <div className={styles.cardHeading}>
            <div className={styles.headingIcon}>
              <Building2 size={21} />
            </div>

            <div>
              <h2>Hospital Information</h2>
              <p>Your hospital and clinic address details.</p>
            </div>
          </div>

          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label>Hospital Name</label>
              <input value={doctor.hospitalName || ""} disabled />
            </div>

            <div className={styles.formGroup}>
              <label>Clinic Address</label>
              <div className={styles.inputWithIcon}>
                <MapPin size={17} />
                <input
                  name="clinicAddress"
                  value={formData.clinicAddress}
                  onChange={handleChange}
                  disabled={!editing}
                  placeholder="Enter clinic address"
                />
              </div>
            </div>

            <div className={styles.formGroup}>
              <label>City</label>
              <input
                name="city"
                value={formData.city}
                onChange={handleChange}
                disabled={!editing}
                placeholder="Enter city"
              />
            </div>

            <div className={styles.formGroup}>
              <label>State</label>
              <input
                name="state"
                value={formData.state}
                onChange={handleChange}
                disabled={!editing}
                placeholder="Enter state"
              />
            </div>
          </div>
        </section>

        {/* Account Information */}
        <section className={styles.infoCard}>
          <div className={styles.cardHeading}>
            <div className={styles.headingIcon}>
              <ShieldCheck size={21} />
            </div>

            <div>
              <h2>Account Information</h2>
              <p>Your account status and registration details.</p>
            </div>
          </div>

          <div className={styles.infoGrid}>
            <div className={styles.detailItem}>
              <label>Account Status</label>
              <div className={styles.detailValue}>
                <ShieldCheck size={17} />
                {doctor.status || "N/A"}
              </div>
            </div>

            <div className={styles.detailItem}>
              <label>Joining Date</label>
              <div className={styles.detailValue}>
                <CalendarDays size={17} />
                {formatDate(doctor.joiningDate)}
              </div>
            </div>
          </div>
        </section>

        {/* Save and Cancel */}
        {editing && (
          <div className={styles.formActions}>
            <button
              type="submit"
              disabled={saving}
              className={styles.saveButton}
            >
              <Save size={18} />
              {saving ? "Saving..." : "Save Changes"}
            </button>

            <button
              type="button"
              onClick={handleCancel}
              disabled={saving}
              className={styles.cancelButton}
            >
              <X size={18} />
              Cancel
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
