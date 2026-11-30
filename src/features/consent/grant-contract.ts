import "server-only";

/** Backend path stays unset until the patient grant API has been confirmed. */
export function grantBackendPath() {
  const path = process.env.UNIHEALTH_PATIENT_GRANTS_PATH?.trim().replace(/^\/+/, "");
  return path && /^[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(path) ? path : null;
}

export const grantScopes = [
  "profile",
  "medical_records",
  "vitals",
  "hospital_visits",
  "documents",
] as const;

export const grantDurations = [15, 60, 1440] as const;
