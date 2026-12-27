import { NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";

import connectMongoDB from "@/libs/mongodb";
import User from "@/models/User";

export async function POST(req) {
  try {
    const { email, otp } = await req.json();

    if (!email || !otp) {
      return NextResponse.json(
        { message: "Email and OTP are required." },
        { status: 400 },
      );
    }

    if (!/^\d{6}$/.test(otp)) {
      return NextResponse.json(
        { message: "Enter a valid 6-digit OTP." },
        { status: 400 },
      );
    }

    await connectMongoDB();

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user || !user.resetOtp) {
      return NextResponse.json(
        { message: "Invalid or expired OTP. Request a new OTP." },
        { status: 400 },
      );
    }

    // Check OTP expiry.
    if (!user.resetOtpExpires || user.resetOtpExpires.getTime() <= Date.now()) {
      user.resetOtp = null;
      user.resetOtpExpires = null;
      user.resetOtpAttempts = 0;

      await user.save();

      return NextResponse.json(
        { message: "OTP expired. Please request a new OTP." },
        { status: 400 },
      );
    }

    // Maximum 5 attempts.
    if (user.resetOtpAttempts >= 5) {
      user.resetOtp = null;
      user.resetOtpExpires = null;
      user.resetOtpAttempts = 0;

      await user.save();

      return NextResponse.json(
        { message: "Too many attempts. Request a new OTP." },
        { status: 429 },
      );
    }

    // Compare entered OTP with hashed OTP.
    const isValidOtp = await bcrypt.compare(otp, user.resetOtp);

    if (!isValidOtp) {
      user.resetOtpAttempts += 1;

      await user.save();

      return NextResponse.json(
        { message: "Incorrect OTP. Please try again." },
        { status: 400 },
      );
    }

    // Generate a temporary reset token.
    const resetToken = crypto.randomBytes(32).toString("hex");

    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Store reset token for 10 minutes.
    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + 10 * 60 * 1000);

    // OTP can no longer be reused.
    user.resetOtp = null;
    user.resetOtpExpires = null;
    user.resetOtpAttempts = 0;

    await user.save();

    return NextResponse.json({
      message: "OTP verified successfully.",
      resetToken,
    });
  } catch (error) {
    console.error("Verify OTP Error:", error);

    return NextResponse.json(
      { message: "Something went wrong." },
      { status: 500 },
    );
  }
}
