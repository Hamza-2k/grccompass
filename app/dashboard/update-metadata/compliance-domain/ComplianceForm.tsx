"use client";

import styles from "../update-metadata.module.css";
import { useState, useEffect, useRef } from "react";
import ConfirmModal from "../components/confirmationModal";
import { getBrowserSupabase } from "@/lib/supabase/client";
import {
  supabaseInsert,
  supabaseUpdate,
  supabaseDelete,
} from "@/lib/supabase/table-actions";

type InteractionType = "update" | "delete" | "insert";

interface ComplianceData {
  domain_id: string;
  name: string;
}

type ConfirmModalReference = {
  open: (message: string) => Promise<boolean>;
};

export default function ComplianceForm() {
  // Modal Reference
  const modalReference = useRef<ConfirmModalReference>(null);
  // State
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [supabaseError, setSupabaseError] = useState<string | null>(null);
  const [interaction, setInteraction] = useState<InteractionType>("insert");
  const [refreshData, setRefreshData] = useState<number>(0);

  // Compliance Domain data
  const [compData, setCompData] = useState<ComplianceData[]>([]);

  // Insert/Update State
  const [name, setName] = useState<string>("");

  // Selected for update/delete
  const [selectedCompDomain, setSelectedCompDomain] =
    useState<ComplianceData | null>(null);

  // Resets state when toggled / submitted form
  const ResetFields = () => {
    setName("");
    setSelectedCompDomain(null);
  };

  // Retrieve Compliance Domain data
  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setSupabaseError(null);

        const supabase = getBrowserSupabase();

        const { data: complianceData, error: complianceError } = await supabase
          .from("compliance_domain")
          .select("domain_id, name")
          .order("name", { ascending: true })
          .abortSignal(controller.signal);
        if (complianceError) throw complianceError;

        setCompData(
          (complianceData ?? []).map((row) => {
            return {
              domain_id: String(row.domain_id),
              name: String(row.name),
            };
          }),
        );
      } catch (error: any) {
        if (error.name === "AbortError" || error.message?.includes("aborted")) {
          return; // Ignore
        }
        const message = error instanceof Error ? error.message : "";
        setSupabaseError(
          `Failed to load retrieve Compliance Domain data: ${message}`,
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchData();
    return () => controller.abort();
  }, [refreshData]);

  // Insert handle
  const onInsert = async (event: React.SubmitEvent) => {
    event.preventDefault();

    if (name === "") {
      const _ = await modalReference.current?.open(
        "Name field is empty. Click confirm/cancel to exit.",
      );
      return;
    }

    const payload = {
      name: name,
    };

    // Confirm insert
    const confirmed = await modalReference.current?.open(
      "Are you sure you want to insert this Compliance Domain metadata?",
    );
    if (!confirmed) {
      console.log("Canceled");
      return;
    }

    const { success, error } = await supabaseInsert(
      "compliance_domain",
      payload,
      "/dashboard/update-metadata/compliance-domain",
    );

    if (success) {
      console.log("Insertion was successful.");
      ResetFields();
      setRefreshData((refreshData) => refreshData + 1);
    } else {
      console.error(error);
      alert(error);
    }
  };

  // Update handle
  const onUpdate = async (event: React.SubmitEvent) => {
    event.preventDefault();

    // Catch
    if (selectedCompDomain === null) {
      const errorMessage =
        "Error in retrieving selected compliance domain fields.";
      console.error(errorMessage);
      alert(errorMessage);
      return;
    }

    if (name === "") {
      const _ = await modalReference.current?.open(
        "Name field is empty. Click confirm/cancel to exit.",
      );
      return;
    }

    // Updates all fields... Either to new value or previous value.
    const payload = {
      name: name,
    };

    // Confirm update
    const confirmed = await modalReference.current?.open(
      "Are you sure you want to update this Compliance Domain metadata?",
    );
    if (!confirmed) {
      console.log("Canceled");
      return;
    }

    const { success, error } = await supabaseUpdate(
      "compliance_domain",
      "domain_id",
      selectedCompDomain.domain_id,
      payload,
      "/dashboard/update-metadata/compliance-domain",
    );

    if (success) {
      console.log("Update was successful.");
      ResetFields();
      setRefreshData((refreshData) => refreshData + 1);
    } else {
      console.error(error);
      alert(error);
    }
  };

  // Delete handle
  const onDelete = async (event: React.SubmitEvent) => {
    event.preventDefault();

    // Catch
    if (selectedCompDomain === null) {
      const errorMessage =
        "Error in retrieving selected compliance domain fields.";
      console.error(errorMessage);
      alert(errorMessage);
      return;
    }

    // Add delete info to message text
    const confirmed = await modalReference.current?.open(
      "Are you sure you want to delete this Compliance Domain metadata?",
    );
    if (!confirmed) {
      console.log("Canceled");
      return;
    }

    const { success, error } = await supabaseDelete(
      "compliance_domain",
      "domain_id",
      selectedCompDomain.domain_id,
      "/dashboard/update-metadata/compliance-domain",
    );

    if (success) {
      console.log("Deletion was successful.");
      ResetFields();
      setRefreshData((refreshData) => refreshData + 1);
    } else {
      console.error(error);
      alert(error);
    }
  };

  // Gets Selected compliance domain full record and store in state.
  const handleSelectedCompDomain = (id: string) => {
    const selected = compData.find((row) => row.domain_id === id);

    if (selected === undefined) {
      setSelectedCompDomain(null);
      return;
    }

    setSelectedCompDomain(selected);
  };

  // Error
  if (supabaseError !== null) {
    return (
      <div className={styles.formCard}>
        <p className={styles.statusText}>An unexpected error occured.</p>
        <p className={styles.statusText}>{supabaseError}</p>
      </div>
    );
  }

  // Loading/Retrieveing data.
  if (isLoading) {
    return (
      <div className={styles.formCard}>
        <p className={styles.statusText}>Loading data...</p>
      </div>
    );
  }

  return (
    <>
      <div className={styles.formCard}>
        {/* Toggle Select insert/update/delete */}
        <section className={styles.section}>
          <div className={styles.toggle}>
            <button
              className={`${styles.toggleButton} ${
                interaction === "insert" ? styles.toggleButtonActive : ""
              }`}
              type="button"
              onClick={() => {
                setInteraction("insert");
                ResetFields();
              }}
            >
              Insert
            </button>
            <button
              className={`${styles.toggleButton} ${
                interaction === "update" ? styles.toggleButtonActive : ""
              }`}
              type="button"
              onClick={() => {
                setInteraction("update");
                ResetFields();
              }}
            >
              Update
            </button>
            <button
              className={`${styles.toggleButton} ${
                interaction === "delete" ? styles.toggleButtonActive : ""
              }`}
              type="button"
              onClick={() => {
                setInteraction("delete");
                ResetFields();
              }}
            >
              Delete
            </button>
          </div>

          {interaction === "insert" && (
            <form onSubmit={onInsert}>
              <h2 className={styles.sectionTitle}>
                Add a new Compliance Domain
              </h2>
              <div className={styles.formGrid}>
                <div className={`${styles.field} ${styles.fieldFull}`}>
                  <label htmlFor="name">Name*</label>
                  <input
                    id="name"
                    className={styles.input}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    type="text"
                    placeholder="e.g. Governance"
                    required
                  />
                </div>
              </div>
              <div className={styles.buttonWrapper}>
                <button className={styles.primaryButton} type="submit">
                  Submit New Compliance Domain
                </button>
              </div>
            </form>
          )}

          {/* Select compliance domain. Used for update & delete. */}
          {interaction === "update" && (
            <h2 className={styles.sectionTitle}>
              Select a compliance domain to update
            </h2>
          )}
          {interaction === "delete" && (
            <h2 className={styles.sectionTitle}>
              Select a compliance domain to delete
            </h2>
          )}
          {(interaction === "update" || interaction === "delete") && (
            <div className={`${styles.field}`}>
              <label htmlFor="selected">Select Compliance Domain</label>
              <select
                id="selected"
                className={styles.select}
                value={
                  selectedCompDomain === null
                    ? ""
                    : selectedCompDomain.domain_id
                }
                onChange={(event) =>
                  handleSelectedCompDomain(event.target.value)
                }
              >
                <option value="">Select Compliance Domain</option>
                {compData.map((option) => (
                  <option key={option.domain_id} value={option.domain_id}>
                    {option.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          {/* Display selected info */}
          {(interaction === "update" || interaction === "delete") &&
            selectedCompDomain !== null && (
              <div>
                <h2>Compliance Domain Selected</h2>
                <p>Name: {selectedCompDomain.name}</p>
              </div>
            )}

          {/* Update compliance domain */}
          {interaction === "update" && selectedCompDomain !== null && (
            <form onSubmit={onUpdate}>
              <h2 className={styles.sectionTitle}>
                Empty fields will remain unchanged
              </h2>
              <div className={styles.formGrid}>
                <div className={`${styles.field} ${styles.fieldFull}`}>
                  <label htmlFor="name">Name*</label>
                  <input
                    id="name"
                    className={styles.input}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    type="text"
                    placeholder="e.g. Governance"
                    required
                  />
                </div>
              </div>
              <div className={styles.buttonWrapper}>
                <button className={styles.primaryButton} type="submit">
                  Update Compliance Domain
                </button>
              </div>
            </form>
          )}

          {/* Delete Compliance Domain */}
          {interaction === "delete" && selectedCompDomain !== null && (
            <form onSubmit={onDelete}>
              <h2 className={styles.sectionTitle}>
                Warning: Connected documents/frameworks will lose this
                relationship!
              </h2>
              <div className={styles.buttonWrapper}>
                <button className={styles.primaryButton} type="submit">
                  Delete Compliance Domain
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
      <ConfirmModal ref={modalReference} />
    </>
  );
}
