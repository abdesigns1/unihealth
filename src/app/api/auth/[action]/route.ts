import { NextRequest, NextResponse } from "next/server";

import {
  asObject,
  BackendError,
  errorResponse,
  requestBackend,
} from "@/lib/server/backend";
import {
  expiredSessionCookie,
  getSession,
  sealSession,
  sessionCookie,
  type SessionRole,
} from "@/lib/server/session";

const publicActions = new Set(["register", "login", "resend"]);

function rejectCrossOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  return origin !== null && origin !== new URL(request.url).origin;
}

async function extractSession(payload: unknown) {
  const root = asObject(payload);
  const data = asObject(root?.data) ?? root;
  const user = asObject(data?.user) ?? asObject(root?.user);
  const tokens = asObject(data?.tokens);
  const token =
    data?.accessToken ??
    data?.access_token ??
    data?.token ??
    tokens?.accessToken ??
    root?.accessToken ??
    root?.token;
  let role = user?.role ?? data?.role ?? root?.role;
  if (
    typeof token === "string" &&
    !["USER", "MEDICAL_PERSONNEL"].includes(String(role))
  ) {
    const checks = await Promise.allSettled([
      requestBackend("patients/profile", { token }),
      requestBackend("medical-personnel/profile", { token }),
    ]);
    const patientOk = checks[0].status === "fulfilled";
    const personnelOk = checks[1].status === "fulfilled";
    if (patientOk !== personnelOk) role = patientOk ? "USER" : "MEDICAL_PERSONNEL";
  }
  if (
    typeof token !== "string" ||
    !["USER", "MEDICAL_PERSONNEL"].includes(String(role))
  ) {
    throw new BackendError(
      "Login succeeded, but the backend response needs an access token and account role.",
      502,
    );
  }
  return {
    token,
    role: role as SessionRole,
    userId: typeof user?.id === "string" ? user.id : undefined,
  };
}

function requestBodyFor(action: string, input: Record<string, unknown>) {
  const fields =
    action === "register"
      ? input.role === "USER"
        ? [
            "role",
            "email",
            "password",
            "fullName",
            "phone",
            "dateOfBirth",
            "gender",
            "address",
            "maritalStatus",
            "bloodGroup",
            "allergies",
            "healthConditions",
            "recentMedicalTests",
            "medications",
            "weight",
            "height",
          ]
        : input.role === "MEDICAL_PERSONNEL"
          ? [
              "role",
              "email",
              "password",
              "fullName",
              "phone",
              "hospitalName",
              "dateOfIncorporation",
              "facilityType",
              "hospitalAddress",
              "branches",
              "workHours",
              "licenseNumber",
            ]
          : null
      : action === "login"
        ? ["email", "password"]
        : ["email"];
  if (!fields) return null;
  return Object.fromEntries(
    fields
      .filter((field) => input[field] !== undefined)
      .map((field) => [field, input[field]]),
  );
}

export async function POST(
  request: NextRequest,
  context: RouteContext<"/api/auth/[action]">,
) {
  if (rejectCrossOrigin(request))
    return Response.json({ message: "Invalid request origin." }, { status: 403 });
  const { action } = await context.params;
  if (action === "logout") {
    const response = NextResponse.json({ success: true });
    response.cookies.set(expiredSessionCookie());
    return response;
  }
  if (!publicActions.has(action))
    return Response.json({ message: "Unknown auth action." }, { status: 404 });
  try {
    const body: unknown = await request.json();
    if (!asObject(body))
      return Response.json({ message: "Invalid request body." }, { status: 400 });
    const allowedBody = requestBodyFor(action, body as Record<string, unknown>);
    if (!allowedBody)
      return Response.json({ message: "Invalid account role." }, { status: 400 });
    const payload = await requestBackend(
      action === "register" ? "auth/reg" : `auth/${action}`,
      { method: "POST", body: allowedBody },
    );
    if (action !== "login") {
      return Response.json({
        success: true,
        message:
          action === "resend"
            ? "If this account exists, an email will be sent."
            : "Request completed.",
      });
    }
    const session = await extractSession(payload);
    const response = NextResponse.json({ success: true, role: session.role });
    response.cookies.set(sessionCookie(sealSession(session)));
    return response;
  } catch (error) {
    if (
      action === "login" &&
      error instanceof BackendError &&
      [401, 404].includes(error.status)
    ) {
      return Response.json({ message: "Invalid email or password." }, { status: 401 });
    }
    if (
      action === "resend" &&
      error instanceof BackendError &&
      [400, 404].includes(error.status) &&
      error.code !== "Route not found"
    ) {
      return Response.json({
        success: true,
        message: "If this account exists, an email will be sent.",
      });
    }
    return errorResponse(error);
  }
}

export async function GET(
  _request: NextRequest,
  context: RouteContext<"/api/auth/[action]">,
) {
  const { action } = await context.params;
  if (action !== "session")
    return Response.json({ message: "Unknown auth action." }, { status: 404 });
  const session = await getSession();
  return Response.json(
    { authenticated: Boolean(session), role: session?.role ?? null },
    { headers: { "Cache-Control": "no-store" } },
  );
}
