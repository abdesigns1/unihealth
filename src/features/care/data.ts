export type DataObject = Record<string, unknown>;

export function object(value: unknown): DataObject {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as DataObject)
    : {};
}

export function value(...items: unknown[]): string {
  for (const item of items) {
    if (typeof item === "string" && item.trim()) return item.trim();
    if (typeof item === "number") return String(item);
  }
  return "";
}

export function data(payload: unknown): unknown {
  const envelope = object(payload);
  return envelope.data ?? payload;
}

export function list(payload: unknown, ...keys: string[]): DataObject[] {
  const root = data(payload);
  if (Array.isArray(root)) return root.map(object);
  const result = object(root);
  for (const key of [...keys, "items", "results", "data"]) {
    if (Array.isArray(result[key])) return result[key].map(object);
  }
  return [];
}

export function dateTime(raw: unknown): string {
  const text = value(raw);
  if (!text) return "Time not supplied";
  const date = new Date(text);
  return Number.isNaN(date.getTime()) ? text : date.toLocaleString();
}

export type Slot = {
  id: string;
  startTime: string;
  endTime: string;
  status: string;
  available: boolean;
};

export function slots(payload: unknown): Slot[] {
  const root = data(payload);
  const grouped = object(root).availability;
  if (Array.isArray(grouped)) {
    return grouped.flatMap((day) => {
      const dayObject = object(day);
      const date = value(dayObject.date);
      if (!Array.isArray(dayObject.slots)) return [];
      return dayObject.slots.map((entry) => {
        const item = object(entry);
        const start = value(item.startTime);
        const end = value(item.endTime);
        return {
          id: value(item.id, item.slotId),
          startTime: date && start ? `${date}T${start}:00` : start,
          endTime: date && end ? `${date}T${end}:00` : end,
          status: item.isBooked === true ? "BOOKED" : "",
          available: dayObject.isAvailable !== false && item.isBooked !== true,
        };
      });
    });
  }
  return list(payload, "slots", "availability").map((item) => ({
    id: value(item.id, item.slotId),
    startTime: value(item.startTime, item.startsAt),
    endTime: value(item.endTime, item.endsAt),
    status: value(item.status, item.bookingStatus).toUpperCase(),
    available:
      item.isAvailable !== false &&
      item.available !== false &&
      item.isBooked !== true &&
      item.booked !== true,
  }));
}

export function slotIsOpen(slot: Slot): boolean {
  return (
    Boolean(slot.id) &&
    slot.available &&
    !["BOOKED", "ACCEPTED", "LOCKED", "UNAVAILABLE", "CANCELLED"].includes(slot.status)
  );
}

export type Appointment = {
  id: string;
  appointmentNumber: string;
  type: string;
  status: string;
  reason: string;
  notes: string;
  patientName: string;
  practitionerName: string;
  patientId: string;
  facilityName: string;
  facilityAddress: string;
  facilityCity: string;
  facilityState: string;
  scheduledAt: string;
  durationMinutes: number;
  timezone: string;
  createdAt: string;
  canCancel: boolean;
  canReschedule: boolean;
  startTime: string;
  endTime: string;
};

export function appointments(payload: unknown): Appointment[] {
  return list(payload, "appointments", "bookings").map((item) => {
    const slot = object(item.slot ?? item.availability);
    const patient = object(item.patient ?? item.user);
    const practitioner = object(
      item.medicalPersonnel ?? item.practitioner ?? item.doctor ?? item.requester,
    );
    const status = value(item.status).toUpperCase();
    return {
      id: value(item.id, item.appointmentId),
      appointmentNumber: value(item.appointmentNumber),
      type: value(item.type).toUpperCase(),
      status,
      reason: value(item.reason),
      notes: value(item.notes),
      patientName: value(patient.fullName, patient.name),
      practitionerName: value(practitioner.fullName, practitioner.name),
      patientId: value(patient.patientId, item.patientId),
      facilityName: value(object(item.facility).name),
      facilityAddress: value(object(item.facility).address),
      facilityCity: value(object(item.facility).city),
      facilityState: value(object(item.facility).state),
      scheduledAt: value(item.scheduledAt),
      durationMinutes:
        typeof item.durationMinutes === "number" ? item.durationMinutes : 0,
      timezone: value(item.timezone),
      createdAt: value(item.createdAt),
      canCancel:
        typeof item.canCancel === "boolean"
          ? item.canCancel
          : ["SCHEDULED", "ACCEPTED", "CONFIRMED"].includes(status),
      canReschedule: item.canReschedule === true,
      startTime: value(item.scheduledAt, slot.startTime, item.startTime),
      endTime: value(slot.endTime, item.endTime),
    };
  });
}

export type AccessRequest = {
  id: string;
  patientId: string;
  practitionerId: string;
  practitionerName: string;
  hospitalName: string;
  specialty: string;
  reason: string;
  status: string;
  createdAt: string;
  expiresAt: string;
};

export function accessRequests(payload: unknown): AccessRequest[] {
  return list(payload, "accessRequests", "requests").map((item) => {
    const practitioner = object(
      item.medicalPersonnel ?? item.practitioner ?? item.doctor,
    );
    const practitionerProfile = object(practitioner.medicalPersonnelProfile);
    const patient = object(item.patient);
    const patientProfile = object(
      item.patientProfile ?? patient.patientProfile ?? patient.profile,
    );
    const patientId =
      [patientProfile.patientId, patient.patientId, item.patientId]
        .map((candidate) => value(candidate))
        .find((candidate) => /^(PAT-|UH)[a-zA-Z0-9-]+$/i.test(candidate)) ?? "";
    return {
      id: value(item.id),
      patientId,
      practitionerId: value(
        practitioner.id,
        item.medicalPersonnelId,
        item.practitionerId,
        item.requesterId,
      ),
      practitionerName: value(
        practitioner.fullName,
        practitioner.name,
        item.requesterName,
      ),
      hospitalName: value(practitionerProfile.hospitalName, practitioner.facility),
      specialty: value(practitionerProfile.specialty),
      reason: value(item.reason),
      status: value(item.status).toUpperCase(),
      createdAt: value(item.createdAt),
      expiresAt: value(item.expiresAt),
    };
  });
}

export class CareRequestError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
  }
}

export async function careRequest(path: string, method = "GET", body?: unknown) {
  const response = await fetch(`/api/care/${path}`, {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
  const payload: unknown = await response.json().catch(() => ({}));
  const envelope = object(payload);
  if (!response.ok || envelope.success === false)
    throw new CareRequestError(
      value(envelope.message) || "The request could not be completed.",
      response.status,
    );
  return payload;
}
