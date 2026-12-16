"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  Search,
  MapPin,
  BriefcaseMedical,
  ArrowRight,
  Stethoscope,
  GraduationCap,
  Users,
} from "lucide-react";

import styles from "@/style/BookAppointment.module.css";

export default function BookAppointment() {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch all active doctors
  useEffect(() => {
    const getDoctors = async () => {
      try {
        const res = await fetch("/api/doctor");
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Failed to fetch doctors");
        }

        const activeDoctors = (data.doctors || []).filter(
          (doctor) => doctor.status === "Active",
        );

        setDoctors(activeDoctors);
      } catch (error) {
        console.error("Error fetching doctors:", error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    getDoctors();
  }, []);

  // Search doctors
  const filteredDoctors = doctors.filter((doctor) => {
    const searchText = search.toLowerCase();

    return (
      (doctor.name || "").toLowerCase().includes(searchText) ||
      (doctor.specialization || "").toLowerCase().includes(searchText) ||
      (doctor.city || "").toLowerCase().includes(searchText) ||
      (doctor.state || "").toLowerCase().includes(searchText)
    );
  });

  return (
    <div className={styles.dashboard}>
      {/* Page Heading */}
      <section className={styles.heroSection}>
        <div className={styles.heroContent}>
          <span className={styles.eyebrow}>APPOINTEASY HEALTHCARE</span>

          <h1>Find the Right Doctor for You</h1>

          <p>
            Choose from our experienced doctors and book your appointment in
            just a few clicks.
          </p>

          <div className={styles.heroFeatures}>
            <span>
              <Users size={16} />
              {doctors.length} Available Doctors
            </span>

            <span>
              <Stethoscope size={16} />
              Expert Specialists
            </span>
          </div>
        </div>
      </section>

      {/* Search Section */}
      <section className={styles.searchSection}>
        <div>
          <h2>Find Your Doctor</h2>
          <p>Search by doctor name, specialization or location.</p>
        </div>

        <div className={styles.searchBox}>
          <Search size={20} />

          <input
            type="text"
            placeholder="Search doctors, specialization, city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </section>

      {/* Doctor Count */}
      <div className={styles.resultHeader}>
        <div>
          <h2>Available Doctors</h2>
          <p>{filteredDoctors.length} doctors found</p>
        </div>
      </div>

      {/* Loading */}
      {loading ? (
        <div className={styles.stateContainer}>
          <div className={styles.loader}></div>
          <p>Finding available doctors...</p>
        </div>
      ) : error ? (
        <div className={styles.errorState}>{error}</div>
      ) : filteredDoctors.length === 0 ? (
        <div className={styles.stateContainer}>
          <Search size={45} />

          <h3>No Doctors Found</h3>

          <p>Try searching with another name or specialization.</p>

          <button onClick={() => setSearch("")} className={styles.clearButton}>
            Clear Search
          </button>
        </div>
      ) : (
        /* Doctor Cards */
        <div className={styles.doctorGrid}>
          {filteredDoctors.map((doctor) => (
            <article key={doctor._id} className={styles.doctorCard}>
              {/* Doctor Image */}
              <div className={styles.imageContainer}>
                {doctor.profileImage ? (
                  <img
                    src={doctor.profileImage}
                    alt={doctor.name}
                    className={styles.doctorImage}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <Stethoscope size={65} className={styles.placeholderIcon} />
                )}

                <span className={styles.availableBadge}>Available</span>
              </div>

              {/* Doctor Details */}
              <div className={styles.cardContent}>
                <div className={styles.doctorHeading}>
                  <div>
                    <h3>Dr. {doctor.name}</h3>

                    <p className={styles.specialization}>
                      {doctor.specialization}
                    </p>
                  </div>
                </div>

                <div className={styles.doctorDetails}>
                  <div className={styles.detailRow}>
                    <BriefcaseMedical size={17} />

                    <span>{doctor.experience ?? 0} Years Experience</span>
                  </div>

                  <div className={styles.detailRow}>
                    <MapPin size={17} />

                    <span>
                      {doctor.city || "Location unavailable"}
                      {doctor.state ? `, ${doctor.state}` : ""}
                    </span>
                  </div>

                  <div className={styles.detailRow}>
                    <GraduationCap size={17} />

                    <span>
                      {doctor.qualification?.join(", ") ||
                        "Qualification unavailable"}
                    </span>
                  </div>
                </div>

                {/* Consultation Fee */}
                <div className={styles.feeSection}>
                  <div>
                    <p>Consultation Fee</p>
                    <h4>₹{doctor.consultationFee ?? 0}</h4>
                  </div>

                  <span>Per Visit</span>
                </div>

                {/* View Details */}
                <Link
                  href={`/dashboard/book-appointment/${doctor._id}`}
                  className={styles.viewButton}
                >
                  View Doctor Details
                  <ArrowRight size={18} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
