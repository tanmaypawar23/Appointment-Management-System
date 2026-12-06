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
      <div className="mb-7">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-1 h-7 bg-[#4c7cf6] rounded-full"></div>

          <h2 className="text-2xl font-bold text-[#17213B]">User Management</h2>
        </div>

        <p className="text-sm text-gray-500 ml-3">
          Manage, monitor and organize all registered users on your platform.
        </p>
      </div>

      {/* Search Section */}

      <section className="w-full mb-5 p-4 bg-white border border-gray-200 rounded-xl shadow-sm">
        <form className="flex flex-wrap items-center gap-3">
          {/* User Search */}
          <label className="flex-1 min-w-[200px] flex items-center gap-3 px-4 py-3 bg-[#f8faff] border border-gray-200 rounded-lg focus-within:border-[#4c7cf6] focus-within:ring-2 focus-within:ring-blue-100 transition-all">
            <i className="fa-solid fa-magnifying-glass text-[#4c7cf6] text-lg" />

            <span className="flex-1 min-w-0">
              <small className="block text-[10px] font-bold tracking-wider text-gray-500 mb-1">
                USER NAME
              </small>

              <input
                placeholder="Search user name"
                className="w-full bg-transparent outline-none text-sm text-[#17213B] placeholder:text-gray-400"
              />
            </span>
          </label>

          {/* Email Search */}
          <label className="flex-1 min-w-[200px] flex items-center gap-3 px-4 py-3 bg-[#f8faff] border border-gray-200 rounded-lg focus-within:border-[#4c7cf6] focus-within:ring-2 focus-within:ring-blue-100 transition-all">
            <i className="fa-regular fa-envelope text-[#4c7cf6] text-lg" />

            <span className="flex-1 min-w-0">
              <small className="block text-[10px] font-bold tracking-wider text-gray-500 mb-1">
                EMAIL ADDRESS
              </small>

              <input
                type="email"
                placeholder="Search email address"
                className="w-full bg-transparent outline-none text-sm text-[#17213B] placeholder:text-gray-400"
              />
            </span>
          </label>

          {/* Search Button */}
          <button
            className="flex items-center justify-center gap-2 px-7 py-4 bg-[#4c7cf6] hover:bg-[#2f5fd8] text-white font-semibold text-sm rounded-lg transition-all duration-200 hover:shadow-md active:scale-95"
            type="submit"
          >
            Search
            <i className="fa-solid fa-arrow-right" />
          </button>
        </form>
      </section>

      <div className="flex items-center justify-between mb-5">
        <Link
          href="/admin-dashboard/user-mangement/add-user"
          className="text-white bg-[#4c7cf6] hover:bg-[#2f5fd8] rounded-lg px-5 py-2.5 inline-flex items-center gap-2"
        >
          <AddCircleIcon fontSize="small" />
          Add User
        </Link>

        <div className="bg-[#eaf0ff] border border-[#c9d8fd] rounded-lg px-5 py-2.5">
          <span className="text-gray-600 text-sm font-medium">
            Total Users:
          </span>

          <span className="text-[#2f5fd8] font-bold text-lg ml-2">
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
                  className="px-6 py-4 font-semibold text-[#091534] whitespace-nowrap"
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
                      className="text-[#4c7cf6] hover:text-[#2f5fd8]"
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
