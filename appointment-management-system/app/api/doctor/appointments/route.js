import connectMongoDB from "@/libs/mongodb";

import Appointment from "@/models/Appointment";
import Doctor from "@/models/Doctor";
import User from "@/models/User";

import { NextResponse } from "next/server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

import mongoose from "mongoose";

export async function GET(request) {
  try {
    // Step 1: Check login
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json(
        { message: "Please login first" },
        { status: 401 },
      );
    }

    // Step 2: Only doctors can access this API
    if (session.user.role !== "doctor") {
      return NextResponse.json(
        { message: "Only doctors can access their appointments" },
        { status: 403 },
      );
    }

    // Step 3: Connect MongoDB
    await connectMongoDB();

    // Step 4: Get filters from URL
    const { searchParams } = new URL(request.url);

    const status = searchParams.get("status");
    const date = searchParams.get("date");

    // Step 5: Create query
    const query = {
      doctorId: new mongoose.Types.ObjectId(session.user.id),
    };

    // Step 6: Filter by status
    const allowedStatuses = [
      "Pending",
      "Confirmed",
      "Completed",
      "Cancelled",
      "Rejected",
    ];

    if (status && status !== "All") {
      if (!allowedStatuses.includes(status)) {
        return NextResponse.json(
          { message: "Invalid appointment status" },
          { status: 400 },
        );
      }

      query.status = status;
    }

    // Step 7: Filter by date
    if (date) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return NextResponse.json(
          { message: "Invalid date format" },
          { status: 400 },
        );
      }

      const [year, month, day] = date.split("-").map(Number);

      const startDate = new Date(Date.UTC(year, month - 1, day));

      if (
        startDate.getUTCFullYear() !== year ||
        startDate.getUTCMonth() !== month - 1 ||
        startDate.getUTCDate() !== day
      ) {
        return NextResponse.json(
          { message: "Invalid calendar date" },
          { status: 400 },
        );
      }

      const endDate = new Date(startDate.getTime() + 24 * 60 * 60 * 1000);

      query.appointmentDate = {
        $gte: startDate,
        $lt: endDate,
      };
    }

    // Step 8: Fetch doctor's appointments
    const appointments = await Appointment.find(query)
      .populate("patientId", "name email phoneNo")
      .populate(
        "doctorId",
        "name specialization profileImage hospitalName city",
      )
      .sort({
        appointmentDate: 1,
        startTime: 1,
      });

    // Step 9: Return appointments
    return NextResponse.json(
      {
        message: "Doctor appointments fetched successfully",
        totalAppointments: appointments.length,
        appointments,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Doctor Appointments Error:", error);

    return NextResponse.json(
      { message: "Failed to fetch doctor appointments" },
      { status: 500 },
    );
  }
}
