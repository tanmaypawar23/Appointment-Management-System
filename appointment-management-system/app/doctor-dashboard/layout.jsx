import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import DashboardLayout from "@/components/DashboardLayout";

export default async function DoctorLayout({ children }) {
  // Step 1: Get logged-in session
  const session = await getServerSession(authOptions);

  // Step 2: Check login
  if (!session) {
    redirect("/login");
  }
  // Step 3: Check doctor role
  if (session.user.role !== "doctor") {
    if (session.user.role === "admin") {
      redirect("/admin-dashboard");
    }
    redirect("/dashboard");
  }
  // Step 4: Show Doctor Dashboard
  return <DashboardLayout>{children}</DashboardLayout>;
}
