"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";

import styles from "../style/Sidebar.module.css";

import DehazeIcon from "@mui/icons-material/Dehaze";
import DashboardIcon from "@mui/icons-material/Dashboard";
import EventIcon from "@mui/icons-material/Event";
import SettingsIcon from "@mui/icons-material/Settings";
import CloseIcon from "@mui/icons-material/Close";
import GroupIcon from "@mui/icons-material/Group";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import QueryStatsIcon from "@mui/icons-material/QueryStats";
import InsertCommentIcon from "@mui/icons-material/InsertComment";

import AddCircleIcon from "@mui/icons-material/AddCircle";
import HistoryIcon from "@mui/icons-material/History";
import NotificationsIcon from "@mui/icons-material/Notifications";
import PersonIcon from "@mui/icons-material/Person";
import LogoutIcon from "@mui/icons-material/Logout";

export default function Sidebar() {
  const [open, setOpen] = useState(false);

  // Get logged-in user's session
  const { data: session, status } = useSession();

  // Get user role
  const role = session?.user?.role;

  // Wait until session is loaded
  if (status === "loading") {
    return null;
  }

  const adminLinks = [
    {
      name: "Dashboard",
      href: "/admin-dashboard",
      icon: <DashboardIcon />,
    },
    {
      name: "Manage Users",
      href: "/admin-dashboard/user-mangement",
      icon: <GroupIcon />,
    },
    {
      name: "Manage Appointment",
      href: "/dashboard",
      icon: <EventIcon />,
    },
    {
      name: "Availability Management",
      href: "/dashboard",
      icon: <CalendarMonthIcon />,
    },
    {
      name: "Reports & Analytics",
      href: "/dashboard",
      icon: <QueryStatsIcon />,
    },
    {
      name: "Reviews & Feedback",
      href: "/dashboard",
      icon: <InsertCommentIcon />,
    },
    {
      name: "Settings",
      href: "/admin-dashboard/settings",
      icon: <SettingsIcon />,
    },
  ];

  const userLinks = [
    {
      name: "Dashboard",
      href: "/dashboard",
      icon: <DashboardIcon />,
    },
    {
      name: "Profile",
      href: "/dashboard/profile",
      icon: <PersonIcon />,
    },
    {
      name: "Book Appointment",
      href: "/book-appointment",
      icon: <AddCircleIcon />,
    },
    {
      name: "My Appointments",
      href: "/my-appointments",
      icon: <EventIcon />,
    },
    {
      name: "Appointment History",
      href: "/appointment-history",
      icon: <HistoryIcon />,
    },
    {
      name: "Notifications",
      href: "/notifications",
      icon: <NotificationsIcon />,
    },
    {
      name: "Settings",
      href: "/settings",
      icon: <SettingsIcon />,
    },
  ];

  // Select links according to role
  const sidebarLinks =
    role === "admin" ? adminLinks : role === "user" ? userLinks : [];

  return (
    <aside
      className={`${styles.sidebar} ${
        open ? styles.sidebarOpen : styles.sidebarClosed
      }`}
    >
      <div className={styles.sidebarHeader}>
        <button
          className={styles.menuButton}
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close sidebar" : "Open sidebar"}
        >
          {open ? <CloseIcon /> : <DehazeIcon />}
        </button>

        {open && <h3>Menu</h3>}
      </div>

      {open && (
        <div className={styles.sidebarContent}>
          {sidebarLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className={styles.sidebarLink}
              onClick={() => setOpen(false)}
            >
              {link.icon}
              <span>{link.name}</span>
            </Link>
          ))}

          <button
            className={styles.sidebarLink}
            onClick={() => signOut({ callbackUrl: "/login" })}
          >
            <LogoutIcon />
            <span>Logout</span>
          </button>
        </div>
      )}
    </aside>
  );
}
