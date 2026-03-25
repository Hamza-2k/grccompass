import React from "react";
import StepFourForm from "./StepFourForm";
import styles from "../add-framework.module.css";

export default function StepFourPage() {
  return (
    <div className={styles.pageHeader}>
      <h1>Step 4 (optional): Adding mappings to NIST CSF 2.0</h1>
      <StepFourForm />
    </div>
  );
}
