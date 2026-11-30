/** Fictional screen data. Replace through authenticated server interfaces. */
export const demoPatient = {
  id: "UH570115",
  name: "John Doe",
  dateOfBirth: "23-Feb-1990",
  age: 42,
  phone: "07000000000",
  address: "215 Deyin Street, Ajao Estate, Isolo, Lagos",
  bloodGroup: "O+",
  weight: "65 kg",
  height: "170 cm",
  allergies: ["Running nose", "Sneezing"],
  conditions: ["Diabetes", "High blood pressure"],
  medications: ["Medication details pending"],
} as const;

export const demoHospitalsVisited = [
  {
    id: "general-hospital-odan",
    name: "General Hospital Lagos (Odan)",
    location: "Lagos Island",
  },
  { id: "vedic-lifecare", name: "Vedic Lifecare", location: "Lekki Phase 1, Lagos" },
] as const;

export const demoMedicalRecords = [
  { label: "Blood Pressure", values: ["120/80 mm Hg", "110/84 mm Hg", "104/84 mm Hg"] },
  { label: "Blood Sugar", values: ["140 mg/dL", "130 mg/dL", "120 mg/dL"] },
] as const;

export const demoVitalHistory = [
  { label: "Stroke", value: "N/A" },
  { label: "Ulcer", value: "N/A" },
] as const;

export const hospitalDirectory = [
  {
    title: "Major General Hospitals in Lagos",
    subtitle: "Lagos State Government",
    hospitals: [
      ["Lagos State University Teaching Hospital (LASUTH)", "Ikeja"],
      ["General Hospital Lagos (Odan)", "Lagos Island"],
      ["Gbagada General Hospital", "Gbagada"],
      ["Alimosho General Hospital", "Igando"],
      ["Ikorodu General Hospital", "Ikorodu"],
      ["Ifako-Ijaiye General Hospital", "Ifako-Ijaiye"],
      ["Isolo General Hospital", "Oshodi-Isolo"],
      ["Badagry General Hospital", "Topo, Badagry"],
      ["Epe General Hospital", "Epe"],
      ["Randle General Hospital", "Surulere"],
      ["General Hospital Shomolu", "Shomolu"],
      ["Ajeromi General Hospital", "Ajegunle"],
      ["Harvey Comprehensive Health Center", "Yaba"],
    ],
  },
  {
    title: "Private Hospitals and Specialist Clinics in Lagos",
    hospitals: [
      ["Lagoon Hospitals", "Ikeja & Victoria Island"],
      ["First Cardiology Consultants", "Ikoyi"],
      ["Lifeline Children's Hospital", "Lekki & Surulere"],
      ["Paelon Memorial Clinic", "Victoria Island"],
      ["Vedic Lifecare", "Lekki Phase 1"],
      ["Doren Specialist Hospital", "Ajah"],
      ["Budo Specialist Hospital", "Ajah"],
      ["Gold Cross Infirmary", "Festac Town"],
      ["Renaissance Medical Services", "Victoria Island"],
      ["Arubah Family Medical Centre", "Lekki"],
    ],
  },
  {
    title: "Teaching Hospitals in Nigeria",
    hospitals: [
      ["Lagos University Teaching Hospital (LUTH)", "Idi-Araba"],
      ["University of Benin Teaching Hospital (UBTH)", "Benin City"],
      ["University of Nigeria Teaching Hospital (UNTH)", "Enugu"],
      ["Aminu Kano Teaching Hospital (AKTH)", "Kano"],
      ["University of Ilorin Teaching Hospital (UITH)", "Ilorin"],
    ],
  },
] as const;
