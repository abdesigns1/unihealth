import { NextRequest } from "next/server";

import {
  grantBackendPath,
  grantDurations,
  grantScopes,
} from "@/features/consent/grant-contract";
import { asObject, errorResponse, requestBackend } from "@/lib/server/backend";
import { getSession } from "@/lib/server/session";

async function patientToken() {
  const session = await getSession();
  if (!session)
    return {
      error: Response.json({ message: "Sign in is required." }, { status: 401 }),
    };
  if (session.role !== "USER")
    return {
      error: Response.json({ message: "Patient account required." }, { status: 403 }),
    };
  return { token: session.token };
}

export async function GET() {
  const access = await patientToken();
  if (access.error) return access.error;
  const path = grantBackendPath();
  if (!path)
    return Response.json(
      { message: "Patient access grants are not connected to the backend yet." },
      { status: 503 },
    );
  try {
    const payload = await requestBackend(path, { token: access.token });
    return Response.json(payload ?? {}, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin)
    return Response.json({ message: "Invalid request origin." }, { status: 403 });
  const access = await patientToken();
  if (access.error) return access.error;
  const path = grantBackendPath();
  if (!path)
    return Response.json(
      { message: "Patient access grants are not connected to the backend yet." },
      { status: 503 },
    );
  const input = asObject(await request.json().catch(() => null));
  const facilityId =
    typeof input?.facilityId === "string" ? input.facilityId.trim() : "";
  const scopes = input?.scopes;
  const expiresInMinutes = input?.expiresInMinutes;
  if (!/^[a-zA-Z0-9_-]{3,100}$/.test(facilityId))
    return Response.json({ message: "Enter a valid facility ID." }, { status: 400 });
  if (
    !Array.isArray(scopes) ||
    scopes.length === 0 ||
    scopes.length > grantScopes.length ||
    scopes.some((scope) => !grantScopes.includes(scope)) ||
    new Set(scopes).size !== scopes.length
  )
    return Response.json(
      { message: "Choose at least one valid record scope." },
      { status: 400 },
    );
  if (!grantDurations.includes(expiresInMinutes as (typeof grantDurations)[number]))
    return Response.json({ message: "Choose a valid expiry." }, { status: 400 });
  if (input?.consent !== true)
    return Response.json({ message: "Patient consent is required." }, { status: 400 });
  try {
    const payload = await requestBackend(path, {
      method: "POST",
      body: { facilityId, scopes, expiresInMinutes, consent: true },
      token: access.token,
    });
    return Response.json(payload ?? {}, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
