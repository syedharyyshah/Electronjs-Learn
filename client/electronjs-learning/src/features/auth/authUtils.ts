import type { User } from "./authTypes";

export const normalizeUser = (raw: Record<string, unknown>): User => ({
  _id: String(raw._id ?? raw.id ?? ""),
  name: String(raw.name ?? ""),
  email: String(raw.email ?? ""),
  createdAt: String(raw.createdAt ?? new Date().toISOString()),
});

export const getUserId = (user: User): string => user._id;
