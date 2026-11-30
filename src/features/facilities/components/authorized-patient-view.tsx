import styles from "./hospital-patient-preview.module.css";

type Data = Record<string, unknown>;
const object = (value: unknown): Data =>
  value && typeof value === "object" && !Array.isArray(value) ? (value as Data) : {};
const string = (value: unknown) =>
  typeof value === "string" || typeof value === "number" ? String(value) : "";
const list = (value: unknown) =>
  Array.isArray(value) ? value.map(string).filter(Boolean) : [];

function details(value: unknown, titleField: string) {
  return Array.isArray(value)
    ? value
        .map((item) => {
          const row = object(item);
          return string(row[titleField] || row.title || row.name || row.type || item);
        })
        .filter(Boolean)
    : [];
}

export function AuthorizedPatientView({ response }: { response: Data }) {
  const patient = object(
    response.patient || response.patientProfile || response.profile || response,
  );
  const user = object(patient.user);
  const name = string(user.fullName || patient.fullName || patient.name);
  const id = string(patient.patientId || response.patientId);
  const basic = [
    name && `Name: ${name}`,
    id && `Patient ID: ${id}`,
    patient.dateOfBirth && `Date of birth: ${string(patient.dateOfBirth)}`,
    patient.gender && `Gender: ${string(patient.gender)}`,
    user.phone && `Phone: ${string(user.phone)}`,
    patient.address && `Address: ${string(patient.address)}`,
  ].filter(Boolean) as string[];
  const vitals = Array.isArray(response.vitals)
    ? response.vitals
        .map((item) => {
          const row = object(item);
          return [
            string(row.type || row.name || row.metric),
            string(row.value),
            string(row.unit),
          ]
            .filter(Boolean)
            .join(" ");
        })
        .filter(Boolean)
    : [];
  const cards = [
    { title: "Basic Information", items: basic },
    { title: "Allergies", items: list(patient.allergies) },
    {
      title: "Conditions",
      items: list(patient.healthConditions || patient.conditions),
    },
    { title: "Medications", items: list(patient.medications) },
    { title: "Recent Tests", items: list(patient.recentMedicalTests) },
    {
      title: "Medical Records",
      items: details(response.medicalRecords || patient.medicalRecords, "title"),
    },
    { title: "Vitals", items: vitals },
  ];

  return (
    <section className={styles.page} aria-label="Authorized patient record">
      <h1>Patient Profile View</h1>
      <div className={styles.profileCard}>
        <div className={styles.summary}>
          <strong>{name || "Patient record"}</strong>
          {id && <span>{id}</span>}
          {Boolean(patient.bloodGroup) && (
            <span>Blood type: {string(patient.bloodGroup)}</span>
          )}
          {Boolean(patient.height) && <span>Height: {string(patient.height)} cm</span>}
        </div>
        <div className={styles.grid}>
          {cards.map((card) => (
            <section className={styles.infoCard} key={card.title}>
              <h2>{card.title}</h2>
              <ul>
                {card.items.length ? (
                  card.items.map((item, index) => (
                    <li key={`${item}-${index}`}>{item}</li>
                  ))
                ) : (
                  <li>No details supplied</li>
                )}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
