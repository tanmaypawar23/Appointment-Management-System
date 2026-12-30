const BRAND_COLOR = "#4c7cf6";
const NAVY_COLOR = "#091534";

export const escapeHtml = (value = "") => {
  return String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char],
  );
};

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

const formatTime = (time) => {
  if (!time) return "";
  const [hours, minutes] = time.split(":").map(Number);

  const period = hours >= 12 ? "PM" : "AM";
  const formattedHours = hours % 12 || 12;

  return `${formattedHours}:${String(minutes).padStart(2, "0")} ${period}`;
};

export const emailLayout = (content) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="
  margin:0;
  padding:0;
  background-color:#f4f7fc;
  font-family:Arial,Helvetica,sans-serif;
  color:#263248;
">
  <table width="100%" cellpadding="0" cellspacing="0"
    style="background:#f4f7fc;padding:30px 12px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0"
          style="max-width:600px;background:#ffffff;
          border-radius:12px;overflow:hidden;">

          <tr>
            <td align="center"
              style="background:${NAVY_COLOR};padding:25px;">
              <h1 style="margin:0;color:#ffffff;font-size:27px;">
                AppointEasy
              </h1>
              <p style="color:#cbd5e1;font-size:11px;
                letter-spacing:2px;margin:8px 0 0;">
                YOUR HEALTH, OUR PRIORITY
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding:30px 25px;">
              ${content}
            </td>
          </tr>

          <tr>
            <td align="center"
              style="background:#f8fafc;padding:22px;
              border-top:1px solid #e5e7eb;">
              <p style="font-weight:bold;color:${NAVY_COLOR};
                margin:0 0 8px;">
                AppointEasy Healthcare Platform
              </p>
              <p style="font-size:12px;color:#64748b;margin:0;">
                Your health and convenience are our priority.
              </p>
              <p style="font-size:11px;color:#94a3b8;margin-top:12px;">
                This is an automated email. Please do not reply.
              </p>
              <p style="font-size:11px;color:#94a3b8;">
                © ${new Date().getFullYear()} AppointEasy
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

const appointmentDetails = (appointment, doctor) => `
  <table width="100%" cellpadding="10" cellspacing="0"
    style="background:#f1f5ff;border-radius:8px;margin:20px 0;">
    <tr>
      <td colspan="2">
        <h3 style="color:${NAVY_COLOR};margin:5px 0;">
          Appointment Details
        </h3>
      </td>
    </tr>
    <tr>
      <td style="color:#64748b;font-size:13px;">Doctor</td>
      <td align="right" style="font-weight:bold;">
        Dr. ${escapeHtml(doctor.name)}
      </td>
    </tr>
    <tr>
      <td style="color:#64748b;font-size:13px;">Specialization</td>
      <td align="right">${escapeHtml(doctor.specialization || "N/A")}</td>
    </tr>
    <tr>
      <td style="color:#64748b;font-size:13px;">Date</td>
      <td align="right">${formatDate(appointment.appointmentDate)}</td>
    </tr>
    <tr>
      <td style="color:#64748b;font-size:13px;">Time</td>
      <td align="right">
        ${formatTime(appointment.startTime)} -
        ${formatTime(appointment.endTime)}
      </td>
    </tr>
    <tr>
      <td style="color:#64748b;font-size:13px;">Appointment Type</td>
      <td align="right">${escapeHtml(appointment.appointmentType)}</td>
    </tr>
    <tr>
      <td style="color:#64748b;font-size:13px;">Consultation Fee</td>
      <td align="right" style="font-weight:bold;">
        ₹${escapeHtml(appointment.consultationFee)}
      </td>
    </tr>
  </table>
`;

export const appointmentConfirmedEmail = (patient, doctor, appointment) => {
  const content = `
    <div style="text-align:center;">
      <div style="font-size:40px;">&#10004;</div>
      <h2 style="color:#16a34a;margin-bottom:10px;">
        Appointment Confirmed!
      </h2>
      <p style="color:#64748b;font-size:14px;">
        Your appointment has been successfully confirmed.
      </p>
    </div>

    <p>Hello <strong>${escapeHtml(patient.name)}</strong>,</p>

    <p style="font-size:14px;line-height:1.7;">
      Great news! Dr. ${escapeHtml(doctor.name)} has confirmed
      your appointment. Please find your appointment details below.
    </p>

    ${appointmentDetails(appointment, doctor)}

    <div style="background:#ecfdf5;padding:15px;border-radius:8px;">
      <strong style="color:#15803d;">Important Reminder</strong>
      <p style="font-size:13px;color:#166534;margin-bottom:0;">
        Please arrive 10-15 minutes before your scheduled appointment.
      </p>
    </div>

    <p style="font-size:14px;margin-top:25px;">
      Thank you for choosing AppointEasy!
    </p>
  `;

  return emailLayout(content);
};

export const appointmentRejectedEmail = (patient, doctor, appointment) => {
  const content = `
    <div style="text-align:center;">
      <div style="font-size:40px;">&#10006;</div>
      <h2 style="color:#dc2626;margin-bottom:10px;">
        Appointment Rejected
      </h2>
      <p style="color:#64748b;font-size:14px;">
        Your appointment request could not be accepted.
      </p>
    </div>

    <p>Hello <strong>${escapeHtml(patient.name)}</strong>,</p>

    <p style="font-size:14px;line-height:1.7;">
      We regret to inform you that Dr. ${escapeHtml(doctor.name)}
      could not accept your appointment request.
    </p>

    ${appointmentDetails(appointment, doctor)}

    <div style="background:#fef2f2;padding:15px;border-radius:8px;">
      <strong style="color:#b91c1c;">Reason for Rejection</strong>
      <p style="font-size:14px;color:#7f1d1d;line-height:1.6;">
        ${escapeHtml(appointment.rejectionReason || "No reason provided.")}
      </p>
    </div>

    <p style="font-size:14px;line-height:1.7;margin-top:22px;">
      We apologize for the inconvenience. You can book another
      appointment with an available doctor through AppointEasy.
    </p>

    <p style="font-size:14px;">
      Thank you for your understanding.
    </p>
  `;

  return emailLayout(content);
};
