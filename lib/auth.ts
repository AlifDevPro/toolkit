import NextAuth, { type NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";
import connectDB from "@/lib/mongodb";
import User from "@/models/User.model";

const authConfig: NextAuthConfig = {
  trustHost: true,
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
        },
      },
    }),
  ],
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  cookies: {
    sessionToken: {
      name: "next-auth.session-token",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
  },
  callbacks: {
    async signIn(params) {
      const { user } = params as {
        user: { id?: string; email?: string | null; name?: string | null; image?: string | null };
      };
      if (!user?.email || !user?.id) return true;
      try {
        await connectDB();
        const isAdmin = user.email === process.env.ADMIN_EMAIL;
        await User.findOneAndUpdate(
          { email: user.email },
          {
            $set: {
              googleId: user.id,
              email: user.email,
              name: user.name ?? "User",
              image: user.image ?? "",
              role: isAdmin ? "admin" : "user",
              updatedAt: new Date(),
            },
          },
          { upsert: true, new: true }
        );
      } catch {
        // continue sign-in even if DB upsert fails
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user?.email === process.env.ADMIN_EMAIL) {
        token.role = "admin";
      } else if (user) {
        token.role = "user";
      }
      return token;
    },
    async session({ session, token }) {
      if (session?.user) {
        (session.user as { role?: "user" | "admin" }).role =
          (token.role as "user" | "admin") ?? "user";
      }
      return session;
    },
  },
};

const { handlers, auth, signIn, signOut } = NextAuth(authConfig);

export const GET = handlers.GET;
export const POST = handlers.POST;
export { auth, signIn, signOut };
