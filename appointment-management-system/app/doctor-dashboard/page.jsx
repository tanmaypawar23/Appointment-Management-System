"use client";

import { useSession } from "next-auth/react";

import {
  CalendarDays,
  Clock,
  CalendarCheck,
  CalendarX,
  Stethoscope,
} from "lucide-react";

export default function DoctorDashboard() {
  const { data: session } = useSession();

  const doctorName = session?.user?.name || "Doctor";

  const firstName = doctorName.split(" ")[0];

  const today = new Date();

  const formattedDate = today.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // Initial dashboard statistics
  const stats = [
    {
      title: "Total Appointments",
      value: 0,
      icon: CalendarDays,
    },
    {
      title: "Pending Appointments",
      value: 0,
      icon: Clock,
    },
    {
      title: "Completed Appointments",
      value: 0,
      icon: CalendarCheck,
    },
    {
      title: "Cancelled Appointments",
      value: 0,
      icon: CalendarX,
    },
  ];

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

      {/* Statistics */}

      <div className="mb-6">
        <h2 className="text-xl font-bold text-[#091534]">
          Appointment Overview
        </h2>

        <p className="text-gray-500 text-sm mt-1">Your appointment summary.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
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

      {/* Doctor Information */}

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
