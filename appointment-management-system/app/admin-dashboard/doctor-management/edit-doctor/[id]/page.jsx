import EditDoctorFrom from "@/components/EditDoctorFrom";

const getDoctorById = async (id) => {
  try {
    const res = await fetch(`http://localhost:3000/api/doctor/${id}`, {
      cache: "no-store",
    });
    if (!res.ok) {
      throw new Error("Failed to fetch topic");
    }
    return res.json();
  } catch (error) {}
};

export default async function EditTopic({ params }) {
  const { id } = await params;
  const { doctor } = await getDoctorById(id);
  const {
    name,
    profileImage,
    email,
    phoneNo,
    gender,
    dateOfBirth,
    specialization,
    qualification,
    experience,
    doctorType,
    hospitalName,
    clinicAddress,
    city,
    state,
    consultationFee,
    followUpFee,
    appointmentDuration,
    availability,
    status,
    joiningDate,
  } = doctor;
  console.log("id-->", id);
  return (
    <EditDoctorFrom
      name={name}
      profileImage={profileImage}
      email={email}
      phoneNo={phoneNo}
      gender={gender}
      dateOfBirth={dateOfBirth}
      specialization={specialization}
      qualification={qualification}
      experience={experience}
      doctorType={doctorType}
      hospitalName={hospitalName}
      clinicAddress={clinicAddress}
      city={city}
      state={state}
      consultationFee={consultationFee}
      followUpFee={followUpFee}
      appointmentDuration={appointmentDuration}
      availability={availability}
      status={status}
      joiningDate={joiningDate}
    />
  );
}
