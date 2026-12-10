import connectMongoDB from "@/libs/mongodb";
import Doctor from "@/models/Doctor";
import { NextResponse } from "next/server";

export async function PUT(request, { params }) {
  try {
    const { id } = await params;

    const body = await request.json();

    await connectMongoDB();

    const updatedDoctor = await Doctor.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true,
    });

    if (!updatedDoctor) {
      return NextResponse.json(
        { message: "Doctor not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        message: "Doctor Updated Successfully",
        doctor: updatedDoctor,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Update Doctor Error:", error);

    if (error.code === 11000) {
      return NextResponse.json(
        { message: "Email already exists!" },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { message: error.message || "Failed to update doctor" },
      { status: 400 },
    );
  }
}

export async function GET(request, { params }) {
  try {
    const { id } = await params;

    await connectMongoDB();

    const doctor = await Doctor.findById(id);

    if (!doctor) {
      return NextResponse.json(
        { message: "Doctor not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({ doctor }, { status: 200 });
  } catch (error) {
    console.error("Get Doctor Error:", error);

    return NextResponse.json(
      { message: "Failed to fetch doctor" },
      { status: 400 },
    );
  }
}
