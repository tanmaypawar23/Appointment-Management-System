import VisibilityIcon from "@mui/icons-material/Visibility";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import AddCircleIcon from "@mui/icons-material/AddCircle";
import Link from "next/link";
import DeleteBtn from "@/components/DeleteBtn";
import { cookies } from "next/headers";

const getUser = async () => {
  try {
    const cookieStore = await cookies();

    const res = await fetch(`${process.env.NEXTAUTH_URL}/api/user`, {
      cache: "no-store",

      headers: {
        Cookie: cookieStore.toString(),
      },
    });

    if (!res.ok) {
      throw new Error("Failed to fetch users");
    }

    return await res.json();
  } catch (error) {
    console.error(error);
    return { users: [] };
  }
};

export default async function UserManagement() {
  const { users } = await getUser();

  return (
    <>
      <div className="flex items-center justify-between mb-5">
        <Link
          href="/admin-dashboard/user-mangement/add-user"
          className="text-white bg-purple-700 hover:bg-purple-800 rounded-lg px-5 py-2.5 inline-flex items-center gap-2"
        >
          <AddCircleIcon fontSize="small" />
          Add User
        </Link>

        <div className="bg-purple-50 border border-purple-200 rounded-lg px-5 py-2.5">
          <span className="text-gray-600 text-sm font-medium">
            Total Users:
          </span>

          <span className="text-purple-700 font-bold text-lg ml-2">
            {users.length}
          </span>
        </div>
      </div>

      <div className="relative overflow-x-auto bg-white shadow-sm rounded-xl border border-gray-200">
        <table className="w-full text-sm text-left text-gray-600">
          <thead className="text-xs text-gray-700 uppercase bg-gray-100 border-b">
            <tr>
              <th scope="col" className="px-6 py-4">
                Sr.no
              </th>
              {/* <th scope="col" className="px-6 py-4">
                User ID
              </th> */}
              <th scope="col" className="px-6 py-4">
                Full Name
              </th>
              <th scope="col" className="px-6 py-4">
                Email
              </th>
              <th scope="col" className="px-6 py-4">
                Phone No
              </th>
              <th scope="col" className="px-6 py-4">
                Role
              </th>
              <th scope="col" className="px-6 py-4">
                registration Date
              </th>
              <th scope="col" className="px-6 py-4">
                Actions
              </th>
            </tr>
          </thead>

          <tbody>
            {users.map((user, index) => (
              <tr key={user._id} className="bg-white border-b hover:bg-gray-50">
                <td className="px-6 py-4 font-medium">{index + 1}</td>
                {/* <td className="px-6 py-4">{user._id}</td> */}
                <th
                  scope="row"
                  className="px-6 py-4 font-semibold text-[#17213B] whitespace-nowrap"
                >
                  {user.name}
                </th>
                <td className="px-6 py-4">{user.email}</td>

                <td className="px-6 py-4">{user.phoneNo}</td>

                <td className="px-6 py-4">{user.role}</td>

                <td className="px-6 py-4">
                  {new Date(user.createdAt).toLocaleDateString("en-GB")}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    {/* <button className="text-blue-600 hover:underline">
                      <VisibilityIcon />
                    </button> */}

                    <Link
                      href={`/admin-dashboard/user-mangement/edit-user/${user._id}`}
                      className="text-purple-600 hover:text-purple-800"
                    >
                      <EditIcon />
                    </Link>

                    <DeleteBtn id={user._id.toString()} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
