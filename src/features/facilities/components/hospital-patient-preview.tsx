import { demoMedicalRecords, demoPatient } from "@/mocks/unihealth-demo";

import styles from "./hospital-patient-preview.module.css";

const cards = [
  {
    title: "Basic Information",
    content: [
      `Name: ${demoPatient.name}`,
      `Date of Birth: ${demoPatient.dateOfBirth}`,
      "Phone number: 070•••5878",
      `House Address: ${demoPatient.address}`,
    ],
  },
  { title: "Allergies", content: demoPatient.allergies },
  { title: "Conditions", content: demoPatient.conditions },
  { title: "Vitals", content: ["No current clinical measurements in demo"] },
  { title: "Recent Tests", content: demoMedicalRecords[0].values },
  { title: "Medications", content: demoPatient.medications },
] as const;

export function HospitalPatientPreview() {
  return (
    <section className={styles.page}>
      <h1>Patient Profile View</h1>
      <p className={styles.demoBanner}>
        Fictional demo record — access control and consent will be enforced by the
        backend.
      </p>
      <div className={styles.profileCard}>
        <div className={styles.summary}>
          <strong>{demoPatient.name}</strong>
          <strong>{demoPatient.id}</strong>
          <span>Age: {demoPatient.age}</span>
          <span>Blood Type: {demoPatient.bloodGroup}</span>
          <span>Height: {demoPatient.height}</span>
        </div>
        <div className={styles.grid}>
          {cards.map((card) => (
            <section className={styles.infoCard} key={card.title}>
              <h2>{card.title}</h2>
              <ul>
                {card.content.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
