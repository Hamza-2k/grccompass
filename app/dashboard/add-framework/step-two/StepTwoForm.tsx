"use client";

import { useRouter } from "next/navigation";
import { useDraftStore } from "../zustandDataStore/useAddFrameworkDraftStore";
import styles from "../add-framework.module.css";

export default function StepTwoForm() {
  const router = useRouter();

  // Zustand store for managing the draft state of the form.
  const stepTwo = useDraftStore((state) => state.stepTwo);
  const updateStepTwo = useDraftStore((state) => state.setStepTwo);
  const hasHydrated = useDraftStore((state) => state.hasHydrated);

  // Submit form and navigate to next step. Data is already saved in Zustand store and persisted to localStorage.
  const onSubmit = (event: React.SubmitEvent) => {
    event.preventDefault();
    router.push("/dashboard/add-framework/step-three");
  };

  // Initial UI Render while hydrating/loading saved state.
  if (!hasHydrated) {
    return (
      <div className={styles.formCard}>
        <p className={styles.statusText}>Loading document draft...</p>
      </div>
    );
  }

  return (
    <form className={styles.formCard} onSubmit={onSubmit}>
      {/* // New Document form */}
      <section className={styles.section}>
        <div className={styles.toggle}>
          <button
            className={`${styles.toggleButton} ${
              !stepTwo.addDocument ? styles.toggleButtonActive : ""
            }`}
            type="button"
            onClick={() => updateStepTwo({ addDocument: false })}
          >
            Skip
          </button>
          <button
            className={`${styles.toggleButton} ${
              stepTwo.addDocument ? styles.toggleButtonActive : ""
            }`}
            type="button"
            onClick={() => updateStepTwo({ addDocument: true })}
          >
            Add Document Info
          </button>
        </div>

        {stepTwo.addDocument && (
          <>
            <h2 className={styles.sectionTitle}>Document Info</h2>
            <div className={styles.formGrid}>
              <div className={`${styles.field} ${styles.fieldFull}`}>
                <label htmlFor="documentTitle">Document Title*</label>
                <input
                  id="documentTitle"
                  className={styles.input}
                  value={stepTwo.documentTitle}
                  onChange={(event) =>
                    updateStepTwo({ documentTitle: event.target.value })
                  }
                  type="text"
                  placeholder="e.g. NIST CSF 2.0 download"
                  required
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="documentWebsite">
                  Website URL to Document*
                </label>
                <input
                  id="documentWebsite"
                  className={styles.input}
                  value={stepTwo.websiteUrl}
                  onChange={(event) =>
                    updateStepTwo({ websiteUrl: event.target.value })
                  }
                  type="url"
                  placeholder="https://www.domain.com"
                  required
                />
              </div>
              <div className={`${styles.field}`}>
                <label htmlFor="documentLanguage">
                  Language of the document
                </label>
                <input
                  id="documentLanguage"
                  className={styles.input}
                  value={stepTwo.language}
                  onChange={(event) =>
                    updateStepTwo({ language: event.target.value })
                  }
                  type="text"
                  placeholder="en, es, fr, etc."
                />
              </div>
              <div className={`${styles.field}`}>
                <label htmlFor="documentType">File Type of Document</label>
                <input
                  id="documentType"
                  className={styles.input}
                  value={stepTwo.fileType}
                  onChange={(event) =>
                    updateStepTwo({ fileType: event.target.value })
                  }
                  type="text"
                  placeholder="pdf, html, excel, etc."
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="publishedDate">Publication Date</label>
                <input
                  id="publishedDate"
                  className={styles.input}
                  value={stepTwo.publicationDate}
                  onChange={(event) =>
                    updateStepTwo({ publicationDate: event.target.value })
                  }
                  type="date"
                />
              </div>
            </div>
          </>
        )}
      </section>
      <div className={styles.buttonWrapper}>
        <button className={styles.primaryButton} type="submit">
          Save and Continue
        </button>
      </div>
    </form>
  );
}
