"use client";

import DeleteIcon from "@mui/icons-material/Delete";
import { useRouter } from "next/navigation";

export default function DeleteBtn_Doctor({ id }) {
  const router = useRouter();

  const deleteDoctor = async () => {
    const confirmed = confirm("Are you sure you want to delete this doctor?");

    if (!confirmed) return;

    try {
      const res = await fetch(`/api/doctor?id=${id}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Delete failed");
      }

      alert("Doctor deleted successfully!");

      router.refresh();
    } catch (error) {
      console.error("Delete Doctor Error:", error);
      alert(error.message || "Something went wrong!");
    }
  };

  return (
    <button
      type="button"
      className="text-red-600 hover:text-red-800 transition-colors"
      title="Delete Doctor"
      onClick={deleteDoctor}
    >
      <DeleteIcon />
    </button>
  );
}
