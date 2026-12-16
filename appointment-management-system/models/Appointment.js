import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema(
  {
    // 1. Patient Information
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // 2. Doctor Information
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true,
    },

    // 3. Appointment Date & Time
    appointmentDate: {
      type: Date,
      required: true,
    },

    startTime: {
      type: String,
      required: true,
    },

    endTime: {
      type: String,
      required: true,
    },

    // 4. Appointment Information
    appointmentType: {
      type: String,
      enum: ["New", "Follow-up"],
      default: "New",
    },

    reason: {
      type: String,
      required: true,
      trim: true,
    },

    symptoms: {
      type: String,
      default: "",
      trim: true,
    },

    // 5. Fee Information
    consultationFee: {
      type: Number,
      required: true,
      min: 0,
    },

    // 6. Appointment Status
    status: {
      type: String,
      enum: ["Pending", "Confirmed", "Completed", "Cancelled", "Rejected"],
      default: "Pending",
    },

    // 7. Payment Information
    paymentStatus: {
      type: String,
      enum: ["Pending", "Paid", "Refunded"],
      default: "Pending",
    },

    paymentMethod: {
      type: String,
      enum: ["Offline"],
      default: "Offline",
    },

    // 8. Additional Information
    notes: {
      type: String,
      default: "",
    },

    cancellationReason: {
      type: String,
      default: "",
    },
    rejectionReason: {
      type: String,
      default: "",
      trim: true,
    },
  },
  { timestamps: true },
);

const Appointment =
  mongoose.models.Appointment ||
  mongoose.model("Appointment", appointmentSchema);

export default Appointment;
