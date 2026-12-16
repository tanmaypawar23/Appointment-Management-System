"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";

import styles from "../style/Sidebar.module.css";

import DashboardIcon from "@mui/icons-material/Dashboard";
import EventIcon from "@mui/icons-material/Event";
import CloseIcon from "@mui/icons-material/Close";
import GroupIcon from "@mui/icons-material/Group";
import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import PersonIcon from "@mui/icons-material/Person";
import LogoutIcon from "@mui/icons-material/Logout";
import { PanelLeft } from "lucide-react";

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
      name: "Manage Doctor",
      href: "/admin-dashboard/doctor-management",
      icon: <MedicalServicesIcon />,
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
      href: "/dashboard/book-appointment",
      icon: <EventIcon />,
    },
    {
      name: "My Appointments",
      href: "/dashboard/my-appointments",
      icon: <EventIcon />,
    },
  ];

  const doctorLinks = [
    {
      name: "Dashboard",
      href: "/doctor-dashboard",
      icon: <DashboardIcon />,
    },
    {
      name: "Manage Appointments",
      href: "/doctor-dashboard/manage-appointments",
      icon: <EventIcon />,
    },
    {
      name: "My Profile",
      href: "/doctor-dashboard/profile",
      icon: <PersonIcon />,
    },
  ];

  const sidebarLinks =
    role === "admin"
      ? adminLinks
      : role === "doctor"
        ? doctorLinks
        : role === "user"
          ? userLinks
          : [];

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
          {open ? <CloseIcon /> : <PanelLeft size={22} />}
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
