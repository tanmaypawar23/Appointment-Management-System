import { NextResponse } from "next/server";
import crypto from "crypto";
import connectMongoDB from "@/libs/mongodb";
import User from "@/models/User";
import bcrypt from "bcryptjs";

export async function POST(req) {
  try {
    const { token, password } = await req.json();

    if (!token || !password) {
      return NextResponse.json(
        { message: "Token and password are required." },
        { status: 400 },
      );
    }

    // Password validation
    if (
      password.length < 8 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/[0-9]/.test(password) ||
      !/[!@#$%^&*(),.?":{}|<>_\-]/.test(password)
    ) {
      return NextResponse.json(
        {
          message:
            "Password must contain at least 8 characters, uppercase, lowercase, number and special character.",
        },
        { status: 400 },
      );
    }

    await connectMongoDB();

    // Hash received token
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    // Find user with valid token
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return NextResponse.json(
        { message: "Reset link is invalid or expired." },
        { status: 400 },
      );
    }

    // Hash new password
    user.password = await bcrypt.hash(password, 10);

    // Remove reset token after successful reset
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;

    await user.save();

    return NextResponse.json({
      message: "Password updated successfully. Please login.",
    });
  } catch (error) {
    console.error("Reset Password Error:", error);

    return NextResponse.json(
      { message: "Something went wrong." },
      { status: 500 },
    );
  }
}
