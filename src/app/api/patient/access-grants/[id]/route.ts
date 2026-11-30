import { NextRequest } from "next/server";

import { grantBackendPath } from "@/features/consent/grant-contract";
import { errorResponse, requestBackend } from "@/lib/server/backend";
import { getSession } from "@/lib/server/session";

export async function DELETE(
  request: NextRequest,
  context: RouteContext<"/api/patient/access-grants/[id]">,
) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin)
    return Response.json({ message: "Invalid request origin." }, { status: 403 });
  const session = await getSession();
  if (!session)
    return Response.json({ message: "Sign in is required." }, { status: 401 });
  if (session.role !== "USER")
    return Response.json({ message: "Patient account required." }, { status: 403 });
  const path = grantBackendPath();
  if (!path)
    return Response.json(
      { message: "Patient access grants are not connected to the backend yet." },
      { status: 503 },
    );
  const { id } = await context.params;
  if (!/^[a-zA-Z0-9_-]{1,100}$/.test(id))
    return Response.json({ message: "Invalid grant ID." }, { status: 400 });
  try {
    const payload = await requestBackend(`${path}/${encodeURIComponent(id)}`, {
      method: "DELETE",
      token: session.token,
    });
    return Response.json(payload ?? { success: true }, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
