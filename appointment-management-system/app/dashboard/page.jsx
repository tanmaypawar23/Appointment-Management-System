"use client";

import { useSession } from "next-auth/react";

export default function Dashboard() {
  const { data: session, status } = useSession();

  const username = session?.user?.name || "User";

  return (
    <>
      <h1>Hello {status === "loading" ? "..." : username}!</h1>
      <h1>Welcome to Dashboard!!</h1>
    </>
  );
}
