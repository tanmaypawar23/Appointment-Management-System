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

export default function DoctorDashboard() {
  const { data: session } = useSession();

  const [appointments, setAppointments] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const doctorName = session?.user?.name || "Doctor";

  const firstName = doctorName.split(" ")[0];

  // Fetch doctor's appointments
  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const res = await fetch("/api/doctor/appointments");

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message);
        }

        setAppointments(data.appointments || []);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  // Calculate statistics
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
    (item) => item.status === "Cancelled",
  ).length;

  const rejectedAppointments = appointments.filter(
    (item) => item.status === "Rejected",
  ).length;

  // Statistics cards
  const stats = [
    {
      title: "Total Appointments",
      value: totalAppointments,
      icon: CalendarDays,
    },

    {
      title: "Pending Appointments",
      value: pendingAppointments,
      icon: Clock,
    },

    {
      title: "Confirmed Appointments",
      value: confirmedAppointments,
      icon: CheckCircle,
    },

    {
      title: "Completed Appointments",
      value: completedAppointments,
      icon: CalendarCheck,
    },

    {
      title: "Cancelled Appointments",
      value: cancelledAppointments + rejectedAppointments,
      icon: CalendarX,
    },
  ];

  // Today's date
  const today = new Date();

  const formattedDate = today.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // Format date
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  };

  return (
    <div className="p-5 md:p-8 bg-gray-50 min-h-screen">
      {/* Welcome Section */}

      <div className="bg-white p-6 rounded-xl border mb-7">
        <p className="text-blue-600 font-semibold text-sm">DOCTOR DASHBOARD</p>

        <h1 className="text-2xl md:text-3xl font-bold text-[#091534] mt-2">
          Welcome back, Dr. {firstName}! 👋
        </h1>

        <p className="text-gray-500 mt-2">
          Manage your appointments and patient visits.
        </p>

        <div className="flex items-center gap-2 mt-5 text-gray-500">
          <CalendarDays size={18} />

          {formattedDate}
        </div>
      </div>

      {/* Statistics Heading */}

      <div className="mb-6">
        <h2 className="text-xl font-bold text-[#091534]">
          Appointment Overview
        </h2>

        <p className="text-gray-500 text-sm mt-1">
          Your real-time appointment summary.
        </p>
      </div>

      {/* Loading */}

      {loading ? (
        <div className="bg-white p-8 rounded-xl">Loading statistics...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="bg-white p-5 rounded-xl border shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-gray-500 text-sm">{stat.title}</p>

                  <Icon className="text-blue-600" size={23} />
                </div>

                <h3 className="text-3xl font-bold text-[#091534] mt-4">
                  {stat.value}
                </h3>
              </div>
            );
          })}
        </div>
      )}

      {/* Error */}

      {error && <p className="text-red-600 mt-4">{error}</p>}

      {/* Recent Appointments */}

      <div className="bg-white p-6 rounded-xl border mt-7">
        <h2 className="font-bold text-xl mb-5">Recent Appointments</h2>

        {appointments.length === 0 ? (
          <p className="text-gray-500">No appointments found.</p>
        ) : (
          <div className="space-y-4">
            {[...appointments]
              .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
              .slice(0, 5)
              .map((appointment) => (
                <div
                  key={appointment._id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4"
                >
                  <div>
                    <h3 className="font-semibold">
                      {appointment.patientId?.name || "Patient"}
                    </h3>

                    <p className="text-gray-500 text-sm mt-1">
                      {formatDate(appointment.appointmentDate)}
                      {" · "}
                      {appointment.startTime}
                    </p>
                  </div>

                  <span className="text-sm font-semibold text-blue-600">
                    {appointment.status}
                  </span>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* Doctor Account */}

      <div className="bg-white p-6 rounded-xl border mt-7">
        <div className="flex items-center gap-3">
          <Stethoscope className="text-blue-600" size={28} />

          <div>
            <h2 className="font-bold text-lg text-[#091534]">Doctor Account</h2>

            <p className="text-gray-500 text-sm">{session?.user?.email}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
