/**
 * Edge-compatible auth config for use in proxy.ts (middleware).
 * MUST NOT import mongoose, bcryptjs, or any Node.js-only module.
 * Only reads the JWT — no database calls.
 */
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

export const { auth } = NextAuth({
  providers: [
    // Stub — the real authorize logic lives in lib/auth.ts
    // The edge config only needs to read the existing JWT token
    Credentials({
      credentials: {},
      async authorize() {
        return null;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        token.role = (user as any).role ?? "donor";
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
      }
      return session;
    },
  },
  pages: { signIn: "/login" },
  session: { strategy: "jwt" },
  secret: process.env.AUTH_SECRET,
  trustHost: true,
});
