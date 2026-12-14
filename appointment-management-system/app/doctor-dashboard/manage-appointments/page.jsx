"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { Search, CalendarDays, Clock, Eye, User } from "lucide-react";

export default function ManageAppointments() {
  // Store appointments
  const [appointments, setAppointments] = useState([]);

  // Loading state
  const [loading, setLoading] = useState(true);

  // Search state
  const [search, setSearch] = useState("");

  // Status filter
  const [statusFilter, setStatusFilter] = useState("All");

  // Date filter
  const [dateFilter, setDateFilter] = useState("");

  // Error state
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
        console.log(error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  // Filter appointments
  const filteredAppointments = appointments.filter((appointment) => {
    const patientName = appointment.patientId?.name || "";

    const matchesSearch = patientName
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || appointment.status === statusFilter;

    const appointmentDate = new Date(appointment.appointmentDate)
      .toISOString()
      .slice(0, 10);

    const matchesDate = !dateFilter || appointmentDate === dateFilter;

    return matchesSearch && matchesStatus && matchesDate;
  });

  // Format date
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
  };

  // Format time
  const formatTime = (time) => {
    if (!time) return "";

    const [hours, minutes] = time.split(":");

    const date = new Date();

    date.setHours(Number(hours), Number(minutes));

    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  // Status styling
  const getStatusClass = (status) => {
    switch (status) {
      case "Pending":
        return "bg-yellow-100 text-yellow-700";

      case "Confirmed":
        return "bg-green-100 text-green-700";

      case "Completed":
        return "bg-blue-100 text-blue-700";

      case "Cancelled":
        return "bg-red-100 text-red-700";

      case "Rejected":
        return "bg-purple-100 text-purple-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="p-5 md:p-8 bg-gray-50 min-h-screen">
      {/* Heading */}

      <div className="mb-7">
        <h1 className="text-2xl md:text-3xl font-bold text-[#091534]">
          Manage Appointments
        </h1>

        <p className="text-gray-500 mt-2">
          View and manage appointments booked with you.
        </p>
      </div>

      {/* Total Appointments */}

      <div className="bg-white border rounded-xl p-5 w-full sm:w-64 mb-7">
        <p className="text-gray-500 text-sm">Total Appointments</p>

        <h2 className="text-3xl font-bold mt-2 text-[#091534]">
          {appointments.length}
        </h2>
      </div>

      {/* Search and Filters */}

      <div className="bg-white border rounded-xl p-5 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}

          <div className="relative">
            <Search className="absolute left-3 top-3 text-gray-400" size={18} />

            <input
              type="text"
              placeholder="Search patient name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border rounded-lg py-2.5 pl-10 pr-3 outline-none focus:border-blue-500"
            />
          </div>

          {/* Status Filter */}

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border rounded-lg px-3 py-2.5 outline-none"
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
            <option value="Rejected">Rejected</option>
          </select>

          {/* Date Filter */}

          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="border rounded-lg px-3 py-2.5 outline-none"
          />
        </div>

        <button
          onClick={() => {
            setSearch("");
            setStatusFilter("All");
            setDateFilter("");
          }}
          className="text-blue-600 text-sm font-semibold mt-4"
        >
          Reset Filters
        </button>
      </div>

      {/* Error */}

      {error && (
        <p className="text-red-600 bg-red-50 p-4 rounded-lg mb-5">{error}</p>
      )}

      {/* Loading */}

      {loading ? (
        <div className="bg-white p-10 text-center rounded-xl">
          Loading appointments...
        </div>
      ) : filteredAppointments.length === 0 ? (
        <div className="bg-white p-10 text-center rounded-xl border">
          <CalendarDays size={45} className="mx-auto text-gray-400 mb-4" />

          <h2 className="font-bold text-lg">No Appointments Found</h2>

          <p className="text-gray-500 mt-2">
            No appointments match your search or filters.
          </p>
        </div>
      ) : (
        /* Appointment Cards */

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {filteredAppointments.map((appointment) => {
            const patient = appointment.patientId;

            return (
              <div
                key={appointment._id}
                className="bg-white border rounded-xl p-5 shadow-sm"
              >
                {/* Patient Information */}

                <div className="flex items-center gap-3 mb-5">
                  <div className="bg-blue-100 rounded-full p-3">
                    <User className="text-blue-600" size={24} />
                  </div>

                  <div className="flex-1">
                    <h2 className="font-bold text-lg text-[#091534]">
                      {patient?.name || "Patient unavailable"}
                    </h2>

                    <p className="text-gray-500 text-sm">
                      {patient?.email || "No email"}
                    </p>
                  </div>

                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusClass(
                      appointment.status,
                    )}`}
                  >
                    {appointment.status}
                  </span>
                </div>

                {/* Appointment Information */}

                <div className="space-y-3 border-t border-b py-4">
                  <div className="flex items-center gap-3">
                    <CalendarDays size={18} className="text-blue-600" />

                    <span className="text-sm">
                      {formatDate(appointment.appointmentDate)}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <Clock size={18} className="text-blue-600" />

                    <span className="text-sm">
                      {formatTime(appointment.startTime)}
                      {" - "}
                      {formatTime(appointment.endTime)}
                    </span>
                  </div>

                  <div>
                    <p className="text-gray-500 text-xs">Appointment Type</p>

                    <p className="text-sm font-semibold mt-1">
                      {appointment.appointmentType}
                    </p>
                  </div>

                  <div>
                    <p className="text-gray-500 text-xs">Reason for Visit</p>

                    <p className="text-sm font-semibold mt-1">
                      {appointment.reason}
                    </p>
                  </div>
                </div>

                {/* View Details */}

                <button
                  onClick={() =>
                    router.push(
                      `/doctor-dashboard/manage-appointments/${appointment._id}`,
                    )
                  }
                  className="flex items-center justify-center gap-2 w-full mt-4 bg-blue-600 text-white py-2.5 rounded-lg hover:bg-blue-700"
                >
                  <Eye size={18} />
                  View Appointment Details
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
