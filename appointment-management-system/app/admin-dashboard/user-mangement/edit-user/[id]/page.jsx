import EditUserFrom from "@/components/editUserFrom";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";

const getUserById = async (id) => {
  try {
    const cookieStore = await cookies();

    const res = await fetch(`${process.env.NEXTAUTH_URL}/api/user/${id}`, {
      cache: "no-store",
      headers: {
        Cookie: cookieStore.toString(),
      },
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
  const result = await getUserById(id);

  if (!result?.user) {
    notFound();
  }

  const { name, email, phoneNo, role } = result.user;

  return (
    <EditUserFrom
      id={id}
      name={name}
      email={email}
      phoneNo={phoneNo}
      role={role}
    />
  );
}
