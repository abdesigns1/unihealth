import { asObject, errorResponse, requestBackend } from "@/lib/server/backend";
import { getSession } from "@/lib/server/session";

export async function GET() {
  const session = await getSession();
  if (!session)
    return Response.json({ message: "Sign in is required." }, { status: 401 });
  if (session.role !== "MEDICAL_PERSONNEL")
    return Response.json(
      { message: "Medical personnel account required." },
      { status: 403 },
    );
  try {
    const payload = await requestBackend("medical-personnel/profile", {
      token: session.token,
    });
    return Response.json(
      { ...(asObject(payload) ?? {}), sessionUserId: session.userId ?? null },
      {
        headers: { "Cache-Control": "private, no-store" },
      },
    );
  } catch (error) {
    return errorResponse(error);
  }
}
