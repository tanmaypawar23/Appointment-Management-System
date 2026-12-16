"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import {
  ArrowLeft,
  CalendarDays,
  Clock,
  User,
  Stethoscope,
  MapPin,
  Phone,
  Mail,
  IndianRupee,
  CreditCard,
  FileText,
  Activity,
} from "lucide-react";

export default function AppointmentDetails() {
  const { id } = useParams();

  const router = useRouter();

  // Store appointment details
  const [appointment, setAppointment] = useState(null);

  // Loading state
  const [loading, setLoading] = useState(true);

  // Error state
  const [error, setError] = useState("");

  // Fetch selected appointment
  useEffect(() => {
    const fetchAppointmentDetails = async () => {
      try {
        setLoading(true);
        setError("");

        // Call GET API
        const res = await fetch(`/api/appointment/${id}`);

        const data = await res.json();

        if (!res.ok) {
          throw new Error(
            data.message || "Failed to fetch appointment details",
          );
        }

        // Store appointment information
        setAppointment(data.appointment);
      } catch (error) {
        console.log("Appointment Details Error:", error);

        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchAppointmentDetails();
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

  // Loading screen
  if (loading) {
    return (
      <div className="p-8 text-center">Loading appointment details...</div>
    );
  }

  // Error screen
  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-600 mb-4">{error}</p>

        <button
          onClick={() => router.push("/dashboard/my-appointments")}
          className="bg-blue-600 text-white px-5 py-2 rounded-lg"
        >
          Back to My Appointments
        </button>
      </div>
    );
  }

  if (!appointment) {
    return <div className="p-8">Appointment not found.</div>;
  }

  // Get populated information
  const doctor = appointment.doctorId;

  const patient = appointment.patientId;

  return (
    <div className="p-4 md:p-8 bg-gray-50 min-h-screen">
      {/* Back Button */}

      <button
        onClick={() => router.push("/dashboard/my-appointments")}
        className="flex items-center gap-2 text-gray-600 mb-6 hover:text-blue-600"
      >
        <ArrowLeft size={18} />
        Back to My Appointments
      </button>

      {/* Page Heading */}

      <div className="flex flex-col md:flex-row justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-[#091534]">
            Appointment Details
          </h1>

          <p className="text-gray-500 mt-2">
            View complete information about your appointment.
          </p>
        </div>

        <span className="bg-blue-100 text-blue-700 px-4 py-2 rounded-lg h-fit font-semibold">
          {appointment.status}
        </span>
      </div>

      {/* Appointment Information */}

      <div className="bg-white border rounded-xl p-6 mb-6">
        <h2 className="text-xl font-bold mb-5 flex items-center gap-2">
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

      {/* Doctor Information */}

      <div className="bg-white border rounded-xl p-6 mb-6">
        <h2 className="text-xl font-bold mb-5 flex items-center gap-2">
          <Stethoscope className="text-blue-600" />
          Doctor Information
        </h2>

        {doctor ? (
          <div>
            <div className="flex flex-col md:flex-row items-center gap-5 mb-6">
              <img
                src={doctor.profileImage || "/default-doctor.png"}
                alt={doctor.name}
                className="w-24 h-24 rounded-xl object-cover"
              />

              <div className="text-center md:text-left">
                <h3 className="text-xl font-bold text-[#091534]">
                  Dr. {doctor.name}
                </h3>

                <p className="text-blue-600 mt-1">{doctor.specialization}</p>

                <p className="text-gray-500 text-sm mt-1">
                  {doctor.qualification?.join(", ")}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <p className="text-gray-500 text-sm">Experience</p>

                <p className="font-semibold mt-1">{doctor.experience} Years</p>
              </div>

              <div>
                <p className="text-gray-500 text-sm">Doctor Type</p>

                <p className="font-semibold mt-1">{doctor.doctorType}</p>
              </div>

              <div>
                <p className="text-gray-500 text-sm">Doctor Email</p>

                <p className="font-semibold mt-1 break-all">{doctor.email}</p>
              </div>

              <div>
                <p className="text-gray-500 text-sm">Doctor Phone</p>

                <p className="font-semibold mt-1">{doctor.phoneNo}</p>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-gray-500">Doctor information is unavailable.</p>
        )}
      </div>

      {/* Hospital Information */}

      {doctor && (
        <div className="bg-white border rounded-xl p-6 mb-6">
          <h2 className="text-xl font-bold mb-5 flex items-center gap-2">
            <MapPin className="text-blue-600" />
            Hospital Information
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <p className="text-gray-500 text-sm">Hospital Name</p>

              <p className="font-semibold mt-1">{doctor.hospitalName}</p>
            </div>

            <div>
              <p className="text-gray-500 text-sm">Clinic Address</p>

              <p className="font-semibold mt-1">{doctor.clinicAddress}</p>
            </div>

            <div>
              <p className="text-gray-500 text-sm">City</p>

              <p className="font-semibold mt-1">{doctor.city}</p>
            </div>

            <div>
              <p className="text-gray-500 text-sm">State</p>

              <p className="font-semibold mt-1">{doctor.state}</p>
            </div>
          </div>
        </div>
      )}

      {/* Patient Information */}

      <div className="bg-white border rounded-xl p-6 mb-6">
        <h2 className="text-xl font-bold mb-5 flex items-center gap-2">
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
          <p className="text-gray-500">Patient information is unavailable.</p>
        )}
      </div>

      {/* Visit Information */}

      <div className="bg-white border rounded-xl p-6 mb-6">
        <h2 className="text-xl font-bold mb-5 flex items-center gap-2">
          <FileText className="text-blue-600" />
          Visit Information
        </h2>

        <div className="mb-5">
          <p className="text-gray-500 text-sm">Reason for Visit</p>

          <p className="font-semibold mt-1">{appointment.reason}</p>
        </div>

        <div className="mb-5">
          <p className="text-gray-500 text-sm">Symptoms</p>

          <p className="font-semibold mt-1">
            {appointment.symptoms || "No symptoms provided"}
          </p>
        </div>

        <div>
          <p className="text-gray-500 text-sm">Additional Notes</p>

          <p className="font-semibold mt-1">
            {appointment.notes || "No additional notes"}
          </p>
        </div>
      </div>

      {/* Payment Information */}

      <div className="bg-white border rounded-xl p-6 mb-6">
        <h2 className="text-xl font-bold mb-5 flex items-center gap-2">
          <CreditCard className="text-blue-600" />
          Payment Information
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <p className="text-gray-500 text-sm">Consultation Fee</p>

            <p className="text-xl font-bold text-blue-600 mt-1">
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

      {/* Cancellation Information */}

      {appointment.status === "Cancelled" && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 mb-6">
          <h2 className="text-lg font-bold text-red-700 mb-3">
            Cancellation Information
          </h2>

          <p className="text-sm text-gray-600">Cancellation Reason</p>

          <p className="font-semibold mt-1 text-red-700">
            {appointment.cancellationReason || "No reason provided"}
          </p>
        </div>
      )}

      {/* Back Button */}

      <button
        onClick={() => router.push("/dashboard/my-appointments")}
        className="bg-[#4c7cf6] text-white px-6 py-3 rounded-lg hover:bg-blue-700"
      >
        Back to My Appointments
      </button>
    </div>
  );
}
