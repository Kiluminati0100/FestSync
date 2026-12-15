import "next-auth";

declare module "next-auth" {
  interface Session {
    user: { id?: string; name?: string | null; email?: string | null; role?: "GUEST" | "ORGANIZER" | "ADMIN" };
  }
  interface User { id?: string; role?: "GUEST" | "ORGANIZER" | "ADMIN" }
}

declare module "next-auth/jwt" {
  interface JWT { id?: string; role?: "GUEST" | "ORGANIZER" | "ADMIN" }
}