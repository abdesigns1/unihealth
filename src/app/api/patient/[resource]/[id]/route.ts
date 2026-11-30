import { NextRequest } from "next/server";

import { errorResponse, requestBackend } from "@/lib/server/backend";
import { getSession } from "@/lib/server/session";

const deletable = new Set(["medical-records", "vitals", "documents"]);
const validId = (id: string) => /^[a-zA-Z0-9_-]{1,100}$/.test(id);

export async function DELETE(
  request: NextRequest,
  context: RouteContext<"/api/patient/[resource]/[id]">,
) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin)
    return Response.json({ message: "Invalid request origin." }, { status: 403 });
  const session = await getSession();
  if (!session)
    return Response.json({ message: "Sign in is required." }, { status: 401 });
  if (session.role !== "USER")
    return Response.json({ message: "Patient account required." }, { status: 403 });
  const { resource, id } = await context.params;
  if (!deletable.has(resource) || !validId(id)) {
    return Response.json({ message: "Unknown resource." }, { status: 404 });
  }
  try {
    const payload = await requestBackend(
      `patients/${resource}/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
        token: session.token,
      },
    );
    return Response.json(payload ?? { success: true }, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
