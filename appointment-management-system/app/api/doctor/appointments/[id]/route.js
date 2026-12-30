import connectMongoDB from "@/libs/mongodb";

import Appointment from "@/models/Appointment";
import Doctor from "@/models/Doctor";
import User from "@/models/User";
import sendEmail from "@/libs/sendEmail";
import { NextResponse } from "next/server";
import {
  appointmentConfirmedEmail,
  appointmentRejectedEmail,
} from "@/libs/emailTemplates";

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

    // Step 9: Send email notification to patient

    try {
      // Get patient and doctor information
      const appointmentDetails = await Appointment.findById(
        updatedAppointment._id,
      )
        .populate("patientId", "name email")
        .populate("doctorId", "name specialization");

      const patient = appointmentDetails.patientId;
      const doctor = appointmentDetails.doctorId;

      if (patient?.email && doctor) {
        if (status === "Confirmed") {
          const emailHTML = appointmentConfirmedEmail(
            patient,
            doctor,
            appointmentDetails,
          );

          await sendEmail(
            patient.email,
            "Appointment Confirmed - AppointEasy",
            emailHTML,
          );
        } else if (status === "Rejected") {
          const emailHTML = appointmentRejectedEmail(
            patient,
            doctor,
            appointmentDetails,
          );

          await sendEmail(
            patient.email,
            "Appointment Rejected - AppointEasy",
            emailHTML,
          );
        }
      }
    } catch (emailError) {
      console.error("Appointment notification email failed:", emailError);
    }
    // ========================================
    // SEND EMAIL WHEN APPOINTMENT IS CONFIRMED
    // ========================================

    let emailSent = false;
    let emailError = null;

    if (status === "Confirmed") {
      try {
        // Get patient and doctor details
        const appointmentDetails = await Appointment.findById(
          updatedAppointment._id,
        )
          .populate("patientId", "name email")
          .populate("doctorId", "name specialization hospitalName city");

        const patient = appointmentDetails.patientId;
        const doctor = appointmentDetails.doctorId;

        // Check patient email
        if (!patient?.email) {
          throw new Error("Patient email not found");
        }

        // Format appointment date
        const appointmentDate = new Date(
          appointmentDetails.appointmentDate,
        ).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "long",
          year: "numeric",
          timeZone: "UTC",
        });

        // Format appointment time
        const formatTime = (time) => {
          const [hours, minutes] = time.split(":");
          const date = new Date();

          date.setHours(Number(hours), Number(minutes));

          return date.toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          });
        };

        // Email subject
        const subject = "Your Appointment Has Been Confirmed - AppointEasy";

        // Email content
        const html = `
      <div style="
        font-family: Arial, sans-serif;
        max-width: 600px;
        margin: auto;
        padding: 25px;
        background: #f8fafc;
        border-radius: 10px;
      ">

        <h1 style="color: #4c7cf6;">
          AppointEasy
        </h1>

        <h2 style="color: #16a34a;">
          Appointment Confirmed!
        </h2>

        <p>Hello <strong>${patient.name}</strong>,</p>

        <p>
          Great news! Your appointment has been approved
          by the doctor.
        </p>

        <div style="
          background: white;
          padding: 20px;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
        ">

          <h3>Appointment Details</h3>

          <p><strong>Doctor:</strong> Dr. ${doctor.name}</p>

          <p>
            <strong>Specialization:</strong>
            ${doctor.specialization}
          </p>

          <p>
            <strong>Date:</strong>
            ${appointmentDate}
          </p>

          <p>
            <strong>Time:</strong>
            ${formatTime(appointmentDetails.startTime)}
            -
            ${formatTime(appointmentDetails.endTime)}
          </p>

          <p>
            <strong>Hospital:</strong>
            ${doctor.hospitalName}
          </p>

          <p>
            <strong>Location:</strong>
            ${doctor.city}
          </p>

          <p>
            <strong>Consultation Fee:</strong>
            ₹${appointmentDetails.consultationFee}
          </p>

          <p>
            <strong>Status:</strong>
            <span style="color: #16a34a;">
              Confirmed
            </span>
          </p>

        </div>

        <p style="margin-top: 20px;">
          Please arrive on time for your appointment.
        </p>

        <p>
          Thank you for choosing AppointEasy!
        </p>

        <hr />

        <p style="color: #64748b; font-size: 12px;">
          This is an automated email. Please do not reply.
        </p>

      </div>
    `;

        // Send email
        await sendEmail(patient.email, subject, html);

        emailSent = true;
      } catch (error) {
        console.error("Appointment confirmation email error:", error);

        emailError = error.message;
      }
    }

    // ========================================
    // SEND EMAIL WHEN APPOINTMENT IS REJECTED
    // ========================================

    if (status === "Rejected") {
      try {
        // Get patient and doctor details
        const appointmentDetails = await Appointment.findById(
          updatedAppointment._id,
        )
          .populate("patientId", "name email")
          .populate("doctorId", "name specialization hospitalName city");

        const patient = appointmentDetails.patientId;
        const doctor = appointmentDetails.doctorId;

        // Check patient email
        if (!patient?.email) {
          throw new Error("Patient email not found");
        }

        // Format appointment date
        const appointmentDate = new Date(
          appointmentDetails.appointmentDate,
        ).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "long",
          year: "numeric",
          timeZone: "UTC",
        });

        // Format appointment time
        const formatTime = (time) => {
          const [hours, minutes] = time.split(":");
          const date = new Date();

          date.setHours(Number(hours), Number(minutes), 0, 0);

          return date.toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          });
        };

        // Email subject
        const subject = "Your Appointment Has Been Rejected - AppointEasy";

        // Rejection email HTML
        const html = `
      <div style="
        font-family: Arial, sans-serif;
        max-width: 600px;
        margin: auto;
        padding: 25px;
        background: #f8fafc;
        border-radius: 10px;
      ">

        <h1 style="color: #4c7cf6;">
          AppointEasy
        </h1>

        <h2 style="color: #dc2626;">
          Appointment Rejected
        </h2>

        <p>
          Hello <strong>${patient.name}</strong>,
        </p>

        <p>
          We regret to inform you that your appointment
          request has been rejected by the doctor.
        </p>

        <div style="
          background: white;
          padding: 20px;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
        ">

          <h3>Appointment Details</h3>

          <p>
            <strong>Doctor:</strong>
            Dr. ${doctor.name}
          </p>

          <p>
            <strong>Specialization:</strong>
            ${doctor.specialization}
          </p>

          <p>
            <strong>Date:</strong>
            ${appointmentDate}
          </p>

          <p>
            <strong>Time:</strong>
            ${formatTime(appointmentDetails.startTime)}
            -
            ${formatTime(appointmentDetails.endTime)}
          </p>

          <p>
            <strong>Hospital:</strong>
            ${doctor.hospitalName || "Not available"}
          </p>

          <p>
            <strong>Status:</strong>
            <span style="color: #dc2626;">
              Rejected
            </span>
          </p>

        </div>

        <div style="
          background: #fef2f2;
          padding: 20px;
          margin-top: 20px;
          border-left: 4px solid #dc2626;
          border-radius: 5px;
        ">

          <h3 style="color: #dc2626;">
            Reason for Rejection
          </h3>

          <p style="color: #374151;">
            ${appointmentDetails.rejectionReason}
          </p>

        </div>

        <p style="margin-top: 20px;">
          We apologize for the inconvenience.
          You can book another appointment with an
          available doctor through AppointEasy.
        </p>

        <p>
          Thank you for choosing AppointEasy!
        </p>

        <hr />

        <p style="
          color: #64748b;
          font-size: 12px;
        ">
          This is an automated email.
          Please do not reply.
        </p>

      </div>
    `;

        // Send rejection email
        await sendEmail(patient.email, subject, html);

        emailSent = true;
      } catch (error) {
        console.error("Appointment rejection email error:", error);

        emailError = error.message;
      }
    }

    // Step 9: Return response
    return NextResponse.json(
      {
        message: `Appointment ${status.toLowerCase()} successfully`,
        appointment: updatedAppointment,
        emailSent,
        emailError,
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
