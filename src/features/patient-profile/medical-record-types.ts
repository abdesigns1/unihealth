export const medicalRecordTypes = [
  { value: "diagnosis", label: "Diagnosis" },
  { value: "lab_result", label: "Lab result" },
  { value: "prescription", label: "Prescription" },
  { value: "surgery", label: "Surgery" },
  { value: "other", label: "Other" },
] as const;

export function normalizeMedicalRecordType(
  value: unknown,
): (typeof medicalRecordTypes)[number]["value"] | null {
  if (typeof value !== "string") return null;
  const normalized = value
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
  return medicalRecordTypes.find((type) => type.value === normalized)?.value ?? null;
}
