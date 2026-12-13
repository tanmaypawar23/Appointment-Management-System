import connectMongoDB from "@/libs/mongodb";
import Appointment from "@/models/Appointment";

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

import mongoose from "mongoose";

export async function GET(request, { params }) {
  try {
    // Step 1: Check logged-in user
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { message: "Please login first" },
        { status: 401 },
      );
    }

    // Step 2: Only patients can view their appointment details
    if (session.user.role !== "user") {
      return NextResponse.json(
        { message: "Only patients can access this page" },
        { status: 403 },
      );
    }

    // Step 3: Get appointment ID from URL
    const { id } = await params;

    // Step 4: Validate ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid appointment ID" },
        { status: 400 },
      );
    }

    // Step 5: Connect MongoDB
    await connectMongoDB();

    // Step 6: Find selected appointment
    const appointment = await Appointment.findOne({
      _id: id,
      patientId: session.user.id,
    })
      .populate(
        "doctorId",
        "name profileImage email phoneNo specialization qualification experience doctorType hospitalName clinicAddress city state consultationFee followUpFee",
      )
      .populate("patientId", "name email phoneNo");

    // Step 7: Check appointment exists
    if (!appointment) {
      return NextResponse.json(
        { message: "Appointment not found" },
        { status: 404 },
      );
    }

    // Step 8: Return appointment details
    return NextResponse.json(
      {
        message: "Appointment details fetched successfully",
        appointment,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Get Appointment Details Error:", error);

    return NextResponse.json(
      { message: "Failed to fetch appointment details" },
      { status: 500 },
    );
  }
}
