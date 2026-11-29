import VisibilityIcon from "@mui/icons-material/Visibility";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import AddCircleIcon from "@mui/icons-material/AddCircle";
import Link from "next/link";
import DeleteBtn from "@/components/DeleteBtn";

const getUser = async () => {
  try {
    const res = await fetch("http://localhost:3000/api/user", {
      cache: "no-store",
    });
    if (!res.ok) {
      throw new Error("Failed to fetch users");
    }
    return res.json();
  } catch (error) {
    console.log("Error loading Users:", error);
  }
};

const deleteUser = async () => {
  const confirmed = confirm("Are you sure?");

  if (confirmed) {
    await fetch(`http://localhost:3000/api/user?id=${id}`, {
      method: "DELETE",
    });
  }
};

export default async function UserManagement() {
  const { users } = await getUser();

  return (
    <>
      <button
        type="button"
        className="text-white mb-4 bg-purple-700 hover:bg-purple-800 focus:ring-4 focus:ring-purple-300 font-medium rounded-lg text-sm px-5 py-2.5"
      >
        <AddCircleIcon fontSize="small" />
        Add User
      </button>

      <div className="relative overflow-x-auto bg-white shadow-sm rounded-xl border border-gray-200">
        <table className="w-full text-sm text-left text-gray-600">
          <thead className="text-xs text-gray-700 uppercase bg-gray-100 border-b">
            <tr>
              <th scope="col" className="px-6 py-4">
                User ID
              </th>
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
            {users.map((user) => (
              <tr key={user._id} className="bg-white border-b hover:bg-gray-50">
                <td className="px-6 py-4">{user._id}</td>
                <th
                  scope="row"
                  className="px-6 py-4 font-semibold text-[#17213B] whitespace-nowrap"
                >
                  {user.name}
                </th>
                <td className="px-6 py-4">{user.email}</td>

                <td className="px-6 py-4">{user.phoneNo}</td>

                <td className="px-6 py-4">{user.role}</td>

                <td className="px-6 py-4">{user.createdAt}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <button className="text-blue-600 hover:underline">
                      <VisibilityIcon />
                    </button>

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
