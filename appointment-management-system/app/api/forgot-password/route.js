import { NextResponse } from "next/server";
import crypto from "crypto";
import connectMongoDB from "@/libs/mongodb";
import User from "@/models/User";
import sendEmail from "@/libs/sendEmail";

export async function POST(req) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json(
        { message: "Email is required" },
        { status: 400 },
      );
    }

    await connectMongoDB();

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
    });

    // Always return the same response to avoid revealing
    // whether an account exists.
    if (!user) {
      return NextResponse.json({
        message: "If an account exists, a reset link will be sent.",
      });
    }

    // Generate secure token
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Hash token before storing it
    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    user.resetPasswordToken = hashedToken;

    // Link expires after 15 minutes
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

    await user.save();

    const resetLink = `${process.env.NEXTAUTH_URL}/reset-password/${resetToken}`;

    try {
      await sendEmail(
        normalizedEmail,
        "Reset Your AppointEasy Password",
        `
      <h2>Password Reset Request</h2>
      <p>Click the link below to reset your password.</p>
      <a href="${resetLink}">Reset Password</a>
      <p>This link expires in 15 minutes.</p>
    `,
      );
    } catch (emailError) {
      // Remove token if email sending fails
      user.resetPasswordToken = null;
      user.resetPasswordExpires = null;

      await user.save();

      throw emailError;
    }

    return NextResponse.json({
      message: "If an account exists, a reset link will be sent.",
    });
  } catch (error) {
    console.error("Forgot Password Error:", error);

    return NextResponse.json(
      { message: "Unable to process request. Please try again." },
      { status: 500 },
    );
  }
}
