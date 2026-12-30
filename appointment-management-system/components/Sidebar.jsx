"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import Tooltip from "@mui/material/Tooltip";

import styles from "../style/Sidebar.module.css";

import DashboardIcon from "@mui/icons-material/Dashboard";
import EventIcon from "@mui/icons-material/Event";
import CloseIcon from "@mui/icons-material/Close";
import GroupIcon from "@mui/icons-material/Group";
import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import PersonIcon from "@mui/icons-material/Person";
import { PanelLeft } from "lucide-react";

export default function Sidebar() {
  const [open, setOpen] = useState(false);

  const { data: session, status } = useSession();
  const role = session?.user?.role;

  if (status === "loading") return null;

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
      {/* Sidebar Header */}
      <div className={styles.sidebarHeader}>
        <Tooltip
          title={open ? "Collapse Sidebar" : "Expand Sidebar"}
          placement="right"
        >
          <button className={styles.menuButton} onClick={() => setOpen(!open)}>
            {open ? <PanelLeft size={22} /> : <PanelLeft size={22} />}
          </button>
        </Tooltip>

        {open && <h3>Menu</h3>}
      </div>

      {/* Navigation Icons - Always Visible */}
      <div className={styles.sidebarContent}>
        {sidebarLinks.map((link) => (
          <Tooltip
            key={link.name}
            title={open ? "" : link.name}
            placement="right"
            arrow
          >
            <Link href={link.href} className={styles.sidebarLink}>
              {link.icon}
              {open && <span>{link.name}</span>}
            </Link>
          </Tooltip>
        ))}
      </div>
    </aside>
  );
}
