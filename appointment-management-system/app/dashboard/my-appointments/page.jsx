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
  UserRound,
} from "lucide-react";

import styles from "@/style/MyAppointments_User.module.css";

export default function MyAppointments() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelingId, setCancelingId] = useState(null);
  const [cancelError, setCancelError] = useState("");

  // Fetch appointments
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

  // Sort appointments: latest appointment date first
  const sortedAppointments = [...appointments].sort(
    (a, b) =>
      new Date(b.appointmentDate).getTime() -
      new Date(a.appointmentDate).getTime(),
  );

  // Cancel appointment
  const cancelAppointment = async (appointmentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this appointment?",
    );

    if (!confirmed) return;

    try {
      setCancelingId(appointmentId);
      setCancelError("");

      const res = await fetch(`/api/appointment?id=${appointmentId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          cancellationReason: "Cancelled by patient",
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to cancel appointment");
      }

      setAppointments((previousAppointments) =>
        previousAppointments.map((appointment) =>
          appointment._id === appointmentId
            ? {
                ...appointment,
                status: "Cancelled",
                cancellationReason: "Cancelled by patient",
              }
            : appointment,
        ),
      );

      alert("Appointment cancelled successfully!");
    } catch (error) {
      console.log("Cancel Appointment Error:", error);
      setCancelError(error.message);
    } finally {
      setCancelingId(null);
    }
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  };

  // Format time
  const formatTime = (time) => {
    if (!time) return "Not available";

    const [hours, minutes] = time.split(":");
    const date = new Date();

    date.setHours(Number(hours), Number(minutes));

    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  // Status badge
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
        <RefreshCw className={styles.loaderIcon} size={25} />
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
      {/* Page Header */}
      <div className={styles.header}>
        <div>
          <span className={styles.eyebrow}>APPOINTMENT MANAGEMENT</span>

          <h1>My Appointments</h1>

          <p>View and manage all your doctor appointments.</p>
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
        <div className={styles.summaryIcon}>
          <CalendarDays size={21} />
        </div>

        <div>
          <p>Total Appointments</p>
          <h2>{appointments.length}</h2>
        </div>
      </div>

      {/* Cancellation Error */}
      {cancelError && <div className={styles.cancelError}>{cancelError}</div>}

      {/* No Appointments */}
      {appointments.length === 0 ? (
        <div className={styles.emptyState}>
          <CalendarDays size={48} />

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
        <>
          {/* Appointment List */}
          <div className={styles.listHeading}>
            <h2>Recent Appointments</h2>
            <span>{appointments.length} appointments</span>
          </div>

          <div className={styles.appointmentList}>
            {sortedAppointments.map((appointment) => {
              const doctor = appointment.doctorId;

              return (
                <div className={styles.appointmentCard} key={appointment._id}>
                  {/* Doctor Information */}
                  <div className={styles.cardHeader}>
                    <div className={styles.doctorSection}>
                      <img
                        src={doctor?.profileImage || "/default-doctor.png"}
                        alt={doctor?.name || "Doctor"}
                        className={styles.doctorImage}
                      />

                      <div className={styles.doctorInfo}>
                        <h3>Dr. {doctor?.name || "Doctor unavailable"}</h3>

                        <p>{doctor?.specialization || "Not available"}</p>
                      </div>
                    </div>

                    <span
                      className={`${styles.status} ${getStatusClass(
                        appointment.status,
                      )}`}
                    >
                      {appointment.status}
                    </span>
                  </div>

                  {/* Appointment Details */}
                  <div className={styles.details}>
                    <div className={styles.detailItem}>
                      <CalendarDays size={17} />

                      <div>
                        <span>Appointment Date</span>
                        <strong>
                          {formatDate(appointment.appointmentDate)}
                        </strong>
                      </div>
                    </div>

                    <div className={styles.detailItem}>
                      <Clock size={17} />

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
                      <Stethoscope size={17} />

                      <div>
                        <span>Appointment Type</span>
                        <strong>
                          {appointment.appointmentType || "Not available"}
                        </strong>
                      </div>
                    </div>

                    <div className={styles.detailItem}>
                      <IndianRupee size={17} />

                      <div>
                        <span>Consultation Fee</span>
                        <strong>₹{appointment.consultationFee ?? 0}</strong>
                      </div>
                    </div>

                    <div className={styles.detailItem}>
                      <MapPin size={17} />

                      <div>
                        <span>Hospital / Clinic</span>
                        <strong>
                          {doctor?.hospitalName || "Not available"}
                        </strong>
                      </div>
                    </div>

                    <div className={styles.detailItem}>
                      <UserRound size={17} />

                      <div>
                        <span>Payment Status</span>
                        <strong>
                          {appointment.paymentStatus || "Not available"}
                        </strong>
                      </div>
                    </div>
                  </div>

                  {/* Appointment Reason */}
                  {appointment.reason && (
                    <div className={styles.reason}>
                      <strong>Reason:</strong>
                      <p>{appointment.reason}</p>
                    </div>
                  )}

                  {/* Card Footer */}
                  <div className={styles.cardFooter}>
                    <span>
                      Payment Method:{" "}
                      {appointment.paymentMethod || "Not available"}
                    </span>

                    {/* Cancel Button */}
                    {appointment.status === "Pending" && (
                      <button
                        className={styles.cancelButton}
                        onClick={() => cancelAppointment(appointment._id)}
                        disabled={cancelingId === appointment._id}
                      >
                        {cancelingId === appointment._id
                          ? "Cancelling..."
                          : "Cancel Appointment"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
