"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getBrowserSupabase } from "@/lib/supabase/client";
import {
  useDraftStore,
  type subcategory,
} from "../zustandDataStore/useAddFrameworkDraftStore";
import styles from "../add-framework.module.css";

interface Relation {
  name: string;
  description: string;
}

export default function StepFourForm() {
  const router = useRouter();

  // Zustand store for managing the draft state of the form.
  const stepFour = useDraftStore((state) => state.stepFour);
  const updateStepFour = useDraftStore((state) => state.setStepFour);
  const updateReferenceValue = useDraftStore((state) => state.setStepFourValue);
  const hasHydrated = useDraftStore((state) => state.hasHydrated);

  // States that holds each relation table data pulled from database.
  const [subcategories, setSubcategories] = useState<Relation[]>([]);

  // UI state render when: loading/error
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      // All or nothing
      try {
        setIsLoading(true);
        setFetchError(null);

        const supabase = getBrowserSupabase();

        const { data: subcategoryData, error: subcategoryError } =
          await supabase
            .from("subcategory")
            .select("name, description")
            .order("name", { ascending: true })
            .abortSignal(controller.signal);
        if (subcategoryError) throw subcategoryError;

        setSubcategories(
          (subcategoryData ?? []).map((row) => ({
            name: String(row.name),
            description: String(row.description),
          })),
        );
      } catch (error: any) {
        if (error.name === "AbortError" || error.message?.includes("aborted")) {
          return; // Ignore
        }
        const message = error instanceof Error ? error.message : "";
        setFetchError(`Failed to load subcategories: ${message}`);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchData();
    return () => controller.abort();
  }, []);

  // Updates store array of selected subcategories
  // Removes mapping if array already contains it, else adds mapping to array.
  const onCheckMark = (name: string, reference: string) => {
    const newMapping: subcategory = { name, reference };
    updateStepFour(newMapping);
  };

  const onReferenceChange = (name: string, reference: string) => {
    const newRefernce: subcategory = { name, reference };
    updateReferenceValue(newRefernce);
  };

  // Submit form and navigate to next step. Data is already saved in Zustand store and persisted to localStorage.
  const onSubmit = (event: React.SubmitEvent) => {
    event.preventDefault();
    router.push("/dashboard/add-framework/review");
  };

  // Initial UI Render while hydrating/loading saved state.
  if (!hasHydrated) {
    return (
      <div className={styles.formCard}>
        <p className={styles.statusText}>Loading document draft...</p>
      </div>
    );
  }

  if (isLoading || fetchError) {
    return (
      <>
        {/* Placeholder/Error Message while retrieving data */}
        {isLoading ? (
          <p className={styles.statusText}>Loading tables...</p>
        ) : null}
        {fetchError ? <p className={styles.statusText}>{fetchError}</p> : null}
      </>
    );
  }

  return (
    <form className={styles.formCard} onSubmit={onSubmit}>
      {/* Submit (note: state is auto saved on change,
      this just provides feedack on required fields to user) */}
      <div className={`${styles.buttonWrapper} ${styles.top}`}>
        <button className={styles.primaryButton} type="submit">
          Save and Continue
        </button>
      </div>

      {/* Table */}
      <table className={styles.table}>
        <thead>
          <tr>
            <th className={styles.tableWidth10}>Name</th>
            <th className={styles.tableWidth40}>Description</th>
            <th className={styles.tableWidth5}>Select</th>
            <th>Add Reference</th>
          </tr>
        </thead>

        <tbody>
          {subcategories.map((row) => {
            const isChecked = stepFour.subcategories.some(
              (subCategory) => subCategory.name === row.name,
            );
            return (
              <tr key={row.name}>
                <td>{row.name}</td>
                <td>{row.description}</td>
                <td>
                  <label key={row.name} className={styles.selectorOption}>
                    <input
                      type="checkbox"
                      className={styles.checkbox}
                      checked={isChecked}
                      onChange={() => onCheckMark(row.name, "")}
                    />
                  </label>
                </td>
                <td>
                  {isChecked && (
                    <input
                      className={styles.input}
                      value={
                        stepFour.subcategories.find(
                          (subcategory) => subcategory.name === row.name,
                        )?.reference
                      }
                      onChange={(event) =>
                        onReferenceChange(row.name, event.target.value)
                      }
                      type="text"
                      placeholder="e.g. pg. 20, section 2"
                    />
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </form>
  );
}
