import { notFound } from "next/navigation";
import EditDoctorFrom from "@/components/EditDoctorFrom";

const getDoctorById = async (id) => {
  try {
    const res = await fetch(`http://localhost:3000/api/doctor/${id}`, {
      cache: "no-store",
    });

    if (!res.ok) {
      return null;
    }

    const data = await res.json();

    return data.doctor;
  } catch (error) {
    console.error("Fetch Doctor Error:", error);
    return null;
  }
};

export default async function EditDoctorPage({ params }) {
  const { id } = await params;

  const doctor = await getDoctorById(id);

  if (!doctor) {
    notFound();
  }

  return <EditDoctorFrom id={id} doctor={doctor} />;
}
