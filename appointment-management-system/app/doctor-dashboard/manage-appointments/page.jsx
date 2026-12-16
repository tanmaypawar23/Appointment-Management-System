"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { Search, CalendarDays, Eye, User, RotateCcw } from "lucide-react";

import styles from "@/style/ManageDoctorAppointments.module.css";

export default function ManageAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("");
  const [error, setError] = useState("");

  const router = useRouter();

  // Fetch appointments
  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await fetch("/api/doctor/appointments");
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Failed to fetch appointments");
        }

        setAppointments(data.appointments || []);
      } catch (error) {
        console.error(error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  // Format date for display
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  };

  // Format date for filtering
  const getDateValue = (date) => {
    if (!date) return "";

    const parsedDate = new Date(date);

    if (isNaN(parsedDate.getTime())) return "";

    return parsedDate.toISOString().slice(0, 10);
  };

  // Format time
  const formatTime = (time) => {
    if (!time) return "N/A";

    const [hours, minutes] = time.split(":");

    const date = new Date();
    date.setHours(Number(hours), Number(minutes), 0, 0);

    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  // Search and filters
  const filteredAppointments = appointments.filter((appointment) => {
    const patientName = appointment.patientId?.name || "";
    const patientEmail = appointment.patientId?.email || "";

    const matchesSearch =
      patientName.toLowerCase().includes(search.toLowerCase()) ||
      patientEmail.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || appointment.status === statusFilter;

    const matchesDate =
      !dateFilter || getDateValue(appointment.appointmentDate) === dateFilter;

    return matchesSearch && matchesStatus && matchesDate;
  });

  // Reset filters
  const resetFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setDateFilter("");
  };

  // Status class
  const getStatusClass = (status) => {
    switch (status) {
      case "Pending":
        return styles.pending;

      case "Confirmed":
        return styles.confirmed;

      case "Completed":
        return styles.completed;

      case "Cancelled":
        return styles.cancelled;

      case "Rejected":
        return styles.rejected;

      default:
        return styles.defaultStatus;
    }
  };

  return (
    <div className={styles.dashboard}>
      {/* Page Heading */}
      <div className={styles.pageHeader}>
        <div>
          <h1>Manage Appointments</h1>
          <p>View and manage appointments booked with you.</p>
        </div>
      </div>

      {/* Total Appointments */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>
            <CalendarDays size={23} />
          </div>

          <div>
            <p>Total Appointments</p>
            <h2>{appointments.length}</h2>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIcon}>
            <User size={23} />
          </div>

          <div>
            <p>Filtered Appointments</p>
            <h2>{filteredAppointments.length}</h2>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <section className={styles.filterSection}>
        <div className={styles.filterHeader}>
          <div>
            <h2>Search & Filter</h2>
            <p>Find appointments using patient name, status or date.</p>
          </div>
        </div>

        <div className={styles.filterGrid}>
          {/* Search */}
          <div className={styles.searchBox}>
            <Search size={19} />

            <input
              type="text"
              placeholder="Search patient name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Status */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={styles.filterInput}
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
            <option value="Rejected">Rejected</option>
          </select>

          {/* Date */}
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className={styles.filterInput}
          />
        </div>

        <button onClick={resetFilters} className={styles.resetButton}>
          <RotateCcw size={15} />
          Reset Filters
        </button>
      </section>

      {/* Error */}
      {error && <div className={styles.errorMessage}>{error}</div>}

      {/* Appointments Table */}
      <section className={styles.tableSection}>
        <div className={styles.tableHeader}>
          <div>
            <h2>All Appointments</h2>
            <p>Complete list of your patient appointments.</p>
          </div>

          <span className={styles.countBadge}>
            {filteredAppointments.length} Records
          </span>
        </div>

        {loading ? (
          <div className={styles.emptyState}>Loading appointments...</div>
        ) : filteredAppointments.length === 0 ? (
          <div className={styles.emptyState}>
            <CalendarDays size={42} />

            <h3>No Appointments Found</h3>

            <p>No appointments match your search or filters.</p>
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.appointmentTable}>
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Appointment Date</th>
                  <th>Time</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredAppointments.map((appointment) => {
                  const patient = appointment.patientId;

                  return (
                    <tr key={appointment._id}>
                      {/* Patient */}
                      <td>
                        <div className={styles.patientInfo}>
                          <div className={styles.avatar}>
                            {(patient?.name || "P").charAt(0).toUpperCase()}
                          </div>

                          <div>
                            <h4>{patient?.name || "Patient unavailable"}</h4>

                            <p>{patient?.email || "No email"}</p>
                          </div>
                        </div>
                      </td>

                      {/* Date */}
                      <td>
                        <div className={styles.dateInfo}>
                          <CalendarDays size={16} />
                          {formatDate(appointment.appointmentDate)}
                        </div>
                      </td>

                      {/* Time */}
                      <td>
                        <div className={styles.timeInfo}>
                          {formatTime(appointment.startTime)}
                          {" - "}
                          {formatTime(appointment.endTime)}
                        </div>
                      </td>

                      {/* Appointment Type */}
                      <td>
                        <span className={styles.typeBadge}>
                          {appointment.appointmentType || "N/A"}
                        </span>
                      </td>

                      {/* Status */}
                      <td>
                        <span
                          className={`${styles.statusBadge} ${getStatusClass(
                            appointment.status,
                          )}`}
                        >
                          {appointment.status || "Pending"}
                        </span>
                      </td>

                      {/* Action */}
                      <td>
                        <button
                          onClick={() =>
                            router.push(
                              `/doctor-dashboard/manage-appointments/${appointment._id}`,
                            )
                          }
                          className={styles.viewButton}
                        >
                          <Eye size={16} />
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
