import connectMongoDB from "@/libs/mongodb";
import User from "@/models/User";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

const PASSWORD_RULE =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*(),.?":{}|<>_\-]).{8,}$/;

// Check admin authentication
async function checkAdmin() {
  const session = await getServerSession(authOptions);

  return session?.user?.role === "admin";
}

// GET SINGLE USER
export async function GET(request, { params }) {
  try {
    if (!(await checkAdmin())) {
      return NextResponse.json(
        { message: "Unauthorized. Admin access required." },
        { status: 403 },
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid user ID." },
        { status: 400 },
      );
    }

    await connectMongoDB();

    const user = await User.findById(id).select("-password");

    if (!user) {
      return NextResponse.json({ message: "User not found." }, { status: 404 });
    }

    return NextResponse.json({ user }, { status: 200 });
  } catch (error) {
    console.error("Get User Error:", error);

    return NextResponse.json(
      { message: "Failed to fetch user." },
      { status: 500 },
    );
  }
}

// UPDATE USER
export async function PUT(request, { params }) {
  try {
    if (!(await checkAdmin())) {
      return NextResponse.json(
        { message: "Unauthorized. Admin access required." },
        { status: 403 },
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid user ID." },
        { status: 400 },
      );
    }

    const { newName, newEmail, newPhoneNo, newPassword, newRole } =
      await request.json();

    if (!newName?.trim() || !newEmail?.trim()) {
      return NextResponse.json(
        { message: "Name and email are required." },
        { status: 400 },
      );
    }

    if (newRole && !["user", "admin"].includes(newRole)) {
      return NextResponse.json({ message: "Invalid role." }, { status: 400 });
    }

    if (newPhoneNo && !/^\+?[0-9]{7,15}$/.test(String(newPhoneNo).trim())) {
      return NextResponse.json(
        { message: "Invalid phone number." },
        { status: 400 },
      );
    }

    await connectMongoDB();

    const normalizedEmail = newEmail.trim().toLowerCase();

    // Check whether another user already uses this email
    const existingUser = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: id },
    });

    if (existingUser) {
      return NextResponse.json(
        { message: "Email already registered." },
        { status: 409 },
      );
    }

    const updateData = {
      name: newName.trim(),
      email: normalizedEmail,
      phoneNo: newPhoneNo?.trim() || "",
    };

    if (newRole) {
      updateData.role = newRole;
    }

    if (newPassword) {
      if (typeof newPassword !== "string" || !PASSWORD_RULE.test(newPassword)) {
        return NextResponse.json(
          {
            message:
              "Password needs 8+ characters with uppercase, lowercase, number and special character.",
          },
          { status: 400 },
        );
      }

      updateData.password = await bcrypt.hash(newPassword, 10);
    }

    const updatedUser = await User.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    }).select("-password");

    if (!updatedUser) {
      return NextResponse.json({ message: "User not found." }, { status: 404 });
    }

    return NextResponse.json(
      { message: "User updated successfully." },
      { status: 200 },
    );
  } catch (error) {
    console.error("Update User Error:", error);

    return NextResponse.json(
      { message: "Failed to update user." },
      { status: 500 },
    );
  }
}
