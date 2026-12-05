import mongoose from "mongoose";
import connectMongoDB from "@/libs/mongodb";
import User from "@/models/User";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import bcrypt from "bcryptjs";

// Check whether the logged-in user is an admin
async function checkAdmin() {
  const session = await getServerSession(authOptions);

  return session?.user?.role === "admin";
}

// CREATE USER
export async function POST(request) {
  try {
    // 1. Check admin authentication
    if (!(await checkAdmin())) {
      return NextResponse.json(
        { message: "Unauthorized. Admin access required." },
        { status: 403 },
      );
    }

    // 2. Get user details
    const { name, email, phoneNo, password } = await request.json();

    if (!name || !email || !password) {
      return NextResponse.json(
        { message: "All required fields must be filled." },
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

    if (
      password.length < 8 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/[0-9]/.test(password) ||
      !/[!@#$%^&*(),.?":{}|<>_\-]/.test(password)
    ) {
      return NextResponse.json(
        { message: "Password does not meet security requirements." },
        { status: 400 },
      );
    }

    if (phoneNo && !/^\+?[0-9]{7,15}$/.test(phoneNo.trim())) {
      return NextResponse.json(
        { message: "Invalid phone number." },
        { status: 400 },
      );
    }

    // 3. Connect to database
    await connectMongoDB();

    // 4. Check duplicate email
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return NextResponse.json(
        { message: "Email already registered." },
        { status: 409 },
      );
    }

    // 5. Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 6. Always create a normal user
    // Never accept role from frontend
    await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phoneNo,
      password: hashedPassword,
      role: "user",
    });

    return NextResponse.json(
      { message: "User Created Successfully" },
      { status: 201 },
    );
  } catch (error) {
    console.error("Create User Error:", error);

    return NextResponse.json(
      { message: "Failed to create user." },
      { status: 500 },
    );
  }
}

// GET ALL USERS
export async function GET() {
  try {
    if (!(await checkAdmin())) {
      return NextResponse.json(
        { message: "Unauthorized. Admin access required." },
        { status: 403 },
      );
    }

    await connectMongoDB();

    // Never return passwords
    const users = await User.find().select("-password");

    return NextResponse.json({ users });
  } catch (error) {
    console.error("Get Users Error:", error);

    return NextResponse.json(
      { message: "Failed to fetch users." },
      { status: 500 },
    );
  }
}

// DELETE USER
export async function DELETE(request) {
  try {
    if (!(await checkAdmin())) {
      return NextResponse.json(
        { message: "Unauthorized. Admin access required." },
        { status: 403 },
      );
    }

    const id = request.nextUrl.searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { message: "User ID is required." },
        { status: 400 },
      );
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid user ID." },
        { status: 400 },
      );
    }

    await connectMongoDB();

    const deletedUser = await User.findByIdAndDelete(id);

    if (!deletedUser) {
      return NextResponse.json({ message: "User not found." }, { status: 404 });
    }

    return NextResponse.json(
      { message: "User deleted successfully." },
      { status: 200 },
    );
  } catch (error) {
    console.error("Delete User Error:", error);

    return NextResponse.json(
      { message: "Failed to delete user." },
      { status: 500 },
    );
  }
}
