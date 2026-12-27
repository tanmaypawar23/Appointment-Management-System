import { NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";

import connectMongoDB from "@/libs/mongodb";
import User from "@/models/User";
import sendEmail from "@/libs/sendEmail";

export async function POST(req) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json(
        { message: "Email is required." },
        { status: 400 },
      );
    }

    await connectMongoDB();

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
    });

    // Do not reveal whether an email is registered.
    if (!user) {
      return NextResponse.json({
        message: "If an account exists, an OTP will be sent.",
      });
    }

    // Generate a random 6-digit OTP.
    const otp = crypto.randomInt(100000, 1000000).toString();

    // Hash OTP before storing it.
    user.resetOtp = await bcrypt.hash(otp, 10);

    // OTP expires after 5 minutes.
    user.resetOtpExpires = new Date(Date.now() + 5 * 60 * 1000);

    // Allow maximum 5 incorrect attempts.
    user.resetOtpAttempts = 0;

    // Remove any previous reset token.
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;

    await user.save();

    try {
      await sendEmail(
        normalizedEmail,
        "Your AppointEasy Password Reset OTP",
        `
          <div style="font-family: Arial, sans-serif;">
            <h2>Password Reset Request</h2>

            <p>Your AppointEasy verification OTP is:</p>

            <h1 style="
              color: #4c7cf6;
              letter-spacing: 8px;
              font-size: 32px;
            ">
              ${otp}
            </h1>

            <p>This OTP is valid for 5 minutes.</p>

            <p>Do not share this OTP with anyone.</p>

            <p>If you did not request this, ignore this email.</p>
          </div>
        `,
      );
    } catch (emailError) {
      user.resetOtp = null;
      user.resetOtpExpires = null;
      user.resetOtpAttempts = 0;

      await user.save();

      throw emailError;
    }

    return NextResponse.json({
      message: "If an account exists, an OTP will be sent.",
    });
  } catch (error) {
    console.error("Forgot Password Error:", error);

    return NextResponse.json(
      { message: "Unable to send OTP. Please try again." },
      { status: 500 },
    );
  }
}
