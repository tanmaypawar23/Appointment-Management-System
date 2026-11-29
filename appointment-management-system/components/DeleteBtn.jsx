"use client";

import DeleteIcon from "@mui/icons-material/Delete";
import { useRouter } from "next/navigation";

export default function DeleteBtn({ id }) {
  const router = useRouter();

  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this user?",
    );

    if (!confirmed) return;

    try {
      const res = await fetch(`/api/user?id=${id}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to delete user");
      }

      alert("User deleted successfully!");

      router.refresh();
    } catch (error) {
      console.error("Delete error:", error);
      alert(error.message);
    }
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      className="text-red-600 hover:text-red-800 transition-colors"
      title="Delete User"
    >
      <DeleteIcon />
    </button>
  );
}
