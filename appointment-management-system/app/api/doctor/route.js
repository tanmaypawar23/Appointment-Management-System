import connectMongoDB from "@/libs/mongodb";
import Doctor from "@/models/Doctor";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const body = await request.json();

    await connectMongoDB();

    const doctor = await Doctor.create(body);

    return NextResponse.json(
      {
        message: "Doctor Created Successfully",
        doctor,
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
