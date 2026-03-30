import React from "react";
import StepTwoForm from "./StepTwoForm";
import styles from "../add-framework.module.css";

export default function StepTwoPage() {
  return (
    <div className={styles.pageHeader}>
      <h1>Step 2 (optional): Document location and metadata</h1>
      <StepTwoForm />
    </div>
  );
}
