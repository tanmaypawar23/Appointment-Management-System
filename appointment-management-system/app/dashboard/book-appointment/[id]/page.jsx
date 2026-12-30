"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

import {
  ArrowLeft,
  MapPin,
  BriefcaseMedical,
  CalendarDays,
  Clock,
  Stethoscope,
  GraduationCap,
  Building2,
  IndianRupee,
  CheckCircle,
  CalendarCheck,
  User,
  FileText,
  ShieldCheck,
} from "lucide-react";

import styles from "@/style/AppointmentBooking.module.css";

export default function DoctorDetails() {
  const { id } = useParams();

  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const getDoctor = async () => {
      try {
        const res = await fetch(`/api/doctor/${id}`);
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Failed to fetch doctor.");
        }

        setDoctor(data.doctor);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    if (id) getDoctor();
  }, [id]);

  if (loading) {
    return (
      <div className={styles.stateContainer}>
        <div className={styles.loader}></div>
        <p>Loading doctor information...</p>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className={styles.stateContainer}>
        <h2>Doctor Not Found</h2>
        <p>{error || "Doctor information is unavailable."}</p>
        <Link href="/dashboard/book-appointment">Back to Doctors</Link>
      </div>
    );
  }

  if (doctor.status !== "Active") {
    return (
      <div className={styles.stateContainer}>
        <h2>Doctor Currently Unavailable</h2>
        <p>Please choose another doctor.</p>
        <Link href="/dashboard/book-appointment">Back to Doctors</Link>
      </div>
    );
  }

  return (
    <div className={styles.dashboard}>
      {/* Back Navigation */}
      <Link href="/dashboard/book-appointment" className={styles.backButton}>
        <ArrowLeft size={18} />
        Back to Doctors
      </Link>

      {/* Booking Hero */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <span className={styles.heroTag}>
            <ShieldCheck size={15} />
            VERIFIED DOCTOR
          </span>

          <h1>Book Your Consultation</h1>

          <p>
            Choose your preferred date and time and schedule your appointment
            with ease.
          </p>
        </div>

        <CalendarCheck size={85} className={styles.heroIcon} />
      </section>

      {/* Doctor Profile */}
      <section className={styles.doctorCard}>
        <div className={styles.doctorProfile}>
          <div className={styles.doctorImageWrapper}>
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
              <Stethoscope size={55} />
            )}
          </div>

          <div className={styles.doctorInfo}>
            <span className={styles.doctorLabel}>YOUR SELECTED DOCTOR</span>

            <h2>Dr. {doctor.name}</h2>

            <p className={styles.specialization}>{doctor.specialization}</p>

            <div className={styles.doctorMeta}>
              <span>
                <BriefcaseMedical size={16} />
                {doctor.experience ?? 0} Years Experience
              </span>

              <span>
                <MapPin size={16} />
                {doctor.city}, {doctor.state}
              </span>
            </div>

            <p className={styles.qualification}>
              <GraduationCap size={16} />
              {doctor.qualification?.join(", ") || "N/A"}
            </p>
          </div>
        </div>

        <div className={styles.feeHighlight}>
          <span>Consultation starts from</span>
          <h3>₹{doctor.consultationFee ?? 0}</h3>
          <p>Per appointment</p>
        </div>
      </section>

      {/* Doctor Information */}
      <div className={styles.detailsGrid}>
        <section className={styles.infoCard}>
          <div className={styles.cardHeading}>
            <Building2 size={20} />
            <h2>Hospital Information</h2>
          </div>

          <div className={styles.detailItem}>
            <label>Hospital Name</label>
            <p>{doctor.hospitalName || "N/A"}</p>
          </div>

          <div className={styles.detailItem}>
            <label>Clinic Address</label>
            <p>{doctor.clinicAddress || "N/A"}</p>
          </div>

          <div className={styles.detailItem}>
            <label>Doctor Type</label>
            <p>{doctor.doctorType || "N/A"}</p>
          </div>
        </section>

        <section className={styles.infoCard}>
          <div className={styles.cardHeading}>
            <IndianRupee size={20} />
            <h2>Consultation Details</h2>
          </div>

          <div className={styles.feeRow}>
            <span>New Appointment</span>
            <strong>₹{doctor.consultationFee ?? 0}</strong>
          </div>

          <div className={styles.feeRow}>
            <span>Follow-up Appointment</span>
            <strong>₹{doctor.followUpFee ?? 0}</strong>
          </div>

          <div className={styles.feeRow}>
            <span>Appointment Duration</span>
            <strong>{doctor.appointmentDuration ?? 0} Minutes</strong>
          </div>
        </section>
      </div>

      {/* Doctor Availability */}
      <section className={styles.availabilityCard}>
        <div className={styles.cardHeading}>
          <CalendarDays size={21} />
          <div>
            <h2>Doctor Availability</h2>
            <p>Check the doctor's weekly schedule.</p>
          </div>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.availabilityTable}>
            <thead>
              <tr>
                <th>Day</th>
                <th>Start Time</th>
                <th>End Time</th>
                <th>Break</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {doctor.availability?.map((item, index) => (
                <tr key={item._id || index}>
                  <td>{item.day}</td>
                  <td>{item.startTime}</td>
                  <td>{item.endTime}</td>
                  <td>
                    {item.breakStartTime && item.breakEndTime
                      ? `${item.breakStartTime} - ${item.breakEndTime}`
                      : "No Break"}
                  </td>
                  <td>
                    <span
                      className={
                        item.isAvailable ? styles.available : styles.unavailable
                      }
                    >
                      {item.isAvailable ? "Available" : "Unavailable"}
                    </span>
                  </td>
                </tr>
              ))}

              {(!doctor.availability || doctor.availability.length === 0) && (
                <tr>
                  <td colSpan="5">No availability schedule found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Booking Form */}
      <BookingForm doctor={doctor} />
    </div>
  );
}

