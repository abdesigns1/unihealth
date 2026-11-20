export type AuthRole = "personnel" | "patient";
export type AuthProvider = "google" | "apple" | "email";

export function parseAuthRole(value: string | string[] | undefined): AuthRole {
  return value === "patient" ? "patient" : "personnel";
}
