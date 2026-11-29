import connectMongoDB from "@/libs/mongodb";
import User from "@/models/User";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import bcrypt from "bcryptjs";

const session = await getServerSession(authOptions);
if (!session || session.user?.role !== "admin") {
  return NextResponse.json(
    { message: "Unauthorized. Admin access required." },
    { status: 403 },
  );
}

if (session?.user?.role !== "admin") {
  return NextResponse.json({ message: "Unauthorized access" }, { status: 403 });
}

export async function PUT(request, { params }) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user?.role !== "admin") {
      return NextResponse.json(
        { message: "Unauthorized. Admin access required." },
        { status: 403 },
      );
    }

    const { id } = await params;

    const { newName, newEmail, newPhoneNo, newPassword, newRole } =
      await request.json();

    // Only allow valid roles
    if (newRole && !["user", "admin"].includes(newRole)) {
      return NextResponse.json({ message: "Invalid role." }, { status: 400 });
    }

    const updateData = {
      name: newName,
      email: newEmail?.trim().toLowerCase(),
      phoneNo: newPhoneNo,
      role: newRole,
    };

    // Hash password only when a new password is provided
    if (newPassword) {
      updateData.password = await bcrypt.hash(newPassword, 10);
    }

    await connectMongoDB();

    const updatedUser = await User.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    }).select("-password");

    if (!updatedUser) {
      return NextResponse.json({ message: "User not found." }, { status: 404 });
    }

    return NextResponse.json(
      { message: "User Updated Successfully" },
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

export async function GET(request, { params }) {
  const { id } = await params;
  await connectMongoDB();
  const user = await User.findById(id).select("-password");
  return NextResponse.json({ user }, { status: 200 });
}
