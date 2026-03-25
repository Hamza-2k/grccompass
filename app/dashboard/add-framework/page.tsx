"use client";

import styles from "./add-framework.module.css";
import { useDraftStore } from "./zustandDataStore/useAddFrameworkDraftStore";

export default function AddFrameworkPage() {
  const resetDraft = useDraftStore((state) => state.resetDraft);
  return (
    <div className={styles.pageHeader}>
      <p>Go to step one to start a draft of adding a new framework.</p>
      <p>Draft is saved locally until submitted.</p>
      <p>Want to reset draft? Click the button below.</p>
      <div className={`${styles.buttonWrapper} ${styles.leftAlign}`}>
        <button className={`${styles.primaryButton} `} onClick={resetDraft}>
          Restart Draft
        </button>
      </div>
    </div>
  );
}
