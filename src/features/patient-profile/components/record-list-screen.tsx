import Link from "next/link";

import { DemoActionButton } from "@/components/feedback/demo-action-button";
import { DashboardPanel } from "@/components/layouts/dashboard-panel";
import {
  demoHospitalsVisited,
  demoMedicalRecords,
  demoVitalHistory,
} from "@/mocks/unihealth-demo";

import styles from "./record-list-screen.module.css";
import { LiveRecordListScreen } from "./live-record-list-screen";

type RecordListKind = "medical" | "vitals" | "hospitals";

const labels = {
  medical: "Medical Records",
  vitals: "Vital History",
  hospitals: "Hospitals Visited",
} satisfies Record<RecordListKind, string>;

export function RecordListScreen({
  kind,
  connected,
}: {
  kind: RecordListKind;
  connected: boolean;
}) {
  return connected ? (
    <LiveRecordListScreen kind={kind} />
  ) : (
    <DemoRecordListScreen kind={kind} />
  );
}

function DemoRecordListScreen({ kind }: { kind: RecordListKind }) {
  return (
    <DashboardPanel
      footer={
        <DemoActionButton
          label="Add more"
          message="Adding records will be available after the secure backend is connected."
        />
      }
      title={labels[kind]}
    >
      {kind === "medical" &&
        demoMedicalRecords.map((record) => (
          <div className={styles.recordRow} key={record.label}>
            <span>{record.label}:</span>
            <div className={styles.values}>
              {record.values.map((value) => (
                <span key={value}>{value}</span>
              ))}
            </div>
            <small>Last 3 Test Results</small>
          </div>
        ))}
      {kind === "vitals" &&
        demoVitalHistory.map((vital) => (
          <div className={styles.simpleRow} key={vital.label}>
            <span>{vital.label}:</span>
            <span>{vital.value}</span>
          </div>
        ))}
      {kind === "hospitals" &&
        demoHospitalsVisited.map((hospital) => (
          <div className={styles.hospitalRow} key={hospital.id}>
            <Link href="/hospitals">{hospital.name}</Link> – {hospital.location}
          </div>
        ))}
    </DashboardPanel>
  );
}
