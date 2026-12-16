"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

import styles from "@/style/UserDashboard.module.css";

import {
  CalendarDays,
  CalendarCheck,
  CalendarX,
  Clock,
  CalendarPlus,
  ArrowRight,
  Stethoscope,
  RefreshCw,
  XCircle,
  IndianRupee,
  LoaderCircle,
} from "lucide-react";

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelingId, setCancelingId] = useState(null);

  const firstName = session?.user?.name?.split(" ")[0] || "User";

  const today = new Date();

  const formattedDate = today.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // Convert appointment date and time into a local Date object.
  const getAppointmentDateTime = (appointment) => {
    if (!appointment.appointmentDate || !appointment.startTime) {
      return null;
    }

    const date = new Date(appointment.appointmentDate);

    const year = date.getUTCFullYear();
    const month = date.getUTCMonth();
    const day = date.getUTCDate();

    const [hours, minutes] = appointment.startTime.split(":").map(Number);

    return new Date(year, month, day, hours, minutes);
  };

  // Fetch logged-in patient's appointments.
  useEffect(() => {
    if (status === "loading") return;

    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    if (session?.user?.role !== "user") {
      setError("Only patients can access this dashboard.");
      setLoading(false);
      return;
    }

    const fetchAppointments = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/api/appointment");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to fetch appointments");
        }

        setAppointments(data.appointments || []);
      } catch (err) {
        console.error("Dashboard Error:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, [status, session, router]);

  // Find future appointments.
  const upcomingAppointments = appointments
    .filter((appointment) => {
      const appointmentDate = getAppointmentDateTime(appointment);

      return (
        appointmentDate &&
        appointmentDate > new Date() &&
        ["Pending", "Confirmed"].includes(appointment.status)
      );
    })
    .sort((a, b) => getAppointmentDateTime(a) - getAppointmentDateTime(b));

  // Find the next upcoming appointment.
  const nextAppointment = upcomingAppointments[0] || null;

  // Dashboard statistics.
  const stats = [
    {
      title: "Upcoming Appointments",
      value: upcomingAppointments.length,
      description: "Your scheduled appointments",
      icon: CalendarDays,
      color: "blue",
    },
    {
      title: "Completed Appointments",
      value: appointments.filter((a) => a.status === "Completed").length,
      description: "Successfully completed",
      icon: CalendarCheck,
      color: "green",
    },
    {
      title: "Cancelled Appointments",
      value: appointments.filter((a) => a.status === "Cancelled").length,
      description: "Cancelled appointments",
      icon: CalendarX,
      color: "red",
    },
    {
      title: "Pending Requests",
      value: appointments.filter((a) => a.status === "Pending").length,
      description: "Waiting for approval",
      icon: Clock,
      color: "orange",
    },
  ];

  // Format appointment date.
  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
  };

  // Format appointment time.
  const formatTime = (time) => {
    if (!time) return "Not available";

    const [hours, minutes] = time.split(":");

    const date = new Date();
    date.setHours(Number(hours), Number(minutes), 0, 0);

    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  // Cancel a pending appointment.
  const cancelAppointment = async (appointmentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this appointment?",
    );

    if (!confirmed) return;

    try {
      setCancelingId(appointmentId);

      const response = await fetch(`/api/appointment?id=${appointmentId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          cancellationReason: "Cancelled by patient",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to cancel appointment");
      }

      setAppointments((previous) =>
        previous.map((appointment) =>
          appointment._id === appointmentId
            ? { ...appointment, status: "Cancelled" }
            : appointment,
        ),
      );

      alert("Appointment cancelled successfully!");
    } catch (err) {
      alert(err.message);
    } finally {
      setCancelingId(null);
    }
  };

  // Loading screen.
  if (status === "loading" || loading) {
    return (
      <div className={styles.loading}>
        <LoaderCircle className={styles.spinner} size={35} />
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className={styles.dashboard}>
      {/* Welcome Header */}
      <section className={styles.welcome}>
        <div>
          <span className={styles.welcomeLabel}>USER DASHBOARD</span>

          <h1>Welcome back, {firstName}! 👋</h1>

          <p>Manage your appointments and stay on top of your healthcare.</p>

          <div className={styles.date}>
            <CalendarDays size={17} />
            {formattedDate}
          </div>
        </div>

        <Link href="/dashboard/book-appointment" className={styles.bookButton}>
          <CalendarPlus size={19} />
          Book Appointment
          <ArrowRight size={17} />
        </Link>
      </section>

      {/* Error Message */}
      {error && <div className={styles.errorMessage}>{error}</div>}

      {/* Appointment Statistics */}
      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div>
            <h2>Appointment Overview</h2>
            <p>Track your appointment activities.</p>
          </div>
        </div>

        <div className={styles.statsGrid}>
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div className={styles.statCard} key={stat.title}>
                <div className={styles.statTop}>
                  <div className={`${styles.statIcon} ${styles[stat.color]}`}>
                    <Icon size={23} />
                  </div>

                  <span>{stat.title}</span>
                </div>

                <h3>{stat.value}</h3>
                <p>{stat.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Next Appointment */}
      <section className={styles.nextSection}>
        <div className={styles.nextHeader}>
          <div>
            <h2>Next Appointment</h2>
            <p>Your nearest upcoming appointment.</p>
          </div>

          <Link href="/dashboard/my-appointments" className={styles.viewAll}>
            View All <ArrowRight size={16} />
          </Link>
        </div>

        {nextAppointment ? (
          <div className={styles.appointmentCard}>
            {/* Doctor Information */}
            <div className={styles.appointmentMain}>
              <div className={styles.doctorIcon}>
                <Stethoscope size={27} />
              </div>

              <div className={styles.doctorInfo}>
                <h3>Dr. {nextAppointment.doctorId?.name || "Doctor"}</h3>

                <p>
                  {nextAppointment.doctorId?.specialization ||
                    "Medical Specialist"}
                </p>

                <span
                  className={
                    nextAppointment.status === "Confirmed"
                      ? styles.confirmed
                      : styles.pending
                  }
                >
                  {nextAppointment.status}
                </span>
              </div>
            </div>

            {/* Appointment Details */}
            <div className={styles.appointmentDetails}>
              <div>
                <CalendarDays size={20} />
                <div>
                  <span>Date</span>
                  <strong>{formatDate(nextAppointment.appointmentDate)}</strong>
                </div>
              </div>

              <div>
                <Clock size={20} />
                <div>
                  <span>Time</span>
                  <strong>{formatTime(nextAppointment.startTime)}</strong>
                </div>
              </div>

              <div>
                <Stethoscope size={20} />
                <div>
                  <span>Appointment Type</span>
                  <strong>{nextAppointment.appointmentType}</strong>
                </div>
              </div>

              <div>
                <IndianRupee size={20} />
                <div>
                  <span>Consultation Fee</span>
                  <strong>₹{nextAppointment.consultationFee}</strong>
                </div>
              </div>
            </div>

            {/* Appointment Actions */}
            <div className={styles.appointmentActions}>
              <Link
                href="/dashboard/my-appointments"
                className={styles.rescheduleButton}
              >
                <RefreshCw size={16} />
                Manage Appointment
              </Link>

              {nextAppointment.status === "Pending" && (
                <button
                  className={styles.cancelButton}
                  onClick={() => cancelAppointment(nextAppointment._id)}
                  disabled={cancelingId === nextAppointment._id}
                >
                  <XCircle size={16} />
                  {cancelingId === nextAppointment._id
                    ? "Cancelling..."
                    : "Cancel"}
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>
              <CalendarDays size={35} />
            </div>

            <h3>No Upcoming Appointments</h3>

            <p>
              You don't have any upcoming appointments. Book an appointment with
              a doctor to get started.
            </p>

            <Link
              href="/dashboard/book-appointment"
              className={styles.emptyButton}
            >
              <CalendarPlus size={17} />
              Book Your First Appointment
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
