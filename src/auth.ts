import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import {
  isAdminGoogleAccountId,
  isSeichiMapAdminGoogleAccountId,
} from "@/app/lib/adminConfig";

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: "jwt",
  },
  logger: {
    error(code, metadata) {
      if (code === "JWT_SESSION_ERROR") {
        return;
      }
      console.error("[next-auth][error]", code, metadata);
    },
  },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
      authorization: {
        params: {
          scope: "openid profile",
          prompt: "select_account",
          access_type: "offline",
          response_type: "code",
        },
      },
    }),
  ],
  callbacks: {
    async jwt({ token }) {
      if (typeof token.sub === "string") {
        token.userId = token.sub;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && typeof token.userId === "string") {
        session.user.id = token.userId;
      }
      if (session.user) {
        session.user.isAdmin = isAdminGoogleAccountId(session.user.id);
        session.user.isSeichiMapAdmin = isSeichiMapAdminGoogleAccountId(
          session.user.id,
        );
      }
      return session;
    },
  },
};
