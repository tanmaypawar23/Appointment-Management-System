"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import {
  CalendarDays,
  Clock,
  CalendarCheck,
  CalendarX,
  CheckCircle,
  Stethoscope,
} from "lucide-react";

import styles from "@/style/DoctorDashboard.module.css";

export default function DoctorDashboard() {
  const { data: session } = useSession();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const doctorName = session?.user?.name || "Doctor";
  const firstName = doctorName.split(" ")[0];

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const res = await fetch("/api/doctor/appointments");
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Unable to load appointments.");
        }

        setAppointments(data.appointments || []);
      } catch (error) {
        setError(error.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  // Appointment statistics
  const totalAppointments = appointments.length;

  const pendingAppointments = appointments.filter(
    (item) => item.status === "Pending",
  ).length;

  const confirmedAppointments = appointments.filter(
    (item) => item.status === "Confirmed",
  ).length;

  const completedAppointments = appointments.filter(
    (item) => item.status === "Completed",
  ).length;

  const cancelledAppointments = appointments.filter(
    (item) => item.status === "Cancelled" || item.status === "Rejected",
  ).length;

  const stats = [
    {
      title: "Total Appointments",
      value: totalAppointments,
      icon: CalendarDays,
      color: "blue",
    },
    {
      title: "Pending Appointments",
      value: pendingAppointments,
      icon: Clock,
      color: "orange",
    },
    {
      title: "Confirmed Appointments",
      value: confirmedAppointments,
      icon: CheckCircle,
      color: "green",
    },
    {
      title: "Completed Appointments",
      value: completedAppointments,
      icon: CalendarCheck,
      color: "purple",
    },
    {
      title: "Cancelled Appointments",
      value: cancelledAppointments,
      icon: CalendarX,
      color: "red",
    },
  ];

  const formattedDate = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

  const formatDate = (date) =>
    date
      ? new Date(date).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          timeZone: "UTC",
        })
      : "N/A";

  // Latest five appointments
  const recentAppointments = [...appointments]
    .sort(
      (a, b) =>
        new Date(b.createdAt || b.appointmentDate) -
        new Date(a.createdAt || a.appointmentDate),
    )
    .slice(0, 5);

  return (
    <div className={styles.dashboard}>
      {/* Welcome Section */}
      <section className={styles.welcome}>
        <div className={styles.welcomeText}>
          <p className={styles.eyebrow}>DOCTOR DASHBOARD</p>

          <h1>Welcome back, Dr. {firstName}! 👋</h1>

          <p>
            Manage your appointments, review patient visits, and keep track of
            your schedule.
          </p>
        </div>

        <div className={styles.welcomeDate}>
          <CalendarDays size={18} />
          <span>{formattedDate}</span>
        </div>
      </section>

      {/* Appointment Overview */}
      <section className={styles.sectionHeading}>
        <h2>Appointment Overview</h2>
        <p>Here's a summary of your appointment activity.</p>
      </section>

      {/* Statistics Cards */}
      {loading ? (
        <div className={styles.stateCard}>
          Loading appointment statistics...
        </div>
      ) : (
        <section className={styles.statsGrid}>
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <article className={styles.statCard} key={stat.title}>
                <div className={styles.statTop}>
                  <div
                    className={`${styles.statIcon} ${styles[`${stat.color}Icon`]}`}
                  >
                    <Icon size={22} />
                  </div>

                  <h4>{stat.title}</h4>
                </div>

                <h3>{stat.value}</h3>
                <p>{stat.title}</p>
              </article>
            );
          })}
        </section>
      )}

      {error && <p className={styles.errorMessage}>{error}</p>}

      {/* Recent Appointments */}
      <section className={styles.recentSection}>
        <div className={styles.recentHeader}>
          <div>
            <h2>Recent Appointments</h2>
            <p>Your latest patient bookings and their current status.</p>
          </div>

          <span className={styles.countBadge}>{appointments.length} total</span>
        </div>

        {loading ? (
          <div className={styles.emptyState}>Loading appointments...</div>
        ) : recentAppointments.length === 0 ? (
          <div className={styles.emptyState}>No appointments found yet.</div>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.appointmentTable}>
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Appointment Date</th>
                  <th>Time</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {recentAppointments.map((appointment) => (
                  <tr key={appointment._id}>
                    <td>
                      <div className={styles.patientName}>
                        <span className={styles.avatar}>
                          {(appointment.patientId?.name || "P")
                            .charAt(0)
                            .toUpperCase()}
                        </span>

                        {appointment.patientId?.name || "Patient"}
                      </div>
                    </td>

                    <td>{formatDate(appointment.appointmentDate)}</td>

                    <td>{appointment.startTime || "—"}</td>

                    <td>
                      <span
                        className={`${styles.statusBadge} ${
                          styles[`status${appointment.status || "Pending"}`]
                        }`}
                      >
                        {appointment.status || "Pending"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Doctor Account */}
      <section className={styles.accountCard}>
        <div className={styles.accountIcon}>
          <Stethoscope size={24} />
        </div>

        <div>
          <h2>Doctor Account</h2>
          <p>{session?.user?.email || "Your account details"}</p>
        </div>
      </section>
    </div>
  );
}
