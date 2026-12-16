"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AddDoctor() {
  const [name, setName] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phoneNo, setPhoneNo] = useState("");
  const [gender, setGender] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [qualification, setQualification] = useState([]);
  const [experience, setExperience] = useState("");
  const [doctorType, setDoctorType] = useState("");
  const [hospitalName, setHospitalName] = useState("");
  const [clinicAddress, setClinicAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [consultationFee, setConsultationFee] = useState("");
  const [followUpFee, setFollowUpFee] = useState("");
  const [appointmentDuration, setAppointmentDuration] = useState("30");
  const [availability, setAvailability] = useState([
    {
      day: "",
      startTime: "",
      endTime: "",
      breakStartTime: "",
      breakEndTime: "",
      isAvailable: true,
    },
  ]);
  const [status, setStatus] = useState("Active");
  const [joiningDate, setJoiningDate] = useState("");

  const router = useRouter();

  const handelSubmit = async (e) => {
    e.preventDefault();

    // Check required fields
    if (
      !name.trim() ||
      !email.trim() ||
      !gender ||
      !dateOfBirth ||
      !specialization ||
      !qualification.length ||
      experience === "" ||
      !doctorType ||
      !hospitalName.trim() ||
      !clinicAddress.trim() ||
      !city.trim() ||
      !state.trim() ||
      consultationFee === ""
    ) {
      alert("Please fill all required fields!");
      return;
    }

    if (password.length < 8) {
      alert("Password must contain at least 8 characters!");
      return;
    }

    // Check availability
    const invalidAvailability = availability.some(
      (item) =>
        !item.day ||
        !item.startTime ||
        !item.endTime ||
        item.startTime >= item.endTime,
    );

    if (invalidAvailability) {
      alert("Please enter valid doctor availability!");
      return;
    }

    try {
      const res = await fetch("/api/doctor", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          profileImage,
          email,
          password,
          phoneNo,
          gender,
          dateOfBirth,
          specialization,
          qualification,
          experience: Number(experience),
          doctorType,
          hospitalName,
          clinicAddress,
          city,
          state,
          consultationFee: Number(consultationFee),
          followUpFee: Number(followUpFee || 0),
          appointmentDuration: Number(appointmentDuration),
          availability,
          status,
          joiningDate: joiningDate || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to create doctor");
      }

      alert("Doctor added successfully!");

      router.push("/admin-dashboard/doctor-management");
      router.refresh();
    } catch (error) {
      console.error("Add Doctor Error:", error);
      alert(error.message || "Something went wrong!");
    }
  };

  const handleAvailabilityChange = (index, field, value) => {
    setAvailability((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    );
  };

  const addSchedule = () => {
    setAvailability((prev) => [
      ...prev,
      {
        day: "",
        startTime: "",
        endTime: "",
        breakStartTime: "",
        breakEndTime: "",
        isAvailable: true,
      },
    ]);
  };
  const removeSchedule = (index) => {
    setAvailability((prev) => prev.filter((item, i) => i !== index));
  };

  const inputClass =
    "w-full px-4 py-3 text-sm text-gray-800 bg-white border border-gray-300 rounded-lg outline-none transition-all focus:border-[#4c7cf6] focus:ring-2 focus:ring-[#dbe6ff] placeholder:text-gray-400";
  const labelClass = "block mb-2 text-sm font-semibold text-[#091534]";
  const required = <span className="text-red-500">*</span>;
  return (
    <>
      <div className="w-full max-w-auto mx-auto p-4 md:p-6">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          {/* Header */}
          <div className="px-6 py-5 border-b border-gray-200 bg-gray-50">
            <h1 className="text-2xl font-bold text-[#091534]">
              Add New Doctor
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Enter doctor personal, professional and consultation details.
            </p>
          </div>

          <form className="p-6" onSubmit={handelSubmit}>
            {/* 1. Personal Information */}
            <div className="mb-8">
              <h2 className="text-lg font-bold text-[#091534] mb-5">
                Personal Information
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className={labelClass}>Full Name {required}</label>
                  <input
                    type="text"
                    placeholder="Enter full name"
                    className={inputClass}
                    required
                    onChange={(e) => setName(e.target.value)}
                    value={name}
                  />
                </div>

                <div>
                  <label className={labelClass}>Email Address {required}</label>
                  <input
                    type="email"
                    placeholder="example@gmail.com"
                    className={inputClass}
                    required
                    onChange={(e) => setEmail(e.target.value)}
                    value={email}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Login Password *
                  </label>

                  <input
                    type="password"
                    placeholder="Create doctor login password"
                    className="w-full border border-gray-300 rounded-lg px-4 py-3"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={8}
                  />
                </div>

                <div>
                  <label className={labelClass}>Phone Number</label>
                  <input
                    type="tel"
                    placeholder="Enter phone number"
                    className={inputClass}
                    onChange={(e) => setPhoneNo(e.target.value)}
                    value={phoneNo}
                  />
                </div>

                <div>
                  <label className={labelClass}>Profile Image URL</label>
                  <input
                    type="text"
                    placeholder="Enter profile image URL"
                    className={inputClass}
                    onChange={(e) => setProfileImage(e.target.value)}
                    value={profileImage}
                  />
                </div>

                <div>
                  <label className={labelClass}>Gender {required}</label>
                  <select
                    className={inputClass}
                    required
                    onChange={(e) => setGender(e.target.value)}
                    value={gender}
                  >
                    <option value="" disabled>
                      Select gender
                    </option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Date of Birth</label>
                  <input
                    type="date"
                    className={inputClass}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    value={dateOfBirth}
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-gray-200 my-7" />

            {/* 2. Professional Information */}
            <div className="mb-8">
              <h2 className="text-lg font-bold text-[#091534] mb-5">
                Professional Information
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className={labelClass}>
                    Specialization {required}
                  </label>
                  <select
                    className={inputClass}
                    required
                    onChange={(e) => setSpecialization(e.target.value)}
                    value={specialization}
                  >
                    <option value="" disabled>
                      Select specialization
                    </option>
                    <option>Cardiologist</option>
                    <option>Dermatologist</option>
                    <option>Dentist</option>
                    <option>Neurologist</option>
                    <option>Orthopedic</option>
                    <option>Pediatrician</option>
                    <option>Gynecologist</option>
                    <option>General Physician</option>
                    <option>Ophthalmologist</option>
                    <option>Psychiatrist</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Doctor Type {required}</label>
                  <select
                    className={inputClass}
                    required
                    onChange={(e) => setDoctorType(e.target.value)}
                    value={doctorType}
                  >
                    <option value="" disabled>
                      Select doctor type
                    </option>
                    <option>General Physician</option>
                    <option>Specialist</option>
                    <option>Super Specialist</option>
                    <option>Surgeon</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>
                    Qualifications {required}
                  </label>
                  <select
                    multiple
                    className={inputClass}
                    required
                    size={4}
                    onChange={(e) =>
                      setQualification(
                        Array.from(
                          e.target.selectedOptions,
                          (option) => option.value,
                        ),
                      )
                    }
                    value={qualification}
                  >
                    <option value="MBBS">MBBS</option>
                    <option value="MD">MD</option>
                    <option value="MS">MS</option>
                    <option value="BDS">BDS</option>
                    <option value="MDS">MDS</option>
                    <option value="DM">DM</option>
                    <option value="DNB">DNB</option>
                  </select>
                  <p className="text-xs text-gray-400 mt-1">
                    Hold Ctrl (Windows) or Command (Mac) to select multiple.
                  </p>
                </div>

                <div>
                  <label className={labelClass}>
                    Experience (Years) {required}
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="70"
                    placeholder="Enter experience in years"
                    className={inputClass}
                    required
                    onChange={(e) => setExperience(e.target.value)}
                    value={experience}
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-gray-200 my-7" />

            {/* 3. Hospital Information */}
            <div className="mb-8">
              <h2 className="text-lg font-bold text-[#091534] mb-5">
                Hospital & Address Information
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className={labelClass}>
                    Hospital / Clinic Name {required}
                  </label>
                  <input
                    type="text"
                    placeholder="Enter hospital name"
                    className={inputClass}
                    required
                    onChange={(e) => setHospitalName(e.target.value)}
                    value={hospitalName}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Clinic Address {required}
                  </label>
                  <input
                    type="text"
                    placeholder="Enter clinic address"
                    className={inputClass}
                    required
                    onChange={(e) => setClinicAddress(e.target.value)}
                    value={clinicAddress}
                  />
                </div>

                <div>
                  <label className={labelClass}>City {required}</label>
                  <input
                    type="text"
                    placeholder="Enter city"
                    className={inputClass}
                    required
                    onChange={(e) => setCity(e.target.value)}
                    value={city}
                  />
                </div>

                <div>
                  <label className={labelClass}>State {required}</label>
                  <input
                    type="text"
                    placeholder="Enter state"
                    className={inputClass}
                    required
                    onChange={(e) => setState(e.target.value)}
                    value={state}
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-gray-200 my-7" />

            {/* 4. Consultation Information */}
            <div className="mb-8">
              <h2 className="text-lg font-bold text-[#091534] mb-5">
                Consultation Information
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className={labelClass}>
                    Consultation Fee (₹) {required}
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Enter consultation fee"
                    className={inputClass}
                    required
                    onChange={(e) => setConsultationFee(e.target.value)}
                    value={consultationFee}
                  />
                </div>

                <div>
                  <label className={labelClass}>Follow-up Fee (₹)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Enter follow-up fee"
                    className={inputClass}
                    onChange={(e) => setFollowUpFee(e.target.value)}
                    value={followUpFee}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Appointment Duration {required}
                  </label>
                  <select
                    className={inputClass}
                    onChange={(e) => setAppointmentDuration(e.target.value)}
                    value={appointmentDuration}
                  >
                    <option value="10">10 Minutes</option>
                    <option value="15">15 Minutes</option>
                    <option value="30">30 Minutes</option>
                    <option value="45">45 Minutes</option>
                    <option value="60">60 Minutes</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-200 my-7" />

            {/* 5. Availability Information */}
            <div className="mb-8">
              <h2 className="text-lg font-bold text-[#091534] mb-2">
                Doctor Availability
              </h2>
              <p className="text-sm text-gray-500 mb-5">
                Add the doctor's weekly working schedule.
              </p>

              <div className="flex justify-end mb-4">
                <button
                  type="button"
                  onClick={addSchedule}
                  className="px-5 py-2.5 bg-[#4c7cf6] text-white rounded-lg hover:bg-[#2f5fd8]"
                >
                  + Add Schedule
                </button>
              </div>

              <div className="space-y-5">
                {availability.map((item, index) => (
                  <div
                    key={index}
                    className="p-5 border border-gray-200 rounded-xl bg-gray-50"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-[#091534]">
                        Schedule {index + 1}
                      </h3>

                      <button
                        type="button"
                        onClick={() => removeSchedule(index)}
                        className="px-3 py-1.5 text-sm text-red-600 border border-red-300 rounded-lg hover:bg-red-50"
                      >
                        Remove
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {/* Day */}
                      <div>
                        <label className={labelClass}>Day</label>

                        <select
                          className={inputClass}
                          value={item.day}
                          onChange={(e) =>
                            handleAvailabilityChange(
                              index,
                              "day",
                              e.target.value,
                            )
                          }
                        >
                          <option value="">Select day</option>
                          <option value="Monday">Monday</option>
                          <option value="Tuesday">Tuesday</option>
                          <option value="Wednesday">Wednesday</option>
                          <option value="Thursday">Thursday</option>
                          <option value="Friday">Friday</option>
                          <option value="Saturday">Saturday</option>
                          <option value="Sunday">Sunday</option>
                        </select>
                      </div>

                      {/* Availability Status */}
                      <div>
                        <label className={labelClass}>
                          Availability Status
                        </label>

                        <select
                          className={inputClass}
                          value={String(item.isAvailable)}
                          onChange={(e) =>
                            handleAvailabilityChange(
                              index,
                              "isAvailable",
                              e.target.value === "true",
                            )
                          }
                        >
                          <option value="true">Available</option>
                          <option value="false">Not Available</option>
                        </select>
                      </div>

                      {/* Start Time */}
                      <div>
                        <label className={labelClass}>Start Time</label>

                        <input
                          type="time"
                          className={inputClass}
                          value={item.startTime}
                          onChange={(e) =>
                            handleAvailabilityChange(
                              index,
                              "startTime",
                              e.target.value,
                            )
                          }
                        />
                      </div>

                      {/* End Time */}
                      <div>
                        <label className={labelClass}>End Time</label>

                        <input
                          type="time"
                          className={inputClass}
                          value={item.endTime}
                          onChange={(e) =>
                            handleAvailabilityChange(
                              index,
                              "endTime",
                              e.target.value,
                            )
                          }
                        />
                      </div>

                      {/* Break Start */}
                      <div>
                        <label className={labelClass}>Break Start Time</label>

                        <input
                          type="time"
                          className={inputClass}
                          value={item.breakStartTime}
                          onChange={(e) =>
                            handleAvailabilityChange(
                              index,
                              "breakStartTime",
                              e.target.value,
                            )
                          }
                        />
                      </div>

                      {/* Break End */}
                      <div>
                        <label className={labelClass}>Break End Time</label>

                        <input
                          type="time"
                          className={inputClass}
                          value={item.breakEndTime}
                          onChange={(e) =>
                            handleAvailabilityChange(
                              index,
                              "breakEndTime",
                              e.target.value,
                            )
                          }
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-gray-200 my-7" />

            {/* 6. Account Information */}
            <div className="mb-8">
              <h2 className="text-lg font-bold text-[#091534] mb-5">
                Account Information
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className={labelClass}>Account Status</label>
                  <select
                    className={inputClass}
                    onChange={(e) => setStatus(e.target.value)}
                    value={status}
                  >
                    <option>Active</option>
                    <option>Inactive</option>
                    <option>On Leave</option>
                    <option>Suspended</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Joining Date</label>
                  <input
                    type="date"
                    className={inputClass}
                    onChange={(e) => setJoiningDate(e.target.value)}
                    value={joiningDate}
                  />
                </div>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 border-t border-gray-200 pt-5">
              <button
                type="reset"
                className="px-6 py-3 text-sm font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                Reset
              </button>

              <button
                type="submit"
                className="px-7 py-3 text-sm font-semibold text-white bg-[#4c7cf6] hover:bg-[#2f5fd8] rounded-lg shadow-sm focus:ring-4 focus:ring-[#c9d8fd] transition-all"
              >
                Add Doctor
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
