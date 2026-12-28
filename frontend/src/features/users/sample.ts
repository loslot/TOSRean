import type { Me, User, UserFilters } from "./types";

const USERS: User[] = [
  { id: 1, full_name: "Sample Student", email: "student@example.com", phone_number: "012 000 000", bio: null, role: "STUDENT", status: "ACTIVE", locale: "km", created_at: "2026-12-29T02:00:00Z" },
  { id: 2, full_name: "Sample Instructor", email: "instructor@example.com", phone_number: null, bio: "Teaches web development.", role: "INSTRUCTOR", status: "ACTIVE", locale: "en", created_at: "2026-12-29T02:00:00Z" },
  { id: 3, full_name: "Sample Admin", email: "admin@example.com", phone_number: null, bio: null, role: "ADMIN", status: "ACTIVE", locale: "en", created_at: "2026-12-29T02:00:00Z" },
  { id: 4, full_name: "Blocked Student", email: "blocked@example.com", phone_number: null, bio: null, role: "STUDENT", status: "BLOCKED", locale: "km", created_at: "2026-12-30T02:00:00Z" },
];

export const sampleMe = (): Me => ({ ...USERS[0], plan: { name: "Free", ends_at: null } });

export const sampleUsers = ({ role, status, q }: UserFilters) =>
  USERS.filter(
    (user) =>
      (!role || user.role === role) &&
      (!status || user.status === status) &&
      `${user.full_name} ${user.email}`.toLowerCase().includes(q.toLowerCase()),
  );
