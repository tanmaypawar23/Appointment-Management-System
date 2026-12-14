import connectMongoDB from "@/libs/mongodb";
import Appointment from "@/models/Appointment";
import Doctor from "@/models/Doctor";

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

import mongoose from "mongoose";

export async function POST(request) {
  try {
    // Step 1: Check logged-in user
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { message: "Please login first" },
        { status: 401 },
      );
    }

    // Step 2: Only patient can book appointment
    if (session.user.role !== "user") {
      return NextResponse.json(
        { message: "Only patients can book appointments" },
        { status: 403 },
      );
    }

    // Step 3: Get data from frontend
    const {
      doctorId,
      appointmentDate,
      startTime,
      appointmentType,
      reason,
      symptoms,
    } = await request.json();

    // Step 4: Basic validation
    if (!doctorId || !appointmentDate || !startTime || !reason) {
      return NextResponse.json(
        { message: "Please fill all required fields" },
        { status: 400 },
      );
    }

    // Step 5: Validate doctor ID
    if (!mongoose.Types.ObjectId.isValid(doctorId)) {
      return NextResponse.json(
        { message: "Invalid doctor ID" },
        { status: 400 },
      );
    }

    // Step 6: Connect MongoDB
    await connectMongoDB();

    // Step 7: Find doctor
    const doctor = await Doctor.findById(doctorId);

    if (!doctor) {
      return NextResponse.json(
        { message: "Doctor not found" },
        { status: 404 },
      );
    }

    // Step 8: Check doctor status
    if (doctor.status !== "Active") {
      return NextResponse.json(
        { message: "Doctor is currently unavailable" },
        { status: 400 },
      );
    }

    // Step 9: Validate appointment type
    if (!["New", "Follow-up"].includes(appointmentType || "New")) {
      return NextResponse.json(
        { message: "Invalid appointment type" },
        { status: 400 },
      );
    }

    // Step 10: Validate date format
    if (!/^\d{4}-\d{2}-\d{2}$/.test(appointmentDate)) {
      return NextResponse.json(
        { message: "Invalid appointment date" },
        { status: 400 },
      );
    }

    // Step 11: Validate time format
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime)) {
      return NextResponse.json(
        { message: "Invalid appointment time" },
        { status: 400 },
      );
    }

    // Step 12: Create appointment date
    const [year, month, day] = appointmentDate.split("-").map(Number);

    const selectedDate = new Date(Date.UTC(year, month - 1, day));

    if (
      selectedDate.getUTCFullYear() !== year ||
      selectedDate.getUTCMonth() !== month - 1 ||
      selectedDate.getUTCDate() !== day
    ) {
      return NextResponse.json(
        { message: "Invalid calendar date" },
        { status: 400 },
      );
    }

    // Step 13: Find day of appointment
    const dayName = selectedDate.toLocaleDateString("en-US", {
      weekday: "long",
      timeZone: "UTC",
    });

    // Step 14: Find all schedules for selected day
    const schedules = doctor.availability.filter(
      (item) => item.day === dayName && item.isAvailable,
    );

    if (schedules.length === 0) {
      return NextResponse.json(
        { message: "Doctor is not available on this day" },
        { status: 400 },
      );
    }

    // Step 15: Convert time into minutes
    const timeToMinutes = (time) => {
      const [hours, minutes] = time.split(":").map(Number);
      return hours * 60 + minutes;
    };

    const selectedStart = timeToMinutes(startTime);

    // Step 16: Calculate appointment end time
    const duration = doctor.appointmentDuration;
    const selectedEnd = selectedStart + duration;

    // Step 17: Find a schedule that contains this slot
    const validSchedule = schedules.find((schedule) => {
      const workingStart = timeToMinutes(schedule.startTime);
      const workingEnd = timeToMinutes(schedule.endTime);

      // Check working hours
      if (selectedStart < workingStart || selectedEnd > workingEnd) {
        return false;
      }

      // Check slot alignment
      if ((selectedStart - workingStart) % duration !== 0) {
        return false;
      }

      // Check break time
      if (schedule.breakStartTime && schedule.breakEndTime) {
        const breakStart = timeToMinutes(schedule.breakStartTime);
        const breakEnd = timeToMinutes(schedule.breakEndTime);

        if (selectedStart < breakEnd && selectedEnd > breakStart) {
          return false;
        }
      }

      return true;
    });

    // Step 18: Reject invalid slots
    if (!validSchedule) {
      return NextResponse.json(
        { message: "Selected time is not available in doctor's schedule" },
        { status: 400 },
      );
    }
    // Step 20: Check whether selected time is in the past
    const [hours, minutes] = startTime.split(":").map(Number);

    // Our application uses India Standard Time (UTC + 5:30)
    const appointmentStartUTC =
      Date.UTC(year, month - 1, day, hours, minutes) -
      (5 * 60 + 30) * 60 * 1000;

    if (appointmentStartUTC <= Date.now()) {
      return NextResponse.json(
        { message: "Please select a future appointment time" },
        { status: 400 },
      );
    }
    // Step 21: Find existing appointments for this doctor and date
    const existingAppointments = await Appointment.find({
      doctorId: doctor._id,
      appointmentDate: selectedDate,
      status: {
        $in: ["Pending", "Confirmed"],
      },
    });

    // Step 22: Check overlapping appointments
    const hasConflict = existingAppointments.some((appointment) => {
      const existingStart = timeToMinutes(appointment.startTime);
      const existingEnd = timeToMinutes(appointment.endTime);

      return selectedStart < existingEnd && selectedEnd > existingStart;
    });

    if (hasConflict) {
      return NextResponse.json(
        { message: "This appointment slot is already booked" },
        { status: 409 },
      );
    }
    // Step 23: Calculate consultation fee
    const finalAppointmentType = appointmentType || "New";

    const consultationFee =
      finalAppointmentType === "Follow-up"
        ? doctor.followUpFee
        : doctor.consultationFee;

    // Step 24: Convert end time into HH:mm format
    const endHours = Math.floor(selectedEnd / 60);
    const endMinutes = selectedEnd % 60;

    const endTime = `${String(endHours).padStart(2, "0")}:${String(
      endMinutes,
    ).padStart(2, "0")}`;

    // Step 25: Create appointment
    const appointment = await Appointment.create({
      patientId: session.user.id,
      doctorId: doctor._id,

      appointmentDate: selectedDate,

      startTime,
      endTime,

      appointmentType: finalAppointmentType,

      reason: reason.trim(),
      symptoms: symptoms || "",

      consultationFee,

      status: "Pending",

      paymentStatus: "Pending",
      paymentMethod: "Offline",
    });

    // Step 26: Return response
    return NextResponse.json(
      {
        message: "Appointment booked successfully",
        appointment,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Book Appointment Error:", error);

    return NextResponse.json(
      { message: error.message || "Failed to book appointment" },
      { status: 500 },
    );
  }
}

