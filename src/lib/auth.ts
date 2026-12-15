import type { NextAuthOptions } from "next-auth";
import type { Provider } from "next-auth/providers/index";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { isValidEmail, normalizeEmail } from "@/lib/email";
import { verifyCode } from "@/lib/verification";

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
export const googleEnabled = Boolean(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET);

const providers: Provider[] = [
  CredentialsProvider({
    name: "FestSync",
    credentials: {
      email: { label: "Email", type: "email", placeholder: "you@college.in" },
      password: { label: "Password", type: "password" },
      code: { label: "Verification code", type: "text" },
    },
    async authorize(credentials) {
      const email = normalizeEmail(credentials?.email ?? "");
      const password = credentials?.password ?? "";
      const code = String(credentials?.code ?? "").trim();
      if (!email || !password) return null;
      if (!code || !/^\d{6}$/.test(code)) return null;
      if (!isValidEmail(email)) return null;
      const user = await db.user.findUnique({ where: { email } });
      if (!user) return null;
      if (user.banned) throw new Error("Your account has been suspended. Contact support@festsync.in.");
      const ok = bcrypt.compareSync(password, user.passwordHash);
      if (!ok) return null;
      const result = await verifyCode(user.id, code);
      if (!result.success) return null;
      return { id: user.id, name: user.name, email: user.email, role: user.role } as any;
    },
  }),
];

if (googleEnabled) {
  providers.push(GoogleProvider({ clientId: GOOGLE_CLIENT_ID!, clientSecret: GOOGLE_CLIENT_SECRET! }) as Provider);
}

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  providers,
  callbacks: {
    async jwt({ token, user, account }) {
      if (user) { token.id = (user as any).id; token.role = (user as any).role; }
      if (account?.provider === "google" && token.email) {
        const email = normalizeEmail(token.email);
        const existing = await db.user.findUnique({ where: { email } });
        if (existing) { token.id = existing.id; token.role = existing.role as any; }
        else {
          const created = await db.user.create({
            data: { email, name: (token.name as string) || "New User", passwordHash: bcrypt.hashSync(Math.random().toString(36).slice(2), 10), role: "GUEST" },
          });
          token.id = created.id; token.role = created.role as any;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) { (session.user as any).id = token.id; (session.user as any).role = token.role; }
      return session;
    },
  },
  pages: { signIn: "/login", error: "/login" },
};