import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await prisma.users.findUnique({
          where: { email: credentials.email },
          include: {
            user_roles: {
              include: {
                roles: true,
              },
            },
          },
        });

        if (!user || !user.passwordHash) {
          return null;
        }

        // Check if account is locked
        if (user.lockedUntil && user.lockedUntil > new Date()) {
          throw new Error("Account is temporarily locked. Please try again later.");
        }

        // Check if user is active
        if (user.status === "BANNED") {
          throw new Error("Account has been banned.");
        }

        if (user.status === "SUSPENDED") {
          throw new Error("Account has been suspended.");
        }

        const passwordMatch = await bcrypt.compare(
          credentials.password,
          user.passwordHash
        );

        if (!passwordMatch) {
          // Increment failed login attempts
          await prisma.users.update({
            where: { id: user.id },
            data: {
              failedLoginAttempts: { increment: 1 },
              // Lock after 5 failed attempts for 15 minutes
              ...(user.failedLoginAttempts >= 4
                ? { lockedUntil: new Date(Date.now() + 15 * 60 * 1000) }
                : {}),
            },
          });
          return null;
        }

        // Reset failed attempts and update last login
        await prisma.users.update({
          where: { id: user.id },
          data: {
            failedLoginAttempts: 0,
            lockedUntil: null,
            lastLoginAt: new Date(),
          },
        });

        // Create audit log
        await prisma.audit_logs.create({
          data: {
            id: crypto.randomUUID(),
            userId: user.id,
            action: "user.login",
            entity: "User",
            entityId: user.id,
          },
        });

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          roles: user.user_roles.map((ur) => ur.roles.slug),
          status: user.status,
        };
      },
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.roles = user.roles || [];
        token.status = user.status;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string;
        session.user.roles = token.roles as string[];
        session.user.status = token.status as string;
      }
      return session;
    },
    async signIn({ user, account }) {
      // Allow sign in for active users
      if (user?.status === "ACTIVE") {
        return true;
      }
      // For non-active users, still allow but let client handle redirect
      return true;
    },
  },
  events: {
    async signOut({ token }) {
      // Create audit log for logout
      if (token?.id) {
        await prisma.audit_logs.create({
          data: {
            id: crypto.randomUUID(),
            userId: token.id as string,
            action: "user.logout",
            entity: "User",
            entityId: token.id as string,
          },
        });
      }
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};

// Type extensions for next-auth
declare module "next-auth" {
  interface User {
    roles?: string[];
    status?: string;
  }
  interface Session {
    user: {
      id: string;
      email: string;
      name?: string | null;
      image?: string | null;
      roles: string[];
      status: string;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    roles?: string[];
    status?: string;
  }
}
