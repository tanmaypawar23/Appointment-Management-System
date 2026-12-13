"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

import {
  CalendarDays,
  Clock,
  MapPin,
  Stethoscope,
  IndianRupee,
  RefreshCw,
} from "lucide-react";

import styles from "@/style/MyAppointments.module.css";

export default function MyAppointments() {
  const { data: session, status } = useSession();

  const router = useRouter();

  // Store appointments received from backend
  const [appointments, setAppointments] = useState([]);

  // Loading state
  const [loading, setLoading] = useState(true);

  // Store error message
  const [error, setError] = useState("");

  // Fetch appointments from backend
  useEffect(() => {
    if (status === "loading") return;

    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    if (session?.user?.role !== "user") {
      setError("Only patients can access My Appointments.");
      setLoading(false);
      return;
    }

    const fetchAppointments = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await fetch("/api/appointment");

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Failed to fetch appointments");
        }

        // Store appointments in state
        setAppointments(data.appointments || []);
      } catch (error) {
        console.log("Fetch Appointment Error:", error);

        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, [status, session, router]);

  // Format appointment date
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
  };

  // Convert 24-hour time into 12-hour time
  const formatTime = (time) => {
    if (!time) return "";

    const [hours, minutes] = time.split(":");

    const date = new Date();

    date.setHours(Number(hours), Number(minutes));

    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  // Get status CSS class
  const getStatusClass = (status) => {
    switch (status) {
      case "Confirmed":
        return styles.confirmed;

      case "Pending":
        return styles.pending;

      case "Completed":
        return styles.completed;

      case "Cancelled":
        return styles.cancelled;

      case "Rejected":
        return styles.rejected;

      default:
        return "";
    }
  };

  // Loading screen
  if (status === "loading" || loading) {
    return (
      <div className={styles.centerMessage}>
        <p>Loading your appointments...</p>
      </div>
    );
  }

  // Error screen
  if (error) {
    return (
      <div className={styles.centerMessage}>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Page Heading */}

      <div className={styles.header}>
        <div>
          <h1>My Appointments</h1>

          <p>View and manage your booked doctor appointments.</p>
        </div>

        <button
          className={styles.bookButton}
          onClick={() => router.push("/dashboard/book-appointment")}
        >
          + Book Appointment
        </button>
      </div>

      {/* Appointment Count */}

      <div className={styles.summary}>
        <h3>Total Appointments</h3>

        <h2>{appointments.length}</h2>
      </div>

      {/* No Appointments */}

      {appointments.length === 0 ? (
        <div className={styles.emptyState}>
          <CalendarDays size={55} />

          <h2>No Appointments Found</h2>

          <p>You have not booked any appointments yet.</p>

          <button
            className={styles.bookButton}
            onClick={() => router.push("/dashboard/book-appointment")}
          >
            Book Your First Appointment
          </button>
        </div>
      ) : (
        /* Display Appointments */

        <div className={styles.appointmentList}>
          {appointments.map((appointment) => {
            const doctor = appointment.doctorId;

            return (
              <div className={styles.appointmentCard} key={appointment._id}>
                {/* Doctor Information */}

                <div className={styles.doctorSection}>
                  <img
                    src={doctor?.profileImage || "/default-doctor.png"}
                    alt={doctor?.name || "Doctor"}
                    className={styles.doctorImage}
                  />

                  <div className={styles.doctorInfo}>
                    <h2>Dr. {doctor?.name || "Doctor unavailable"}</h2>

                    <p>{doctor?.specialization || "Not available"}</p>

                    <span
                      className={`${styles.status} ${getStatusClass(
                        appointment.status,
                      )}`}
                    >
                      {appointment.status}
                    </span>
                  </div>
                </div>

                {/* Appointment Details */}

                <div className={styles.details}>
                  <div className={styles.detailItem}>
                    <CalendarDays size={19} />

                    <div>
                      <span>Appointment Date</span>

                      <strong>{formatDate(appointment.appointmentDate)}</strong>
                    </div>
                  </div>

                  <div className={styles.detailItem}>
                    <Clock size={19} />

                    <div>
                      <span>Appointment Time</span>

                      <strong>
                        {formatTime(appointment.startTime)}
                        {" - "}
                        {formatTime(appointment.endTime)}
                      </strong>
                    </div>
                  </div>

                  <div className={styles.detailItem}>
                    <Stethoscope size={19} />

                    <div>
                      <span>Appointment Type</span>

                      <strong>{appointment.appointmentType}</strong>
                    </div>
                  </div>

                  <div className={styles.detailItem}>
                    <IndianRupee size={19} />

                    <div>
                      <span>Consultation Fee</span>

                      <strong>₹{appointment.consultationFee}</strong>
                    </div>
                  </div>

                  <div className={styles.detailItem}>
                    <MapPin size={19} />

                    <div>
                      <span>Hospital / Clinic</span>

                      <strong>{doctor?.hospitalName || "Not available"}</strong>
                    </div>
                  </div>
                </div>

                {/* Appointment Reason */}

                <div className={styles.reason}>
                  <strong>Reason:</strong>

                  <p>{appointment.reason}</p>
                </div>

                {/* Payment Information */}

                <div className={styles.footer}>
                  <span>Payment: {appointment.paymentStatus}</span>

                  <span>Payment Method: {appointment.paymentMethod}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
