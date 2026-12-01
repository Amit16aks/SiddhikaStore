import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import prisma, { isDatabaseConfigured } from "@/lib/prisma";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";

const providers: any[] = [
  Credentials({
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      if (!credentials?.email || !credentials?.password) return null;
      const email = (credentials.email as string).trim().toLowerCase();
      const password = credentials.password as string;

      // Built-in fallback credentials when database is not yet connected
      if (!isDatabaseConfigured()) {
        if (email === "admin@siddhikastore.com" && password === "SiddhikaAdmin@2026") {
          return {
            id: "demo-admin",
            name: "Siddhika Store Admin",
            email: "admin@siddhikastore.com",
            role: "ADMIN",
          };
        }
        if (email === "devotee@siddhikastore.com" && password === "Siddhika@2026") {
          return {
            id: "demo-user",
            name: "Arjun Subramanian",
            email: "devotee@siddhikastore.com",
            role: "USER",
          };
        }
      }

      try {
        const user = await prisma.user.findUnique({
          where: { email },
        });

        if (!user || !user.password) {
          return null;
        }

        const bcrypt = await import("bcryptjs");
        const passwordsMatch = await bcrypt.compare(password, user.password);

        if (passwordsMatch) {
          return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
          };
        }
      } catch (err) {
        console.error("Auth DB lookup error:", err);
        // Allow demo admin login even if DB connection fails initially
        if (email === "admin@siddhikastore.com" && password === "SiddhikaAdmin@2026") {
          return {
            id: "demo-admin",
            name: "Siddhika Store Admin",
            email: "admin@siddhikastore.com",
            role: "ADMIN",
          };
        }
      }

      return null;
    },
  }),
];

if (process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET) {
  providers.unshift(
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    })
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  // @ts-ignore Prisma 7 adapter compatibility
  adapter: isDatabaseConfigured() ? PrismaAdapter(prisma) : undefined,
  providers,
  pages: {
    signIn: "/account",
  },
  callbacks: {
    async session({ session, token }) {
      if (session.user) {
        // @ts-ignore
        session.user.id = token.sub;
        // @ts-ignore
        session.user.role = token.role || "USER";
      }
      return session;
    },
    async jwt({ token, user }) {
      if (user) {
        // @ts-ignore
        token.role = user.role || "USER";
      }
      return token;
    },
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.AUTH_SECRET || "siddhika-store-default-dev-secret-change-in-prod",
});
