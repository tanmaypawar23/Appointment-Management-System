import connectMongoDB from "@/libs/mongodb";

import Appointment from "@/models/Appointment";
import Doctor from "@/models/Doctor";
import User from "@/models/User";

import { NextResponse } from "next/server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

import mongoose from "mongoose";

// ====================================
// GET SINGLE APPOINTMENT DETAILS
// ====================================

export async function GET(request, { params }) {
  try {
    // Step 1: Check doctor login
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
        { message: "Only doctors can view these details" },
        { status: 403 },
      );
    }

    // Step 3: Get appointment ID
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid appointment ID" },
        { status: 400 },
      );
    }

    await connectMongoDB();

    // Step 4: Find appointment belonging to logged-in doctor
    const appointment = await Appointment.findOne({
      _id: id,
      doctorId: session.user.id,
    })
      .populate("patientId", "name email phoneNo")
      .populate(
        "doctorId",
        "name profileImage email phoneNo specialization qualification experience hospitalName clinicAddress city state",
      );

    if (!appointment) {
      return NextResponse.json(
        { message: "Appointment not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        message: "Appointment details fetched successfully",
        appointment,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Doctor Appointment Details Error:", error);

    return NextResponse.json(
      { message: "Failed to fetch appointment details" },
      { status: 500 },
    );
  }
}

// ====================================
// UPDATE APPOINTMENT STATUS
// ====================================

export async function PATCH(request, { params }) {
  try {
    // Step 1: Check login
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json(
        { message: "Please login first" },
        { status: 401 },
      );
    }

    // Step 2: Only doctors can update status
    if (session.user.role !== "doctor") {
      return NextResponse.json(
        { message: "Only doctors can manage appointments" },
        { status: 403 },
      );
    }

    // Step 3: Get appointment ID
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid appointment ID" },
        { status: 400 },
      );
    }

    // Step 4: Get new status and rejection reason
    const body = await request.json();

    const { status, rejectionReason } = body;

    const allowedStatuses = ["Confirmed", "Rejected", "Completed"];

    if (!allowedStatuses.includes(status)) {
      return NextResponse.json(
        { message: "Invalid appointment status" },
        { status: 400 },
      );
    }

    if (status === "Rejected" && !rejectionReason?.trim()) {
      return NextResponse.json(
        { message: "Please enter a rejection reason" },
        { status: 400 },
      );
    }

    await connectMongoDB();

    // Step 5: Find appointment belonging to this doctor
    const appointment = await Appointment.findOne({
      _id: id,
      doctorId: session.user.id,
    });

    if (!appointment) {
      return NextResponse.json(
        { message: "Appointment not found" },
        { status: 404 },
      );
    }

    // Step 6: Validate status transition
    let expectedStatus;

    if (status === "Confirmed" || status === "Rejected") {
      expectedStatus = "Pending";
    }

    if (status === "Completed") {
      expectedStatus = "Confirmed";
    }

    if (appointment.status !== expectedStatus) {
      return NextResponse.json(
        {
          message:
            status === "Completed"
              ? "Only confirmed appointments can be completed"
              : "Only pending appointments can be confirmed or rejected",
        },
        { status: 400 },
      );
    }

    // Step 7: Prepare update data
    const updateData = {
      status,
    };

    if (status === "Rejected") {
      updateData.rejectionReason = rejectionReason.trim();
    }

    // Step 8: Update appointment
    const updatedAppointment = await Appointment.findOneAndUpdate(
      {
        _id: id,
        doctorId: session.user.id,
        status: expectedStatus,
      },
      {
        $set: updateData,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedAppointment) {
      return NextResponse.json(
        {
          message: "Appointment status changed. Please refresh.",
        },
        { status: 409 },
      );
    }

    // Step 9: Return response
    return NextResponse.json(
      {
        message: `Appointment ${status.toLowerCase()} successfully`,
        appointment: updatedAppointment,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Doctor Update Appointment Error:", error);

    return NextResponse.json(
      { message: "Failed to update appointment" },
      { status: 500 },
    );
  }
}
