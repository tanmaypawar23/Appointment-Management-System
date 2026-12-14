import connectMongoDB from "@/libs/mongodb";
import Doctor from "@/models/Doctor";
import Appointment from "@/models/Appointment";
import { NextResponse } from "next/server";
import mongoose from "mongoose";

export async function GET(request) {
  try {
    // 1. Get doctorId and date
    const { searchParams } = new URL(request.url);

    const doctorId = searchParams.get("doctorId");
    const date = searchParams.get("date");

    if (!doctorId || !date) {
      return NextResponse.json(
        { message: "Doctor ID and date are required", slots: [] },
        { status: 400 },
      );
    }

    if (!mongoose.Types.ObjectId.isValid(doctorId)) {
      return NextResponse.json(
        { message: "Invalid doctor ID", slots: [] },
        { status: 400 },
      );
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json(
        { message: "Invalid date", slots: [] },
        { status: 400 },
      );
    }

    // 2. Connect database
    await connectMongoDB();

    // 3. Find doctor
    const doctor = await Doctor.findById(doctorId);

    if (!doctor || doctor.status !== "Active") {
      return NextResponse.json(
        { message: "Doctor is unavailable", slots: [] },
        { status: 404 },
      );
    }

    // 4. Validate selected date
    const [year, month, day] = date.split("-").map(Number);

    const selectedDate = new Date(Date.UTC(year, month - 1, day));

    if (
      selectedDate.getUTCFullYear() !== year ||
      selectedDate.getUTCMonth() !== month - 1 ||
      selectedDate.getUTCDate() !== day
    ) {
      return NextResponse.json(
        { message: "Invalid calendar date", slots: [] },
        { status: 400 },
      );
    }

    // 5. Find selected weekday
    const dayName = selectedDate.toLocaleDateString("en-US", {
      weekday: "long",
      timeZone: "UTC",
    });

    console.log("Selected date:", date);
    console.log("Selected day:", dayName);

    // 6. Find all schedules for selected day
    const schedules = (doctor.availability || []).filter(
      (item) => item.day === dayName && item.isAvailable,
    );

    console.log("Doctor schedules:", schedules);

    if (schedules.length === 0) {
      return NextResponse.json({
        message: `Doctor is not available on ${dayName}`,
        slots: [],
      });
    }

    // 7. Find existing appointments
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

    const duration = Number(doctor.appointmentDuration);

    if (!Number.isInteger(duration) || duration <= 0) {
      return NextResponse.json(
        { message: "Invalid appointment duration", slots: [] },
        { status: 400 },
      );
    }

    const availableSlots = [];

    // 10. Generate slots for every schedule
    for (const schedule of schedules) {
      const start = timeToMinutes(schedule.startTime);
      const end = timeToMinutes(schedule.endTime);

      const breakStart = schedule.breakStartTime
        ? timeToMinutes(schedule.breakStartTime)
        : null;

      const breakEnd = schedule.breakEndTime
        ? timeToMinutes(schedule.breakEndTime)
        : null;

      if (
        !Number.isInteger(start) ||
        !Number.isInteger(end) ||
        start >= end ||
        start < 0 ||
        end > 1440
      ) {
        continue;
      }

      for (
        let current = start;
        current + duration <= end;
        current += duration
      ) {
        const slotEnd = current + duration;

        // Check break time
        if (breakStart !== null && breakEnd !== null) {
          if (current < breakEnd && slotEnd > breakStart) {
            continue;
          }
        }

        const startTime = minutesToTime(current);
        const endTime = minutesToTime(slotEnd);

        // Check already booked appointments
        const isBooked = existingAppointments.some((appointment) => {
          const bookedStart = timeToMinutes(appointment.startTime);
          const bookedEnd = timeToMinutes(appointment.endTime);

          return current < bookedEnd && slotEnd > bookedStart;
        });

        if (isBooked) continue;

        // Check past time (India Standard Time)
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
    }

    // 11. Remove duplicate slots
    const uniqueSlots = Array.from(
      new Map(availableSlots.map((slot) => [slot.startTime, slot])).values(),
    ).sort((a, b) => a.startTime.localeCompare(b.startTime));

    console.log("Available slots:", uniqueSlots);

    // 12. Return slots
    return NextResponse.json({
      message: "Slots generated successfully",
      slots: uniqueSlots,
    });
  } catch (error) {
    console.error("Slot Generation Error:", error);

    return NextResponse.json(
      {
        message: "Failed to generate slots",
        error: error.message,
        slots: [],
      },
      { status: 500 },
    );
  }
}
