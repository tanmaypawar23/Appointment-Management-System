"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";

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
} from "lucide-react";

export default function Dashboard() {
  const { data: session } = useSession();

  const firstName = session?.user?.name?.split(" ")[0] || "User";

  const today = new Date();

  const formattedDate = today.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // Static dashboard statistics
  const stats = [
    {
      title: "Upcoming Appointments",
      value: 3,
      description: "Your scheduled appointments",
      icon: CalendarDays,
      color: "blue",
    },
    {
      title: "Completed Appointments",
      value: 12,
      description: "Successfully completed",
      icon: CalendarCheck,
      color: "green",
    },
    {
      title: "Cancelled Appointments",
      value: 2,
      description: "Cancelled appointments",
      icon: CalendarX,
      color: "red",
    },
    {
      title: "Pending Requests",
      value: 1,
      description: "Waiting for approval",
      icon: Clock,
      color: "orange",
    },
  ];

  return (
    <div className={styles.dashboard}>
      {/* Welcome Header */}

      <section className={styles.welcome}>
        <div>
          <span className={styles.welcomeLabel}>USER DASHBOARD</span>

          <h1>Good morning, {firstName}! 👋</h1>

          <p>
            Welcome back! Manage your appointments and stay on top of your
            healthcare.
          </p>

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

      {/* Statistics Cards */}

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
            <p>Your upcoming appointment details.</p>
          </div>

          <Link href="/my-appointments" className={styles.viewAll}>
            View All <ArrowRight size={16} />
          </Link>
        </div>

        {/* Static Appointment Card */}

        <div className={styles.appointmentCard}>
          <div className={styles.appointmentMain}>
            <div className={styles.doctorIcon}>
              <Stethoscope size={27} />
            </div>

            <div className={styles.doctorInfo}>
              <h3>Dr. Rahul Sharma</h3>
              <p>General Physician</p>

              <span className={styles.confirmed}>Confirmed</span>
            </div>
          </div>

          <div className={styles.appointmentDetails}>
            <div>
              <CalendarDays size={20} />
              <div>
                <span>Date</span>
                <strong>15 December 2026</strong>
              </div>
            </div>

            <div>
              <Clock size={20} />
              <div>
                <span>Time</span>
                <strong>10:30 AM</strong>
              </div>
            </div>

            <div>
              <Stethoscope size={20} />
              <div>
                <span>Service</span>
                <strong>General Checkup</strong>
              </div>
            </div>
          </div>

          <div className={styles.appointmentActions}>
            <button className={styles.rescheduleButton}>
              <RefreshCw size={16} />
              Reschedule
            </button>

            <button className={styles.cancelButton}>
              <XCircle size={16} />
              Cancel
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
