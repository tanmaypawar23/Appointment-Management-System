import connectMongoDB from "@/libs/mongodb";
import User from "@/models/User";
import Doctor from "@/models/Doctor";
import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {},

      async authorize(credentials) {
        const email = credentials?.email?.trim().toLowerCase();

        const password = credentials?.password;

        if (!email || !password) {
          return null;
        }

        // STEP 1: Admin Login
        if (
          email === process.env.ADMIN_EMAIL?.trim().toLowerCase() &&
          password === process.env.ADMIN_PASSWORD
        ) {
          return {
            id: "admin",
            name: "Tanmay(ADMIN)",
            email: process.env.ADMIN_EMAIL,
            role: "admin",
          };
        }

        try {
          await connectMongoDB();

          // STEP 2: Check Patient Login
          const user = await User.findOne({ email });

          if (user) {
            const passwordMatch = await bcrypt.compare(password, user.password);

            if (!passwordMatch) {
              return null;
            }

            return {
              id: user._id.toString(),
              name: user.name,
              email: user.email,
              role: user.role,
            };
          }

          // STEP 3: Check Doctor Login
          const doctor = await Doctor.findOne({
            email,
          }).select("+password");

          if (!doctor) {
            return null;
          }

          // STEP 4: Check Doctor Account Status
          if (doctor.status !== "Active") {
            return null;
          }

          // STEP 5: Compare Doctor Password
          const passwordMatch = await bcrypt.compare(password, doctor.password);

          if (!passwordMatch) {
            return null;
          }

          // STEP 6: Return Doctor Details
          return {
            id: doctor._id.toString(),
            name: doctor.name,
            email: doctor.email,
            role: "doctor",
          };
        } catch (error) {
          console.error("Authentication Error:", error);

          return null;
        }
      },
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: 60 * 60,
  },

  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }

      // Update displayed session details after profile editing
      if (trigger === "update" && session?.user) {
        token.name = session.user.name;
        token.email = session.user.email;
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
      }

      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    signIn: "/login",
  },
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