// ======================================
// APPOINTMENT BOOKING FORM
// ======================================

function BookingForm({ doctor }) {
  const [appointmentDate, setAppointmentDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const [appointmentType, setAppointmentType] = useState("New");
  const [reason, setReason] = useState("");
  const [symptoms, setSymptoms] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const today = new Date().toLocaleDateString("en-CA");

  // Fetch available slots
  useEffect(() => {
    const getAvailableSlots = async () => {
      setStartTime("");
      setSlots([]);
      setMessage("");

      if (!appointmentDate) return;

      setSlotsLoading(true);

      try {
        const res = await fetch(
          `/api/appointment/slots?doctorId=${doctor._id}&date=${appointmentDate}`,
        );

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Unable to fetch slots");
        }

        setSlots(data.slots || []);
      } catch (error) {
        setMessage(error.message);
      } finally {
        setSlotsLoading(false);
      }
    };

    getAvailableSlots();
  }, [appointmentDate, doctor._id]);

  // Format slot time
  const formatTime = (time) => {
    if (!time) return "";

    const [hours, minutes] = time.split(":");
    const date = new Date();

    date.setHours(Number(hours), Number(minutes), 0, 0);

    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  // Calculate fee
  const consultationFee =
    appointmentType === "Follow-up"
      ? doctor.followUpFee
      : doctor.consultationFee;

  // Booking submission
  const bookAppointment = async (e) => {
    e.preventDefault();

    if (!appointmentDate || !startTime) {
      setMessage("Please select appointment date and time.");
      setSuccess(false);
      return;
    }

    setLoading(true);
    setMessage("");
    setSuccess(false);

    try {
      const res = await fetch("/api/appointment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          doctorId: doctor._id,
          appointmentDate,
          startTime,
          appointmentType,
          reason,
          symptoms,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "Booking failed.");
        return;
      }

      setSuccess(true);
      setMessage("Your appointment has been booked successfully!");

      setAppointmentDate("");
      setStartTime("");
      setAppointmentType("New");
      setReason("");
      setSymptoms("");
      setSlots([]);
    } catch (error) {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className={styles.bookingCard} id="booking">
      {/* Booking Heading */}
      <div className={styles.bookingHeader}>
        <div className={styles.bookingIcon}>
          <CalendarCheck size={26} />
        </div>

        <div>
          <span className={styles.bookingEyebrow}>YOUR HEALTH MATTERS</span>
          <h2>Book Your Appointment</h2>
          <p>Complete the following steps to book your visit.</p>
        </div>
      </div>

      {/* Booking Steps */}
      <div className={styles.steps}>
        <div className={styles.step}>
          <span className={styles.stepNumber}>1</span>
          <span>Choose Date</span>
        </div>

        <div className={styles.stepLine}></div>

        <div className={styles.step}>
          <span className={styles.stepNumber}>2</span>
          <span>Select Time</span>
        </div>

        <div className={styles.stepLine}></div>

        <div className={styles.step}>
          <span className={styles.stepNumber}>3</span>
          <span>Confirm</span>
        </div>
      </div>

      <form onSubmit={bookAppointment}>
        {/* Date Selection */}
        <div className={styles.parentDiv}>
          <div className={styles.formSection}>
            <div className={styles.formSectionHeading}>
              <div className={styles.sectionIcon}>
                <CalendarDays size={20} />
              </div>

              <div>
                <h3>Choose Appointment Date</h3>
                <p>Select your preferred date.</p>
              </div>
            </div>

            <div className={styles.formGroup}>
              <input
                type="date"
                required
                min={today}
                value={appointmentDate}
                onChange={(e) => {
                  setAppointmentDate(e.target.value);
                  setStartTime("");
                  setDropdownOpen(false);
                }}
                className={styles.input}
              />
            </div>
          </div>

          {/* Time Slots */}
          <div className={styles.formSection}>
            <div className={styles.formSectionHeading}>
              <div className={styles.sectionIcon}>
                <Clock size={20} />
              </div>

              <div>
                <h3>Choose Available Time</h3>
                <p>Select one available appointment slot.</p>
              </div>
            </div>

            {!appointmentDate ? (
              <div className={styles.slotMessage}>
                <CalendarDays size={24} />
                <p>Please select a date to see available time slots.</p>
              </div>
            ) : slotsLoading ? (
              <div className={styles.slotMessage}>
                <div className={styles.smallLoader}></div>
                <p>Checking available time slots...</p>
              </div>
            ) : slots.length === 0 ? (
              <div className={styles.noSlots}>
                <Clock size={23} />
                <p>
                  No available slots for this date. Please choose another date.
                </p>
              </div>
            ) : (
              <div className={styles.slotDropdown}>
                {/* Dropdown Button */}
                <button
                  type="button"
                  className={styles.slotDropdownButton}
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                >
                  <span>
                    {startTime
                      ? `${formatTime(
                          slots.find((slot) => slot.startTime === startTime)
                            ?.startTime,
                        )} - ${formatTime(
                          slots.find((slot) => slot.startTime === startTime)
                            ?.endTime,
                        )}`
                      : "Select Appointment Time"}
                  </span>

                  <span className={styles.dropdownArrow}>
                    {dropdownOpen ? "▲" : "▼"}
                  </span>
                </button>

                {/* Dropdown Options */}
                {dropdownOpen && (
                  <div className={styles.slotDropdownMenu}>
                    {slots.map((slot) => {
                      const selected = startTime === slot.startTime;

                      return (
                        <button
                          key={slot.startTime}
                          type="button"
                          className={`${styles.slotDropdownOption} ${
                            selected ? styles.selectedDropdownOption : ""
                          }`}
                          onClick={() => {
                            setStartTime(slot.startTime);
                            setDropdownOpen(false);
                          }}
                        >
                          <span>
                            {formatTime(slot.startTime)} -{" "}
                            {formatTime(slot.endTime)}
                          </span>

                          {selected && <CheckCircle size={18} />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {startTime && (
              <div className={styles.selectedTime}>
                <CheckCircle size={17} />
                Selected appointment time: {formatTime(startTime)} -{" "}
                {formatTime(
                  slots.find((slot) => slot.startTime === startTime)?.endTime,
                )}
              </div>
            )}
          </div>
        </div>

        {/* Appointment Type */}
        <div className={styles.formSection}>
          <div className={styles.formSectionHeading}>
            <div className={styles.sectionIcon}>
              <User size={20} />
            </div>

            <div>
              <h3>Appointment Type</h3>
              <p>Choose the type of consultation.</p>
            </div>
          </div>

          <div className={styles.typeGrid}>
            <button
              type="button"
              onClick={() => setAppointmentType("New")}
              className={`${styles.typeCard} ${
                appointmentType === "New" ? styles.selectedType : ""
              }`}
            >
              <Stethoscope size={22} />
              <strong>New Appointment</strong>
              <span>First-time consultation</span>
              <b>₹{doctor.consultationFee ?? 0}</b>
            </button>

            <button
              type="button"
              onClick={() => setAppointmentType("Follow-up")}
              className={`${styles.typeCard} ${
                appointmentType === "Follow-up" ? styles.selectedType : ""
              }`}
            >
              <CalendarCheck size={22} />
              <strong>Follow-up</strong>
              <span>Returning patient visit</span>
              <b>₹{doctor.followUpFee ?? 0}</b>
            </button>
          </div>
        </div>

        {/* Reason and Symptoms */}
        <div className={styles.formSection}>
          <div className={styles.formSectionHeading}>
            <div className={styles.sectionIcon}>
              <FileText size={20} />
            </div>

            <div>
              <h3>Visit Information</h3>
              <p>Tell the doctor about your visit.</p>
            </div>
          </div>

          <div className={styles.formGroup}>
            <label>Reason for Appointment *</label>

            <input
              type="text"
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Example: Regular health checkup"
              className={styles.input}
            />
          </div>

          <div className={styles.formGroup}>
            <label>Symptoms</label>

            <textarea
              rows={4}
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder="Describe your symptoms..."
              className={styles.textarea}
            />
          </div>
        </div>

        {/* Booking Summary */}
        <div className={styles.summaryCard}>
          <h3>Appointment Summary</h3>

          <div className={styles.summaryRow}>
            <span>Doctor</span>
            <strong>Dr. {doctor.name}</strong>
          </div>

          <div className={styles.summaryRow}>
            <span>Date</span>
            <strong>{appointmentDate || "Not selected"}</strong>
          </div>

          <div className={styles.summaryRow}>
            <span>Time</span>
            <strong>
              {startTime ? formatTime(startTime) : "Not selected"}
            </strong>
          </div>

          <div className={styles.summaryRow}>
            <span>Appointment Type</span>
            <strong>{appointmentType}</strong>
          </div>

          <div className={styles.summaryDivider}></div>

          <div className={styles.totalRow}>
            <span>Total Consultation Fee</span>
            <strong>₹{consultationFee ?? 0}</strong>
          </div>
        </div>

        {/* Booking Message */}
        {message && (
          <div
            className={success ? styles.successMessage : styles.errorMessage}
          >
            {success ? <CheckCircle size={19} /> : <Clock size={19} />}
            {message}
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading || !appointmentDate || !startTime || slotsLoading}
          className={styles.bookButton}
        >
          {loading ? (
            "Booking Your Appointment..."
          ) : (
            <>
              Confirm Appointment
              <ArrowLeft size={19} className={styles.buttonArrow} />
            </>
          )}
        </button>

        <p className={styles.secureText}>
          <ShieldCheck size={15} />
          Your appointment details are handled securely.
        </p>
      </form>
    </section>
  );
}
