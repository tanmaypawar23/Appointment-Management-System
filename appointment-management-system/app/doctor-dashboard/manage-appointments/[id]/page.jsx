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
} from "lucide-react";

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
          throw new Error(data.message);
        }

        setAppointment(data.appointment);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchDetails();
    }
  }, [id]);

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

    date.setHours(Number(hours), Number(minutes));

    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  // Confirm / Reject / Complete
  const updateStatus = async (newStatus) => {
    let rejectionReason = "";

    // Ask rejection reason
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
        throw new Error(data.message);
      }

      setAppointment(data.appointment);

      alert(data.message);
    } catch (error) {
      setError(error.message);
    } finally {
      setActionLoading(false);
    }
  };

  // Loading
  if (loading) {
    return (
      <div className="p-8 text-center">Loading appointment details...</div>
    );
  }

  // Error
  if (error && !appointment) {
    return (
      <div className="p-8">
        <p className="text-red-600 mb-4">{error}</p>

        <button
          onClick={() => router.push("/doctor-dashboard/manage-appointment")}
          className="bg-blue-600 text-white px-5 py-2 rounded-lg"
        >
          Back to Appointments
        </button>
      </div>
    );
  }

  if (!appointment) return null;

  const patient = appointment.patientId;

  const doctor = appointment.doctorId;

  return (
    <div className="p-5 md:p-8 bg-gray-50 min-h-screen">
      {/* Back Button */}

      <button
        onClick={() => router.push("/doctor-dashboard/manage-appointment")}
        className="flex items-center gap-2 text-gray-600 mb-6"
      >
        <ArrowLeft size={18} />
        Back to Appointments
      </button>

      {/* Heading */}

      <div className="flex justify-between items-center mb-7">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-[#091534]">
            Appointment Details
          </h1>

          <p className="text-gray-500 mt-2">
            View patient and appointment information.
          </p>
        </div>

        <span className="bg-blue-100 text-blue-700 px-4 py-2 rounded-lg font-semibold">
          {appointment.status}
        </span>
      </div>

      {/* Error Message */}

      {error && (
        <p className="bg-red-50 text-red-600 p-3 rounded-lg mb-5">{error}</p>
      )}

      {/* Appointment Information */}

      <div className="bg-white border rounded-xl p-6 mb-6">
        <h2 className="font-bold text-xl mb-5 flex items-center gap-2">
          <CalendarDays className="text-blue-600" />
          Appointment Information
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <p className="text-gray-500 text-sm">Appointment ID</p>
            <p className="font-semibold mt-1 break-all">{appointment._id}</p>
          </div>

          <div>
            <p className="text-gray-500 text-sm">Appointment Date</p>
            <p className="font-semibold mt-1">
              {formatDate(appointment.appointmentDate)}
            </p>
          </div>

          <div>
            <p className="text-gray-500 text-sm">Start Time</p>
            <p className="font-semibold mt-1">
              {formatTime(appointment.startTime)}
            </p>
          </div>

          <div>
            <p className="text-gray-500 text-sm">End Time</p>
            <p className="font-semibold mt-1">
              {formatTime(appointment.endTime)}
            </p>
          </div>

          <div>
            <p className="text-gray-500 text-sm">Appointment Type</p>
            <p className="font-semibold mt-1">{appointment.appointmentType}</p>
          </div>

          <div>
            <p className="text-gray-500 text-sm">Booking Date</p>
            <p className="font-semibold mt-1">
              {formatDate(appointment.createdAt)}
            </p>
          </div>
        </div>
      </div>

      {/* Patient Information */}

      <div className="bg-white border rounded-xl p-6 mb-6">
        <h2 className="font-bold text-xl mb-5 flex items-center gap-2">
          <User className="text-blue-600" />
          Patient Information
        </h2>

        {patient ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <p className="text-gray-500 text-sm">Patient Name</p>
              <p className="font-semibold mt-1">{patient.name}</p>
            </div>

            <div>
              <p className="text-gray-500 text-sm">Email</p>
              <p className="font-semibold mt-1 break-all">{patient.email}</p>
            </div>

            <div>
              <p className="text-gray-500 text-sm">Phone Number</p>
              <p className="font-semibold mt-1">
                {patient.phoneNo || "Not available"}
              </p>
            </div>
          </div>
        ) : (
          <p>Patient information unavailable.</p>
        )}
      </div>

      {/* Visit Information */}

      <div className="bg-white border rounded-xl p-6 mb-6">
        <h2 className="font-bold text-xl mb-5 flex items-center gap-2">
          <FileText className="text-blue-600" />
          Visit Information
        </h2>

        <div className="mb-5">
          <p className="text-gray-500 text-sm">Reason for Visit</p>

          <p className="font-semibold mt-1">{appointment.reason}</p>
        </div>

        <div>
          <p className="text-gray-500 text-sm">Symptoms</p>

          <p className="font-semibold mt-1">
            {appointment.symptoms || "No symptoms provided"}
          </p>
        </div>
      </div>

      {/* Payment Information */}

      <div className="bg-white border rounded-xl p-6 mb-6">
        <h2 className="font-bold text-xl mb-5 flex items-center gap-2">
          <IndianRupee className="text-blue-600" />
          Payment Information
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <p className="text-gray-500 text-sm">Consultation Fee</p>

            <p className="font-bold text-xl mt-1">
              ₹{appointment.consultationFee}
            </p>
          </div>

          <div>
            <p className="text-gray-500 text-sm">Payment Status</p>

            <p className="font-semibold mt-1">{appointment.paymentStatus}</p>
          </div>

          <div>
            <p className="text-gray-500 text-sm">Payment Method</p>

            <p className="font-semibold mt-1">{appointment.paymentMethod}</p>
          </div>
        </div>
      </div>

      {/* Rejection Information */}

      {appointment.status === "Rejected" && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-5 mb-6">
          <h2 className="font-bold text-red-700">Rejection Reason</h2>

          <p className="mt-2 text-gray-700">
            {appointment.rejectionReason || "No reason provided"}
          </p>
        </div>
      )}

      {/* Action Buttons */}

      <div className="bg-white border rounded-xl p-6">
        <h2 className="font-bold text-lg mb-5">Manage Appointment</h2>

        {appointment.status === "Pending" && (
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => updateStatus("Confirmed")}
              disabled={actionLoading}
              className="flex items-center justify-center gap-2 bg-green-600 text-white px-5 py-3 rounded-lg disabled:opacity-50"
            >
              <CheckCircle size={18} />
              Confirm Appointment
            </button>

            <button
              onClick={() => updateStatus("Rejected")}
              disabled={actionLoading}
              className="flex items-center justify-center gap-2 bg-red-600 text-white px-5 py-3 rounded-lg disabled:opacity-50"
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
            className="bg-blue-600 text-white px-5 py-3 rounded-lg disabled:opacity-50"
          >
            Mark as Completed
          </button>
        )}

        {appointment.status === "Completed" && (
          <p className="text-green-600 font-semibold">
            This appointment has been completed.
          </p>
        )}

        {appointment.status === "Rejected" && (
          <p className="text-red-600 font-semibold">
            This appointment has been rejected.
          </p>
        )}

        {appointment.status === "Cancelled" && (
          <p className="text-gray-600 font-semibold">
            This appointment was cancelled by the patient.
          </p>
        )}

        {actionLoading && (
          <p className="text-gray-500 mt-3">Updating appointment...</p>
        )}
      </div>
    </div>
  );
}
