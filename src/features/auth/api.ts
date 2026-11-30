export type AuthAction =
  | "register"
  | "login"
  | "verify"
  | "resend"
  | "forgot-password"
  | "reset-password"
  | "logout";

export async function sendAuthRequest(
  action: AuthAction,
  body: Record<string, unknown> = {},
) {
  const response = await fetch(`/api/auth/${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    credentials: "same-origin",
  });
  const result: unknown = await response.json().catch(() => null);
  const data =
    result && typeof result === "object" ? (result as Record<string, unknown>) : {};
  if (!response.ok || data.success === false) {
    throw new Error(
      typeof data.message === "string" ? data.message : "Please try again.",
    );
  }
  return data;
}