export async function GET(request) {
  try {
    // Step 1: Check logged-in user
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { message: "Please login first" },
        { status: 401 },
      );
    }

    // Step 2: Connect MongoDB
    await connectMongoDB();

    // Step 3: Create query
    let query = {};

    // Step 4: Patient can see only their appointments
    if (session.user.role === "user") {
      query.patientId = session.user.id;
    }

    // Step 5: Admin can see all appointments
    else if (session.user.role === "admin") {
      const { searchParams } = new URL(request.url);

      const status = searchParams.get("status");
      const doctorId = searchParams.get("doctorId");
      const date = searchParams.get("date");

      // Filter by status
      if (status) {
        query.status = status;
      }

      // Filter by doctor
      if (doctorId) {
        if (!mongoose.Types.ObjectId.isValid(doctorId)) {
          return NextResponse.json(
            { message: "Invalid doctor ID" },
            { status: 400 },
          );
        }

        query.doctorId = doctorId;
      }

      // Filter by date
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
    } else {
      return NextResponse.json(
        { message: "Unauthorized role" },
        { status: 403 },
      );
    }

    // Step 6: Fetch appointments
    const appointments = await Appointment.find(query)
      .populate("patientId", "name email phoneNo")
      .populate(
        "doctorId",
        "name specialization profileImage hospitalName city",
      )
      .sort({ appointmentDate: -1, startTime: 1 });

    // Step 7: Return appointments
    return NextResponse.json(
      {
        message: "Appointments fetched successfully",
        totalAppointments: appointments.length,
        appointments,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Get Appointments Error:", error);

    return NextResponse.json(
      { message: "Failed to fetch appointments" },
      { status: 500 },
    );
  }
}

export async function PATCH(request) {
  try {
    // Step 1: Check logged-in user
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { message: "Please login first" },
        { status: 401 },
      );
    }

    // Step 2: Only patients can cancel appointments
    if (session.user.role !== "user") {
      return NextResponse.json(
        { message: "Only patients can cancel appointments" },
        { status: 403 },
      );
    }

    // Step 3: Get appointment ID from URL
    const { searchParams } = new URL(request.url);

    const appointmentId = searchParams.get("id");

    // Step 4: Validate appointment ID
    if (!appointmentId || !mongoose.Types.ObjectId.isValid(appointmentId)) {
      return NextResponse.json(
        { message: "Invalid appointment ID" },
        { status: 400 },
      );
    }

    // Step 5: Get cancellation reason
    const body = await request.json();

    const cancellationReason = body.cancellationReason || "";

    // Step 6: Connect MongoDB
    await connectMongoDB();

    // Step 7: Find appointment belonging to logged-in patient
    const appointment = await Appointment.findOne({
      _id: appointmentId,
      patientId: session.user.id,
    });

    if (!appointment) {
      return NextResponse.json(
        { message: "Appointment not found" },
        { status: 404 },
      );
    }

    // Step 8: Check appointment status
    if (appointment.status !== "Pending") {
      return NextResponse.json(
        {
          message: "Only pending appointments can be cancelled",
        },
        { status: 400 },
      );
    }

    // Step 9: Update appointment status
    const updatedAppointment = await Appointment.findOneAndUpdate(
      {
        _id: appointmentId,
        patientId: session.user.id,
        status: "Pending",
      },
      {
        $set: {
          status: "Cancelled",
          cancellationReason: cancellationReason.trim(),
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );

    // Step 10: Handle appointment changed during cancellation
    if (!updatedAppointment) {
      return NextResponse.json(
        {
          message: "Appointment status changed. Please refresh and try again.",
        },
        { status: 409 },
      );
    }

    // Step 11: Return success response
    return NextResponse.json(
      {
        message: "Appointment cancelled successfully",
        appointment: updatedAppointment,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Cancel Appointment Error:", error);

    return NextResponse.json(
      { message: "Failed to cancel appointment" },
      { status: 500 },
    );
  }
}
