import EditIcon from "@mui/icons-material/Edit";
import AddCircleIcon from "@mui/icons-material/AddCircle";
import Link from "next/link";
import DeleteBtn_Doctor from "@/components/DeleteBtn_Doctor";
import VisibilityIcon from "@mui/icons-material/Visibility";

const getDoctors = async () => {
  try {
    const res = await fetch("http://localhost:3000/api/doctor", {
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error("Failed to fetch doctors");
    }

    const data = await res.json();

    return data.doctors || [];
  } catch (error) {
    console.log("Error loading doctors:", error);
    return [];
  }
};

export default async function DocterManagement() {
  const doctors = await getDoctors();

  return (
    <>
      <Link
        href="/admin-dashboard/doctor-management/add-doctor"
        className="text-white bg-[#4c7cf6] hover:bg-[#2f5fd8] mb-5  rounded-lg px-5 py-2.5 inline-flex items-center gap-2"
      >
        <AddCircleIcon fontSize="small" />
        Add Doctor
      </Link>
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
            {doctors.map((doctor, index) => (
              <tr
                key={doctor._id}
                className="bg-white border-b hover:bg-gray-50"
              >
                <td className="px-6 py-4 font-medium">{index + 1}</td>

                <th
                  scope="row"
                  className="px-6 py-4 font-semibold text-[#091534] whitespace-nowrap"
                >
                  Dr. {doctor.name}
                </th>
                <td className="px-6 py-4">{doctor.email}</td>

                <td className="px-6 py-4">{doctor.phoneNo}</td>

                <td className="px-6 py-4">{doctor.role}</td>

                <td className="px-6 py-4">
                  {doctor.joiningDate
                    ? new Date(doctor.joiningDate).toLocaleDateString("en-IN")
                    : "N/A"}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/admin-dashboard/doctor-management/${doctor._id}`}
                      className="text-[#4c7cf6] hover:text-[#2f5fd8]"
                      title="View Doctor Details"
                    >
                      <VisibilityIcon />
                    </Link>

                    <Link
                      href={`/admin-dashboard/doctor-management/edit-doctor/${doctor._id}`}
                      className="text-[#4c7cf6] hover:text-[#2f5fd8]"
                    >
                      <EditIcon />
                    </Link>

                    <DeleteBtn_Doctor id={doctor._id} />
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
