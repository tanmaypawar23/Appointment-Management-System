"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import styles from "@/style/Profile.module.css";

export default function Profile() {
  const { update } = useSession();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phoneNo: "",
  });

  // Fetch profile information
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch("/api/user/profile");

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message);
        }

        setUser(data.user);

        setFormData({
          name: data.user.name || "",
          email: data.user.email || "",
          phoneNo: data.user.phoneNo || "",
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Cancel editing
  const handleCancel = () => {
    setFormData({
      name: user.name || "",
      email: user.email || "",
      phoneNo: user.phoneNo || "",
    });

    setEditing(false);
    setError("");
    setSuccess("");
  };

  // Save profile
  const handleSave = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    try {
      setSaving(true);

      const res = await fetch("/api/user/profile", {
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

      setUser(data.user);

      setFormData({
        name: data.user.name,
        email: data.user.email,
        phoneNo: data.user.phoneNo || "",
      });

      // Refresh session name and email
      await update({
        user: {
          name: data.user.name,
          email: data.user.email,
        },
      });

      setEditing(false);
      setSuccess("Profile updated successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className={styles.message}>Loading profile...</div>;
  }

  if (!user) {
    return (
      <div className={styles.message}>{error || "Unable to load profile."}</div>
    );
  }

  return (
    <div className={styles.profileContainer}>
      <div className={styles.profileCard}>
        <div className={styles.profileHeader}>
          <div className={styles.avatar}>
            {user.name.charAt(0).toUpperCase()}
          </div>

          <div>
            <h2>{user.name}</h2>
            <p>{user.email}</p>
            <span>{user.role}</span>
          </div>
        </div>

        <div className={styles.sectionHeader}>
          <h3>Personal Information</h3>

          {!editing && (
            <button
              className={styles.editButton}
              onClick={() => {
                setEditing(true);
                setError("");
                setSuccess("");
              }}
            >
              ✎ Edit Profile
            </button>
          )}
        </div>

        {success && <p className={styles.success}>{success}</p>}

        {error && <p className={styles.error}>{error}</p>}

        {editing ? (
          <form onSubmit={handleSave}>
            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Phone Number</label>
                <input
                  type="tel"
                  name="phoneNo"
                  value={formData.phoneNo}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className={styles.actions}>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={handleCancel}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className={styles.saveButton}
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        ) : (
          <div className={styles.detailsGrid}>
            <div className={styles.detailItem}>
              <label>Full Name</label>
              <p>{user.name}</p>
            </div>

            <div className={styles.detailItem}>
              <label>Email Address</label>
              <p>{user.email}</p>
            </div>

            <div className={styles.detailItem}>
              <label>Phone Number</label>
              <p>{user.phoneNo || "Not provided"}</p>
            </div>

            <div className={styles.detailItem}>
              <label>Account Role</label>
              <p>{user.role}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
