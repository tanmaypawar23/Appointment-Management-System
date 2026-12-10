"use client";

import DeleteIcon from "@mui/icons-material/Delete";
import { useRouter } from "next/navigation";

export default function DeleteBtn_Doctor({ id }) {
  const router = useRouter();
  const deleteDoctor = async () => {
    const confirmed = confirm("Are You Sure?");

    if (confirmed) {
      const res = await fetch(`http://localhost:3000/api/doctor?id=${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        router.refresh();
      }
    }
  };
  return (
    <button
      type="button"
      className="text-red-600 hover:text-red-800 transition-colors"
      title="Delete User"
      onClick={deleteDoctor}
    >
      <DeleteIcon />
    </button>
  );
}
