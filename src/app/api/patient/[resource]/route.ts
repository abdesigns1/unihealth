import { NextRequest } from "next/server";

import { errorResponse, requestBackend } from "@/lib/server/backend";
import { getSession } from "@/lib/server/session";
import { normalizeMedicalRecordType } from "@/features/patient-profile/medical-record-types";

const resources = {
  profile: "patients/profile",
  "medical-records": "patients/medical-records",
  vitals: "patients/vitals",
  "hospital-visits": "patients/hospital-visits",
  documents: "patients/documents",
} as const;

export async function GET(
  _request: NextRequest,
  context: RouteContext<"/api/patient/[resource]">,
) {
  const session = await getSession();
  if (!session)
    return Response.json({ message: "Sign in is required." }, { status: 401 });
  if (session.role !== "USER")
    return Response.json({ message: "Patient account required." }, { status: 403 });
  const { resource } = await context.params;
  const path = resources[resource as keyof typeof resources];
  if (!path) return Response.json({ message: "Unknown resource." }, { status: 404 });
  try {
    const payload = await requestBackend(path, { token: session.token });
    return Response.json(payload ?? {}, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(
  request: NextRequest,
  context: RouteContext<"/api/patient/[resource]">,
) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin)
    return Response.json({ message: "Invalid request origin." }, { status: 403 });
  const session = await getSession();
  if (!session)
    return Response.json({ message: "Sign in is required." }, { status: 401 });
  if (session.role !== "USER")
    return Response.json({ message: "Patient account required." }, { status: 403 });
  const { resource } = await context.params;
  if (resource === "documents") {
    try {
      const form = await request.formData();
      const file = form.get("document");
      if (!(file instanceof File) || file.size === 0 || file.size > 10 * 1024 * 1024) {
        return Response.json(
          { message: "Choose a file smaller than 10 MB." },
          { status: 400 },
        );
      }
      if (!["image/jpeg", "image/png", "application/pdf"].includes(file.type)) {
        return Response.json(
          { message: "Only JPEG, PNG, or PDF files are supported." },
          { status: 400 },
        );
      }
      const outbound = new FormData();
      outbound.set("document", file);
      outbound.set("type", String(form.get("type") ?? "other"));
      const recordId = form.get("medicalRecordId");
      if (recordId) outbound.set("medicalRecordId", String(recordId));
      const payload = await requestBackend("patients/documents", {
        method: "POST",
        formData: outbound,
        token: session.token,
      });
      return Response.json(payload ?? {}, {
        headers: { "Cache-Control": "private, no-store" },
      });
    } catch (error) {
      return errorResponse(error);
    }
  }
  if (
    resource !== "medical-records" &&
    resource !== "hospital-visits" &&
    resource !== "vitals"
  ) {
    return Response.json(
      { message: "This operation is not available." },
      { status: 405 },
    );
  }
  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body))
    return Response.json({ message: "Invalid request body." }, { status: 400 });
  const input = body as Record<string, unknown>;
  if (resource === "vitals") {
    const fields = {
      heartRate: { min: 1, max: 250, whole: true },
      temperature: { min: 1, max: 50, whole: false },
      respiratoryRate: { min: 1, max: 100, whole: true },
      oxygenSaturation: { min: 1, max: 100, whole: true },
      bloodSugar: { min: 1, max: 1000, whole: false },
      weight: { min: 1, max: 1000, whole: false },
      height: { min: 1, max: 300, whole: false },
    } as const;
    const vitalBody: Record<string, string | number> = {};
    for (const [field, rule] of Object.entries(fields)) {
      if (input[field] === undefined || input[field] === "") continue;
      const value = input[field];
      if (
        typeof value !== "number" ||
        !Number.isFinite(value) ||
        value < rule.min ||
        value > rule.max ||
        (rule.whole && !Number.isInteger(value))
      ) {
        return Response.json(
          {
            message: `Enter a valid ${field.replace(/([A-Z])/g, " $1").toLowerCase()}.`,
          },
          { status: 400 },
        );
      }
      vitalBody[field] = value;
    }
    if (input.bloodPressure !== undefined && input.bloodPressure !== "") {
      if (
        typeof input.bloodPressure !== "string" ||
        !/^\d{2,3}\/\d{2,3}$/.test(input.bloodPressure.trim())
      ) {
        return Response.json(
          {
            message: "Enter blood pressure as systolic/diastolic, for example 118/78.",
          },
          { status: 400 },
        );
      }
      vitalBody.bloodPressure = input.bloodPressure.trim();
    }
    if (Object.keys(vitalBody).length === 0) {
      return Response.json(
        { message: "Enter at least one vital measurement." },
        { status: 400 },
      );
    }
    if (typeof input.notes === "string" && input.notes.trim())
      vitalBody.notes = input.notes.trim().slice(0, 1000);
    try {
      const payload = await requestBackend(resources.vitals, {
        method: "POST",
        body: vitalBody,
        token: session.token,
      });
      return Response.json(payload ?? {}, {
        headers: { "Cache-Control": "private, no-store" },
      });
    } catch (error) {
      return errorResponse(error);
    }
  }
  if (
    resource === "medical-records" &&
    (typeof input.title !== "string" || !input.title.trim())
  ) {
    return Response.json({ message: "A record title is required." }, { status: 400 });
  }
  const recordType = normalizeMedicalRecordType(input.recordType);
  if (resource === "medical-records" && !recordType) {
    return Response.json({ message: "Choose a valid record type." }, { status: 400 });
  }
  if (
    resource === "hospital-visits" &&
    (typeof input.visitDate !== "string" ||
      !input.hospital ||
      typeof input.hospital !== "object")
  ) {
    return Response.json(
      { message: "Hospital and visit date are required." },
      { status: 400 },
    );
  }
  const hospital =
    input.hospital &&
    typeof input.hospital === "object" &&
    !Array.isArray(input.hospital)
      ? (input.hospital as Record<string, unknown>)
      : {};
  const allowedBody =
    resource === "medical-records"
      ? {
          title: String(input.title ?? "").trim(),
          description: String(input.description ?? "").trim(),
          recordType: recordType ?? "",
          recordDate: String(input.recordDate ?? ""),
          doctorName: String(input.doctorName ?? "").trim(),
        }
      : {
          hospital: {
            name: String(hospital.name ?? "").trim(),
            address: String(hospital.address ?? "").trim(),
            phone: String(hospital.phone ?? "").trim(),
            facilityType: String(hospital.facilityType ?? ""),
          },
          visitDate: String(input.visitDate ?? ""),
          reason: String(input.reason ?? "").trim(),
          doctorName: String(input.doctorName ?? "").trim(),
        };
  try {
    const payload = await requestBackend(resources[resource], {
      method: "POST",
      body: allowedBody,
      token: session.token,
    });
    return Response.json(payload ?? {}, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
