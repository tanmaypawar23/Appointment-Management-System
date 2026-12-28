"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import {
  ArrowLeft,
  CalendarDays,
  Clock,
  User,
  Phone,
  Mail,
  IndianRupee,
  FileText,
  CheckCircle,
  XCircle,
  CreditCard,
  Stethoscope,
  Hash,
} from "lucide-react";

import styles from "@/style/DoctorAppointmentDetails.module.css";

export default function DoctorAppointmentDetails() {
  const { id } = useParams();
  const router = useRouter();

  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch appointment details
  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const res = await fetch(`/api/doctor/appointments/${id}`);
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Failed to fetch appointment.");
        }

        setAppointment(data.appointment);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchDetails();
  }, [id]);

  // Back to appointments
  const goBack = () => {
    router.push("/doctor-dashboard/manage-appointments");
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
  };

  // Format time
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

  // Update appointment status
  const updateStatus = async (newStatus) => {
    let rejectionReason = "";

    if (newStatus === "Rejected") {
      rejectionReason = window.prompt(
        "Enter reason for rejecting this appointment:",
      );

      if (!rejectionReason?.trim()) {
        alert("Please enter a rejection reason.");
        return;
      }
    }

    const confirmed = window.confirm(
      `Are you sure you want to mark this appointment as ${newStatus}?`,
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);
      setError("");

      const res = await fetch(`/api/doctor/appointments/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: newStatus,
          rejectionReason,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to update appointment.");
      }

      setAppointment(data.appointment);

      if (data.emailSent) {
        if (newStatus === "Confirmed") {
          alert(
            "Appointment confirmed successfully! Confirmation email sent to patient.",
          );
        } else if (newStatus === "Rejected") {
          alert(
            "Appointment rejected successfully! Rejection email with reason sent to patient.",
          );
        }
      } else {
        alert(
          `Appointment ${newStatus.toLowerCase()} successfully, but email could not be sent. Please check SMTP settings. ${
            data.emailError || ""
          }`,
        );
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setActionLoading(false);
    }
  };

  // Status styling
  const getStatusClass = (status) => {
    switch (status) {
      case "Pending":
        return styles.pending;

      case "Confirmed":
        return styles.confirmed;

      case "Completed":
        return styles.completed;

      case "Rejected":
      case "Cancelled":
        return styles.cancelled;

      default:
        return styles.defaultStatus;
    }
  };

  // Loading
  if (loading) {
    return (
      <div className={styles.loadingState}>
        <div className={styles.loader}></div>
        <p>Loading appointment details...</p>
      </div>
    );
  }

  // Error
  if (error && !appointment) {
    return (
      <div className={styles.errorContainer}>
        <h2>Unable to load appointment</h2>
        <p>{error}</p>

        <button onClick={goBack} className={styles.backButton}>
          <ArrowLeft size={17} />
          Back to Appointments
        </button>
      </div>
    );
  }

  if (!appointment) return null;

  const patient = appointment.patientId;

  return (
    <div className={styles.dashboard}>
      {/* Back Button */}
      <button onClick={goBack} className={styles.backButton}>
        <ArrowLeft size={18} />
        Back to Appointments
      </button>

      {/* Page Header */}
      <section className={styles.pageHeader}>
        <div>
          <p className={styles.eyebrow}>DOCTOR DASHBOARD</p>
          <h1>Appointment Details</h1>
          <p>View patient details and manage the appointment.</p>
        </div>

        <span
          className={`${styles.statusBadge} ${getStatusClass(
            appointment.status,
          )}`}
        >
          {appointment.status || "Pending"}
        </span>
      </section>

      {/* Error Message */}
      {error && <div className={styles.errorMessage}>{error}</div>}

      {/* Appointment Information */}
      <section className={styles.infoCard}>
        <div className={styles.cardHeading}>
          <div className={styles.headingIcon}>
            <CalendarDays size={21} />
          </div>

          <div>
            <h2>Appointment Information</h2>
            <p>Basic information about this appointment.</p>
          </div>
        </div>

        <div className={styles.infoGrid}>
          <div className={styles.infoItem}>
            <label>Appointment ID</label>
            <div className={styles.valueWithIcon}>
              <Hash size={16} />
              <p className={styles.breakText}>{appointment._id}</p>
            </div>
          </div>

          <div className={styles.infoItem}>
            <label>Appointment Date</label>
            <p>{formatDate(appointment.appointmentDate)}</p>
          </div>

          <div className={styles.infoItem}>
            <label>Start Time</label>
            <div className={styles.valueWithIcon}>
              <Clock size={16} />
              <p>{formatTime(appointment.startTime)}</p>
            </div>
          </div>

          <div className={styles.infoItem}>
            <label>End Time</label>
            <div className={styles.valueWithIcon}>
              <Clock size={16} />
              <p>{formatTime(appointment.endTime)}</p>
            </div>
          </div>

          <div className={styles.infoItem}>
            <label>Appointment Type</label>
            <p>{appointment.appointmentType || "N/A"}</p>
          </div>

          <div className={styles.infoItem}>
            <label>Booking Date</label>
            <p>{formatDate(appointment.createdAt)}</p>
          </div>
        </div>
      </section>

      {/* Patient Information */}
      <section className={styles.infoCard}>
        <div className={styles.cardHeading}>
          <div className={styles.headingIcon}>
            <User size={21} />
          </div>

          <div>
            <h2>Patient Information</h2>
            <p>Contact details of the patient.</p>
          </div>
        </div>

        {patient ? (
          <div className={styles.infoGrid}>
            <div className={styles.infoItem}>
              <label>Patient Name</label>
              <div className={styles.valueWithIcon}>
                <User size={16} />
                <p>{patient.name || "Not available"}</p>
              </div>
            </div>

            <div className={styles.infoItem}>
              <label>Email Address</label>
              <div className={styles.valueWithIcon}>
                <Mail size={16} />
                <p className={styles.breakText}>
                  {patient.email || "Not available"}
                </p>
              </div>
            </div>

            <div className={styles.infoItem}>
              <label>Phone Number</label>
              <div className={styles.valueWithIcon}>
                <Phone size={16} />
                <p>{patient.phoneNo || "Not available"}</p>
              </div>
            </div>
          </div>
        ) : (
          <p>Patient information unavailable.</p>
        )}
      </section>

      {/* Visit Information */}
      <section className={styles.infoCard}>
        <div className={styles.cardHeading}>
          <div className={styles.headingIcon}>
            <FileText size={21} />
          </div>

          <div>
            <h2>Visit Information</h2>
            <p>Reason and symptoms reported by the patient.</p>
          </div>
        </div>

        <div className={styles.visitGrid}>
          <div className={styles.visitItem}>
            <label>Reason for Visit</label>
            <p>{appointment.reason || "Not provided"}</p>
          </div>

          <div className={styles.visitItem}>
            <label>Symptoms</label>
            <p>{appointment.symptoms || "No symptoms provided"}</p>
          </div>
        </div>
      </section>

      {/* Payment Information */}
      <section className={styles.infoCard}>
        <div className={styles.cardHeading}>
          <div className={styles.headingIcon}>
            <IndianRupee size={21} />
          </div>

          <div>
            <h2>Payment Information</h2>
            <p>Consultation fee and payment details.</p>
          </div>
        </div>

        <div className={styles.paymentGrid}>
          <div className={styles.feeCard}>
            <div className={styles.feeIcon}>
              <IndianRupee size={20} />
            </div>

            <div>
              <label>Consultation Fee</label>
              <h3>₹{appointment.consultationFee ?? 0}</h3>
            </div>
          </div>

          <div className={styles.infoItem}>
            <label>Payment Status</label>
            <p>{appointment.paymentStatus || "Not available"}</p>
          </div>

          <div className={styles.infoItem}>
            <label>Payment Method</label>
            <div className={styles.valueWithIcon}>
              <CreditCard size={16} />
              <p>{appointment.paymentMethod || "Not available"}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Rejection Information */}
      {appointment.status === "Rejected" && (
        <section className={styles.rejectionCard}>
          <h2>
            <XCircle size={20} />
            Rejection Reason
          </h2>

          <p>{appointment.rejectionReason || "No reason provided"}</p>
        </section>
      )}

      {/* Manage Appointment */}
      <section className={styles.actionCard}>
        <div className={styles.cardHeading}>
          <div className={styles.headingIcon}>
            <Stethoscope size={21} />
          </div>

          <div>
            <h2>Manage Appointment</h2>
            <p>Update the appointment status.</p>
          </div>
        </div>

        {appointment.status === "Pending" && (
          <div className={styles.actionButtons}>
            <button
              onClick={() => updateStatus("Confirmed")}
              disabled={actionLoading}
              className={styles.confirmButton}
            >
              <CheckCircle size={18} />
              Confirm Appointment
            </button>

            <button
              onClick={() => updateStatus("Rejected")}
              disabled={actionLoading}
              className={styles.rejectButton}
            >
              <XCircle size={18} />
              Reject Appointment
            </button>
          </div>
        )}

        {appointment.status === "Confirmed" && (
          <button
            onClick={() => updateStatus("Completed")}
            disabled={actionLoading}
            className={styles.completeButton}
          >
            <CheckCircle size={18} />
            Mark as Completed
          </button>
        )}

        {appointment.status === "Completed" && (
          <div className={styles.successMessage}>
            <CheckCircle size={20} />
            This appointment has been completed.
          </div>
        )}

        {appointment.status === "Rejected" && (
          <div className={styles.rejectedMessage}>
            <XCircle size={20} />
            This appointment has been rejected.
          </div>
        )}

        {appointment.status === "Cancelled" && (
          <div className={styles.cancelledMessage}>
            This appointment was cancelled by the patient.
          </div>
        )}

        {actionLoading && (
          <p className={styles.updatingMessage}>Updating appointment...</p>
        )}
      </section>
    </div>
  );
}
