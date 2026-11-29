import EditUserFrom from "@/components/editUserFrom";
import { cache } from "react";

const getUserById = async (id) => {
  try {
    const res = await fetch(`http://localhost:3000/api/user/${id}`, {
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error("Failed to fetch topic");
    }

    return res.json();
  } catch (error) {
    console.log(error);
  }
};

export default async function EditUser({ params }) {
  const { id } = await params;
  const { user } = await getUserById(id);
  const { name, email, phoneNo, password, role } = user;

  return (
    <EditUserFrom
      id={id}
      name={name}
      email={email}
      phoneNo={phoneNo}
      password={password}
      role={role}
    />
  );
}
