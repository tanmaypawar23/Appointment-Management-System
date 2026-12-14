import connectMongoDB from "@/libs/mongodb";
import Doctor from "@/models/Doctor";
import Appointment from "@/models/Appointment";

import { NextResponse } from "next/server";
import mongoose from "mongoose";

export async function GET(request) {
  try {
    // 1. Get doctorId and date from URL
    const { searchParams } = new URL(request.url);

    const doctorId = searchParams.get("doctorId");
    const date = searchParams.get("date");

    // 2. Validate input
    if (!doctorId || !date) {
      return NextResponse.json(
        { message: "Doctor ID and date are required" },
        { status: 400 },
      );
    }

    if (!mongoose.Types.ObjectId.isValid(doctorId)) {
      return NextResponse.json(
        { message: "Invalid doctor ID" },
        { status: 400 },
      );
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json({ message: "Invalid date" }, { status: 400 });
    }

    await connectMongoDB();

    // 3. Find doctor
    const doctor = await Doctor.findById(doctorId);

    if (!doctor || doctor.status !== "Active") {
      return NextResponse.json(
        { message: "Doctor is unavailable" },
        { status: 404 },
      );
    }

    // 4. Convert date into UTC date
    const [year, month, day] = date.split("-").map(Number);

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

    // 5. Find weekday
    const dayName = selectedDate.toLocaleDateString("en-US", {
      weekday: "long",
      timeZone: "UTC",
    });

    // 6. Find all schedules for this weekday
    const schedules = doctor.availability.filter(
      (item) => item.day === dayName && item.isAvailable,
    );

    if (schedules.length === 0) {
      return NextResponse.json({
        message: "Doctor is not available on this day",
        slots: [],
      });
    }

    // 7. Get existing appointments
    const existingAppointments = await Appointment.find({
      doctorId: doctor._id,
      appointmentDate: selectedDate,
      status: {
        $in: ["Pending", "Confirmed"],
      },
    });

    // 8. Convert HH:mm into minutes
    const timeToMinutes = (time) => {
      const [hours, minutes] = time.split(":").map(Number);
      return hours * 60 + minutes;
    };

    // 9. Convert minutes into HH:mm
    const minutesToTime = (minutes) => {
      const hours = Math.floor(minutes / 60);
      const mins = minutes % 60;

      return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
    };

    const duration = doctor.appointmentDuration;
    const availableSlots = [];

    // 10. Generate slots from every schedule
    schedules.forEach((schedule) => {
      const start = timeToMinutes(schedule.startTime);
      const end = timeToMinutes(schedule.endTime);

      const breakStart = schedule.breakStartTime
        ? timeToMinutes(schedule.breakStartTime)
        : null;

      const breakEnd = schedule.breakEndTime
        ? timeToMinutes(schedule.breakEndTime)
        : null;

      for (
        let current = start;
        current + duration <= end;
        current += duration
      ) {
        const slotEnd = current + duration;

        // Check break time
        const isBreak =
          breakStart !== null &&
          breakEnd !== null &&
          current < breakEnd &&
          slotEnd > breakStart;

        if (isBreak) continue;

        const startTime = minutesToTime(current);
        const endTime = minutesToTime(slotEnd);

        // Check existing appointments
        const isBooked = existingAppointments.some((appointment) => {
          const bookedStart = timeToMinutes(appointment.startTime);

          const bookedEnd = timeToMinutes(appointment.endTime);

          return current < bookedEnd && slotEnd > bookedStart;
        });

        if (isBooked) continue;

        // Check past time using India time
        const appointmentStartUTC =
          Date.UTC(year, month - 1, day, 0, current) -
          (5 * 60 + 30) * 60 * 1000;

        if (appointmentStartUTC <= Date.now()) {
          continue;
        }

        availableSlots.push({
          startTime,
          endTime,
        });
      }
    });

    // 11. Remove duplicate slots and sort
    const uniqueSlots = Array.from(
      new Map(availableSlots.map((slot) => [slot.startTime, slot])).values(),
    ).sort((a, b) => a.startTime.localeCompare(b.startTime));

    // 12. Return available slots
    return NextResponse.json({
      message: "Available slots fetched successfully",
      slots: uniqueSlots,
    });
  } catch (error) {
    console.error("Generate Slots Error:", error);

    return NextResponse.json(
      { message: "Failed to generate time slots" },
      { status: 500 },
    );
  }
}
