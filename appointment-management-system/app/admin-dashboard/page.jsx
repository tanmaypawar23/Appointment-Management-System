import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectMongoDB from "@/libs/mongodb";
import User from "@/models/User";

import Link from "next/link";
import styles from "@/style/AdminDashboard.module.css";

import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import EventIcon from "@mui/icons-material/Event";
import PersonAddAlt1Icon from "@mui/icons-material/PersonAddAlt1";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  // 1. Get logged-in admin details
  const session = await getServerSession(authOptions);

  // 2. Connect to MongoDB
  await connectMongoDB();

  // 3. Fetch user statistics
  const [totalUsers, normalUsers, adminUsers, recentUsers] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: "user" }),
    User.countDocuments({ role: "admin" }),

    User.find()
      .select("name email role createdAt")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
  ]);

  // 4. Format date
  const currentDate = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

  // 5. Format registration date
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    });
  };

  return (
    <div className={styles.dashboard}>
      {/* WELCOME SECTION */}

      <section className={styles.welcome}>
        <div>
          <h1>Welcome back, {session?.user?.name || "Admin"}! 👋</h1>

          <p>
            Here's what's happening with your Appoint Easy platform. Manage your
            users and monitor your business.
          </p>
        </div>

        <div className={styles.welcomeDate}>📅 {currentDate}</div>
      </section>

      {/* STATISTICS HEADING */}

      <div className={styles.sectionHeading}>
        <h2>Dashboard Overview</h2>
        <p>Here's a summary of your platform activity.</p>
      </div>

      {/* STATISTICS CARDS */}

      <section className={styles.statsGrid}>
        {/* TOTAL USERS */}

        <div className={styles.statCard}>
          <div className={styles.statTop}>
            <div className={`${styles.statIcon} ${styles.blueIcon}`}>
              <PeopleAltIcon />
            </div>
            <h4>Total Users</h4>
          </div>

          <h3>{totalUsers}</h3>
          <p>Total Users</p>
        </div>

        {/* NORMAL USERS */}

        <div className={styles.statCard}>
          <div className={styles.statTop}>
            <div className={`${styles.statIcon} ${styles.greenIcon}`}>
              <EventIcon />
            </div>
            <h4>Total Appointment</h4>
          </div>

          <h3>{normalUsers}</h3>
          <p>Total Appointment</p>
        </div>

        {/* ADMIN USERS */}

        <div className={styles.statCard}>
          <div className={styles.statTop}>
            <div className={`${styles.statIcon} ${styles.purpleIcon}`}>
              <AdminPanelSettingsIcon />
            </div>
            <h4>Total Doctor</h4>
          </div>

          <h3>{adminUsers}</h3>
          <p>Total Doctor in Database</p>
        </div>

        {/* RECENT REGISTRATIONS */}

        <div className={styles.statCard}>
          <div className={styles.statTop}>
            <div className={`${styles.statIcon} ${styles.orangeIcon}`}>
              <PersonAddAlt1Icon />
            </div>
          </div>

          <h3>{recentUsers.length}</h3>
          <p>Recent Registrations (Latest 5)</p>
        </div>
      </section>

      {/* RECENT USERS SECTION */}

      <section className={styles.recentSection}>
        <div className={styles.recentHeader}>
          <div>
            <h2>Recently Registered Users</h2>
            <p>Latest users who joined Appoint Easy.</p>
          </div>

          <Link
            href="/admin-dashboard/user-mangement"
            className={styles.viewAll}
          >
            View All Users →
          </Link>
        </div>

        {/* USERS TABLE */}

        <div className={styles.tableWrapper}>
          <table className={styles.userTable}>
            <thead>
              <tr>
                <th>User</th>
                <th>Email Address</th>
                <th>Role</th>
                <th>Joined Date</th>
              </tr>
            </thead>

            <tbody>
              {recentUsers.length > 0 ? (
                recentUsers.map((user) => (
                  <tr key={user._id.toString()}>
                    <td>
                      <div className={styles.userName}>
                        <div className={styles.avatar}>
                          {user.name?.charAt(0).toUpperCase() || "U"}
                        </div>

                        {user.name}
                      </div>
                    </td>

                    <td>{user.email}</td>

                    <td>
                      <span
                        className={`${styles.roleBadge} ${
                          user.role === "admin" ? styles.adminBadge : ""
                        }`}
                      >
                        {user.role}
                      </span>
                    </td>

                    <td>{formatDate(user.createdAt)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className={styles.emptyState}>
                    No users registered yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
