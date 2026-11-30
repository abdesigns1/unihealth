import { NextRequest } from "next/server";

import {
  BackendError,
  asObject,
  errorResponse,
  requestBackend,
} from "@/lib/server/backend";
import { getSession } from "@/lib/server/session";

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin)
    return Response.json({ message: "Invalid request origin." }, { status: 403 });
  const session = await getSession();
  if (!session)
    return Response.json({ message: "Sign in is required." }, { status: 401 });
  if (session.role !== "MEDICAL_PERSONNEL")
    return Response.json(
      { message: "Medical personnel account required." },
      { status: 403 },
    );
  const input: unknown = await request.json().catch(() => null);
  const body = asObject(input);
  if (typeof body?.patientId !== "string" || typeof body?.accessCode !== "string") {
    return Response.json(
      { message: "Patient ID and access code are required." },
      { status: 400 },
    );
  }
  try {
    const input = {
      patientId: body.patientId.trim(),
      accessCode: body.accessCode.trim(),
    };
    // Use the collection's access route. Older deployments may still mount /access.
    let payload: unknown;
    try {
      payload = await requestBackend("medical-personnel/profile", {
        method: "POST",
        body: input,
        token: session.token,
      });
    } catch (error) {
      if (!(error instanceof BackendError) || error.code !== "Route not found")
        throw error;
      payload = await requestBackend("medical-personnel/access", {
        method: "POST",
        body: input,
        token: session.token,
      });
    }
    return Response.json(payload ?? {}, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
