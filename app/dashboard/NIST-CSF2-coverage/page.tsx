"use client";

import styles from "./coverage.module.css";
import { useEffect, useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase/client";

interface CoverageData {
  function_name: string;
  category_name: string;
  subcategory_name: string;
  description: string;
  coverage: number;
}

interface FrameworkData {
  version_id: string;
  label: string; // This will be framework name & version name
}

export default function AuditLogPage() {
  // UI state render when: loading/error
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [refreshData, setRefreshData] = useState<number>(0);

  // Page/table state
  const [coverageData, setCoverageData] = useState<CoverageData[]>([]);
  const [frameworksData, setFrameworksData] = useState<FrameworkData[]>([]);
  const [selectedFrameworks, setSelectedFrameworks] = useState<string[]>([]); // Stores version id
  const [coverageNumber, setCoverageNumber] = useState<number>(0);

  // Grab framework/version on mount only
  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setFetchError(null);

        const supabase = getBrowserSupabase();

        const { data, error } = await supabase
          .from("framework_version")
          .select(
            `
            version_id,
            version_label,
            framework (name)`,
          )
          .abortSignal(controller.signal);
        if (error) throw error;
        console.log(data);

        setFrameworksData(
          (data ?? []).map((row) => ({
            version_id: String(row.version_id),
            label: `${(row.framework as any).name} - ${row.version_label}`,
          })),
        );
      } catch (error: any) {
        if (error.name === "AbortError" || error.message?.includes("aborted")) {
          return; // Ignore
        }
        const message = error instanceof Error ? error.message : "";
        setFetchError(`Failed to retrieve framework data: ${message}`);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchData();
    return () => controller.abort();
  }, []);

  // Get coverage on mount and when user queries selected version_ids
  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setFetchError(null);

        const supabase = getBrowserSupabase();

        const { data, error } = await supabase
          .rpc("gap_analysis_from_versionid", { v_ids: selectedFrameworks })
          .order("function_name", { ascending: true })
          .order("subcategory_name", { ascending: true })
          .abortSignal(controller.signal);
        if (error) throw error;

        const typeConverted = data as CoverageData[];
        if (!typeConverted) throw new Error("Type conversion failed");
        setCoverageData(typeConverted);

        // Determing subcategory coverage
        setCoverageNumber(
          typeConverted.filter((row) => row.coverage > 0).length,
        );
      } catch (error: any) {
        if (error.name === "AbortError" || error.message?.includes("aborted")) {
          return; // Ignore
        }
        const message = error instanceof Error ? error.message : "";
        setFetchError(`Failed to retrieve coverage data: ${message}`);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchData();
    return () => controller.abort();
  }, [refreshData]);

  const onCheckMark = (version_id: string) => {
    if (selectedFrameworks.includes(version_id)) {
      // Remove
      setSelectedFrameworks((ids) => ids.filter((id) => version_id !== id));
    } else {
      // Add
      setSelectedFrameworks((ids) => [...ids, version_id]);
    }
  };

  if (isLoading || fetchError) {
    return (
      <>
        <div className={styles.pageHeader}>
          <h1>NIST CSF 2.0 Coverage</h1>
          <p>
            Select frameworks to see which NIST CSF2.0 subcategories you're
            covering and missing.
          </p>
        </div>
        {/* Placeholder/Error Message while retrieving data */}
        {isLoading ? (
          <p className={styles.statusText}>Loading tables...</p>
        ) : null}
        {fetchError ? <p className={styles.statusText}>{fetchError}</p> : null}
      </>
    );
  }
  return (
    <>
      <div className={styles.pageHeader}>
        <h1>NIST CSF 2.0 Coverage</h1>
        <p>
          Select frameworks to see which NIST CSF2.0 subcategories you're
          covering and missing.
        </p>
      </div>
      <div className={styles.container}>
        {/* Table */}
        <section className={styles.section}>
          <div className={styles.selectorCard}>
            <div className={styles.selectorHeader}>
              <h3 className={styles.sectionTitle}>Frameworks</h3>
              <p className={styles.statusText}>
                {selectedFrameworks.length === 0
                  ? "None selected"
                  : `${selectedFrameworks.length} selected`}
              </p>
            </div>

            <div className={styles.selectorContainer}>
              {frameworksData.map((row) => (
                <label key={row.version_id} className={styles.selectorOption}>
                  <input
                    type="checkbox"
                    className={styles.checkbox}
                    checked={selectedFrameworks.includes(row.version_id)}
                    onChange={() => onCheckMark(row.version_id)}
                  />
                  <span>{row.label}</span>
                </label>
              ))}
            </div>
          </div>
          <div className={`${styles.buttonWrapper} ${styles.top}`}>
            <p>Coverage: {coverageNumber} / 106 subcategories covered</p>
            <button
              className={styles.primaryButton}
              onClick={() => setRefreshData((num) => num + 1)}
            >
              Refresh table data
            </button>
          </div>
        </section>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Function Name</th>
                <th>Category Name</th>
                <th>Subcategory Name</th>
                <th>Description</th>
                <th>Coverage Based on selected frameworks</th>
              </tr>
            </thead>

            <tbody>
              {coverageData.map((row) => (
                <tr key={row.subcategory_name}>
                  <td>{row.function_name}</td>
                  <td>{row.category_name}</td>
                  <td>{row.subcategory_name}</td>
                  <td>{row.description}</td>
                  <td>{row.coverage}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
