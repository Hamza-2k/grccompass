import React from "react";
import StepOneForm from "./StepOneForm";
import styles from "../add-framework.module.css";

export default function StepOnePage() {
  return (
    <div className={styles.pageHeader}>
      <h1>Step 1: Framework and Version</h1>
      <StepOneForm />
    </div>
  );
}
