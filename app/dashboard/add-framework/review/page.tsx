import React from "react";
import ReviewForm from "./ReviewForm";
import styles from "../add-framework.module.css";

export default function ReviewPage() {
  return (
    <div className={styles.pageHeader}>
      <h1>Review GRC Document Before Submission</h1>
      <ReviewForm />
    </div>
  );
}
