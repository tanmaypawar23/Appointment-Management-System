import connectMongoDB from "@/libs/mongodb";
import Doctor from "@/models/Doctor";
import { NextResponse } from "next/server";

export async function PUT(request, { params }) {
  const { id } = await params;
  const {
    newName: name,
    newProfileImage: profileImage,
    newEmail: email,
    newPhoneNo: phoneNo,
    newGender: gender,
    newDateOfBirth: dateOfBirth,
    newSpecialization: specialization,
    newQualification: qualification,
    newExperience: experience,
    newDoctorType: doctorType,
    newHospitalName: hospitalName,
    newClinicAddress: clinicAddress,
    newCity: city,
    newState: state,
    newConsultationFee: consultationFee,
    newFollowUpFee: followUpFee,
    newAppointmentDuration: appointmentDuration,
    newAvailability: availability,
    newStatus: status,
    newJoiningDate: joiningDate,
  } = await request.json();
  await connectMongoDB();
  await Doctor.findByIdAndUpdate(id, {
    name,
    profileImage,
    email,
    phoneNo,
    gender,
    dateOfBirth,
    specialization,
    qualification,
    experience,
    doctorType,
    hospitalName,
    clinicAddress,
    city,
    state,
    consultationFee,
    followUpFee,
    appointmentDuration,
    availability,
    status,
    joiningDate,
  });
  return NextResponse.json({ message: "Doctor Updated" }, { status: 200 });
}

export async function GET(request, { params }) {
  const { id } = await params;
  await connectMongoDB();
  const doctor = await Doctor.findOne({ _id: id });
  return NextResponse.json({ doctor }, { status: 200 });
}
