import { withAuth } from "next-auth/middleware";

const authMiddleware = withAuth({
  callbacks: {
    authorized: ({ token, req }) => {
      const pathname = req.nextUrl.pathname;

      // Admin Dashboard
      if (pathname.startsWith("/admin-dashboard")) {
        return token?.role === "admin";
      }

      // Doctor Dashboard
      if (pathname.startsWith("/doctor-dashboard")) {
        return token?.role === "doctor";
      }

      // Patient Dashboard
      if (pathname.startsWith("/dashboard")) {
        return token?.role === "user";
      }

      return false;
    },
  },

  pages: {
    signIn: "/login",
  },
});

export function proxy(request, event) {
  return authMiddleware(request, event);
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/admin-dashboard/:path*",
    "/doctor-dashboard/:path*",
  ],
};
