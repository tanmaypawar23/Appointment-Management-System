import { NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";

import connectMongoDB from "@/libs/mongodb";
import User from "@/models/User";
import sendEmail from "@/libs/sendEmail";
import { emailLayout, escapeHtml } from "@/libs/emailTemplates";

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
        "Password Reset OTP - AppointEasy",
        emailLayout(`
    <div style="text-align:center;">

      <div style="font-size:40px;">
        &#128274;
      </div>

      <h2 style="color:#091534;margin-bottom:10px;">
        Password Reset Request
      </h2>

      <p style="font-size:14px;color:#64748b;">
        We received a request to reset your AppointEasy account password.
      </p>

    </div>

    <p style="font-size:14px;">
      Hello <strong>${escapeHtml(user.name)}</strong>,
    </p>

    <p style="font-size:14px;line-height:1.7;">
      Please use the verification code below to verify your
      identity and reset your password.
    </p>

    <div style="
      background:#f1f5ff;
      border:1px dashed #4c7cf6;
      border-radius:10px;
      padding:25px;
      text-align:center;
      margin:25px 0;
    ">

      <p style="
        color:#64748b;
        font-size:12px;
        margin:0 0 12px;
        letter-spacing:1px;
      ">
        YOUR VERIFICATION CODE
      </p>

      <h1 style="
        color:#091534;
        font-size:34px;
        letter-spacing:10px;
        margin:0;
      ">
        ${otp}
      </h1>

    </div>

    <div style="
      background:#fff7ed;
      padding:15px;
      border-radius:8px;
      margin-top:20px;
    ">
      <strong style="color:#c2410c;">
        Important Security Information
      </strong>

      <p style="
        color:#9a3412;
        font-size:13px;
        line-height:1.6;
        margin-bottom:0;
      ">
        This OTP is valid for 5 minutes only.
        Do not share this verification code with anyone.
      </p>
    </div>

    <p style="font-size:14px;line-height:1.7;margin-top:25px;">
      If you did not request a password reset, please ignore
      this email. Your account will remain secure.
    </p>

    <p style="font-size:14px;">
      Thank you,<br/>
      <strong>AppointEasy Team</strong>
    </p>
  `),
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
