import connectMongoDB from "@/libs/mongodb";
import Doctor from "@/models/Doctor";

import { NextResponse } from "next/server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

// GET DOCTOR PROFILE

export async function GET() {
  try {
    // Step 1: Check login
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json(
        { message: "Please login first" },
        { status: 401 },
      );
    }

    // Step 2: Check doctor role
    if (session.user.role !== "doctor") {
      return NextResponse.json(
        { message: "Only doctors can access this profile" },
        { status: 403 },
      );
    }

    // Step 3: Connect MongoDB
    await connectMongoDB();

    // Step 4: Find logged-in doctor
    const doctor = await Doctor.findById(session.user.id).select("-password");

    if (!doctor) {
      return NextResponse.json(
        { message: "Doctor not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        message: "Doctor profile fetched successfully",
        doctor,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Doctor Profile Error:", error);

    return NextResponse.json(
      { message: "Failed to fetch doctor profile" },
      { status: 500 },
    );
  }
}

// UPDATE DOCTOR PROFILE

export async function PUT(request) {
  try {
    // Step 1: Check login
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json(
        { message: "Please login first" },
        { status: 401 },
      );
    }

    // Step 2: Check doctor role
    if (session.user.role !== "doctor") {
      return NextResponse.json(
        { message: "Only doctors can update their profile" },
        { status: 403 },
      );
    }

    // Step 3: Get editable fields
    const body = await request.json();

    const { name, phoneNo, profileImage, clinicAddress, city, state } = body;

    if (!name?.trim()) {
      return NextResponse.json(
        { message: "Doctor name is required" },
        { status: 400 },
      );
    }

    // Step 4: Connect MongoDB
    await connectMongoDB();

    // Step 5: Update only allowed fields
    const updatedDoctor = await Doctor.findByIdAndUpdate(
      session.user.id,
      {
        $set: {
          name: name.trim(),
          phoneNo: phoneNo?.trim() || "",
          profileImage: profileImage?.trim() || "",
          clinicAddress: clinicAddress?.trim() || "",
          city: city?.trim() || "",
          state: state?.trim() || "",
        },
      },
      {
        new: true,
        runValidators: true,
      },
    ).select("-password");

    if (!updatedDoctor) {
      return NextResponse.json(
        { message: "Doctor not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        message: "Profile updated successfully",
        doctor: updatedDoctor,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Update Doctor Profile Error:", error);

    return NextResponse.json(
      { message: "Failed to update doctor profile" },
      { status: 500 },
    );
  }
}
