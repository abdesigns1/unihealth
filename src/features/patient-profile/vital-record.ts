type VitalRecord = Record<string, unknown>;

function valueOf(value: unknown): string {
  return typeof value === "string" || typeof value === "number" ? String(value) : "";
}

const measurements = [
  ["heartRate", "Heart rate", "bpm"],
  ["pulseRate", "Pulse rate", "bpm"],
  ["bloodPressure", "Blood pressure", "mm Hg"],
  ["temperature", "Temperature", "°C"],
  ["bodyTemperature", "Body temperature", "°C"],
  ["respiratoryRate", "Respiratory rate", "breaths/min"],
  ["oxygenSaturation", "Oxygen saturation", "%"],
  ["spo2", "Oxygen saturation", "%"],
  ["bloodSugar", "Blood sugar", "mg/dL"],
  ["bloodGlucose", "Blood glucose", "mg/dL"],
  ["weight", "Weight", "kg"],
  ["height", "Height", "cm"],
] as const;

export function vitalDetails(record: VitalRecord): string[] {
  const values = measurements.flatMap(([field, label, unit]) => {
    const value = valueOf(record[field]);
    return value ? [`${label}: ${value}${value.includes(unit) ? "" : ` ${unit}`}`] : [];
  });
  const systolic = valueOf(record.systolic ?? record.systolicPressure);
  const diastolic = valueOf(record.diastolic ?? record.diastolicPressure);
  if (systolic && diastolic && !record.bloodPressure) {
    values.push(`Blood pressure: ${systolic}/${diastolic} mm Hg`);
  }
  const metric = valueOf(record.type || record.name || record.metric);
  const reading = valueOf(record.value);
  if (metric && reading) {
    values.push(`${metric}: ${reading} ${valueOf(record.unit)}`.trim());
  }
  const notes = valueOf(record.notes);
  if (notes) values.push(`Notes: ${notes}`);
  return values;
}

export function vitalDate(record: VitalRecord): string {
  return valueOf(
    record.recordDate ||
      record.measuredAt ||
      record.recordedAt ||
      record.takenAt ||
      record.createdAt,
  );
}
