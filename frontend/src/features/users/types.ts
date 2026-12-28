import type { Locale } from "@/lib/locale";

export type UserRole = "STUDENT" | "INSTRUCTOR" | "ADMIN";
export type UserStatus = "ACTIVE" | "BLOCKED";

export type User = {
  id: number;
  full_name: string;
  email: string;
  phone_number: string | null;
  bio: string | null;
  role: UserRole;
  status: UserStatus;
  locale: Locale;
  created_at: string;
};

export type Me = User & { plan: { name: string; ends_at: string | null } };
export type UserFilters = { role: UserRole | ""; status: UserStatus | ""; q: string; page: number };
