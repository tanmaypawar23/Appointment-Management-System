import connectMongoDB from "@/libs/mongodb";
import Doctor from "@/models/Doctor";
import { NextResponse } from "next/server";

export async function POST(request) {
  const {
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
  } = await request.json();
  await connectMongoDB();
  await Doctor.create({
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
  return NextResponse.json({ message: "Doctor Created" }, { status: 201 });
}

export async function GET() {
  await connectMongoDB();
  const doctors = await Doctor.find();
  return NextResponse.json({ doctors });
}

export async function DELETE(request) {
  const id = request.nextUrl.searchParams.get("id");
  await Doctor.findByIdAndDelete(id);
  return NextResponse.json({ message: "Doctor Deleted" }, { status: 200 });
}
