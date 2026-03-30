import React from "react";
import StepThreeForm from "./StepThreeForm";
import styles from "../add-framework.module.css";

export default function StepThreePage() {
  return (
    <div className={styles.pageHeader}>
      <h1>Step 3 (optional): Add metadata relations.</h1>
      <p>If missing field/metadata, go to Update Metadata and add.</p>
      <StepThreeForm />
    </div>
  );
}
