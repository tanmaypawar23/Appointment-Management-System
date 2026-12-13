"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  MapPin,
  BriefcaseMedical,
  ArrowRight,
  Stethoscope,
} from "lucide-react";

export default function BookAppointment() {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // Fetch all doctors
  useEffect(() => {
    const getDoctors = async () => {
      try {
        const res = await fetch("/api/doctor");
        const data = await res.json();

        if (res.ok) {
          // Display only active doctors
          const activeDoctors = data.doctors.filter(
            (doctor) => doctor.status === "Active",
          );

          setDoctors(activeDoctors);
        }
      } catch (error) {
        console.log("Error fetching doctors:", error);
      } finally {
        setLoading(false);
      }
    };

    getDoctors();
  }, []);

  // Search doctor by name or specialization or city or state
  const filteredDoctors = doctors.filter((doctor) => {
    const searchText = search.toLowerCase();

    return (
      doctor.name.toLowerCase().includes(searchText) ||
      doctor.specialization.toLowerCase().includes(searchText) ||
      doctor.city.toLowerCase().includes(searchText) ||
      doctor.state.toLowerCase().includes(searchText)
    );
  });

  return (
    <div className="p-4 md:p-8">
      {/* Heading */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#091534]">
          Book an Appointment
        </h1>

        <p className="text-gray-500 mt-2">
          Choose a doctor and book your appointment.
        </p>
      </div>

      {/* Search */}
      <div className="relative mb-8 max-w-auto">
        <Search className="absolute left-4 top-3.5 text-gray-400" size={20} />

        <input
          type="text"
          placeholder="Search by doctor name, specialization or city"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full border border-gray-300 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-[#4c7cf6]"
        />
      </div>

      {/* Doctor Cards */}
      {loading ? (
        <p className="text-gray-500">Loading doctors...</p>
      ) : filteredDoctors.length === 0 ? (
        <p className="text-gray-500">No doctors found.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {filteredDoctors.map((doctor) => (
            <div
              key={doctor._id}
              className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-lg transition"
            >
              {/* Doctor Image */}
              <div className="h-52 bg-gray-100 flex items-center justify-center">
                {doctor.profileImage ? (
                  <img
                    src={doctor.profileImage}
                    alt={doctor.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Stethoscope size={65} className="text-[#4c7cf6]" />
                )}
              </div>

              {/* Doctor Information */}
              <div className="p-5">
                <h2 className="text-xl font-bold text-[#091534]">
                  Dr. {doctor.name}
                </h2>

                <p className="text-[#4c7cf6] font-medium mt-1">
                  {doctor.specialization}
                </p>

                <div className="mt-4 space-y-3 text-sm text-gray-600">
                  <p className="flex items-center gap-2">
                    <BriefcaseMedical size={17} />
                    {doctor.experience} Years Experience
                  </p>

                  <p className="flex items-center gap-2">
                    <MapPin size={17} />
                    {doctor.city}, {doctor.state}
                  </p>

                  <p className="font-semibold text-[#091534]">
                    Consultation Fee: ₹{doctor.consultationFee}
                  </p>
                </div>

                {/* View Details */}
                <Link
                  href={`/dashboard/book-appointment/${doctor._id}`}
                  className="mt-6 w-full flex items-center justify-center gap-2 bg-[#4c7cf6] text-white py-3 rounded-lg hover:bg-blue-700 transition"
                >
                  View Details
                  <ArrowRight size={18} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
