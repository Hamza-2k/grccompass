"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getBrowserSupabase } from "@/lib/supabase/client";
import {
  useDraftStore,
  type subcategory,
} from "../zustandDataStore/useAddFrameworkDraftStore";
import * as XLSX from "xlsx";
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

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    // This import only valid
    const file = event.target.files?.[0];
    if (!file) return;

    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: "array" });
    if (!workbook) return; // Empty file, return early.

    // Grab first sheet
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];

    // Convert to JSON (array of arrays)
    const rawData: string[][] = XLSX.utils.sheet_to_json(worksheet, {
      header: 1,
      defval: "", // Default value when empty
    });

    // Get a set of valid NIST names
    const validSubcategories = new Set(subcategories.map((s) => s.name));

    // Filters/Extracts valid mappings only. If multiple rows map to same subcategory. Only keep first row, ignore rest.
    const validMappings = rawData
      .filter((row) => {
        const hasValue = validSubcategories.has(row[0]);
        if (hasValue) {
          validSubcategories.delete(row[0]); // Ignores any additional mapping.
          return hasValue;
        }
        return false;
      })
      .map((row) => ({
        name: row[0],
        reference: row[1],
      }));

    // Update local storage for mappings.
    console.log(validMappings);
    validMappings.forEach((mapping) => {
      // Checks if already a mapping stored
      const check = stepFour.subcategories.some(
        (subCategory) => subCategory.name === mapping.name,
      );
      if (check) {
        updateReferenceValue(mapping);
      } else {
        updateStepFour(mapping);
      }
    });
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
        <p className={styles.importText}>
          You can manually add mappings or import .xlsx,.xls,.csv. Note: Import
          looks at first two columns of first sheet to parse. Example format: |
          name | Reference |
        </p>
        <label
          className={`${styles.primaryButton} ${styles.importButton}`}
          style={{ cursor: "pointer" }}
        >
          Import
          <input
            type="file"
            onChange={handleImport}
            style={{ display: "none" }} // Completely hides the ugly default UI
            accept=".xlsx,.xls,.csv"
          />
        </label>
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
