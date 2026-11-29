import connectMongoDB from "@/libs/mongodb";
import User from "@/models/User";
import { NextResponse } from "next/server";

export async function PUT(request, { params }) {
  const { id } = await params;
  const {
    newName: name,
    newEmail: email,
    newPhoneNo: phoneNo,
    newPassword: password,
    newRole: role,
  } = await request.json();
  await connectMongoDB();
  await User.findByIdAndUpdate(id, { name, email, phoneNo, password, role });
  return NextResponse.json({ message: "User Updated" }, { status: 200 });
}

export async function GET(request, { params }) {
  const { id } = await params;
  await connectMongoDB();
  const user = await User.findOne({ _id: id });
  return NextResponse.json({ user }, { status: 200 });
}
