"use client";

import styles from "./audit.module.css";
import InteractableTable from "../components/table";
import { Row } from "@/app/dashboard/types/table-types";

export default function AuditLogPage() {
  const tempTableData: Row[] = [];

  const columnHeader = [
    "User",
    "Change Made",
    "Before Change",
    "After Change",
    "View Changes",
  ];
  return (
    <>
      <div className={styles.pageHeader}>
        <h1>Audit log</h1>
        <p>View who made changes made in the database.</p>
      </div>
      {/* <InteractableTable
        data={tempTableData}
        headers={columnHeader}
        hasExport={false}
        hasSearch={false}
        buttonFunc={(id: number) => "nothing"}
      /> */}
    </>
  );
}
