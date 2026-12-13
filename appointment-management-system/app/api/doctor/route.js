import connectMongoDB from "@/libs/mongodb";
import Doctor from "@/models/Doctor";
import User from "@/models/User";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function POST(request) {
  try {
    // Step 1: Check admin login
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "admin") {
      return NextResponse.json(
        { message: "Only admin can create doctor accounts" },
        { status: 403 },
      );
    }

    // Step 2: Get form data
    const body = await request.json();

    const { name, email, password, ...doctorDetails } = body;

    // Step 3: Validate email and password
    const normalizedEmail = email?.trim().toLowerCase();

    if (!name?.trim() || !normalizedEmail || !password) {
      return NextResponse.json(
        { message: "Name, email and password are required" },
        { status: 400 },
      );
    }

    if (typeof password !== "string" || password.length < 8) {
      return NextResponse.json(
        { message: "Password must contain at least 8 characters" },
        { status: 400 },
      );
    }

    await connectMongoDB();

    // Step 4: Check duplicate email in both collections
    const existingDoctor = await Doctor.findOne({
      email: normalizedEmail,
    });

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingDoctor || existingUser) {
      return NextResponse.json(
        { message: "Email already exists!" },
        { status: 409 },
      );
    }

    // Step 5: Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Step 6: Create doctor account
    const doctor = await Doctor.create({
      ...doctorDetails,
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "doctor",
    });

    // Step 7: Remove password from response
    const doctorData = doctor.toObject();

    delete doctorData.password;

    // Step 8: Return response
    return NextResponse.json(
      {
        message: "Doctor Created Successfully",
        doctor: doctorData,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Create Doctor Error:", error);

    if (error.code === 11000) {
      return NextResponse.json(
        { message: "Email already exists!" },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { message: error.message || "Failed to create doctor" },
      { status: 400 },
    );
  }
}

export async function GET() {
  try {
    await connectMongoDB();

    const doctors = await Doctor.find().sort({
      createdAt: -1,
    });

    return NextResponse.json({ doctors }, { status: 200 });
  } catch (error) {
    console.error("Get Doctors Error:", error);

    return NextResponse.json(
      { message: "Failed to fetch doctors" },
      { status: 500 },
    );
  }
}

export async function DELETE(request) {
  try {
    const id = request.nextUrl.searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { message: "Doctor ID is required" },
        { status: 400 },
      );
    }

    await connectMongoDB();

    const deletedDoctor = await Doctor.findByIdAndDelete(id);

    if (!deletedDoctor) {
      return NextResponse.json(
        { message: "Doctor not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { message: "Doctor deleted successfully" },
      { status: 200 },
    );
  } catch (error) {
    console.error("Delete Doctor Error:", error);

    return NextResponse.json(
      { message: "Failed to delete doctor" },
      { status: 500 },
    );
  }
}
