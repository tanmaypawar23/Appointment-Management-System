import connectMongoDB from "@/libs/mongodb";
import User from "@/models/User";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import mongoose from "mongoose";

// GET LOGGED-IN USER PROFILE
export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Please login first." },
        { status: 401 },
      );
    }

    if (session.user.role !== "user") {
      return NextResponse.json(
        { message: "User profile is not available." },
        { status: 403 },
      );
    }

    await connectMongoDB();

    const user = await User.findById(session.user.id).select("-password");

    if (!user) {
      return NextResponse.json({ message: "User not found." }, { status: 404 });
    }

    return NextResponse.json({ user }, { status: 200 });
  } catch (error) {
    console.error("Profile Fetch Error:", error);

    return NextResponse.json(
      { message: "Failed to fetch profile." },
      { status: 500 },
    );
  }
}

// UPDATE LOGGED-IN USER PROFILE
export async function PUT(request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Please login first." },
        { status: 401 },
      );
    }

    if (session.user.role !== "user") {
      return NextResponse.json({ message: "Unauthorized." }, { status: 403 });
    }

    const { name, email, phoneNo } = await request.json();

    if (!name?.trim() || !email?.trim()) {
      return NextResponse.json(
        { message: "Name and email are required." },
        { status: 400 },
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return NextResponse.json(
        { message: "Invalid email address." },
        { status: 400 },
      );
    }

    if (!mongoose.Types.ObjectId.isValid(session.user.id)) {
      return NextResponse.json(
        { message: "Invalid user ID." },
        { status: 400 },
      );
    }

    await connectMongoDB();

    // Check whether another account uses this email
    const existingUser = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: session.user.id },
    });

    if (existingUser) {
      return NextResponse.json(
        { message: "Email already registered." },
        { status: 409 },
      );
    }

    const updatedUser = await User.findByIdAndUpdate(
      session.user.id,
      {
        name: name.trim(),
        email: normalizedEmail,
        phoneNo: phoneNo?.trim() || "",
      },
      {
        new: true,
        runValidators: true,
      },
    ).select("-password");

    if (!updatedUser) {
      return NextResponse.json({ message: "User not found." }, { status: 404 });
    }

    return NextResponse.json(
      {
        message: "Profile updated successfully.",
        user: updatedUser,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Profile Update Error:", error);

    return NextResponse.json(
      { message: "Failed to update profile." },
      { status: 500 },
    );
  }
}
