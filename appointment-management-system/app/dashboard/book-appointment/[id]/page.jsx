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
} from "lucide-react";

export default function DoctorDetails() {
  const { id } = useParams();

  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch selected doctor
  useEffect(() => {
    const getDoctor = async () => {
      try {
        const res = await fetch(`/api/doctor/${id}`);
        const data = await res.json();

        if (res.ok) {
          setDoctor(data.doctor);
        } else {
          alert(data.message);
        }
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      getDoctor();
    }
  }, [id]);

  if (loading) {
    return <div className="p-8">Loading doctor details...</div>;
  }

  if (!doctor) {
    return <div className="p-8">Doctor not found.</div>;
  }

  if (doctor.status !== "Active") {
    return <div className="p-8">This doctor is currently unavailable.</div>;
  }

  return (
    <div className="p-4 md:p-8">
      {/* Back Button */}
      <Link
        href="/dashboard/book-appointment"
        className="flex items-center gap-2 text-gray-600 mb-6"
      >
        <ArrowLeft size={18} />
        Back to Doctors
      </Link>

      {/* Doctor Profile */}
      <div className="bg-white border rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row gap-6 items-center">
          {doctor.profileImage ? (
            <img
              src={doctor.profileImage}
              alt={doctor.name}
              className="w-40 h-40 rounded-xl object-cover"
            />
          ) : (
            <div className="w-40 h-40 rounded-xl bg-blue-50 flex items-center justify-center">
              <Stethoscope size={60} className="text-[#4c7cf6]" />
            </div>
          )}

          <div>
            <h1 className="text-3xl font-bold text-[#091534]">
              Dr. {doctor.name}
            </h1>

            <p className="text-[#4c7cf6] font-semibold mt-2">
              {doctor.specialization}
            </p>

            <p className="text-gray-500 mt-2">
              {doctor.qualification?.join(", ")}
            </p>

            <p className="text-gray-500 mt-2 flex items-center gap-2">
              <BriefcaseMedical size={18} />
              {doctor.experience} Years Experience
            </p>

            <p className="text-gray-500 mt-2 flex items-center gap-2">
              <MapPin size={18} />
              {doctor.city}, {doctor.state}
            </p>
          </div>
        </div>
      </div>

      {/* Professional Information */}
      <div className="bg-white border rounded-2xl p-6 mt-6">
        <h2 className="text-xl font-bold text-[#091534] mb-5">
          Hospital Information
        </h2>

        <div className="grid md:grid-cols-2 gap-5">
          <div>
            <p className="text-gray-500 text-sm">Hospital Name</p>
            <p className="font-semibold mt-1">{doctor.hospitalName}</p>
          </div>

          <div>
            <p className="text-gray-500 text-sm">Clinic Address</p>
            <p className="font-semibold mt-1">{doctor.clinicAddress}</p>
          </div>

          <div>
            <p className="text-gray-500 text-sm">Doctor Type</p>
            <p className="font-semibold mt-1">{doctor.doctorType}</p>
          </div>

          <div>
            <p className="text-gray-500 text-sm">Qualification</p>
            <p className="font-semibold mt-1">
              {doctor.qualification?.join(", ")}
            </p>
          </div>
        </div>
      </div>

      {/* Consultation Information */}
      <div className="bg-white border rounded-2xl p-6 mt-6">
        <h2 className="text-xl font-bold text-[#091534] mb-5">
          Consultation Information
        </h2>

        <div className="grid md:grid-cols-3 gap-5">
          <div>
            <p className="text-gray-500 text-sm">Consultation Fee</p>
            <p className="text-xl font-bold text-[#4c7cf6]">
              ₹{doctor.consultationFee}
            </p>
          </div>

          <div>
            <p className="text-gray-500 text-sm">Follow-up Fee</p>
            <p className="text-xl font-bold">₹{doctor.followUpFee}</p>
          </div>

          <div>
            <p className="text-gray-500 text-sm">Appointment Duration</p>
            <p className="text-xl font-bold">
              {doctor.appointmentDuration} Minutes
            </p>
          </div>
        </div>
      </div>

      {/* Doctor Availability */}
      <div className="bg-white border rounded-2xl p-6 mt-6">
        <h2 className="text-xl font-bold text-[#091534] mb-5">
          Doctor Availability
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3">Day</th>
                <th className="p-3">Start Time</th>
                <th className="p-3">End Time</th>
                <th className="p-3">Break</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>

            <tbody>
              {doctor.availability?.map((item, index) => (
                <tr key={item._id || index} className="border-b">
                  <td className="p-3">{item.day}</td>

                  <td className="p-3">{item.startTime}</td>

                  <td className="p-3">{item.endTime}</td>

                  <td className="p-3">
                    {item.breakStartTime && item.breakEndTime
                      ? `${item.breakStartTime} - ${item.breakEndTime}`
                      : "No Break"}
                  </td>

                  <td className="p-3">
                    {item.isAvailable ? (
                      <span className="text-green-600">Available</span>
                    ) : (
                      <span className="text-red-600">Unavailable</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Booking Form */}
      <BookingForm doctor={doctor} />
    </div>
  );
  i;
}

function BookingForm({ doctor }) {
  const [appointmentDate, setAppointmentDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [appointmentType, setAppointmentType] = useState("New");
  const [reason, setReason] = useState("");
  const [symptoms, setSymptoms] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  // Get today's date in YYYY-MM-DD format
  const today = new Date().toLocaleDateString("en-CA");

  // Fetch available slots whenever appointment date changes
  useEffect(() => {
    const getAvailableSlots = async () => {
      // Clear previously selected time
      setStartTime("");
      setSlots([]);

      if (!appointmentDate) return;

      setSlotsLoading(true);

      try {
        const res = await fetch(
          `/api/appointment/slots?doctorId=${doctor._id}&date=${appointmentDate}`,
        );

        const data = await res.json();

        console.log("Slot API Status:", res.status);
        console.log("Slot API Response:", data);

        if (!res.ok) {
          setSlots([]);
          setMessage(data.message || "Unable to fetch slots");
          return;
        }

        setSlots(data.slots || []);
      } catch (error) {
        console.log("Error fetching slots:", error);
        setSlots([]);
      } finally {
        setSlotsLoading(false);
      }
    };

    getAvailableSlots();
  }, [appointmentDate, doctor._id]);

  const bookAppointment = async (e) => {
    e.preventDefault();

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
        setMessage(data.message || "Booking failed");
        return;
      }

      setSuccess(true);
      setMessage("Appointment booked successfully!");

      // Clear form
      setAppointmentDate("");
      setStartTime("");
      setAppointmentType("New");
      setReason("");
      setSymptoms("");
    } catch (error) {
      console.log(error);
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border rounded-2xl p-6 mt-6">
      <h2 className="text-2xl font-bold text-[#091534]">
        Book Your Appointment
      </h2>

      <p className="text-gray-500 mt-2 mb-6">
        Select your preferred date and time.
      </p>

      {/* Booking Form */}
      <form onSubmit={bookAppointment} className="space-y-5">
        {/* Appointment Date */}
        <div>
          <label className="block font-medium mb-2">Appointment Date *</label>

          <input
            type="date"
            required
            min={today}
            value={appointmentDate}
            onChange={(e) => {
              setAppointmentDate(e.target.value);
              setStartTime("");
            }}
            className="w-full border rounded-lg p-3 outline-none focus:border-[#4c7cf6]"
          />
        </div>

        {/* Available Appointment Time Slots */}
        <div>
          <label className="block font-medium mb-3">
            Select Appointment Time *
          </label>

          {/* Loading */}
          {slotsLoading ? (
            <p className="text-gray-500">Loading available slots...</p>
          ) : !appointmentDate ? (
            <p className="text-gray-500">
              Please select appointment date first.
            </p>
          ) : slots.length === 0 ? (
            <p className="text-red-500">
              No available slots for this date. Please select another date.
            </p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {slots.map((slot) => {
                const isSelected = startTime === slot.startTime;

                return (
                  <button
                    key={slot.startTime}
                    type="button"
                    onClick={() => setStartTime(slot.startTime)}
                    className={`border rounded-lg p-3 font-medium transition
              ${
                isSelected
                  ? "bg-[#4c7cf6] text-white border-[#4c7cf6]"
                  : "bg-white text-gray-700 border-gray-300 hover:border-[#4c7cf6]"
              }`}
                  >
                    {new Date(
                      `2000-01-01T${slot.startTime}:00`,
                    ).toLocaleTimeString("en-IN", {
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: true,
                    })}
                  </button>
                );
              })}
            </div>
          )}

          <p className="text-xs text-gray-500 mt-3">
            Appointment Duration: {doctor.appointmentDuration} minutes
          </p>

          {startTime && (
            <p className="text-sm text-green-600 mt-2">
              Selected Time: {startTime}
            </p>
          )}
        </div>

        {/* Appointment Type */}
        <div>
          <label className="block font-medium mb-2">Appointment Type *</label>

          <select
            value={appointmentType}
            onChange={(e) => setAppointmentType(e.target.value)}
            className="w-full border rounded-lg p-3 outline-none"
          >
            <option value="New">New Appointment</option>
            <option value="Follow-up">Follow-up Appointment</option>
          </select>
        </div>

        {/* Reason */}
        <div>
          <label className="block font-medium mb-2">
            Reason for Appointment *
          </label>

          <input
            type="text"
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Example: Regular health checkup"
            className="w-full border rounded-lg p-3 outline-none"
          />
        </div>

        {/* Symptoms */}
        <div>
          <label className="block font-medium mb-2">Symptoms</label>

          <textarea
            rows="4"
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
            placeholder="Describe your symptoms..."
            className="w-full border rounded-lg p-3 outline-none resize-none"
          />
        </div>

        {/* Consultation Fee */}
        <div className="bg-blue-50 p-4 rounded-lg">
          <p className="text-gray-600 text-sm">Consultation Fee</p>

          <h3 className="text-2xl font-bold text-[#4c7cf6]">
            ₹
            {appointmentType === "Follow-up"
              ? doctor.followUpFee
              : doctor.consultationFee}
          </h3>
        </div>

        {/* Success/Error Message */}
        {message && (
          <p
            className={
              success
                ? "text-green-600 font-medium"
                : "text-red-600 font-medium"
            }
          >
            {message}
          </p>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading || !startTime || slotsLoading}
          className="w-full bg-[#4c7cf6] text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Booking..." : "Confirm Appointment"}
        </button>
      </form>
    </div>
  );
}
