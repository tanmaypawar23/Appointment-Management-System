import { notFound } from "next/navigation";
import connectMongoDB from "@/libs/mongodb";
import Doctor from "@/models/Doctor";
import Link from "next/link";
import EditIcon from "@mui/icons-material/Edit";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

const getDoctorById = async (id) => {
  try {
    await connectMongoDB();

    const doctor = await Doctor.findById(id).lean();

    if (!doctor) {
      return null;
    }

    return JSON.parse(JSON.stringify(doctor));
  } catch (error) {
    console.error("Get Doctor Details Error:", error);
    return null;
  }
};
export default async function ViewDoctorPage({ params }) {
  const { id } = await params;

  const doctor = await getDoctorById(id);

  if (!doctor) {
    notFound();
  }

  const formatDate = (date) => {
    if (!date) return "Not Available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <div className="w-full p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#091534]">Doctor Details</h1>

          <p className="text-sm text-gray-500 mt-1">
            View complete doctor information.
          </p>
        </div>

        <div className="flex gap-3">
          <Link
            href="/admin-dashboard/doctor-management"
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
          >
            <ArrowBackIcon fontSize="small" />
            Back
          </Link>

          <Link
            href={`/admin-dashboard/doctor-management/edit-doctor/${doctor._id}`}
            className="flex items-center gap-2 px-4 py-2 bg-[#4c7cf6] text-white rounded-lg hover:bg-[#2f5fd8]"
          >
            <EditIcon fontSize="small" />
            Edit Doctor
          </Link>
        </div>
      </div>

      {/* Doctor Profile */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mb-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          {doctor.profileImage ? (
            <img
              src={doctor.profileImage}
              alt={doctor.name}
              className="w-28 h-28 rounded-full object-cover border-4 border-gray-100"
            />
          ) : (
            <div className="w-28 h-28 rounded-full bg-[#e8efff] flex items-center justify-center text-3xl font-bold text-[#4c7cf6]">
              {doctor.name?.charAt(0).toUpperCase()}
            </div>
          )}

          <div className="text-center sm:text-left">
            <h2 className="text-2xl font-bold text-[#091534]">
              Dr. {doctor.name}
            </h2>

            <p className="text-[#4c7cf6] font-medium mt-1">
              {doctor.specialization}
            </p>

            <p className="text-sm text-gray-500 mt-1">
              {doctor.qualification?.join(", ")}
            </p>

            <div className="flex flex-wrap gap-2 mt-3 justify-center sm:justify-start">
              <span className="px-3 py-1 text-xs rounded-full bg-green-100 text-green-700">
                {doctor.status}
              </span>

              <span className="px-3 py-1 text-xs rounded-full bg-blue-100 text-blue-700">
                {doctor.doctorType}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Personal Information */}
      <DetailSection title="Personal Information">
        <DetailItem label="Full Name" value={`Dr. ${doctor.name}`} />

        <DetailItem label="Email Address" value={doctor.email} />

        <DetailItem label="Phone Number" value={doctor.phoneNo} />

        <DetailItem label="Gender" value={doctor.gender} />

        <DetailItem
          label="Date of Birth"
          value={formatDate(doctor.dateOfBirth)}
        />
      </DetailSection>

      {/* Professional Information */}
      <DetailSection title="Professional Information">
        <DetailItem label="Specialization" value={doctor.specialization} />

        <DetailItem
          label="Qualification"
          value={doctor.qualification?.join(", ")}
        />

        <DetailItem label="Experience" value={`${doctor.experience} Years`} />

        <DetailItem label="Doctor Type" value={doctor.doctorType} />
      </DetailSection>

      {/* Hospital Information */}
      <DetailSection title="Hospital & Address Information">
        <DetailItem
          label="Hospital / Clinic Name"
          value={doctor.hospitalName}
        />

        <DetailItem label="Clinic Address" value={doctor.clinicAddress} />

        <DetailItem label="City" value={doctor.city} />

        <DetailItem label="State" value={doctor.state} />
      </DetailSection>

      {/* Consultation Information */}
      <DetailSection title="Consultation Information">
        <DetailItem
          label="Consultation Fee"
          value={`₹${doctor.consultationFee}`}
        />

        <DetailItem
          label="Follow-up Fee"
          value={`₹${doctor.followUpFee ?? 0}`}
        />

        <DetailItem
          label="Appointment Duration"
          value={`${doctor.appointmentDuration} Minutes`}
        />
      </DetailSection>

      {/* Availability Information */}
      <DetailSection title="Doctor Availability">
        {doctor.availability?.length > 0 ? (
          <div className="md:col-span-2 overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-100 text-gray-700">
                <tr>
                  <th className="p-3">Day</th>
                  <th className="p-3">Start Time</th>
                  <th className="p-3">End Time</th>
                  <th className="p-3">Break Start</th>
                  <th className="p-3">Break End</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>

              <tbody>
                {doctor.availability.map((item, index) => (
                  <tr key={item._id || index} className="border-b">
                    <td className="p-3">{item.day}</td>

                    <td className="p-3">{item.startTime}</td>

                    <td className="p-3">{item.endTime}</td>

                    <td className="p-3">{item.breakStartTime || "N/A"}</td>

                    <td className="p-3">{item.breakEndTime || "N/A"}</td>

                    <td className="p-3">
                      <span
                        className={
                          item.isAvailable
                            ? "text-green-600 font-medium"
                            : "text-red-600 font-medium"
                        }
                      >
                        {item.isAvailable ? "Available" : "Unavailable"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500">No availability information added.</p>
        )}
      </DetailSection>

      {/* Account Information */}
      <DetailSection title="Account Information">
        <DetailItem label="Doctor ID" value={doctor._id} />

        <DetailItem label="Role" value={doctor.role} />

        <DetailItem label="Account Status" value={doctor.status} />

        <DetailItem
          label="Joining Date"
          value={formatDate(doctor.joiningDate)}
        />

        <DetailItem label="Created At" value={formatDate(doctor.createdAt)} />

        <DetailItem label="Last Updated" value={formatDate(doctor.updatedAt)} />
      </DetailSection>
    </div>
  );
}
function DetailSection({ title, children }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mb-6">
      <h2 className="text-lg font-bold text-[#091534] mb-5">{title}</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">{children}</div>
    </div>
  );
}

function DetailItem({ label, value }) {
  return (
    <div className="border-b border-gray-100 pb-3">
      <p className="text-xs font-medium text-gray-500 mb-1">{label}</p>

      <p className="text-sm font-semibold text-[#091534] break-words">
        {value || "Not Available"}
      </p>
    </div>
  );
}
