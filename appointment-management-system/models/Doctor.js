import mongoose from "mongoose";

const doctorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    profileImage: {
      type: String,
      default: "",
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
    phoneNo: {
      type: String,
      trim: true,
    },
    gender: {
      type: String,
      enum: ["Male", "Female", "Other"],
      required: true,
    },
    dateOfBirth: {
      type: Date,
    },

    // 2. Professional Information
    specialization: {
      type: String,
      enum: [
        "Cardiologist",
        "Dermatologist",
        "Dentist",
        "Neurologist",
        "Orthopedic",
        "Pediatrician",
        "Gynecologist",
        "General Physician",
        "Ophthalmologist",
        "Psychiatrist",
      ],
      required: true,
    },

    qualification: {
      type: [
        {
          type: String,
          enum: ["MBBS", "MD", "MS", "BDS", "MDS", "DM", "DNB"],
        },
      ],
      required: true,
    },

    experience: {
      type: Number,
      required: true,
      min: 0,
      max: 70,
    },

    doctorType: {
      type: String,
      enum: ["General Physician", "Specialist", "Super Specialist", "Surgeon"],
      required: true,
    },

    // 3. Hospital Information
    hospitalName: {
      type: String,
      required: true,
      trim: true,
    },
    clinicAddress: {
      type: String,
      required: true,
      trim: true,
    },
    city: {
      type: String,
      required: true,
      trim: true,
    },
    state: {
      type: String,
      required: true,
      trim: true,
    },

    // 4. Consultation Information
    consultationFee: {
      type: Number,
      required: true,
      min: 0,
    },
    followUpFee: {
      type: Number,
      default: 0,
      min: 0,
    },
    appointmentDuration: {
      type: Number,
      default: 30,
      enum: [10, 15, 30, 45, 60],
    },

    availability: [
      {
        day: {
          type: String,
          enum: [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
            "Sunday",
          ],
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

        breakStartTime: {
          type: String,
          default: "",
        },

        breakEndTime: {
          type: String,
          default: "",
        },

        isAvailable: {
          type: Boolean,
          default: true,
        },
      },
    ],

    // 6. Account Information
    status: {
      type: String,
      enum: ["Active", "Inactive", "On Leave", "Suspended"],
      default: "Active",
    },
    joiningDate: {
      type: Date,
      default: Date.now,
    },

    role: {
      type: String,
      default: "doctor",
    },

    resetPasswordToken: {
      type: String,
      default: null,
    },

    resetPasswordExpires: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

const Doctor = mongoose.models.Doctor || mongoose.model("Doctor", doctorSchema);

export default Doctor;
