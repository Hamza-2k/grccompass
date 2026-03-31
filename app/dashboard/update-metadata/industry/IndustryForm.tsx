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

interface IndustryData {
  industry_id: string;
  name: string;
  description: string | null;
}

type ConfirmModalReference = {
  open: (message: string) => Promise<boolean>;
};

export default function IndustryForm() {
  // Modal Reference
  const modalReference = useRef<ConfirmModalReference>(null);
  // State
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [supabaseError, setSupabaseError] = useState<string | null>(null);
  const [interaction, setInteraction] = useState<InteractionType>("insert");
  const [refreshData, setRefreshData] = useState<number>(0);

  // Industry data
  const [industryData, setIndustryData] = useState<IndustryData[]>([]);

  // Insert/Update State
  const [name, setName] = useState<string>("");
  const [description, setDescription] = useState<string>("");

  // Selected for update/delete
  const [selectedIndustry, setSelectedIndustry] = useState<IndustryData | null>(
    null,
  );

  // Resets state when toggled / submitted form
  const ResetFields = () => {
    setName("");
    setDescription("");
    setSelectedIndustry(null);
  };

  // Retrieve Industry data
  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setSupabaseError(null);

        const supabase = getBrowserSupabase();

        const { data: indData, error: indError } = await supabase
          .from("industry")
          .select("industry_id, name, description")
          .order("name", { ascending: true })
          .abortSignal(controller.signal);
        if (indError) throw indError;

        setIndustryData(
          (indData ?? []).map((row) => {
            return {
              industry_id: String(row.industry_id),
              name: String(row.name),
              description:
                row.description === null ? null : String(row.description),
            };
          }),
        );
      } catch (error: any) {
        if (error.name === "AbortError" || error.message?.includes("aborted")) {
          return; // Ignore
        }
        const message = error instanceof Error ? error.message : "";
        setSupabaseError(`Failed to load retrieve Industry data: ${message}`);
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

    const payload = {
      name: name,
      description: description.length > 0 ? description : null,
    };

    // Confirm insert
    const confirmed = await modalReference.current?.open(
      "Are you sure you want to insert this Industry metadata?",
    );
    if (!confirmed) {
      console.log("Canceled");
      return;
    }

    const { success, error } = await supabaseInsert(
      "industry",
      payload,
      "/dashboard/update-metadata/industry",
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
    if (selectedIndustry === null) {
      const errorMessage = "Error in retrieving selected industry fields.";
      console.error(errorMessage);
      alert(errorMessage);
      return;
    }

    // Updates all fields... Either to new value or previous value.
    const payload = {
      name: name.length > 0 ? name : selectedIndustry.name,
      description:
        description.length > 0 ? description : selectedIndustry.description,
    };

    if (name.length === 0 && description.length === 0) {
      const _ = await modalReference.current?.open(
        "You made no changes. Click confirm/cancel to exit.",
      );
      return;
    }
    // Confirm update
    const confirmed = await modalReference.current?.open(
      "Are you sure you want to update this Industry metadata?",
    );
    if (!confirmed) {
      console.log("Canceled");
      return;
    }

    const { success, error } = await supabaseUpdate(
      "industry",
      "industry_id",
      selectedIndustry.industry_id,
      payload,
      "/dashboard/update-metadata/industry",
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
    if (selectedIndustry === null) {
      const errorMessage = "Error in retrieving selected industry fields.";
      console.error(errorMessage);
      alert(errorMessage);
      return;
    }

    // Add delete info to message text
    const confirmed = await modalReference.current?.open(
      "Are you sure you want to delete this Industry metadata?",
    );
    if (!confirmed) {
      console.log("Canceled");
      return;
    }

    const { success, error } = await supabaseDelete(
      "industry",
      "industry_id",
      selectedIndustry.industry_id,
      "/dashboard/update-metadata/industry",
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

  // Gets Selected industry full record and store in state.
  const handleSelectedIndustry = (id: string) => {
    const selected = industryData.find((row) => row.industry_id === id);

    if (selected === undefined) {
      setSelectedIndustry(null);
      return;
    }

    setSelectedIndustry(selected);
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
              <h2 className={styles.sectionTitle}>Add a new Industry</h2>
              <div className={styles.formGrid}>
                <div className={`${styles.field} ${styles.fieldFull}`}>
                  <label htmlFor="name">Industry Name*</label>
                  <input
                    id="name"
                    className={styles.input}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    type="text"
                    placeholder="e.g. Technology"
                    required
                  />
                </div>
                <div className={`${styles.field} ${styles.fieldFull}`}>
                  <label htmlFor="desc">Industry Description</label>
                  <input
                    id="desc"
                    className={styles.input}
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    type="text"
                    placeholder="Optional"
                  />
                </div>
              </div>
              <div className={styles.buttonWrapper}>
                <button className={styles.primaryButton} type="submit">
                  Submit New Industry
                </button>
              </div>
            </form>
          )}

          {/* Select industry. Used for update & delete. */}
          {interaction === "update" && (
            <h2 className={styles.sectionTitle}>
              Select a industry to update
            </h2>
          )}
          {interaction === "delete" && (
            <h2 className={styles.sectionTitle}>Select a industry to delete</h2>
          )}
          {(interaction === "update" || interaction === "delete") && (
            <div className={`${styles.field}`}>
              <label htmlFor="selected">Select Industry</label>
              <select
                id="selected"
                className={styles.select}
                value={
                  selectedIndustry === null ? "" : selectedIndustry.industry_id
                }
                onChange={(event) => handleSelectedIndustry(event.target.value)}
              >
                <option value="">Select Industry</option>
                {industryData.map((option) => (
                  <option key={option.industry_id} value={option.industry_id}>
                    {option.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          {/* Display selected info */}
          {(interaction === "update" || interaction === "delete") &&
            selectedIndustry !== null && (
              <div>
                <h2>Industry Selected</h2>
                <p>Name: {selectedIndustry.name}</p>
                <p>Description: {selectedIndustry.description}</p>
              </div>
            )}

          {/* Update industry */}
          {interaction === "update" && selectedIndustry !== null && (
            <form onSubmit={onUpdate}>
              <h2 className={styles.sectionTitle}>
                Empty fields will remain unchanged
              </h2>
              <div className={styles.formGrid}>
                <div className={`${styles.field} ${styles.fieldFull}`}>
                  <label htmlFor="name">Industry Name</label>
                  <input
                    id="name"
                    className={styles.input}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    type="text"
                    placeholder="e.g. Technology"
                  />
                </div>
                <div className={`${styles.field} ${styles.fieldFull}`}>
                  <label htmlFor="desc">Industry Description</label>
                  <input
                    id="desc"
                    className={styles.input}
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    type="text"
                    placeholder="Optional"
                  />
                </div>
              </div>
              <div className={styles.buttonWrapper}>
                <button className={styles.primaryButton} type="submit">
                  Update Industry
                </button>
              </div>
            </form>
          )}

          {/* Delete industry */}
          {interaction === "delete" && selectedIndustry !== null && (
            <form onSubmit={onDelete}>
              <h2 className={styles.sectionTitle}>
                Warning: Connected documents/frameworks will lose this
                relationship!
              </h2>
              <div className={styles.buttonWrapper}>
                <button className={styles.primaryButton} type="submit">
                  Delete Industry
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
