import { NextRequest } from "next/server";

import {
  asObject,
  BackendError,
  errorResponse,
  requestBackend,
} from "@/lib/server/backend";
import { getSession, type SessionRole } from "@/lib/server/session";

const idPattern = /^[a-zA-Z0-9_-]{1,100}$/;
const appointmentActions = new Set(["accept", "reject", "cancel", "complete"]);

type Route = {
  path: string;
  roles: SessionRole[];
  body?: boolean;
  publicAvailability?: boolean;
};

function route(method: string, parts: string[]): Route | null {
  const [section, id, action] = parts;
  if (section === "appointments") {
    if (parts.length === 1 && method === "GET")
      return { path: "appointments", roles: ["USER", "MEDICAL_PERSONNEL"] };
    if (parts.length === 1 && method === "POST")
      return { path: "appointments", roles: ["USER"], body: true };
    if (!idPattern.test(id ?? "")) return null;
    if (parts.length === 2 && method === "GET")
      return { path: `appointments/${id}`, roles: ["USER", "MEDICAL_PERSONNEL"] };
    if (parts.length === 3 && action === "video-token" && method === "POST")
      return {
        path: `appointments/${id}/video-token`,
        roles: ["USER", "MEDICAL_PERSONNEL"],
      };
    if (parts.length === 3 && method === "PATCH" && appointmentActions.has(action))
      return {
        path: `appointments/${id}/${action}`,
        roles:
          action === "cancel" ? ["USER", "MEDICAL_PERSONNEL"] : ["MEDICAL_PERSONNEL"],
        body: action === "reject" || action === "cancel",
      };
  }
  if (section === "availability") {
    if (parts.length === 1 && ["GET", "POST"].includes(method))
      return {
        path: "availability",
        roles: ["MEDICAL_PERSONNEL"],
        body: method === "POST",
      };
    if (parts.length === 2 && method === "DELETE" && idPattern.test(id ?? ""))
      return { path: `availability/${id}`, roles: ["MEDICAL_PERSONNEL"] };
  }
  if (
    section === "medical-personnel" &&
    parts.length === 3 &&
    action === "availability" &&
    method === "GET" &&
    idPattern.test(id ?? "")
  )
    return {
      path: `medical-personnel/${id}/availability`,
      roles: ["USER", "MEDICAL_PERSONNEL"],
      publicAvailability: true,
    };
  if (section === "access-requests") {
    if (parts.length === 1 && method === "GET")
      return { path: "patients/access-requests", roles: ["USER"] };
    if (parts.length === 1 && method === "POST")
      return {
        path: "medical-personnel/access-requests",
        roles: ["MEDICAL_PERSONNEL"],
        body: true,
      };
    if (parts.length === 2 && id === "sent" && method === "GET")
      return {
        path: "medical-personnel/access-requests",
        roles: ["MEDICAL_PERSONNEL"],
      };
    if (parts.length === 3 && idPattern.test(id ?? "") && method === "PATCH") {
      if (action === "approve" || action === "reject")
        return {
          path: `patients/access-requests/${id}/${action}`,
          roles: ["USER"],
          body: action === "reject",
        };
    }
  }
  if (
    section === "prescriptions" &&
    parts.length === 2 &&
    method === "POST" &&
    idPattern.test(id ?? "")
  )
    return {
      path: `prescriptions/appointments/${id}`,
      roles: ["MEDICAL_PERSONNEL"],
      body: true,
    };
  return null;
}

async function handle(
  request: NextRequest,
  context: RouteContext<"/api/care/[...segments]">,
) {
  if (request.method !== "GET") {
    const origin = request.headers.get("origin");
    if (origin && origin !== new URL(request.url).origin)
      return Response.json({ message: "Invalid request origin." }, { status: 403 });
  }
  const { segments } = await context.params;
  const endpoint = route(request.method, segments);
  if (!endpoint)
    return Response.json({ message: "Unknown operation." }, { status: 404 });
  const session = await getSession();
  if (!session)
    return Response.json({ message: "Sign in is required." }, { status: 401 });
  if (!endpoint.roles.includes(session.role))
    return Response.json({ message: "Account role not permitted." }, { status: 403 });
  let body: Record<string, unknown> | undefined;
  if (endpoint.body) {
    body = asObject(await request.json().catch(() => null)) ?? undefined;
    if (!body)
      return Response.json({ message: "Invalid request body." }, { status: 400 });
  }
  if (segments[0] === "appointments" && request.method === "POST") {
    if (
      !idPattern.test(String(body?.slotId ?? "")) ||
      !String(body?.reason ?? "").trim()
    )
      return Response.json(
        { message: "Choose a slot and enter a reason for your visit." },
        { status: 400 },
      );
    body = { slotId: body?.slotId, reason: String(body?.reason).trim() };
  }
  if (segments[0] === "access-requests" && request.method === "POST") {
    if (!String(body?.patientId ?? "").trim() || !String(body?.reason ?? "").trim())
      return Response.json(
        { message: "Enter a patient ID and reason for requesting access." },
        { status: 400 },
      );
    body = {
      patientId: String(body?.patientId).trim(),
      reason: String(body?.reason).trim(),
    };
  }
  if (segments[0] === "availability" && request.method === "POST") {
    const slots = body?.slots;
    if (
      !Array.isArray(slots) ||
      slots.length === 0 ||
      slots.length > 30 ||
      slots.some((slot) => {
        const item = asObject(slot);
        return (
          typeof item?.startTime !== "string" ||
          typeof item?.endTime !== "string" ||
          !Number.isFinite(Date.parse(item.startTime)) ||
          !Number.isFinite(Date.parse(item.endTime)) ||
          Date.parse(item.endTime) <= Date.parse(item.startTime)
        );
      })
    )
      return Response.json(
        { message: "Enter valid availability times." },
        { status: 400 },
      );
    body = { slots };
  }
  if (segments[0] === "prescriptions" && request.method === "POST") {
    if (
      !String(body?.diagnosis ?? "").trim() ||
      !Array.isArray(body?.medications) ||
      body.medications.length === 0
    )
      return Response.json(
        { message: "Enter a diagnosis and at least one medication." },
        { status: 400 },
      );
  }
  const url = new URL(request.url);
  const status = url.searchParams.get("status");
  if (status && segments.join("/") === "access-requests/sent") {
    if (!["PENDING", "APPROVED", "REJECTED", "REVOKED", "EXPIRED"].includes(status))
      return Response.json({ message: "Invalid request status." }, { status: 400 });
    endpoint.path += `?status=${status}`;
  }
  try {
    let payload: unknown;
    try {
      payload = await requestBackend(endpoint.path, {
        method: request.method,
        token: endpoint.publicAvailability ? undefined : session.token,
        body,
      });
    } catch (error) {
      if (
        !endpoint.publicAvailability ||
        !(error instanceof BackendError) ||
        error.status !== 401
      )
        throw error;
      payload = await requestBackend(endpoint.path, {
        method: request.method,
        token: session.token,
        body,
      });
    }
    return Response.json(payload ?? { success: true }, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    return errorResponse(error);
  }
}

export { handle as GET, handle as POST, handle as PATCH, handle as DELETE };
